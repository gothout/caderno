<a name="basic-routing"></a>
## Rotas básicas

Quando a pessoa abre `/greeting`, o navegador envia um pedido de leitura com o método `GET`. O roteador usa o par método e caminho para decidir qual função chamar. Comece com a função escrita dentro da rota. Quando ela crescer, passe a referência de uma função em [handlers](handlers.md). Assim você enxerga os endereços do site sem precisar ler a implementação inteira.

```go
package routes

import (
	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/routing"
	"github.com/laravel/go-framework/web"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/greeting", func(r *web.Request) *web.Response {
		return web.Text("Hello World")
	})
}
```

```go
import (
	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/routing"

	"app/handlers/users"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/users", users.Index)
	route.Post("/users", users.Store)
}
```

<a name="the-default-route-files"></a>
### Os dois arquivos de rotas

O pacote `routes` oferece as funções `Web` e `API`, registradas em `bootstrap/app.go`. Use `routes/web.go` para páginas com sessão, cookies e CSRF. Use `routes/api.go` para chamadas independentes que recebem erros em JSON. Por padrão, o framework acrescenta `/api`. A rota `/version` fica em `/api/version`. Se mudar `APIPrefix`, confira também os caminhos atendidos por CORS.

```go
package bootstrap

import (
	laravel "github.com/laravel/go-framework"

	"app/routes"
)

func Options() laravel.Options {
	return laravel.Options{
		Routes: laravel.Routes{
			Web:    routes.Web,
			API:    routes.API,
			Health: "/up",
		},
	}
}
```

```go
Routes: laravel.Routes{
	Web:       routes.Web,
	API:       routes.API,
	APIPrefix: "/api/v1",
},
```

```go
// routes/web.go
func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", welcome.Show)

	if cfg.App.Env == config.Local {
		route.Get("/previews/welcome-email", previews.WelcomeEmail)
	}
}
```

<a name="available-router-methods"></a>
### Como escolher o método HTTP

Pense em um cadastro. `Get` consulta, `Post` cria, `Put` substitui, `Patch` altera parte e `Delete` remove. Uma rota `Get` também responde a `HEAD`. `Match` aceita vários métodos e `Any` amplia o conjunto aceito. Se o método não estiver registrado para o caminho, o servidor devolve 405. Para código que já implementa `http.Handler`, veja `route.Handle`.

```go
route.Get(uri, handler)
route.Post(uri, handler)
route.Put(uri, handler)
route.Patch(uri, handler)
route.Delete(uri, handler)
route.Options(uri, handler)
```

```go
import "net/http"

route.Match([]string{http.MethodGet, http.MethodPost}, "/search", search.Show)

route.Any("/webhook", webhooks.Receive)
```

<a name="csrf-protection"></a>
### CSRF nos formulários

Quando a página envia um formulário que muda dados pelas rotas web, inclua o campo gerado por `csrfField`. Esse token ajuda o servidor a reconhecer que o envio veio de uma página da própria aplicação. Entenda o processo em [proteção contra CSRF](csrf.md).

```html
<form method="POST" action="/profile">
    {{csrfField}}

    ...
</form>
```

<a name="redirect-routes"></a>
### Redirecionamentos

Se você mudou `/posts` para `/articles`, pode manter o link antigo funcionando. `Redirect` responde com 302, indicando uma mudança temporária. `PermanentRedirect` usa 301. Um caminho com `{slug...}` pode reaproveitar a parte variável do endereço na nova localização.

```go
route.Redirect("/here", "/there")

route.PermanentRedirect("/docs", "https://docs.example.com")
```

```go
route.PermanentRedirect("/posts/{post}", "/articles/{post}")

route.PermanentRedirect("/blog/{slug...}", "https://blog.example.com/{slug...}")
```

<a name="view-and-inertia-routes"></a>
### Páginas com View ou Inertia

Uma página “Sobre” talvez não precise consultar nada. Registre diretamente uma view ou um componente Inertia. Se não houver dados extras, passe `nil` onde a função espera os dados da página.

