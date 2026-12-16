<a name="introduction"></a>
## Uma pasta para cada responsabilidade

Comece abrindo uma rota e seguindo a chamada até o handler. O nome das pastas ajuda a achar o código, mas quem liga as peças são os imports e os registros da aplicação. Arquivos gerados como `app`, `node_modules`, `public/build` e `bootstrap/ssr` ficam fora do Git. O `.env` também fica fora, porque contém valores particulares do ambiente.

<a name="the-root-directory"></a>
## A raiz do projeto

O arquivo `go.mod` dá nome ao módulo e registra dependências. O `go.sum` guarda valores de verificação dessas dependências. Para o front-end, procure os scripts em `package.json` e as configurações em `vite.config.ts` e `tsconfig.json`. Agora abra `main.go`. A função principal recebe as opções do pacote bootstrap e roda o comando escolhido. Quando não há comando, o programa inicia o servidor.

```go
package main

import (
	laravel "github.com/laravel/go-framework"

	"app/bootstrap"
)

func main() {
	laravel.Run(bootstrap.Options())
}
```

<a name="the-bootstrap-directory"></a>
### `bootstrap` reúne as opções

Em `bootstrap/app.go`, a função `Options` conecta rotas, views, banco, migrations, comandos e middlewares. Localize a rota de disponibilidade `/up` e depois a chamada que adiciona autenticação por sessão. Os testes também usam essas opções para construir a mesma aplicação.

```go
package bootstrap

import (
	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/db/postgres"
	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/web"

	"app/commands"
	"app/database/migrations"
	"app/database/seeders"
	"app/features"
	"app/jobs"
	"app/listeners"
	"app/models"
	"app/resources"
	"app/routes"
	"app/services"
)

func Options() laravel.Options {
	return laravel.Options{
		Services: laravel.BuildServices(services.New),
		Views:    resources.Views,
		Routes: laravel.Routes{
			Web:      routes.Web,
			API:      routes.API,
			Channels: routes.Channels,
			Health:   "/up",
		},
		Drivers:    []db.Driver{postgres.Driver},
		Migrations: migrations.All,
		Seeders:    seeders.All,
		Commands:   commands.All,
		Schedule:   commands.Schedule,
		Listeners:  listeners.All,
		Features:   features.All,
		Jobs:       jobs.All,
		Middleware: func(m *laravel.Middleware, cfg *config.Config) {
			m.Web.Append(auth.Session[models.User]{})
			m.Web.Append(inertia.Middleware{
				Share:     share,
				ErrorPage: "Error",
			})
		},
	}
}

func share(r *web.Request) (inertia.Props, error) {
	return inertia.Props{
		"name":      config.From(r).App.Name,
		"auth.user": models.CurrentUser(r),
	}, nil
}
```

<a name="the-commands-directory"></a>
### `commands` guarda comandos e horários

A aplicação vem com um comando de exemplo, `inspire`. Abra `commands.go` e encontre seu registro em `All`. O gerador de comandos cria o arquivo e atualiza a lista. Em `schedule.go` você pode agendar a execução, por exemplo, de uma limpeza noturna de rascunhos.

```shell
go run . make:command posts:prune
```

<a name="the-database-directory"></a>
### `database` organiza a criação e a carga do banco

Uma **migration** descreve uma alteração na estrutura do banco. Os arquivos em `migrations/` entram na lista de execução. Um **seeder** grava dados iniciais e roda na ordem de `seeders.All`. Uma **factory** monta registros de exemplo para testes. O projeto traz uma para o tipo `User`. Uma tabela de usuários vazia indica que a estrutura pode existir mesmo sem a carga de dados.

<a name="the-features-directory"></a>
### `features` controla a liberação de recursos

Uma **feature flag** é uma regra que habilita uma função para parte do público. Use `features.All` para registrar as regras do projeto. A lista inicial está vazia. Experimente imaginar uma nova busca que só os editores da biblioteca podem testar.

<a name="the-handlers-directory"></a>
### `handlers` atende as rotas

Dê a cada área um pacote. Ao ler `users.Show` na rota, você já sabe que a função `Show` está em `handlers/users`. No projeto inicial, `welcome.Show` usa `inertia.Render` para escolher a página de boas-vindas.

```text
handlers/
	orders/
		orders.go
	users/
		users.go
	welcome/
		welcome.go
```

<a name="the-jobs-directory"></a>
### `jobs` registra o trabalho em fila

O **job** descreve o trabalho, como processar um episódio. O **worker** é o processo que tira um job da fila para executá-lo. Ele precisa reconhecer aquele tipo em `jobs.All`. O comando `go run . make:job ProcessPodcast` cria o arquivo e o registra. Um job também pode morar junto da regra de negócio que o dispara.

<a name="the-listeners-directory"></a>
### `listeners` reage a eventos

Quando um pedido é confirmado, um listener pode avisar a equipe de entrega. Os listeners ficam em arquivos próprios e entram na lista `All` de `listeners.go`. A lista começa vazia.

<a name="the-models-directory"></a>
### `models` descreve os registros

Cada model é uma struct Go que representa uma linha. Veja `models/user.go` e encontre `User`, usado pela autenticação para trabalhar com a tabela `users`. Outros pacotes importam `app/models` e escrevem `models.User`.

