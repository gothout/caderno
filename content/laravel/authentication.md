<a name="introduction"></a>
## Quem está usando a aplicação

Ao entrar numa biblioteca digital, você quer ver os seus empréstimos. A autenticação identifica quem fez a requisição. O pacote `auth` sabe conferir a senha e manter uma sessão entre páginas. A aplicação precisa fornecer os formulários e escolher quais rotas exigem identificação.

[Sessão](session.md) · [Redefinição de senhas](passwords.md) · [Verificação de e-mail](verification.md) · [Login com redes sociais](social-login.md) · [Identificar uma requisição sem sessão](#authenticating-requests-without-a-session) · [Autorização](authorization.md)

<a name="setting-up"></a>
## Antes do primeiro login

Confira as três peças do projeto inicial. O model representa a conta, a migration prepara a tabela de usuários e o middleware procura a pessoa associada à sessão em cada requisição.

<a name="your-user-type"></a>
### O model User

`ID` identifica a conta. `Password` contém o hash, uma representação usada para verificar a senha. `RememberToken` participa do acesso persistente. Oculte esses dois últimos campos das respostas JSON com a tag de exclusão.

```go
package models

import "time"

type User struct {
	ID              int64      `json:"id"`
	Name            string     `json:"name"`
	Email           string     `json:"email"`
	EmailVerifiedAt *time.Time `json:"email_verified_at"`
	Password        string     `json:"-"`
	RememberToken   *string    `json:"-"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}
```

Compare a struct com as colunas que a migration cria. Um campo opcional precisa representar a ausência de valor.

```go
package migrations

import (
	"context"

	"github.com/laravel/go-framework/schema"
)

func createUsersTable(ctx context.Context) error {
	return schema.Create(ctx, "users", func(table *schema.Blueprint) {
		table.ID()
		table.String("name")
		table.String("email").Unique()
		table.Timestamp("email_verified_at").Nullable()
		table.String("password")
		table.RememberToken()
		table.Timestamps()
	})
}
```

[Introdução aos modelos](models.md) · [Hashing](hashing.md) · [Migrações](migrations.md)

<a name="the-session-middleware"></a>
### Middleware de sessão

Um `middleware` é uma função que participa do caminho da requisição até o handler. Depois que `StartSession` disponibiliza a sessão, `auth.Session` lê o identificador e carrega a conta. O campo `Username` permite usar uma coluna de login diferente do e-mail.

```go
import (
	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/config"

	"app/models"
)

Middleware: func(m *laravel.Middleware, cfg *config.Config) {
	m.Web.Append(auth.Session[models.User]{})
},
```

[Restringir quem pode entrar](#choosing-who-can-log-in) · [Autorização](authorization.md)

<a name="naming-pages"></a>
### Rotas que recebem redirecionamentos

O framework procura algumas páginas pelo nome da rota. Você pode mudar o endereço visível da tela e preservar o nome que os outros componentes usam para encontrá-la.

| Nome da rota | Destino | Quem usa |
| --- | --- | --- |
| `login` | Formulário de entrada | [Authenticate](#redirecting-guests) ao encontrar um visitante |
| `dashboard` ou `home` | Página inicial da conta | [RedirectIfAuthenticated](#pages-for-guests-only) |
| `password.reset` | Escolha de nova senha | [E-mail de redefinição](passwords.md#sending-reset-links) |
| `verification.notice` | Pedido de confirmação de e-mail | [`EnsureEmailIsVerified`](verification.md#requiring-a-verified-email) |
| `verification.verify` | Confirmação do endereço | [E-mail de confirmação](verification.md#sending-verification-links) |

```go
route.Get("/login", sessions.Create).Name("login")
```

[Rotas](routing.md#named-routes)

<a name="logging-users-in"></a>
## Fluxo de login

A página de entrada exibe o formulário. Ao enviá-lo, o navegador faz uma nova requisição. O handler valida os campos, confere a identidade e inicia a sessão. As próximas páginas podem consultar a conta sem pedir a senha outra vez.

<a name="attempting-a-login"></a>
### Validar e entrar com Attempt

`auth.Attempt` pesquisa a conta e confere a senha. Quando aceita, renova a identificação da sessão e registra o usuário. `RedirectIntended` devolve a pessoa à página que tentou abrir ou ao destino padrão.

```go
package sessions

import (
	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"
)