```go
route.View("/about", "about", nil)

route.Inertia("/pricing", "Pricing")
```

<a name="listing-your-routes"></a>
### Como descobrir quais rotas existem

Use `go run . route:list` para enxergar o que realmente foi registrado. Os filtros `--path`, `--name`, `--handler`, `--method` e `--middleware` ajudam a localizar uma rota. Com `--json`, outra ferramenta pode ler o resultado.

```shell
go run . route:list
```

```shell
go run . route:list --path=api

go run . route:list --name=users --method=POST

go run . route:list --handler=photos --middleware
```

<a name="checking-your-routes"></a>
### Conflitos no cadastro

Duas rotas com nomes diferentes para o mesmo parâmetro ainda podem aceitar exatamente os mesmos pedidos. O servidor detecta conflitos, nomes repetidos e caminhos inválidos ao iniciar. Leia o arquivo e a linha indicados no erro. Um teste que monta a aplicação também verifica o registro.

```text
routing: 2 of the routes can't be registered:
routes/web.go:14: GET /users/{id}: pattern "GET /users/{id}" conflicts with pattern "GET /users/{user}": GET /users/{id} matches the same requests as GET /users/{user}
routes/web.go:21: GET /people: the name "users.index" already belongs to GET /users
```

<a name="route-parameters"></a>
## Como ler um parâmetro

Em `/users/{id}`, trocar `{id}` por 42 cria um endereço concreto. `r.PathValue` lê o trecho como texto. `r.PathInt` converte para inteiro e permite devolver um erro com `web.Fail` se o formato não servir. Experimente o mesmo caminho com um nome em vez do número.

```go
import "github.com/laravel/go-framework/web"

route.Get("/users/{user}", func(r *web.Request) *web.Response {
	return web.Text("User " + r.PathValue("user"))
})
```

```go
route.Get("/posts/{post}/comments/{comment}", comments.Show)
```

```go
func Show(r *web.Request) *web.Response {
	id, err := r.PathInt("user")
	if err != nil {
		return web.Fail(err)
	}

	// ...
}
```

<a name="optional-parameters"></a>
### Parâmetros opcionais

O ponto de interrogação marca um parâmetro opcional. Deixe esses segmentos no final. Com ano e mês opcionais, `/posts`, `/posts/2026` e `/posts/2026/11` podem compartilhar um handler. `PathValue` devolve uma string vazia para um trecho ausente.

```go
route.Get("/posts/{year?}/{month?}", posts.Archive)
```

```go
func Archive(r *web.Request) *web.Response {
	year := r.PathValue("year")
	if year == "" {
		// List the posts from every year...
	}

	// ...
}
```

<a name="wildcard-parameters"></a>
### Captura do restante do caminho

`{path...}` inclui os segmentos seguintes, mesmo com barras entre eles. Para `/files/reports/2026/summary.pdf`, o valor pode ser `reports/2026/summary.pdf`. Se for abrir arquivos, restrinja o acesso ao diretório permitido com `os.OpenInRoot`. O texto recebido pode incluir referências a pastas superiores.

```go
route.Get("/files/{path...}", files.Show)
```

<a name="restricting-parameter-values"></a>
### Restrições de formato

Com `Where`, a rota pode aceitar só números em um ID, apenas letras num nome ou formatos como UUID e ULID. Os auxiliares `Number`, `Alpha` e `AlphaNumeric` cobrem casos comuns. Quando o formato não corresponde, o roteador pode procurar outra rota.

```go
import "github.com/laravel/go-framework/routing"

route.Get("/users/{user}", users.Show).Where("user", routing.Number)
```

```go
route.Get("/categories/{category}", categories.Show).
	Where("category", routing.In("movies", "songs", "paintings"))

route.Get("/posts/{slug}", posts.Show).Where("slug", routing.Matches(`[a-z0-9-]+`))
```