<a name="the-public-directory"></a>
### `public` entrega arquivos ao navegador

Se nenhuma rota atender o caminho, o Laravel procura o arquivo em `public`. Por exemplo, `/favicon.ico` pode vir de `public/favicon.ico`. O Vite grava o resultado da compilação em `public/build`. Qualquer visitante pode baixar arquivos dessa pasta, então mantenha configurações, templates e uploads privados fora dela.

<a name="the-resources-directory"></a>
### `resources` contém o que você edita

O Inertia começa em `resources/js/app.tsx`. Os componentes ficam em `resources/js/pages/`, incluindo `Welcome.tsx` e `Error.tsx`. O documento HTML que recebe a página é `resources/views/app.html`. Os estilos e as imagens ficam em `resources/css` e `resources/images`. A variável `Views` em `resources/resources.go` incorpora as views ao binário.

<a name="the-routes-directory"></a>
### `routes` liga caminhos e funções

As páginas em `routes/web.go` têm sessão, cookies criptografados e proteção contra CSRF. O arquivo `routes/api.go` agrupa as rotas com prefixo `/api`, sem sessão por padrão. As regras de acesso a canais de transmissão ficam em `routes/channels.go`.

<a name="the-services-directory"></a>
### `services` prepara dependências compartilhadas

Pense num cliente de pagamentos. `New` cria a instância quando o servidor inicia, a struct de serviços guarda o cliente e `From` recupera essa estrutura a partir do contexto. No handler passe `r`. Em um job passe `ctx`. Os testes podem substituir apenas a dependência necessária.

O pacote fica separado para evitar um ciclo. Se bootstrap importa pedidos e pedidos importa bootstrap, o compilador rejeita o programa. Com o cliente em `services`, as duas partes podem usá-lo sem importar uma à outra.

```go
package services

import (
	"context"

	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/config"

	"app/billing"
)

type Services struct {
	Billing *billing.Client
}

func New(env *config.Env, app *laravel.App) Services {
	return Services{
		Billing: billing.NewClient(
			env.String("STRIPE_KEY", ""),
			env.String("BILLING_CURRENCY", "usd"),
		),
	}
}

func From(ctx context.Context) *Services {
	return laravel.ServicesOf[*Services](ctx)
}
```

```go
invoices, err := services.From(r).Billing.Invoices(r)
```

<a name="the-storage-directory"></a>
### `storage` recebe arquivos durante a execução

`storage/app/private` e `storage/app/public` separam arquivos locais com finalidades distintas. Logs também podem ir para `storage`. O Git ignora o conteúdo. Quando há vários servidores, prefira um armazenamento compartilhado, como um serviço compatível com S3, para que um upload continue disponível após uma nova implantação.

<a name="the-tests-directory"></a>
### `tests` monta uma aplicação por teste

Em `tests/tests.go`, `tests.New` reaproveita as opções de inicialização. Cada teste ganha um banco novo, montado pelas migrations. Isso permite testar a criação de uma conta sem depender das contas da sua máquina.

<a name="adding-your-own-packages"></a>
## Quando criar um pacote próprio

Dê ao pacote o nome da atividade. Uma chamada `billing.Charge` explica melhor a intenção do que uma função genérica em `util`. Com o módulo chamado `app`, você importa `app/billing`. Um middleware de assinatura pode viver no mesmo pacote. Passe o contexto para consultar o banco, ler opções e acessar serviços.

<a name="business-logic"></a>
### Onde colocar as regras de negócio

Registrar uma compra costuma exigir mais do que ler um formulário. Extraia esse trabalho para `store.PlaceOrder` e passe os valores, o usuário e o contexto explicitamente. Assim um comando ou teste também consegue fazer a operação. Deixe o job `FulfillOrder` junto da regra que o dispara para evitar dependências circulares. Acompanhe os três trechos em ordem, da regra de compra ao job e depois ao handler que chama a regra.

```go
// store/orders.go
package store

import (
	"context"

	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/queue"

	"app/models"
)

func PlaceOrder(ctx context.Context, customer models.User, productID, quantity int) (models.Order, error) {
	order := models.Order{UserID: customer.ID, ProductID: productID, Quantity: quantity}
	err := db.Transaction(ctx, func(ctx context.Context) error {
		if err := model.Create(ctx, &order); err != nil {
			return err
		}
		_, err := queue.Dispatch(ctx, FulfillOrder{OrderID: order.ID})

		return err
	})

	return order, err
}
```

```go
// store/fulfill_order.go
package store

import "context"

type FulfillOrder struct {
	OrderID int64
}

func (j FulfillOrder) Handle(ctx context.Context) error {
	// Pack and ship the order...

	return nil
}
```

```go
// handlers/orders/orders.go
package orders

import (
	"github.com/laravel/go-framework/web"

	"app/models"
	"app/store"
)

func Store(r *web.Request) *web.Response {
	order, err := store.PlaceOrder(r, *r.User[models.User](), r.Int("product"), r.Int("quantity"))
	if err != nil {
		return web.Fail(err)
	}

	return web.Created(order)
}
```
