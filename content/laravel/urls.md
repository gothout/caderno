<a name="introduction"></a>
## Endereços que acompanham o projeto

O botão do site e o link no e-mail precisam levar à mesma página. Se cada um montar o caminho por conta própria, uma mudança de endereço pode quebrar o e-mail. Use o pacote `urls` para montar o link a partir da rota registrada. Passe `r` dentro do handler ou o `ctx` da tarefa.

<a name="configuration"></a>
## De onde vêm protocolo e domínio?

Durante um acesso HTTP, o framework conhece o host e o protocolo usados na requisição. Fora dela, usa `APP_URL`. Configure o endereço público completo, incluindo HTTPS. Um link que abre no computador de desenvolvimento pode apontar para localhost no e-mail se essa variável ficar com o valor inicial.

```ini
APP_URL=https://example.com
```

<a name="urls-for-routes"></a>
## URL de uma rota nomeada

Com `urls.Route`, informe o nome e os parâmetros necessários. Trate o erro se faltar um parâmetro ou o nome estiver incorreto. Em um handler, use `web.Fail` para encaminhar a falha. Para redirecionar na própria resposta, `web.RedirectRoute` já faz a montagem.

```go
package users

import (
	"github.com/laravel/go-framework/urls"
	"github.com/laravel/go-framework/web"
)

func Store(r *web.Request) *web.Response {
	link, err := urls.Route(r, "users.show", "user", 1)
	if err != nil {
		return web.Fail(err)
	}

	// link is "http://example.com/users/1"

	return web.Created(map[string]string{"url": link})
}
```

<a name="route-parameters"></a>
### Como preencher os parâmetros

Informe pares de nome e valor ou use `urls.Params`. Compare uma rota de arquivo com caminho variável e uma de arquivo histórico com ano opcional. Um parâmetro opcional pode ficar de fora. Quando o caminho captura várias partes, use o nome definido antes das reticências.

```go
urls.Route(r, "home")                                   // "http://example.com"
urls.Route(r, "users.show", "user", 1)                  // "http://example.com/users/1"
urls.Route(r, "comments.show", "post", 1, "comment", 2) // "http://example.com/posts/1/comments/2"
urls.Route(r, "users.index", "page", 2)                 // "http://example.com/users?page=2"
urls.Route(r, "users.show", "user", 1, "tab", "posts")  // "http://example.com/users/1?tab=posts"
```

```go
params := urls.Params{"page": 2}
if search != "" {
	params["search"] = search
}

link, err := urls.Route(r, "users.index", params)
```

```go
urls.Route(r, "archive")               // "http://example.com/archive"
urls.Route(r, "archive", "year", 2026) // "http://example.com/archive/2026"
```

```go
urls.Route(r, "files.show", "path", "reports/2026/q3.pdf") // "http://example.com/files/reports/2026/q3.pdf"
```

<a name="domain-parameters"></a>
### Subdomínios variáveis

Para uma conta em `{account}.example.com`, o nome da conta também é parâmetro da rota. Preencha o subdomínio e o identificador do usuário. Você pode gerar um link para outra conta sem depender do domínio da página atual.

```go
urls.Route(r, "users.show", "account", "acme", "user", 1) // "http://acme.example.com/users/1"
```

<a name="parameter-values"></a>
### O valor que entra no endereço

O Laravel formata parâmetros conforme `fmt.Sprint`. Um número ou UUID pode entrar diretamente. Quando sua struct representa um post inteiro, forneça o campo que identifica o registro, por exemplo `post.ID`. Confira como o método `String` influencia objetos personalizados.

```go
urls.Route(r, "posts.show", "post", post.ID) // "http://example.com/posts/7"
```

<a name="urls-for-paths"></a>
## URLs sem rota nomeada

Uma imagem em `public` pode existir sem aparecer na lista de rotas. `urls.To` monta uma URL a partir do caminho. É útil para anexar ao e-mail uma referência pública ao logotipo. Um endereço absoluto fornecido diretamente já tem esquema e domínio.

```go
urls.To(r, "/images/logo.png") // "http://example.com/images/logo.png"
```

```go
marketing := &urls.Generator{Root: "https://laravel.com"}

marketing.To("/pricing") // "https://laravel.com/pricing"
```

<a name="package-assets"></a>
### Assets de pacotes

Um pacote pode distribuir CSS, scripts e imagens. `view.VendorAsset` localiza esses arquivos sem obrigar quem usa o pacote a decorar a estrutura de instalação. Confira `APP_URL` ao gerar endereços de recursos fora do navegador.

```go
view.VendorAsset(r, "inspire", "inspire.css") // "http://example.com/vendor/inspire/inspire.css?id=34b6aba934cd2bfe"
```

<a name="urls-outside-a-request"></a>
## Links dentro de um job

Um worker encarregado de enviar um e-mail não recebeu a visita pelo navegador. Passe o contexto do job e confira se `APP_URL` representa o endereço que o destinatário consegue abrir.