type Login struct {
	Email    string `json:"email"`
	Password string `json:"password"`
	Remember bool   `json:"remember"`
}

func (Login) Rules() validation.Rules {
	return validation.Rules{
		"email":    {rule.Required, rule.Email},
		"password": {rule.Required},
	}
}

func Store(r *web.Request) *web.Response {
	var form Login
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	if err := auth.Attempt(r, form.Email, form.Password, form.Remember); err != nil {
		return web.Fail(err)
	}

	return auth.RedirectIntended("/dashboard")
}
```

Em caso de falha, apresente o erro do campo de login. Uma credencial inválida pode receber HTTP 422. Em uma entrada bem-sucedida, o framework também pode atualizar um hash cujo custo mudou.

[Validação](validation.md) · [Visitantes em páginas protegidas](#redirecting-guests) · [Hashing](hashing.md#determining-if-a-password-needs-to-be-rehashed) · [Limitação de requisições](rate-limiting.md#counting-only-some-attempts)

<a name="remembering-users"></a>
### Lembrar o acesso

O formulário pode oferecer uma escolha para manter a entrada. Passe esse booleano a `Attempt`. Nesta versão, o cookie criptografado `remember_web` pode durar 400 dias e restabelecer o acesso depois do fim da sessão. Deixe a decisão explícita, principalmente em aparelhos compartilhados.

<a name="logging-in-a-user-you-already-have"></a>
### Entrar com uma conta já confirmada

Após concluir um cadastro confiável ou validar um provedor externo, a aplicação já conhece a identidade. Passe o model correspondente a `auth.Login`. O último argumento define se o acesso deve ser lembrado.

```go
package registrations

import (
	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/hash"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"

	"app/models"
)

type SignUp struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

func (SignUp) Rules() validation.Rules {
	return validation.Rules{
		"name":     {rule.Required, rule.Max(255)},
		"email":    {rule.Required, rule.Email, rule.Unique("users", "email")},
		"password": {rule.Required, rule.Min(8), rule.Max(72), rule.Confirmed},
	}
}

