<a name="introduction"></a>
## Quando vale criar um pacote?

Um cliente de API que funciona em qualquer programa Go pode ser importado como módulo comum. Já um painel que traz rotas, views, migrações e comandos precisa se apresentar à aplicação. A interface `laravel.Package` organiza esse registro. Vamos acompanhar um pacote que exibe frases em páginas do site.

<a name="creating-a-package"></a>
## Criar o módulo e o registro

Inicie o módulo com um caminho próprio e declare a dependência do framework. Um tipo com método `Register` que recebe `*laravel.Registrar` pode participar da inicialização. É nesse momento que o pacote apresenta seus serviços à aplicação.

O registrador permite ler ambiente e configuração, disponibilizar serviços, conectar rotas, canais e middlewares, oferecer views e arquivos, registrar migrações e adicionar tarefas, comandos, listeners e outros recursos. Registre somente o necessário.

```shell
go mod init github.com/example/inspire
go get github.com/laravel/go-framework
```

```go
// Package inspire serves inspiring quotes in a Laravel application.
package inspire

import (
	"math/rand/v2"

	laravel "github.com/laravel/go-framework"
)

// Quotes are inspiring quotes. Install them with laravel.Options.Packages.
type Quotes struct {
	all []string
}

// New returns the package.
func New() *Quotes {
	return &Quotes{}
}

// Register installs the package in an application.
func (q *Quotes) Register(app *laravel.Registrar) error {
	// Read settings, then add routes, middleware, assets, and more...

	return nil
}

// Random returns one of the quotes.
func (q *Quotes) Random() string {
	return q.all[rand.IntN(len(q.all))]
}
```

<a name="installing-a-package"></a>
## Instalar em uma aplicação

Adicione o módulo com `go get` e inclua a instância do pacote em `Packages` no arquivo `bootstrap/app.go`. A primeira etapa torna o código disponível para o Go. A segunda executa o registro durante a inicialização. Se o cliente de testes usa as mesmas opções, ele também enxerga o pacote.

```shell
go get github.com/example/inspire
```

```go
package bootstrap

import (
	"github.com/example/inspire"
	laravel "github.com/laravel/go-framework"

	"app/routes"
)

func Options() laravel.Options {
	return laravel.Options{
		Packages: []laravel.Package{inspire.New()},
		Routes:   laravel.Routes{Web: routes.Web, API: routes.API, Health: "/up"},
	}
}
```

<a name="configuration"></a>
## Ler a configuração

Crie um tipo `Config` para as opções do pacote. Em `Register`, leia os valores de `app.Env()` e defina padrões úteis. Escolha nomes que identifiquem o pacote. Com essa abordagem, um valor booleano inválido pode aparecer no diagnóstico de inicialização junto das demais opções incorretas.

```go
// Config is the package's settings.
type Config struct {
	// Header adds an X-Inspiration header to every web response.
	// INSPIRE_HEADER sets it, and it is on unless set.
	Header bool
	// Quotes are added to the built-in ones. INSPIRE_QUOTES sets them,
	// separated by |.
	Quotes []string
}

func (q *Quotes) Register(app *laravel.Registrar) error {
	env := app.Env()
	cfg := Config{
		Header: env.Bool("INSPIRE_HEADER", true),
		Quotes: strings.FieldsFunc(env.String("INSPIRE_QUOTES", ""), func(c rune) bool { return c == '|' }),
	}
	q.all = slices.Concat(builtIn, cfg.Quotes)

	// ...

	return nil
}
```

<a name="changing-a-packages-settings"></a>
### Personalização por código

Alguns ajustes, como acrescentar uma frase específica, são mais fáceis de escrever em Go. Faça o construtor receber funções de configuração. Aplique-as depois de ler o ambiente, deixando claro qual origem prevalece quando as duas definem o mesmo valor.

```go
// Quotes are inspiring quotes. Install them with laravel.Options.Packages.
type Quotes struct {
	configure []func(cfg *Config)
	all       []string
}

// New returns the package. Each configure function changes the settings
// that the package read from the environment.
func New(configure ...func(cfg *Config)) *Quotes {
	return &Quotes{configure: configure}
}
```

```go
for _, change := range q.configure {
	change(&cfg)
}
q.all = slices.Concat(builtIn, cfg.Quotes)
```