```go
package commands

import (
	"context"

	"github.com/laravel/go-framework/console"
	"github.com/laravel/go-framework/date"
	"github.com/laravel/go-framework/urls"
)

// ReportLink prints a signed link to this month's report.
type ReportLink struct{}

func (ReportLink) Name() string        { return "reports:link" }
func (ReportLink) Description() string { return "Print a link to this month's report" }

func (ReportLink) Run(ctx context.Context, c *console.Console) error {
	link, err := urls.SignedRoute(ctx, "reports.show", "month", date.Now(ctx).Format("2006-01"))
	if err != nil {
		return err
	}

	c.Line(link)

	return nil
}
```

<a name="the-current-url"></a>
## Endereço da página atual

`r.Root` entrega a origem e `r.FullURL` considera o caminho e os parâmetros. Para mudar um filtro sem apagar os demais, use `r.FullURLWithQuery`. Para remover uma opção, use `r.FullURLWithoutQuery`. É uma forma prática de montar um botão para limpar somente o filtro de autor.

```go
// For a request to http://example.com/posts?page=2&sort=new

r.Root()    // "http://example.com"
r.FullURL() // "http://example.com/posts?page=2&sort=new"

r.FullURLWithQuery(url.Values{"page": {"3"}}) // "http://example.com/posts?page=3&sort=new"
r.FullURLWithoutQuery("page")                 // "http://example.com/posts?sort=new"
```

<a name="signed-urls"></a>
## Links assinados

Um link de cancelamento de assinatura pode precisar funcionar sem login. `urls.SignedRoute` inclui uma assinatura para verificar se o endereço foi alterado. `TemporarySignedRoute` permite limitar a duração e `TemporarySignedRouteUntil` recebe o limite de validade. Existem opções equivalentes para URLs sem nome de rota. A assinatura protege a integridade do endereço. Quem recebe o link consegue ler seus parâmetros.

```go
link, err := urls.SignedRoute(r, "unsubscribe", "user", 1)

// "http://example.com/unsubscribe/1?signature=6f1e..."
```

```go
import "time"

link, err := urls.TemporarySignedRoute(r, "invoices.download", 30*time.Minute, "invoice", 7)

// "http://example.com/invoices/7/download?expires=1794268800&signature=9b3c..."
```

```go
link, err := urls.TemporarySignedRouteUntil(r, "invoices.pay", invoice.DueAt, "invoice", invoice.ID)
```

<a name="validating-signed-route-requests"></a>
### Como validar a assinatura

Associe `ValidateSignature` à rota. A ausência de assinatura, uma alteração indevida ou o vencimento resultam em 403. Se a plataforma de e-mail acrescenta `utm_source`, você pode ignorar essa chave com `Ignore` ou `APP_SIGNED_URL_IGNORE`. Parâmetros ignorados podem mudar livremente, então não os use para decidir quem tem permissão. `r.HasValidSignature` permite verificar o resultado no próprio código.

```go
package routes

import (
	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/middleware"
	"github.com/laravel/go-framework/routing"

	"app/handlers/newsletter"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Middleware(middleware.ValidateSignature{}).
		Get("/unsubscribe/{user}", newsletter.Unsubscribe).
		Name("unsubscribe")
}
```

```go
route.Middleware(middleware.ValidateSignature{Ignore: []string{"utm_source", "utm_medium"}}).
	Get("/unsubscribe/{user}", newsletter.Unsubscribe).
	Name("unsubscribe")
```

```ini
APP_SIGNED_URL_IGNORE=utm_source,utm_medium,fbclid
```

```go
if !r.HasValidSignature() {
	return web.Abort(http.StatusForbidden)
}
```

<a name="responding-to-invalid-signed-routes"></a>
### Link vencido ou alterado?

Use `errors.Is` para distinguir `urls.ErrExpired` de `urls.ErrInvalidSignature`. Um link vencido pode levar a uma tela que oferece novo envio. Configure a resposta no tratamento de erros para manter o mesmo comportamento em todas as rotas assinadas.

```go
package bootstrap

import (
	"errors"

	"github.com/laravel/go-framework/urls"
	"github.com/laravel/go-framework/web"
)

func renderError(r *web.Request, err error) *web.Response {
	if errors.Is(err, urls.ErrExpired) {
		return web.RedirectRoute("links.expired")
	}

	return nil
}
```

<a name="testing"></a>
## Como testar

Crie o link com `client.Context()`. Verifique o acesso original, altere um identificador e espere 403. Para um link temporário, avance o relógio de teste além do prazo e tente de novo. São três situações diferentes, embora usem a mesma rota.

```go
package feature_test

import (
	"strings"
	"testing"

	"github.com/laravel/go-framework/urls"

	"app/tests"
)

func TestUnsubscribeLinksAreSigned(t *testing.T) {
	client := tests.New(t)

	link, err := urls.SignedRoute(client.Context(), "unsubscribe", "user", 1)
	if err != nil {
		t.Fatal(err)
	}

	client.Get(link).AssertOK()
	client.Get(strings.Replace(link, "/unsubscribe/1", "/unsubscribe/2", 1)).AssertForbidden()
}
```

```go
link, err := urls.TemporarySignedRoute(client.Context(), "invitations.accept", 24*time.Hour, "event", 7)
if err != nil {
	t.Fatal(err)
}

client.Get(link).AssertOK()
client.Travel(25 * time.Hour).Get(link).AssertForbidden()
```
