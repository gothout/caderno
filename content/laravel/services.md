<a name="introduction"></a>
## Dependências criadas na inicialização

Um cliente de cobrança pode reaproveitar conexões e usar a mesma configuração em dezenas de handlers e jobs. Recriá-lo a cada chamada repete trabalho. No Laravel Go, `services/services.go` reúne as dependências específicas do projeto em uma struct chamada `Services`. O construtor `New` prepara os valores e `From` os recupera a partir de uma requisição ou contexto.

```go
// services/services.go
package services

import (
	"context"

	laravel "go.laravel.com"
	"go.laravel.com/config"
)

type Services struct{}

func New(env *config.Env, app *laravel.App) Services {
	return Services{}
}

func From(ctx context.Context) *Services {
	return laravel.ServicesOf[*Services](ctx)
}
```

No arquivo `bootstrap/app.go`, a opção `Services: laravel.BuildServices(services.New)` registra o construtor. Primeiro o framework prepara seus subsistemas, como banco, cache, fila e tracing. Depois chama o construtor uma vez e associa `*Services` à aplicação. Cada aplicação de teste recebe outra instância.

O framework já leva banco, cache, mailer, discos e filas pelo contexto. Continue consultando-os pelos próprios pacotes, como `db.Table` e `mail.To`. Reserve `services.Services` para seus clientes, SDKs e configurações.

<a name="building-your-services"></a>
## Construir e configurar clientes

Isole a integração com o provedor em um pacote como `billing`. O cliente do exemplo recebe a chave e a moeda no momento da criação. Quando o handler efetua uma cobrança, repassa o contexto e o valor em centavos.

```go
// billing/client.go
package billing

import (
	"context"
	"errors"
	"net/url"
	"strconv"

	"go.laravel.com/httpclient"
)

type Client struct {
	key      string
	currency string
}

func NewClient(key, currency string) *Client {
	return &Client{key: key, currency: currency}
}

func (c *Client) Charge(ctx context.Context, cents int64) error {
	if c.key == "" {
		return errors.New("billing: STRIPE_KEY is not set")
	}

	_, err := httpclient.Token(c.key).
		Form(url.Values{
			"amount":   {strconv.FormatInt(cents, 10)},
			"currency": {c.currency},
		}).
		EnsureSuccessful().
		Post(ctx, "https://api.stripe.com/v1/payment_intents")

	return err
}
```

O passo seguinte é criar o campo `Billing` e construir o cliente em `services.New`. O argumento `*config.Env` é o mesmo usado pelo framework. Ele permite ler o arquivo local e as variáveis do processo no ambiente de produção.

```go
// services/services.go
package services

import (
	"context"

	laravel "go.laravel.com"
	"go.laravel.com/config"

	"app/billing"
)

type Services struct {
	Billing *billing.Client
}

func New(env *config.Env, app *laravel.App) Services {
	return Services{
		Billing: billing.NewClient(
			env.String("STRIPE_KEY"),
			env.String("BILLING_CURRENCY", "usd"),
		),
	}
}

func From(ctx context.Context) *Services {
	return laravel.ServicesOf[*Services](ctx)
}
```

Se uma configuração tipada exigir inteiro e receber texto inválido, a inicialização aponta o problema. Para segredos, há um detalhe prático. Os comandos de console também constroem esses serviços. Leia a chave com `env.String` e devolva um erro ao tentar usar um cliente que ficou sem credencial. Assim, uma cópia nova do projeto ainda consegue rodar `laravel key:generate` antes de ter o ambiente completo.

<a name="depending-on-other-services"></a>
### Quando um serviço usa outro

Imagine que o cliente de cobrança precise calcular impostos. Crie o calculador primeiro e passe a dependência ao construtor do cliente. O local que conhece a configuração de ambos continua sendo `services.New`.

```go
// services/services.go
func New(env *config.Env, app *laravel.App) Services {
	taxCalculator := tax.NewCalculator(env.String("TAX_API_KEY"))

	billingClient := billing.NewClient(
		env.String("STRIPE_KEY"),
		env.String("BILLING_CURRENCY", "usd"),
		taxCalculator,
	)

	return Services{
		Tax:     taxCalculator,
		Billing: billingClient,
	}
}
```

O compilador acusa uma chamada incompleta se o construtor ganhar outro argumento obrigatório. O desenho também permite testar a integração construindo o cliente com dependências controladas.

<a name="interfaces-and-concrete-types"></a>
### Interfaces e tipos concretos