```go
quotes := inspire.New(func(cfg *inspire.Config) {
	cfg.Quotes = append(cfg.Quotes, "Ship it. - Taylor")
})
```

<a name="services"></a>
## Compartilhar um serviço

Uma rota registrada pelo pacote já pode conhecer a instância que guarda as frases. Um job, por sua vez, será reconstruído pelo worker. Registre o serviço com `app.Services` e forneça uma função `From` que consulte `laravel.ServicesOf` usando o contexto. Dessa forma, comandos e jobs encontram a mesma configuração.

```go
func (q *Quotes) Register(app *laravel.Registrar) error {
	app.Services(q)

	// ...

	return nil
}

// From returns the Quotes that ctx's application installed.
func From(ctx context.Context) *Quotes {
	return laravel.ServicesOf[*Quotes](ctx)
}
```

```go
quote := inspire.From(r).Random()
```

<a name="routes"></a>
## Registrar rotas

Use `app.Web` para páginas que participam do grupo web e `app.API` para endpoints sob `/api`. Dê às rotas nomes distintos, como `inspire.page`. Gere o endereço pelo nome para permitir mudanças de caminho. Colisões de rotas podem impedir a inicialização, indicando os locais onde elas foram registradas.

```go
func (q *Quotes) Register(app *laravel.Registrar) error {
	app.Web(func(route *routing.Router, cfg *config.Config) {
		route.Get("/inspire", q.Show).Name("inspire")
		route.Get("/inspire/page", q.Page).Name("inspire.page")
	})

	return nil
}

// Show answers GET /inspire with a random quote.
func (q *Quotes) Show(r *web.Request) *web.Response {
	return web.Text(q.Random())
}
```

<a name="broadcast-channels"></a>
### Autorizar canais privados

Se o pacote transmite alterações em faturas, confira a identidade do assinante antes de permitir a entrada no canal da fatura. Declare as regras com `app.Channels`. Evite alterar a conexão com `Via` sem coordenar com a aplicação, pois a escolha alcança os demais canais.

```go
app.Channels(func(channel *routing.Channels) {
	channel.Private("billing.invoices.{invoice}", b.AuthorizeInvoice)
})
```

<a name="middleware"></a>
## Acrescentar middleware

`app.Middleware` recebe a configuração de middlewares da aplicação. Você pode decidir se registra um comportamento depois de ler as opções do pacote. No exemplo, um cabeçalho com uma frase é opcional. A aplicação também pode usar `Remove` para retirar o middleware de um grupo.

```go
if cfg.Header {
	app.Middleware(func(m *laravel.Middleware) {
		m.Web.Append(AddInspiration{Quotes: q})
	})
}
```

<a name="views"></a>
## Distribuir views

Incorpore os arquivos HTML ao módulo e registre a pasta com `app.Views`. Um nome como `inspire::quote` indica o espaço reservado ao pacote. Dentro dos templates, você pode usar os mesmos recursos de rotas e formulários da aplicação e cadastrar funções adicionais com `app.ViewFuncs`.

Para alterar uma view, a aplicação pode publicá-la e editar a cópia em `resources/views/vendor/inspire`. Mantenha os templates pequenos para facilitar essa personalização.

```go
//go:embed views
var views embed.FS

func (q *Quotes) Register(app *laravel.Registrar) error {
	files, err := fs.Sub(views, "views")
	if err != nil {
		return err
	}
	app.Views("inspire", files)

	return nil
}
```

```html
<!-- views/quote.html -->

<link rel="stylesheet" href="{{vendorAsset "inspire" "inspire.css"}}">
<blockquote>{{.}}</blockquote>
<a href="{{route "inspire.page"}}">Another</a>
```

```go
// Page answers GET /inspire/page with a quote on a page.
func (q *Quotes) Page(r *web.Request) *web.Response {
	return web.View("inspire::quote", q.Random())
}
```

```go
app.ViewFuncs(func(ctx context.Context) template.FuncMap {
	return template.FuncMap{
		"inspireAuthor": func(name string) string { return "by " + name },
	}
})
```

<a name="assets"></a>
## Levar imagens e estilos junto do módulo