```go
admin := route.Prefix("/admin").Where("id", routing.Number)

admin.Get("/users/{id}", adminusers.Show)
admin.Get("/teams/{id}", adminteams.Show)
```

<a name="models-in-route-parameters"></a>
### Do parâmetro ao model

`model.FromRoute` transforma o valor em uma consulta ao banco. O caminho `/posts/{post}` costuma usar o ID. Em `/blog/{post:slug}`, a busca usa a coluna slug, um identificador legível na URL. Ao aninhar recursos, confirme também se o registro pertence ao recurso pai.

```go
package posts

import (
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(post)
}
```

<a name="how-routes-are-matched"></a>
### Qual rota ganha?

Uma parte fixa é mais específica que um parâmetro. Por isso `/users/create` pode coexistir com `/users/{user}`. Quando dois padrões conseguem atender o mesmo caminho sem um vencedor claro, o Laravel pede que você elimine a ambiguidade.

```go
route.Get("/users/create", users.Create)
route.Get("/users/{user}", users.Show)
```

<a name="named-routes"></a>
## Rotas com nome

Dê um nome estável com `Name` e use `urls.Route` para gerar o endereço. Para enviar a pessoa a outra página, use `web.RedirectRoute`. Assim uma mudança de caminho fica concentrada no registro da rota.

```go
route.Get("/users/{user}", users.Show).Name("users.show")
```

```go
import (
	"github.com/laravel/go-framework/urls"
	"github.com/laravel/go-framework/web"
)

link, err := urls.Route(r, "users.show", "user", 7) // http://localhost/users/7

return web.RedirectRoute("users.show", "user", 7)
```

<a name="route-groups"></a>
## Agrupamento

Se todas as páginas administrativas começam com `/admin` e exigem login, declare as regras uma vez. Encadeie os métodos do roteador e use o grupo resultante para cadastrar cada página. A variável original continua disponível para as rotas públicas.

```go
import "github.com/laravel/go-framework/auth"

admin := route.Prefix("/admin").Middleware(auth.Authenticate{})

admin.Get("/", dashboard.Show)
admin.Get("/users", adminusers.Index)
```

```go
route.Prefix("/admin").Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
	route.Get("/", dashboard.Show)
	route.Get("/users", adminusers.Index)
})
```

<a name="prefixes"></a>
### Prefixo de caminho

`Prefix` acrescenta o mesmo início aos endereços do grupo. Se o prefixo for `/admin` e a rota interna for `/users`, a pessoa acessa `/admin/users`.

```go
admin := route.Prefix("/admin")

admin.Get("/users", adminusers.Index) // Answers /admin/users.
```

<a name="middleware"></a>
### Middleware compartilhado

Um grupo pode exigir autenticação e depois verificar a assinatura do cliente. Quem ainda não entrou precisa ser identificado antes da consulta ao plano. Para uma exceção pontual, use `Without` e confira se a proteção continua adequada.

```go
account := route.Middleware(auth.Authenticate{}, billing.Subscribed{})

account.Get("/invoices", invoices.Index)
```

```go
import "github.com/laravel/go-framework/middleware"

route.Without(middleware.ValidateCSRFToken{}).Post("/webhooks/stripe", webhooks.Stripe)
```

<a name="route-name-prefixes"></a>
### Prefixo de nome

Uma área pública e outra administrativa podem listar usuários. Use um prefixo com ponto, por exemplo `admin.`, para distinguir `admin.users.index` de `users.index`. O nome da rota e o caminho são propriedades independentes.

```go
admin := route.Prefix("/admin").Name("admin.")

admin.Get("/users", adminusers.Index).Name("users.index") // Named admin.users.index.
```

<a name="head-metadata"></a>
### Informações do cabeçalho da página

Com `WithHead`, a rota ou o grupo pode fornecer metadados de página, como título e descrição. Os detalhes da integração estão em [metadados](head.md).