Um ponteiro como `*billing.Client` é suficiente quando há uma única implementação e o cliente já é fácil de testar. Uma interface pequena faz sentido quando existem fornecedores diferentes ou quando o teste precisa substituir o serviço sem iniciar um servidor HTTP.

O pacote de geolocalização define as coordenadas e as operações esperadas de um `Geocoder`.

```go
// geo/geocoder.go
package geo

import "context"

type Coordinates struct {
	Latitude  float64
	Longitude float64
}

type Geocoder interface {
	Locate(ctx context.Context, address string) (Coordinates, error)
}
```

O campo da aplicação aceita a interface. No ambiente normal, `New` fornece a implementação de Mapbox.

```go
// services/services.go
type Services struct {
	Billing  *billing.Client
	Geocoder geo.Geocoder
}

func New(env *config.Env, app *laravel.App) Services {
	return Services{
		Billing: billing.NewClient(
			env.String("STRIPE_KEY"),
			env.String("BILLING_CURRENCY", "usd"),
		),
		Geocoder: geo.NewMapbox(env.String("MAPBOX_TOKEN")),
	}
}
```

Uma implementação de teste só precisa cumprir o mesmo contrato. Ela pode devolver coordenadas conhecidas de forma determinística.

<a name="reusable-http-clients"></a>
### Reaproveitar um cliente HTTP

Para uma integração simples, uma URL base, um token e um timeout já podem bastar. Guarde o modelo de `*httpclient.Client` na aplicação e complete o caminho durante a chamada.

```go
// services/services.go
type Services struct {
	GitHub *httpclient.Client
}

func New(env *config.Env, app *laravel.App) Services {
	return Services{
		GitHub: httpclient.BaseURL("https://api.github.com").
			Token(env.String("GITHUB_TOKEN")).
			AcceptJSON().
			EnsureSuccessful(),
	}
}
```