Inclua scripts, imagens e folhas de estilos com `go:embed` e apresente-os com `app.Assets`. Nos templates use `vendorAsset`. Em Go, use `view.VendorAsset`. O endereço inclui uma assinatura do conteúdo, permitindo atualizar a cópia em cache quando o arquivo muda. Uma aplicação pode substituir um recurso em `public/vendor/inspire`.

```go
//go:embed public
var public embed.FS

func (q *Quotes) Register(app *laravel.Registrar) error {
	files, err := fs.Sub(public, "public")
	if err != nil {
		return err
	}
	app.Assets("inspire", files)

	return nil
}
```

```html
<link rel="stylesheet" href="{{vendorAsset "inspire" "inspire.css"}}">
```

<a name="building-assets-with-vite"></a>
### Compilar recursos com Vite

Faça o build do painel antes de distribuir o pacote. Configure `base` com o endereço público do pacote para que as referências internas funcionem. Inclua o diretório de saída no módulo e registre-o como recurso. Confira se os arquivos necessários ao `embed` realmente acompanham a versão publicada.

```js
import { defineConfig } from 'vite';

export default defineConfig({
	base: '/vendor/dashboard/',
	publicDir: false,
	build: {
		outDir: 'dist',
		cssCodeSplit: false,
		rolldownOptions: {
			input: 'resources/js/app.js',
			output: {
				entryFileNames: 'app.js',
				assetFileNames: '[name][extname]',
				codeSplitting: false,
			},
		},
	},
});
```

```html
<link rel="stylesheet" href="{{vendorAsset "dashboard" "style.css"}}">
<script type="module" src="{{vendorAsset "dashboard" "app.js"}}"></script>
```

<a name="migrations"></a>
## Entregar alterações de banco

Organize as migrações do módulo em uma lista e registre-a com `app.Migrations`. Ao migrar, o Laravel combina as migrações do pacote com as da aplicação e ordena pelos nomes. Use um prefixo temporal que respeite as dependências das tabelas. Verifique a instalação também em um banco vazio.

```go
app.Migrations(migrations.All...)
```

<a name="seeders"></a>
### Cadastrar dados iniciais

Uma área de cobrança pode precisar dos planos básicos já cadastrados. Registre seus seeders em `app.Seeders`. Eles executam antes dos seeders da aplicação. Adote nomes identificáveis, como `billing:plans`, e documente o que a aplicação pode personalizar.

```go
app.Seeders(laravel.Seeder{Name: "billing:plans", Run: seedPlans})
```

<a name="commands"></a>
## Oferecer comandos

Disponibilize as ferramentas do pacote por `app.Commands`. O método `Run` recebe o contexto com a configuração e os recursos da aplicação. Use nomes com o prefixo do módulo, como `inspire:list`. Depois da instalação, procure o comando na listagem e teste sua ajuda.

```go
// ListQuotes lists every inspiring quote.
type ListQuotes struct {
	quotes *Quotes
}

func (*ListQuotes) Name() string        { return "inspire:list" }
func (*ListQuotes) Description() string { return "List every inspiring quote" }

func (l *ListQuotes) Run(ctx context.Context, c *console.Console) error {
	for _, quote := range l.quotes.all {
		c.Line(quote)
	}

	return nil
}
```

```go
app.Commands(&ListQuotes{quotes: q})
```

<a name="jobs-listeners-and-scheduled-tasks"></a>
## Jobs, listeners e tarefas periódicas

Para enviar uma frase diferente toda manhã, registre o tipo do job em `app.Jobs` e a programação em `app.Schedule`. O worker precisa reconhecer o tipo para reconstruir a tarefa. Se o trabalho surgir de um evento da aplicação, use `app.Listeners` para conectar a reação.

```go
// SendDailyQuote emails the quote of the day to subscribers.
type SendDailyQuote struct{}

func (SendDailyQuote) Handle(ctx context.Context) error {
	quote := From(ctx).Random()

	// Email the quote...
	_ = quote

	return nil
}

func (q *Quotes) Register(app *laravel.Registrar) error {
	app.Services(q)
	app.Jobs(SendDailyQuote{})
	app.Schedule(func(ctx context.Context, s *schedule.Schedule) {
		s.Job(SendDailyQuote{}).DailyAt("08:00")
	})

	return nil
}
```

