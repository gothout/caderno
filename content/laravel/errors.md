<a name="introduction"></a>
## Quando alguma coisa dá errado

Considere dois pedidos de livro. No primeiro, o identificador não existe. No segundo, o banco parou de responder. A primeira pessoa precisa saber que o livro não foi encontrado. A equipe que mantém o site precisa ser avisada da segunda falha. `web.Fail(err)` encaminha o erro à aplicação, que decide como responder e o que registrar.

<a name="debug-mode"></a>
## Detalhes em desenvolvimento

Em sua máquina, o modo de debug permite enxergar a causa do erro e a pilha de chamadas. Em produção, configure `APP_DEBUG=false`. O visitante deve receber uma mensagem útil sem ver configurações do servidor, consultas ou caminhos internos.

```ini
APP_DEBUG=true
```

<a name="returning-errors"></a>
## Como devolver uma falha

Confira `err` logo após chamar uma função que pode falhar. Se a operação indispensável não funcionou, retorne `web.Fail(err)`. Um erro inesperado normalmente vira uma resposta 500. Evite continuar usando o resultado parcial como se ele estivesse completo.

```go
package users

import (
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	users, err := model.Query[models.User]().OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(users)
}
```

<a name="adding-context"></a>
### Acrescente contexto ao erro

“Conexão recusada” não diz se você tentava enviar um recibo ou consultar o estoque. Acrescente a ação usando `fmt.Errorf` com `%w`. Assim o texto fica mais informativo e `errors.Is` ou `errors.As` ainda conseguem encontrar a causa original.

```go
users, err := model.Query[models.User]().OrderBy("name").Get(r)
if err != nil {
	return web.Fail(fmt.Errorf("listing users for the directory: %w", err))
}
```

<a name="errors-with-their-own-status"></a>
### Erros que conhecem o status

O tipo `*db.NotFoundError` consegue representar um registro inexistente com status 404. Um tipo de erro da sua aplicação também pode fornecer `StatusCode`. Desse modo, handlers diferentes podem tratar a mesma situação de forma consistente.

```go
user, err := model.FromRoute[models.User](r, "user")
if err != nil {
	return web.Fail(err) // a 404 when no user has the ID
}
```

```go
package store

import "net/http"

// ErrCouponExpired means the coupon's end date has passed.
var ErrCouponExpired = couponExpired{}

type couponExpired struct{}

func (couponExpired) Error() string   { return "This coupon has expired." }
func (couponExpired) StatusCode() int { return http.StatusUnprocessableEntity }
```

<a name="errors-that-build-their-own-response"></a>
### Erros que montam uma resposta

Quando uma regra sempre leva à mesma tela, considere um tipo que implementa `web.Responder`. Imagine um recurso que só está disponível depois de contratar um plano. A resposta pode indicar a ação necessária de acordo com o cliente.

```go
package billing

import (
	"net/http"

	"github.com/laravel/go-framework/web"
)

// ErrSubscriptionRequired sends the visitor to the plans page.
var ErrSubscriptionRequired = subscriptionRequired{}

type subscriptionRequired struct{}

func (subscriptionRequired) Error() string { return "a subscription is required" }

func (subscriptionRequired) Respond(r *web.Request) *web.Response {
	if r.ExpectsJSON() {
		return web.Abort(http.StatusPaymentRequired)
	}

	return web.RedirectRoute("billing.plans")
}
```

<a name="http-errors"></a>
## Erros HTTP explícitos

Para interromper o pedido por falta de permissão, use `web.Abort` com 403. `web.Abortf` permite compor uma mensagem. Quando uma função precisa devolver um `error` em vez de uma resposta, `web.Errorf` associa um status à falha e o handler pode encaminhá-la por `web.Fail`. Um conflito de atualização, por exemplo, pode receber 409.

```go
package posts

import (
	"net/http"

	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Destroy(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	if post.UserID != r.User[models.User]().ID {
		return web.Abort(http.StatusForbidden)
	}

	// Delete the post...

	return web.RedirectRoute("posts.index")
}
```

```go
return web.Abortf(http.StatusForbidden, "Only the author of %q may delete it.", post.Title)
```

```go
func Resolve(ctx context.Context, agent *models.User, ticket *models.Ticket) error {
	if ticket.Status == models.StatusResolved {
		return web.Errorf(http.StatusConflict, "Ticket #%d is already resolved.", ticket.ID)
	}

	// Resolve the ticket...

	return nil
}
```