Começar por `httpclient.BaseURL` mantém o vínculo com a aplicação do contexto passado a `Get` ou `Post`. Isso permite que `httpclienttest` intercepte as requisições no teste. Consulte as [opções do cliente HTTP](https://laravel.com/go/docs/http-client) ao definir autenticação, limites e tratamento de falhas.

<a name="using-services"></a>
## Como encontrar os serviços em execução

O ponto em comum entre uma requisição, um comando e um job é o contexto. Use o contexto de execução recebido para localizar a aplicação correta. Criar um contexto vazio no meio do fluxo perderia as informações associadas pelo framework.

<a name="in-handlers-and-middleware"></a>
### Handlers e middleware

Em um handler ou middleware, passe a própria requisição a `services.From(r)`. Depois escolha o cliente pelo campo correspondente. Ao chamar a integração, repasse a requisição como contexto para que cancelamento e demais informações acompanhem a operação.

```go
// handlers/invoices/invoices.go
package invoices

import (
	"go.laravel.com/web"

	"app/services"
)

func Store(r *web.Request) *web.Response {
	if err := services.From(r).Billing.Charge(r, 2000); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}
```

Ao revisar o handler, identifique onde a entrada foi validada e como a falha do fornecedor vira uma resposta apropriada.

<a name="in-jobs-commands-and-domain-packages"></a>
### Jobs, comandos e pacotes de domínio

Em operações fora do HTTP, receba `ctx context.Context` e consulte `services.From(ctx)`. Um job pode guardar apenas os dados necessários para localizar a cobrança. Na execução, ele recupera o cliente construído na aplicação do worker.

```go
// jobs/charge_invoice.go
package jobs

import (
	"context"

	"app/services"
)

type ChargeInvoice struct {
	AmountCents int64
}

func (j ChargeInvoice) Handle(ctx context.Context) error {
	return services.From(ctx).Billing.Charge(ctx, j.AmountCents)
}
```

A mesma convenção vale para listeners, comandos e tarefas agendadas. Um pacote Laravel instalado pode registrar serviços próprios e expor outro helper, como `inspire.From(r)`. Verifique o [guia de pacotes](https://laravel.com/go/docs/packages) antes de duplicar essa configuração.

<a name="organizing-services-as-your-application-grows"></a>
## Organizar o código conforme o projeto cresce

Um arquivo curto de opções pode ficar junto das dependências. Quando uma integração começa a acumular tipos, testes, erros e regras próprias, crie um pacote com o nome da área. Preserve em `services` a struct compartilhada, o construtor e o acesso pelo contexto.

```text
bootstrap/
    app.go              # Registers Services: laravel.BuildServices(services.New)
services/
    services.go         # Holds Services, New, and From
billing/
    client.go           # Stripe client and types
    middleware.go       # billing.Subscribed middleware
search/
    client.go           # Search index client
geo/
    geocoder.go         # Geocoder interface
    mapbox.go           # Mapbox implementation
orders/
    place.go            # Domain functions such as orders.Place(ctx, ...)
handlers/
    orders/             # HTTP handlers calling orders.Place(r, ...)
jobs/
    charge_invoice.go   # Queued jobs calling services.From(ctx) or orders
```

Os arquivos de um diretório Go pertencem ao mesmo pacote. Separar as integrações permite nomes curtos como `billing.Client`, `search.Client` e `geo.Geocoder`. O middleware `billing.Subscribed` pode ficar junto do cliente com o qual trabalha.

<a name="what-belongs-on-services"></a>
### O que merece um campo em Services

Inclua clientes configurados na inicialização, SDKs, pools de conexão, modelos de cliente HTTP ou estado realmente compartilhado em memória, como um buffer de métricas. Uma regra de negócio sem estado pode ser uma função em um pacote como `orders`. A função recebe contexto, usa o banco, publica eventos e consulta as dependências quando preciso.

```go
// orders/place.go
package orders

import (
	"context"

	"go.laravel.com/model"

	"app/models"
	"app/services"
)

func Place(ctx context.Context, userID int64, totalCents int64) (models.Order, error) {
	if err := services.From(ctx).Billing.Charge(ctx, totalCents); err != nil {
		return models.Order{}, err
	}

	order := models.Order{
		UserID:     userID,
		TotalCents: totalCents,
	}
	if err := model.Create(ctx, &order); err != nil {
		return models.Order{}, err
	}

	return order, nil
}
```

O usuário autenticado e o tenant atual pertencem à operação. Consulte `r.User`, `auth.User` ou valores do contexto da requisição. Guardar o usuário na struct compartilhada faria uma requisição depender de quem chegou antes.

<a name="avoiding-import-cycles"></a>
### Evitar ciclos de importação

Os pacotes Go precisam formar uma cadeia sem retornos. O bootstrap conhece registros e serviços. Os consumidores importam `services`. Este, por sua vez, importa os clientes que precisa construir.

```text
bootstrap -> handlers, jobs, commands -> orders -> services -> billing, search, geo
```

Se `services` já importa `billing`, o caminho inverso cria um ciclo. Faça `billing.NewClient` aceitar a dependência e entregue-a ao construir o cliente. Essa separação permite testar o pacote de cobrança sem iniciar uma aplicação inteira.

<a name="shared-state-and-concurrency"></a>
## Estado compartilhado e concorrência

Uma única aplicação pode executar handlers e listeners em várias goroutines. Confira se cada dependência tolera uso concorrente. Uma configuração de leitura pode permanecer estável. Um mapa de cache, buffer ou contador mutável precisa de sincronização compatível com a operação, por exemplo `sync.Mutex` ou operações atômicas.

Repasse idioma, usuário e outros dados da requisição por argumentos ou pelo contexto. Execute `go test -race ./...` com testes que exercitem várias operações simultâneas. O detector encontra conflitos nos caminhos executados.

<a name="testing-with-services"></a>
## Testar com serviços isolados

Cada chamada a `tests.New(t)` constrói outra aplicação, com ambiente de teste, ajustes de `tests/tests.go` e eventuais substituições de `laraveltest.Env`. Use `.env.testing` ou confira as configurações de teste quando o projeto recorre ao `.env`.

1. Se o objetivo é verificar o construtor, forneça uma configuração específica, como `laraveltest.Env(map[string]string{"BILLING_CURRENCY": "eur"})`.

2. Para controlar o fornecedor inteiro, troque o campo antes de enviar requisições com `services.From(client.Context()).Geocoder = &fakeGeocoder{}`. Também é possível configurar um cliente para um `httptest.Server`. A aplicação do teste termina com a própria dependência.

3. Para conferir a requisição construída pelo cliente real, use `httpclienttest.New(t, client)` e forneça respostas simuladas. Assim, o código de montagem da requisição continua sendo exercitado.

Confira os exemplos de [substituição de dependências em testes](https://laravel.com/go/docs/testing#replacing-dependencies) e teste também a resposta ao timeout do fornecedor.