<a name="feature-flags"></a>
## Liberar recursos aos poucos

Registre uma funcionalidade com `app.Features` e consulte seu valor nos handlers. Um prefixo do pacote ajuda a manter nomes únicos, especialmente em projetos com muitas extensões. Duas definições com o mesmo nome podem impedir a inicialização.

```go
var NewPicker = feature.Define("inspire.new_picker", func(ctx context.Context, _ feature.Global) (bool, error) {
	return false, nil
})

func (q *Quotes) Register(app *laravel.Registrar) error {
	app.Features(NewPicker)

	return nil
}
```

<a name="stores-and-drivers"></a>
## Adicionar serviços de armazenamento

Um pacote pode oferecer implementações de `cache.Store`, `session.Store`, `feature.Store`, `mail.Transport` ou `queue.Connection`. Registre cada implementação com um nome próprio. Depois disso, a aplicação consegue selecioná-la pela configuração habitual, como `CACHE_STORE`. Evite colidir com nomes nativos ou já ocupados por outra extensão.

```go
func (v *Vault) Register(app *laravel.Registrar) error {
	app.CacheStore("vault", NewCacheStore(app.Env().String("VAULT_URL", "")))

	return nil
}
```

<a name="errors"></a>
## Erros que fazem sentido para o usuário

Uma recusa de pagamento prevista pela integração pode ser representada por um erro próprio com método `StatusCode`. O exemplo devolve 402. Separe a explicação útil para a pessoa dos detalhes técnicos que devem ficar no registro da aplicação.

```go
// CardDeclined is a payment the customer's bank refused.
type CardDeclined struct{}

func (CardDeclined) Error() string { return "The card was declined." }

func (CardDeclined) StatusCode() int { return http.StatusPaymentRequired }
```

<a name="logging"></a>
## Encaminhar logs

`app.LogHandler` recebe o handler de registros que a aplicação já usa. Acrescente o seu destino preservando o envio ao handler original. `slog.NewMultiHandler` ajuda a distribuir os mesmos registros. Quando houver uma requisição, o identificador dela permite relacionar mensagens do pacote e do servidor.

```go
func (t *Tracker) Register(app *laravel.Registrar) error {
	if t.key == "" {
		return nil
	}
	app.LogHandler(func(next slog.Handler) slog.Handler {
		return slog.NewMultiHandler(next, t.Handler(slog.LevelError))
	})

	return nil
}
```

<a name="checks-at-startup"></a>
## Validar na inicialização

Se uma configuração tornar o pacote inutilizável, devolva um erro em `Register` com uma orientação clara para corrigir o valor. Considere que o registro pode acontecer em diferentes aplicações de teste. Reconstrua as coleções a partir dos valores originais para evitar que cada inicialização duplique entradas.

```go
if !cfg.Header {
	return nil
}

i := slices.IndexFunc(q.all, func(quote string) bool {
	return strings.ContainsFunc(quote, unicode.IsControl)
})
if i >= 0 {
	return fmt.Errorf("the quote %q can't be sent in a header: turn off INSPIRE_HEADER, or remove the quote", q.all[i])
}
```

<a name="testing-packages"></a>
## Testar como consumidor

Monte uma aplicação mínima com `laraveltest.New` e inclua o pacote nas opções. Defina as variáveis necessárias com `laraveltest.Env`. Teste tanto a resposta padrão quanto uma configuração alterada. Um teste executado em uma máquina limpa deve obter o mesmo resultado.

```go
package inspire_test

import (
	"testing"

	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/laraveltest"

	"github.com/example/inspire"
)

func TestTheRouteAnswersWithAQuote(t *testing.T) {
	client := laraveltest.New(t, laravel.Options{
		Packages: []laravel.Package{inspire.New()},
	})

	client.Get("/inspire").AssertOK()
}
```

```go
func TestTheHeaderTurnsOff(t *testing.T) {
	client := laraveltest.New(t, laravel.Options{
		Packages: []laravel.Package{inspire.New()},
	}, laraveltest.Env(map[string]string{"INSPIRE_HEADER": "off"}))

	client.Get("/inspire").AssertOK().AssertHeaderMissing("X-Inspiration")
}
```