```go
import "github.com/laravel/go-framework/head"

admin := route.Prefix("/admin").WithHead(head.Head{Robots: "noindex, nofollow"})

admin.Get("/dashboard", dashboard.Show).WithHead(head.Head{Title: "Dashboard"})
```

<a name="domain-routing"></a>
### Rotas por domínio

`Domain` permite distinguir contas pelo endereço. Diante de `acme.example.com`, o padrão `{account}.example.com` captura `acme` para `r.PathValue`. Confira se o host é permitido. Um domínio fora da configuração pode receber 400 antes de a rota executar.

```go
import (
	"github.com/laravel/go-framework/routing"
	"github.com/laravel/go-framework/web"
)

route.Domain("{account}.example.com").Group(func(route *routing.Router) {
	route.Get("/users/{user}", func(r *web.Request) *web.Response {
		account, user := r.PathValue("account"), r.PathValue("user")

		// ...
	})
})
```

<a name="resource-routes"></a>
## Rotas para um recurso

O método `Resource` organiza as ações mais comuns. Para fotos, `Index` lista e `Show` exibe uma. `Create` e `Edit` abrem formulários. `Store` recebe o cadastro por POST, `Update` altera o registro e `Destroy` remove. Tente identificar qual ação deve exibir o formulário e qual deve salvar o resultado.

```go
import (
	"github.com/laravel/go-framework/routing"

	"app/handlers/photos"
)

route.Resource("photos", routing.Resource{
	Index:   photos.Index,
	Create:  photos.Create,
	Store:   photos.Store,
	Show:    photos.Show,
	Edit:    photos.Edit,
	Update:  photos.Update,
	Destroy: photos.Destroy,
})
```

```go
route.Resource("categories", routing.Resource{
	Show:      categories.Show,
	Parameter: "slug",
})
```

<a name="nested-resources"></a>
### Recursos aninhados

Um comentário pertence a uma foto. Em `/photos/42/comments/7`, o primeiro número identifica a foto e o segundo identifica o comentário. O handler deve verificar a relação entre ambos.

```go
route.Prefix("/photos/{photo}").Name("photos.").Resource("comments", routing.Resource{
	Index: comments.Index, // GET /photos/{photo}/comments, named photos.comments.index.
	Store: comments.Store,
	Show:  comments.Show, // GET /photos/{photo}/comments/{comment}, named photos.comments.show.
})
```

```go
route.Prefix("/photos/{photo}").Name("photos.").Resource("comments", routing.Resource{
	Index: comments.Index, // GET /photos/{photo}/comments
	Store: comments.Store, // POST /photos/{photo}/comments
})

route.Resource("comments", routing.Resource{
	Show:    comments.Show,    // GET /comments/{comment}
	Update:  comments.Update,  // PUT /comments/{comment}
	Destroy: comments.Destroy, // DELETE /comments/{comment}
})
```

<a name="singleton-resources"></a>
### Um recurso por pessoa

Cada usuário tem um perfil. Com `Singleton`, os endereços podem ser `/profile` e `/profile/edit`, sem precisar de um ID extra nem de uma lista de perfis. Um avatar pode ser o recurso único dentro de um usuário.

```go
route.Singleton("profile", routing.Singleton{
	Show:   profile.Show,   // GET /profile, named profile.show.
	Edit:   profile.Edit,   // GET /profile/edit
	Update: profile.Update, // PUT or PATCH /profile
})
```

```go
route.Prefix("/users/{user}").Name("users.").Singleton("avatar", routing.Singleton{
	Show:   avatars.Show, // GET /users/{user}/avatar, named users.avatar.show.
	Update: avatars.Update,
})
```

<a name="resource-middleware"></a>
### Regras diferentes para cada ação

Você pode abrir a galeria para leitura e exigir e-mail verificado para publicar. Separe os registros das ações ou exclua um middleware de uma rota específica. Verifique a proteção de gravação mesmo se o botão estiver oculto na página.

