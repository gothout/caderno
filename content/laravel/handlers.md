<a name="introduction"></a>
## Quem atende a requisição?

Uma rota diz qual função deve rodar. O handler é essa função. Imagine uma lista de posts. A rota escolhe `posts.Index`, a função consulta os posts e decide a resposta. Agrupar esses handlers em `handlers/posts` facilita achar o código da mesma área.

<a name="writing-handlers"></a>
## Como escrever um handler

Antes de começar, descreva em uma frase a entrada e a saída. “Recebo o identificador de um post e devolvo os dados ou um erro.” A tarefa da função fica visível na assinatura e no nome.

<a name="basic-handlers"></a>
### Entrada, consulta e resposta

A assinatura `func(r *web.Request) *web.Response` informa que o handler recebe uma requisição e retorna uma resposta. Você continua com acesso ao `*http.Request` do Go por meio de `r.Header` e `r.URL`. Para exibir o post de número 42, o handler lê o parâmetro, chama `model.FromRoute` e trata o erro antes de montar a resposta. Compare a leitura com a ação de atualização no exemplo.

```go
// handlers/posts/posts.go
package posts

import (
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"

	"app/models"
)

type UpdatePost struct {
	Title string `json:"title"`
}

func (UpdatePost) Rules() validation.Rules {
	return validation.Rules{
		"title": {rule.Required, rule.Max(255)},
	}
}

func Index(r *web.Request) *web.Response {
	posts, err := model.Query[models.Post]().Latest("created_at").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(posts)
}

func Show(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(post)
}

func Update(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	var form UpdatePost
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	if err := model.Update(r, &post, db.Values{"title": form.Title}); err != nil {
		return web.Fail(err)
	}

	return web.RedirectRoute("posts.show", "post", post.ID)
}
```

<a name="handlers-and-routes"></a>
### Como ligar o handler à rota

Em `routes/web.go`, registre a função pelo nome, sem executá-la. Os parênteses de uma chamada imediata fariam o trabalho na hora errada. `posts.Show` deve rodar quando chegar a visita. Em ações de escrita, considere o middleware `auth.Authenticate`. Use `route.Resource` se o conjunto seguir a convenção de cadastro, consulta, edição e remoção.

```go
// routes/web.go
package routes

import (
	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/routing"

	"app/handlers/posts"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/posts", posts.Index).Name("posts.index")
	route.Get("/posts/{post}", posts.Show).Name("posts.show")
	route.Put("/posts/{post}", posts.Update).Name("posts.update")
}
```

```go
import "github.com/laravel/go-framework/auth"

route.Put("/posts/{post}", posts.Update).Middleware(auth.Authenticate{})
```

<a name="returning-errors"></a>
### Quando a função falha

`web.Fail(err)` entrega o erro ao tratamento central. Um registro ausente pode gerar 404 e uma falha inesperada, 500. Se você já sabe o status que deseja devolver, use `web.Abort` ou `web.Abortf`. Termine a função com `return` para evitar executar o restante do fluxo.

```go
import (
	"net/http"

	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	if post.PublishedAt == nil {
		return web.Abort(http.StatusNotFound)
	}

	return web.JSON(post)
}
```

<a name="handlers-with-dependencies"></a>
## Dependências do handler

Um cliente de pagamentos pode atender várias requisições. Monte-o em `services.New` e obtenha-o por `services.From(r)`. Se uma regra também precisa funcionar em um job, mova-a para uma função que recebe `ctx context.Context`. Leia o usuário autenticado no handler e passe à regra só o que ela precisa.

```go
// handlers/invoices/invoices.go
package invoices

import (
	"github.com/laravel/go-framework/web"

	"app/services"
)

func Index(r *web.Request) *web.Response {
	invoices, err := services.From(r).Billing.Invoices(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(invoices)
}
```

<a name="standard-handlers"></a>
## Integração com `net/http`

Se uma biblioteca já fornece um `http.Handler`, registre-o com `route.Handle`. Você ainda pode aplicar middlewares da aplicação. Pense no método aceito pelo serviço, como o POST exigido por um webhook. No sentido inverso, a própria aplicação criada por `laravel.New` pode ocupar o lugar de handler de um `http.Server`.

```go
import (
	"github.com/prometheus/client_golang/prometheus/promhttp"

	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/routing"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Handle("/metrics", promhttp.Handler())
}
```

```go
route.Handle("POST /webhooks/stripe", webhook)
```