```go
results, err := store.SearchPosts(r, r.String("q"))
if err != nil {
	return web.Fail(&web.Error{Status: http.StatusServiceUnavailable, Err: err})
}
```

<a name="headers"></a>
### Headers na resposta de erro

Ao responder com 503, informe o período de espera no header `Retry-After`. Chame `WithHeader` na resposta ou configure os headers do erro antes de encaminhá-lo. Revise o texto público para não expor o diagnóstico interno.

```go
return web.Abort(http.StatusServiceUnavailable).WithHeader("Retry-After", "60")
```

```go
return &web.Error{
	Status:  http.StatusTooManyRequests,
	Message: "You've already exported your data this minute. Try again shortly.",
	Header:  http.Header{"Retry-After": {"60"}},
}
```

<a name="invalid-input"></a>
## Entrada inválida

`r.Bind` e a validação podem produzir `web.InputError`. Use `web.Invalid` se a regra de negócio descobrir um problema que precisa aparecer num campo. Em uma API, a resposta 422 indica ao cliente que a entrada precisa ser corrigida.

```go
return web.Invalid("email", "That email is already registered.")
```

```json
{
    "message": "That email is already registered.",
    "errors": {
        "email": ["That email is already registered."]
    }
}
```

<a name="failures-and-expected-outcomes"></a>
## Resultado esperado ou falha?

Uma pesquisa sem livros pode devolver uma lista vazia com sucesso. Procurar um livro específico que não existe pode dar 404. Uma pane no banco merece um erro de servidor. Separar esses casos evita alarmes desnecessários e ajuda a escolher a mensagem certa.

<a name="reporting-and-carrying-on"></a>
### Como registrar uma falha e continuar

Se a tela ainda consegue mostrar os dados principais quando uma sugestão falha, use `r.Report` para registrar o problema e devolva a parte útil. Fora do handler, use `laravel.Report(ctx, err)`. Escolha esse caminho apenas quando continuar for realmente possível.

```go
if err := store.IndexPost(r, post); err != nil {
	r.Report(fmt.Errorf("indexing post %d for search: %w", post.ID, err))
}

return web.Created(post)
```

```go
package store

import (
	"context"
	"fmt"

	laravel "github.com/laravel/go-framework"

	"app/models"
)

func Publish(ctx context.Context, post *models.Post) error {
	// Publish the post...

	if err := IndexPost(ctx, post); err != nil {
		laravel.Report(ctx, fmt.Errorf("indexing post %d for search: %w", post.ID, err))
	}

	return nil
}
```

<a name="panics"></a>
### Panic

Um panic interrompe o fluxo normal da função. O framework recupera panics que ocorrem no handler ou no middleware e pode registrá-los como `*web.PanicError` com status 500. Essa recuperação depende de onde a goroutine foi iniciada. Para tarefas da aplicação, veja `r.Background`.

<a name="error-pages"></a>
## Páginas de erro

Uma API pode receber JSON com uma mensagem. No navegador, use templates em `resources/views/errors`. O arquivo `404.html` representa um status específico e `5xx.html` pode atender uma família de erros. Com Inertia, confira a opção `ErrorPage`.

```json
{
    "message": "Not Found"
}
```

<a name="customizing-the-error-handler"></a>
## Como personalizar o tratamento

Em `bootstrap/app.go`, a opção `Errors` permite separar quatro decisões. Quais falhas registrar, quais ignorar, qual resposta montar e que ajuste fazer na saída. Centralizar essas regras evita repetir lógica em cada handler.

```go
package bootstrap

import (
	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/web"
)

func Options() laravel.Options {
	return laravel.Options{
		Errors: web.Errors{
			Ignore:  ignoreError,
			Report:  reportError,
			Render:  renderError,
			Respond: finishError,
		},

		// ...
	}
}
```

<a name="reporting-errors"></a>
### Report

O padrão registra falhas de servidor e dispensa casos comuns como 404, erros HTTP intencionais sem causa e cancelamentos por desconexão. `Report` recebe o contexto e o erro. Num pedido web, o contexto permite identificar a rota. Um job ou comando pode falhar sem ter uma requisição.

```go
func reportError(ctx context.Context, err error) {
	if r, ok := ctx.(*web.Request); ok {
		// Tag the error with r.Route().Name...
	}

	// Send err to your error tracker, tagged with web.RequestID(ctx)...
}
```