```go
signedIn := route.Middleware(auth.Authenticate{})

signedIn.Resource("photos", routing.Resource{
	Index: photos.Index,
	Show:  photos.Show,
})

signedIn.Middleware(auth.EnsureEmailIsVerified{}).Resource("photos", routing.Resource{
	Store:   photos.Store,
	Update:  photos.Update,
	Destroy: photos.Destroy,
})
```

<a name="fallback-routes"></a>
## Fallback

Quando nenhum endereço corresponde, `Fallback` permite personalizar a resposta. Arquivos públicos ainda podem ser entregues antes dele. Mantenha o status 404 para páginas inexistentes. Um fallback também pode valer só dentro de um prefixo, como `/v2`.

```go
route.Fallback(pages.NotFound)
```

<a name="form-method-spoofing"></a>
## Métodos que o formulário HTML não envia

Formulários HTML comuns enviam GET e POST. Para editar ou apagar, envie POST com o campo `_method` indicando PUT, PATCH ou DELETE. O helper `methodField` cria esse campo no template. Mantenha o token de CSRF.

```html
<form action="/photos/7" method="POST">
    {{methodField "DELETE"}}
    {{csrfField}}

    <button>Delete photo</button>
</form>
```

<a name="accessing-the-current-route"></a>
## Como saber qual rota está ativa

`r.Route()` dá acesso às informações da rota escolhida. `r.RouteIs` compara o nome e aceita padrões. Isso permite destacar um menu em todas as páginas que começam, por exemplo, com `admin.`.

```go
current := r.Route()

current.Name    // "users.show"
current.URI     // "/users/{user}"
current.Handler // "app/handlers/users.Show"
```

```go
if r.RouteIs("admin.*") {
	// ...
}
```

<a name="request-limits"></a>
## Limites do corpo da requisição

A configuração inicial aceita 2 MiB no corpo de JSON ou formulário, 16 MiB em multipart, até mil campos e 20 arquivos. O excesso resulta em 413. Aumente `Limits` apenas na rota que precisar de espaço, como um importador. Para ajustes globais de campos e arquivos, confira `SERVER_MAX_INPUT_VARS` e `SERVER_MAX_FILE_UPLOADS`.

```go
import "github.com/laravel/go-framework/web"

route.Post("/videos", videos.Store).Limits(web.Limits{Uploads: 512 << 20})
```

<a name="timeouts"></a>
## Timeout

O prazo inicial de uma rota é de 30 segundos. Ao esgotar o tempo, a pessoa recebe 503 e o erro identifica a rota. `Timeout` ajusta o prazo para uma rota ou um grupo. Zero remove o limite. Passe o contexto para que a consulta também consiga parar.

```go
import "time"

route.Post("/reports", reports.Store).Timeout(2 * time.Minute)

exports := route.Prefix("/exports").Timeout(5 * time.Minute)
```

<a name="cors"></a>
## CORS e chamadas entre origens

Um site em `app.example.com` que chama uma API em outro domínio precisa que o navegador aceite a resposta. `HandleCORS` processa essa negociação, inclusive a consulta prévia chamada preflight. Defina caminhos, origens, métodos e headers necessários em `bootstrap/app.go`. Ao trabalhar com cookies, liste as origens autorizadas explicitamente. O servidor ainda precisa conferir quem pode acessar cada recurso.

```go
import (
	"time"

	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/middleware"
)

Middleware: func(m *laravel.Middleware, cfg *config.Config) {
	m.Replace(middleware.HandleCORS{
		Paths:            []string{"api/*"},
		AllowedOrigins:   []string{"https://app.example.com"},
		AllowCredentials: true,
		MaxAge:           time.Hour,
	})
},
```

<a name="the-health-route"></a>
## Health check

O balanceador pode fazer um GET em `/up` e esperar 200. Para usar outro endereço, defina `Health` nas opções de rotas. Esse caminho é verificado antes dos middlewares e serve para indicar que o processo iniciou.

```go
Routes: laravel.Routes{
	Web:    routes.Web,
	Health: "/up",
},
```
