<a name="introduction"></a>
## Recuperar o acesso à conta

Quem esqueceu a senha solicita um link pelo e-mail cadastrado. O link transporta um token temporário, uma credencial que autoriza escolher outra senha. Ao concluir o processo, a aplicação invalida o acesso com a senha antiga.

[Autenticação](authentication.md)

<a name="preparing-your-application"></a>
## Preparar o ambiente

Os tokens de redefinição ficam no cache. Em uma implantação com várias instâncias, escolha um armazenamento compartilhado para o servidor que recebe o link poder consultar o token criado por outro. Confira `APP_URL` e mantenha `TrustHosts` ativo no ambiente público para limitar os endereços aceitos.

[Cache](cache.md) · [Middleware](middleware.md#trusting-hosts)

<a name="routing"></a>
## Quatro rotas

O fluxo tem duas telas e duas ações. Primeiro vêm o formulário de recuperação e o pedido de envio. Depois, a tela de nova senha e o comando que a grava. A rota `password.reset` é o destino do link. O exemplo agrupa as rotas de visitantes e limita tentativas.

```go
import (
	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/middleware"
	"github.com/laravel/go-framework/rate"
	"github.com/laravel/go-framework/routing"

	"app/handlers/passwords"
)

route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(route *routing.Router) {
	route.Get("/forgot-password", passwords.ShowForgotPassword)
	route.Post("/forgot-password", passwords.SendResetLink).
		Middleware(middleware.Throttle{Limit: rate.PerMinute(6)})
	route.Get("/reset-password/{token}", passwords.ShowResetPassword).Name("password.reset")
	route.Post("/reset-password", passwords.ResetPassword)
})
```

<a name="sending-reset-links"></a>
## Enviar o link

Valide o endereço e chame `auth.SendResetLink`. Mantenha a mensagem pública neutra para preservar a privacidade de quem tem conta. O mailer entrega a mensagem ao endereço do usuário.

```go
package passwords

import (
	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"

	"app/models"
)

type ForgotPassword struct {
	Email string `json:"email"`
}

func (ForgotPassword) Rules() validation.Rules {
	return validation.Rules{"email": {rule.Required, rule.Email}}
}

func ShowForgotPassword(r *web.Request) *web.Response {
	return inertia.Render("auth/ForgotPassword", nil)
}

func SendResetLink(r *web.Request) *web.Response {
	var form ForgotPassword
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	if err := auth.SendResetLink[models.User](r, form.Email); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "status", "If that email has an account, we've sent it a reset link.")

	return web.Back()
}
```

O token chega na rota e o e-mail vem na query string. Na versão estudada, o link expira em sessenta minutos e funciona uma única vez.

[Inertia com React, Vue ou Svelte](inertia.md#flash-data) · [E-mail](mail.md) · [Filas](queues.md)

<a name="changing-laravels-email"></a>
### Editar a mensagem do framework

Publique o template `auth::reset-password` na pasta de views da aplicação.

```shell
go run . vendor:publish auth reset-password
```

Na cópia, explique o motivo da mensagem, deixe o link `.URL` acessível e use `.Minutes` para mostrar o prazo efetivo.

```html
{{template "mail::layout" .}}

{{define "content"}}
<h1>Reset your password</h1>
<p>Someone asked to reset the password for your {{config.App.Name}} account.</p>
{{template "mail::button" (dict "Label" "Choose a new password" "URL" .URL)}}
<p>This link expires in {{.Minutes}} minutes. If you didn't ask for it, write to security@example.com.</p>
{{end}}
```

[Usar outro e-mail](#sending-your-own-email) · [E-mail](mail.md#customizing-the-layout)

<a name="sending-your-own-email"></a>
### Usar outro e-mail

`auth.SendResetLinkWith` permite montar um mailable próprio com os dados da pessoa e o link produzido pelo framework. O mecanismo do token continua sob responsabilidade do fluxo de redefinição.

```go
err := auth.SendResetLinkWith(r, form.Email, func(ctx context.Context, user *models.User, link string) error {
	return mail.To(user).Send(ctx, mails.ResetPassword{Link: link})
})
```

[E-mail](mail.md#writing-mailables)

<a name="resetting-the-password"></a>
## Salvar a nova senha

O formulário reúne endereço, token, senha nova e confirmação. `auth.ResetPassword` verifica o token e grava o hash. Um link vencido, inválido ou já usado gera erro de validação associado ao e-mail. Mostre esse erro na tela e permita solicitar outro link. A redefinição encerra os acessos anteriores.

```go
type NewPassword struct {
	Token    string `json:"token"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

func (NewPassword) Rules() validation.Rules {
	return validation.Rules{
		"token":    {rule.Required},
		"email":    {rule.Required, rule.Email},
		"password": {rule.Required, rule.Min(8), rule.Max(72), rule.Confirmed},
	}
}

func ShowResetPassword(r *web.Request) *web.Response {
	return inertia.Render("auth/ResetPassword", inertia.Props{
		"token": r.PathValue("token"),
		"email": r.Query("email"),
	})
}

func ResetPassword(r *web.Request) *web.Response {
	var form NewPassword
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	if _, err := auth.ResetPassword[models.User](r, form.Email, form.Token, form.Password); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "status", "Your password has been reset.")

	return web.RedirectRoute("login")
}
```

[Autenticação](authentication.md#changing-a-password)

<a name="logging-the-user-in-after-a-reset"></a>
### Entrar depois de redefinir

A conclusão devolve o usuário. A aplicação escolhe entre encaminhar para a página de entrada e criar uma sessão explícita com `auth.Login`. Verifique o destino final para evitar que a pessoa fique no formulário já utilizado.

```go
user, err := auth.ResetPassword[models.User](r, form.Email, form.Token, form.Password)
if err != nil {
	return web.Fail(err)
}

if err := auth.Login(r, user, false); err != nil {
	return web.Fail(err)
}

return web.RedirectRoute("dashboard")
```

<a name="checking-a-link-before-showing-the-form"></a>
### Conferir o token antes de exibir o formulário

`auth.ValidateResetToken` permite detectar um endereço vencido antes que a pessoa digite outra senha. Essa consulta deixa o token disponível para a etapa de gravação. Verifique-o novamente quando o formulário chegar.

```go
func ShowResetPassword(r *web.Request) *web.Response {
	token, email := r.PathValue("token"), r.Query("email")

	user, err := auth.ValidateResetToken[models.User](r, email, token)
	if err != nil {
		return web.Fail(err)
	}
	if user == nil {
		return inertia.Render("auth/ResetLinkExpired", nil)
	}

	return inertia.Render("auth/ResetPassword", inertia.Props{"token": token, "email": email})
}
```

<a name="testing"></a>
## Testar sem entregar mensagens

Use um `mail fake`, um substituto que registra as mensagens no teste. Solicite a recuperação, extraia o token do e-mail capturado e envie o formulário. Teste também a segunda tentativa com o mesmo endereço de redefinição. Ela deve falhar.

```go
package feature_test

import (
	"net/url"
	"strings"
	"testing"

	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/hash"
	"github.com/laravel/go-framework/mailtest"
	"github.com/laravel/go-framework/model"

	"app/models"
	"app/tests"
)

func TestUsersResetTheirPasswordFromTheEmail(t *testing.T) {
	client := tests.New(t)
	emails := mailtest.New(client)

	hashed, _ := hash.Make(client.Context(), "old-password")
	user := models.User{Name: "Taylor", Email: "taylor@laravel.com", Password: hashed}
	if err := model.Create(client.Context(), &user); err != nil {
		t.Fatal(err)
	}

	client.Post("/forgot-password", url.Values{"email": {"taylor@laravel.com"}}).AssertRedirect("/")

	sent := emails.Queued[auth.ResetPasswordEmail]()
	if len(sent) != 1 || !sent[0].HasTo("taylor@laravel.com") {
		t.Fatalf("queued %d reset emails, want one to taylor@laravel.com", len(sent))
	}
	link, _ := url.Parse(sent[0].Mailable.URL)
	token := strings.TrimPrefix(link.Path, "/reset-password/")

	client.Post("/reset-password", url.Values{
		"token":                 {token},
		"email":                 {"taylor@laravel.com"},
		"password":              {"new-password"},
		"password_confirmation": {"new-password"},
	}).AssertRedirect("/login")
}
```

[E-mail](mail.md#testing)