func Store(r *web.Request) *web.Response {
	var form SignUp
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	hashed, err := hash.Make(r, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	user := models.User{Name: form.Name, Email: form.Email, Password: hashed}
	if err := model.Create(r, &user); err != nil {
		return web.Fail(err)
	}

	if err := auth.Login(r, &user, false); err != nil {
		return web.Fail(err)
	}

	return web.RedirectRoute("dashboard")
}
```

[Hashing](hashing.md)

<a name="handling-a-failed-login-yourself"></a>
### Personalizar a decisão de login

`auth.Validate` confere as credenciais e devolve a conta encontrada ou um valor nulo. O exemplo verifica também se a conta está suspensa. Só depois de aprovar todas as condições o handler chama `auth.Login`. Registre a falha sem guardar a senha recebida.

```go
import (
	"log/slog"

	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Store(r *web.Request) *web.Response {
	var form Login
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	user, err := auth.Validate[models.User](r, form.Email, form.Password)
	if err != nil {
		return web.Fail(err)
	}
	if user == nil {
		slog.InfoContext(r, "failed login", "email", form.Email)

		return web.Invalid("email", "These credentials do not match our records.")
	}
	if user.SuspendedAt != nil {
		return web.Invalid("email", "This account has been suspended.")
	}

	if err := auth.Login(r, user, form.Remember); err != nil {
		return web.Fail(err)
	}

	return auth.RedirectIntended("/dashboard")
}
```

[Validar e entrar com Attempt](#attempting-a-login)

<a name="retrieving-the-logged-in-user"></a>
## Localizar a pessoa conectada

Um handler pode obter a conta por `r.User`. Se a rota permitir visitantes, verifique a ausência de usuário antes de acessar qualquer campo.

```go
package dashboard

import (
	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	user := r.User[models.User]()

	return inertia.Render("Dashboard", inertia.Props{"name": user.Name})
}
```

```go
package dashboard

import (
	"context"

	"github.com/laravel/go-framework/auth"

	"app/models"
)

func greeting(ctx context.Context) string {
	if user := auth.User[models.User](ctx); user != nil {
		return "Welcome back, " + user.Name
	}

	return "Welcome"
}
```

Para funções que recebem somente um contexto, use `auth.User` ou o auxiliar tipado `models.CurrentUser`. Assim uma saudação pode depender da pessoa sem precisar conhecer o formulário de login.

```go
func CurrentUser(ctx context.Context) *User {
	return auth.User[User](ctx)
}
```

```go
package jobs

import (
	"context"

	"app/models"
	"app/posts"
)

type PublishPost struct {
	Author models.User `queue:"model"`
	Post   models.Post `queue:"model"`
}

func (j PublishPost) Handle(ctx context.Context) error {
	return posts.Publish(ctx, &j.Author, &j.Post)
}
```

Nas funções de negócio, considere passar a conta explicitamente. Fica mais fácil entender de quem depende uma ação e escrever testes para pessoas diferentes.

```go
func (j PublishPost) Handle(ctx context.Context) error {
	ctx = auth.WithUser(ctx, &j.Author)

	return posts.Publish(ctx, &j.Author, &j.Post)
}
```

```html
{{with user}}
    <span>Signed in as {{.Name}}</span>
{{else}}
    <a href="{{route "login"}}">Log in</a>
{{end}}
```

[Proteger um grupo de rotas](#protecting-routes) · [Eventos](events.md) · [Filas](queues.md) · [Estrutura de diretórios](structure.md#business-logic) · [Autorização](authorization.md#checking-types-other-than-users) · [Templates](templates.md) · [Middleware](middleware.md)

<a name="protecting-routes"></a>
## Proteger um grupo de rotas

Coloque `auth.Authenticate` nas rotas que exigem sessão. Um grupo permite aplicar a mesma regra ao painel inteiro. A confirmação de que essa pessoa pode editar o registro específico ainda pertence à autorização.

```go
package routes

import (
	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/routing"

	"app/handlers/dashboard"
	"app/handlers/settings"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Get("/dashboard", dashboard.Show).Name("dashboard")
		route.Get("/settings", settings.Show)
	})
}
```

<a name="redirecting-guests"></a>
### Visitantes em páginas protegidas

Ao receber um visitante em uma página protegida, o middleware procura a rota `login`. Em uma leitura GET ele pode guardar o destino original para depois do login. Requisições JSON ou aplicações sem essa rota recebem HTTP 401. Um handler também pode sinalizar `auth.ErrUnauthenticated`.

[Rotas que recebem redirecionamentos](#naming-pages)

<a name="pages-for-guests-only"></a>
### Páginas exclusivas para visitantes

Uma pessoa já conectada normalmente não precisa abrir outra tela de login. `RedirectIfAuthenticated` procura primeiro `dashboard`, depois `home` e por fim a raiz do site.

```go
route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(route *routing.Router) {
	route.Get("/login", sessions.Create).Name("login")
	route.Post("/login", sessions.Store)
})
```

<a name="logging-out"></a>
## Sair da conta

`auth.Logout` remove os dados de sessão e renova a identificação e o token CSRF. Os cookies de acesso lembrado deixam de funcionar nos dispositivos associados. Com Inertia, avalie limpar também o histórico mantido no cliente para conteúdo privado.

```go
import (
	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/web"
)

func Destroy(r *web.Request) *web.Response {
	if err := auth.Logout(r); err != nil {
		return web.Fail(err)
	}

	inertia.ClearHistory(r)

	return web.Redirect("/")
}
```

[Inertia com React, Vue ou Svelte](inertia.md#history-encryption)

<a name="logging-out-other-devices"></a>
### Encerrar o acesso em outros dispositivos

Se alguém deixou uma sessão aberta em outro computador, confirme a senha atual. `auth.UpdatePassword` pode recalcular o hash da mesma senha e invalidar os demais acessos, mantendo o dispositivo atual conectado.

```go
import (
	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"
)

type LogoutOtherDevices struct {
	Password string `json:"password"`
}

func (LogoutOtherDevices) Rules() validation.Rules {
	return validation.Rules{"password": {rule.Required, auth.CurrentPassword}}
}

func LogoutOthers(r *web.Request) *web.Response {
	var form LogoutOtherDevices
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	if err := auth.UpdatePassword(r, form.Password); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "status", "You're logged out on your other devices.")

	return web.Back()
}
```

[Validação](validation.md#current-password)

<a name="changing-a-password"></a>
## Alterar a senha

Exija a senha atual antes de aceitar a substituição. O formulário valida o novo valor e a confirmação. `auth.UpdatePassword` calcula e armazena o novo hash. No exemplo com bcrypt, observe também o limite de tamanho.

```go
import (
	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"
)