```text
level=ERROR msg="charge declined" method=POST path=/orders location=/srv/app/handlers/orders/orders.go:42 request_id=6f1c0a9d2b3e4f5a8c7d9e0f1a2b3c4d
```

<a name="ignoring-errors"></a>
### Ignore

A função `Ignore` devolve verdadeiro quando aquela falha deve ficar de fora dos relatórios. Identifique o erro pelo tipo ou pela causa. Ignorar indiscriminadamente todo status 500 esconderia falhas importantes.

```go
func ignoreError(err error) bool {
	return errors.Is(err, store.ErrSearchUnavailable)
}
```

<a name="rendering-errors"></a>
### Render

`Render` permite criar uma resposta para casos específicos e devolver `nil` para usar a resposta padrão nos demais. `web.StatusOf` informa o status. Ao montar a mensagem, prefira `web.PublicMessage` para respeitar o modo de debug.

```go
import (
	"net/http"
	"strings"
)

func renderError(r *web.Request, err error) *web.Response {
	if web.StatusOf(err) == http.StatusNotFound && strings.HasPrefix(r.URL.Path, "/blog/") {
		return web.Redirect("https://blog.example.com" + strings.TrimPrefix(r.URL.Path, "/blog"))
	}

	return nil
}
```

<a name="adjusting-every-error-response"></a>
### Respond

`Respond` recebe a resposta de erro depois da renderização. Uma aplicação pode transformar um 419 em uma volta ao formulário com aviso de sessão expirada. Confira se uma API que espera JSON continua recebendo o formato combinado.

```go
func finishError(r *web.Request, res *web.Response, err error) *web.Response {
	return res.WithHeader("Cache-Control", "no-store")
}
```

<a name="keeping-input-out-of-old-input"></a>
### Campos que não devem voltar ao formulário

Por padrão, campos conhecidos de senha são excluídos da entrada anterior. Acrescente a `DontFlash` outros valores privados usados na sua aplicação. Essa lista também é importante ao redirecionar com `WithInput`.

```go
Errors: web.Errors{
	DontFlash: []string{"ssn", "card.number", "card.cvc"},
},
```

<a name="testing-errors"></a>
## Como testar as falhas

Faça o checkout falhar de propósito em um teste. `AssertError` ajuda a conferir a causa preservada. `AssertReported` verifica o que chegou ao mecanismo de relatório. Para um erro esperado de validação, `AssertNothingReported` pode confirmar que não houve alerta indevido.

```go
package feature_test

import (
	"net/http"
	"net/url"
	"testing"

	"github.com/laravel/go-framework/laraveltest"

	"app/bootstrap"
	"app/store"
	"app/tests"
)

func TestAMissingUserIsNotFound(t *testing.T) {
	client := tests.New(t)

	client.Get("/users/999").AssertNotFound()

	client.GetJSON("/api/users/999").
		AssertNotFound().
		AssertJSON(map[string]any{"message": "Not Found"})
}

func TestARegisteredEmailIsRejected(t *testing.T) {
	client := tests.New(t)

	client.PostJSON("/api/users", map[string]string{"email": "taylor@example.com"}).
		AssertInvalid("email")
}
```

```go
func TestADeclinedCardIsAPaymentError(t *testing.T) {
	client := tests.New(t)

	client.Post("/checkout", url.Values{"card": {"4000000000000002"}}).
		AssertStatus(http.StatusPaymentRequired).
		AssertError(store.ErrCardDeclined).
		AssertNothingReported()
}
```

```go
client.Attempt(jobs.PublishPost{PostID: post.ID}).AssertSucceeded()
client.AssertReported(search.ErrUnavailable)
```

```go
client.Post("/checkout", url.Values{"card": {"4000000000000002"}}).
	AssertErrorWhere(func(err *store.DeclinedError) bool { return err.Reason == "insufficient funds" }).
	AssertNotReported(store.ErrCardDeclined)
```

```go
func TestServerErrorsHideTheirDetails(t *testing.T) {
	options := bootstrap.Options()
	options.Config = laraveltest.Config()
	options.Config.App.Debug = false

	client := laraveltest.New(t, options)

	client.Get("/reports/broken").
		AssertStatus(500).
		AssertSee("Server Error").
		AssertDontSee("connection refused")
}
```
