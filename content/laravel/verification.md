<a name="introduction"></a>
## Confirmar a posse do endereço

Digitar um e-mail no cadastro informa um endereço. Abrir o link enviado demonstra que a pessoa tem acesso àquela caixa postal. A aplicação escolhe quais páginas dependem dessa confirmação.

[Autenticação](authentication.md)

<a name="setting-up-verification"></a>
## Preparar a verificação

O model `User` guarda o endereço em `Email` e a data da confirmação em `EmailVerifiedAt`. Enquanto não houver confirmação, a data permanece nula. Configure as rotas de aviso, reenvio e verificação dentro da área autenticada. O link inclui o ID e um hash do endereço. Use limites de frequência separados para pedir outro e-mail e para abrir o link.

```go
import (
	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/middleware"
	"github.com/laravel/go-framework/rate"
	"github.com/laravel/go-framework/routing"

	"app/handlers/verification"
)

route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
	route.Get("/email/verify", verification.Notice).Name("verification.notice")

	route.Get("/email/verify/{id}/{hash}", verification.Verify).Name("verification.verify").
		Middleware(middleware.Throttle{Limit: rate.PerMinute(6), Bucket: "verification-verify"})

	route.Post("/email/verification-notification", verification.Send).
		Middleware(middleware.Throttle{Limit: rate.PerMinute(6), Bucket: "verification-resend"})
})
```