type UpdatePassword struct {
	CurrentPassword string `json:"current_password"`
	Password        string `json:"password"`
}

func (UpdatePassword) Authorize(r *web.Request) error {
	return auth.Authenticated(r)
}

func (UpdatePassword) Rules() validation.Rules {
	return validation.Rules{
		"current_password": {rule.Required, auth.CurrentPassword},
		"password":         {rule.Required, rule.Min(8), rule.Max(72), rule.Confirmed},
	}
}

func Update(r *web.Request) *web.Response {
	var form UpdatePassword
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	if err := auth.UpdatePassword(r, form.Password); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "status", "Password updated.")

	return web.Back()
}
```

[Validação](validation.md#authorizing-the-request) · [Hashing](hashing.md#password-length)

<a name="choosing-who-can-log-in"></a>
## Restringir quem pode entrar

Uma regra para contas suspensas pode ficar no componente que recupera os usuários. `FindForLogin` participa da entrada e `Find` da recuperação posterior da conta. Pense nos dois momentos para que uma sessão antiga respeite a mesma restrição.

```go
package models

import (
	"context"

	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/model"
)

type Users struct {
	auth.ModelUsers[User]
}

func (Users) Find(ctx context.Context, id string) (*User, error) {
	user, err := model.Query[User]().WhereNull("suspended_at").Find(ctx, id)

	return auth.Found(&user, err)
}

func (Users) FindForLogin(ctx context.Context, email string) (*User, error) {
	user, err := model.Query[User]().WhereNull("suspended_at").Where("email", "=", email).First(ctx)

	return auth.Found(&user, err)
}
```

O tipo que especializa `auth.ModelUsers` é registrado nas opções da aplicação.

```go
m.Web.Append(auth.Session[models.User]{Users: models.Users{}})
```

<a name="authenticating-requests-without-a-session"></a>
## Identificar uma requisição sem sessão

Um aplicativo móvel pode enviar um token no cabeçalho `Authorization` a cada chamada. Um `request guard` é a função que verifica esse identificador e retorna o usuário correspondente. O exemplo guarda uma representação derivada do token no banco.

```go
package apitokens

import (
	"crypto/sha256"
	"encoding/hex"

	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func User(r *web.Request) (*models.User, error) {
	token := r.BearerToken()
	if token == "" {
		return nil, nil
	}
	sum := sha256.Sum256([]byte(token))

	user, err := model.Query[models.User]().Where("api_token", "=", hex.EncodeToString(sum[:])).First(r)

	return auth.Found(&user, err)
}
```

Use `auth.Via` para instalar a verificação e `Authenticate` para exigir um resultado. A ausência de identificação válida produz HTTP 401.

```go
func API(route *routing.Router, cfg *config.Config) {
	route.Middleware(auth.Via(apitokens.User)).Get("/me", users.Me)
}
```

A conta encontrada fica disponível para o restante da requisição, inclusive as verificações de permissão. O fluxo de API dispensa o cookie de sessão.

```go
func Me(r *web.Request) *web.Response {
	return web.JSON(r.User[models.User]())
}
```

<a name="testing"></a>
## Testar o login

`ActingAs` simula uma pessoa já conectada para testar o que ela pode acessar. Para testar o formulário de entrada em si, envie as credenciais ao handler e confira `AssertAuthenticatedAs`. Verifique também as respostas para um visitante e a saída com `AssertGuest`.

```go
package feature_test

import (
	"testing"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestTheDashboardGreetsTheUser(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User, func(u *models.User) { u.Name = "Taylor" })

	client.ActingAs(&user).Get("/dashboard").AssertOK().AssertSee("Taylor")
}
```

```go
import "net/url"

func TestUsersCanLogIn(t *testing.T) {
	client := tests.New(t)
	client.Create(factories.User, func(u *models.User) { u.Email = "taylor@laravel.com" })

	client.Post("/login", url.Values{"email": {"taylor@laravel.com"}, "password": {"password"}}).
		AssertRedirect("/dashboard").
		AssertAuthenticated()

	client.Get("/dashboard").AssertOK()
}
```

[Identificar uma requisição sem sessão](#authenticating-requests-without-a-session) · [Fábricas de modelos](factories.md)