[Autenticação](authentication.md#choosing-who-can-log-in) · [Limitação de requisições](rate-limiting.md#throttling-routes)

<a name="sending-verification-links"></a>
## Enviar o link

Após o cadastro, `auth.SendVerificationLink` agenda a mensagem no mailer. O endereço vem de `MailAddress` e o envio depende de um worker da fila. Ofereça reenvio na página de aviso. A função respeita o estado já confirmado.

```go
package verification

import (
	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Notice(r *web.Request) *web.Response {
	user := r.User[models.User]()
	if user.EmailVerifiedAt != nil {
		return auth.RedirectIntended("/dashboard")
	}

	return inertia.Render("auth/VerifyEmail", inertia.Props{"email": user.Email})
}

func Send(r *web.Request) *web.Response {
	user := r.User[models.User]()
	if user.EmailVerifiedAt != nil {
		return auth.RedirectIntended("/dashboard")
	}

	if err := auth.SendVerificationLink(r, user); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "status", "We've sent you a new verification link.")

	return web.Back()
}
```

O link assinado desta versão dura sessenta minutos e perde a validade quando o endereço da conta muda.

[Inertia com React, Vue ou Svelte](inertia.md#flash-data) · [E-mail](mail.md) · [Filas](queues.md)

<a name="changing-laravels-email"></a>
### Personalizar o texto

Publique o template `auth::verify-email` na aplicação para ajustar a linguagem da mensagem.

```shell
go run . vendor:publish auth verify-email
```

Na cópia em `resources/views/vendor/auth/verify-email.html`, preserve o endereço recebido em `.URL` e mostre o prazo com `.Minutes`. Assim a informação acompanha a configuração real.

```html
{{template "mail::layout" .}}

{{define "content"}}
<h1>Welcome to {{config.App.Name}}!</h1>
<p>Confirm your email address to start your free trial.</p>
{{template "mail::button" (dict "Label" "Confirm my email" "URL" .URL)}}
<p>This link expires in {{.Minutes}} minutes.</p>
{{end}}
```

[Criar uma mensagem própria](#sending-your-own-email) · [E-mail](mail.md#customizing-the-layout)

<a name="sending-your-own-email"></a>
### Criar uma mensagem própria

`SendVerificationLinkWith` recebe uma função que constrói o e-mail a partir do usuário e do link assinado. Essa alternativa permite incluir uma saudação pelo nome. Se o link fizer parte de outra mensagem, `auth.VerificationLink` também pode gerá-lo diretamente.

```go
err := auth.SendVerificationLinkWith(r, user, func(ctx context.Context, user *models.User, link string) error {
	return mail.To(user).Send(ctx, mails.VerifyEmail{Link: link})
})
```

[E-mail](mail.md#writing-mailables)

<a name="verifying-the-email"></a>
## O que acontece ao clicar

`auth.VerifyEmail` confere a assinatura, a conta conectada e o endereço atual antes de preencher a data. Se o endereço já estiver confirmado, o fluxo pode redirecionar a pessoa normalmente.

```go
func Verify(r *web.Request) *web.Response {
	if _, err := auth.VerifyEmail[models.User](r); err != nil {
		return web.Fail(err)
	}

	return auth.RedirectIntended("/dashboard")
}
```

Em um link vencido, ofereça o caminho de reenvio. Diferencie prazo expirado, assinatura inválida e confirmação incompatível com o usuário. O exemplo usa `errors.Is` para tomar essa decisão.

```go
import (
	"errors"

	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/urls"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Verify(r *web.Request) *web.Response {
	_, err := auth.VerifyEmail[models.User](r)
	switch {
	case errors.Is(err, urls.ErrExpired), errors.Is(err, auth.ErrInvalidVerificationLink):
		inertia.Flash(r, "status", "That link no longer works. We can send you a new one.")

		return web.RedirectRoute("verification.notice")
	case err != nil:
		return web.Fail(err)
	}

	return auth.RedirectIntended("/dashboard")
}
```

[Autenticação](authentication.md#attempting-a-login) · [Geração de URLs](urls.md#responding-to-invalid-signed-routes)

<a name="requiring-a-verified-email"></a>
## Páginas que exigem confirmação

Acrescente `auth.EnsureEmailIsVerified` depois de `Authenticate`. A primeira verificação identifica a pessoa. A próxima confere o e-mail e pode encaminhar à página `verification.notice`. Quando a confirmação termina, `RedirectIntended` permite retomar a navegação.

```go
route.Middleware(auth.Authenticate{}, auth.EnsureEmailIsVerified{}).Group(func(route *routing.Router) {
	route.Get("/billing", billing.Show)
})
```

<a name="changing-the-email"></a>
## Troca de endereço

A confirmação do e-mail antigo não deve valer para um novo endereço. Atualize o e-mail e limpe `email_verified_at` na mesma alteração. Em seguida peça um link para o destino novo.

```go
package profile

import (
	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"

	"app/models"
)

type UpdateEmail struct {
	Email string `json:"email"`
}

func (UpdateEmail) Rules(r *web.Request) (validation.Rules, error) {
	return validation.Rules{
		"email": {rule.Required, rule.Email, rule.Unique("users", "email").Ignore(r.User[models.User]().ID)},
	}, nil
}

func UpdateEmailAddress(r *web.Request) *web.Response {
	var form UpdateEmail
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	user := r.User[models.User]()
	if err := model.Update(r, user, db.Values{"email": form.Email, "email_verified_at": nil}); err != nil {
		return web.Fail(err)
	}
	if err := auth.SendVerificationLink(r, user); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}
```

<a name="testing"></a>
## Testar o fluxo

A factory padrão pode criar usuários já verificados. Use `factories.Unverified` para montar o caso pendente. Entre com `ActingAs`, capture a mensagem de teste, abra o endereço e confira a data salva na conta.

```go
package feature_test

import (
	"net/url"
	"testing"

	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/mailtest"

	"app/database/factories"
	"app/tests"
)

func TestOnlyVerifiedUsersSeeBilling(t *testing.T) {
	client := tests.New(t)
	verified := client.Create(factories.User)
	unverified := client.Create(factories.User.State(factories.Unverified))

	client.ActingAs(&verified).Get("/billing").AssertOK()
	client.ActingAs(&unverified).Get("/billing").AssertRedirect("/email/verify")
}

func TestUsersVerifyTheirEmailFromTheLink(t *testing.T) {
	client := tests.New(t)
	emails := mailtest.New(client)
	user := client.Create(factories.User.State(factories.Unverified))

	client.ActingAs(&user).Post("/email/verification-notification", nil)

	sent := emails.Queued[auth.VerificationEmail]()
	if len(sent) != 1 {
		t.Fatalf("queued %d verification emails, want one", len(sent))
	}
	link, _ := url.Parse(sent[0].Mailable.URL)

	client.ActingAs(&user).Get(link.RequestURI()).AssertRedirect("/dashboard")
}
```

[Fábricas de modelos](factories.md) · [Autenticação](authentication.md#testing) · [E-mail](mail.md#testing)
