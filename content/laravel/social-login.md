<a name="introduction"></a>
## Login com um provedor externo

No botão “Continuar com Google”, o navegador sai do site, confirma o acesso no provedor e retorna à aplicação. O pacote `auth/social` interpreta o perfil recebido. Você decide a qual conta local ele pertence e inicia a sessão com `auth.Login`. Mantenha as rotas no grupo web para preservar o estado da tentativa.

[Autenticação](authentication.md#logging-in-a-user-you-already-have) · [Sessão](session.md)

<a name="configuration"></a>
## Configurar o OAuth

Cadastre a aplicação no provedor escolhido. O `client ID` identifica o aplicativo. O `client secret` deve permanecer no servidor. Registre o endereço de retorno, chamado `callback`, com protocolo, host, porta e caminho iguais aos que o ambiente utiliza.

```ini
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=

MICROSOFT_CLIENT_ID=
MICROSOFT_CLIENT_SECRET=
```

Guarde as credenciais em variáveis de ambiente. Se o retorno fugir do padrão `/auth/{provider}/callback`, configure a URI correspondente.

```ini
GOOGLE_REDIRECT_URI=/login/google/callback
```

[Rotas de saída e retorno](#routing)

<a name="google"></a>
### Google

No Google Cloud, crie uma credencial de cliente OAuth do tipo aplicação web. Configure os endereços de retorno permitidos e associe o identificador e o segredo ao ambiente correto.

[console.cloud.google.com](https://console.cloud.google.com/apis/credentials)

<a name="github"></a>
### GitHub

Nas configurações de desenvolvimento da conta do GitHub, registre uma OAuth App. Confira a URL inicial e o callback. Guarde o segredo com os demais dados privados da aplicação.

<a name="microsoft"></a>
### Microsoft

No Microsoft Entra, registre a aplicação e escolha o público permitido por `MICROSOFT_TENANT`. Um tenant é a organização que administra as contas. Para contas escolares e corporativas, a informação opcional `xms_edov` ajuda o framework a reconhecer se o endereço foi confirmado.

| `MICROSOFT_TENANT` | Público permitido |
| --- | --- |
| `common` | Contas corporativas, educacionais e pessoais. É o padrão |
| `organizations` | Contas corporativas ou educacionais |
| `consumers` | Contas pessoais |
| ID do tenant | Somente a organização indicada |

[Vincular a uma conta existente](#linking-existing-accounts)

<a name="preparing-your-users-table"></a>
## Adaptar a tabela de usuários

Guarde o nome do provedor e o identificador que ele atribuiu à conta. Essa combinação deve identificar um único usuário. Pessoas cadastradas pelo provedor podem não ter uma senha local. A migration e o tipo Go precisam comportar esse caso.

```go
// database/migrations/2026_11_12_000000_add_social_login_to_users_table.go
package migrations

import (
	"context"

	"github.com/laravel/go-framework/schema"
)

func addSocialLoginToUsersTable(ctx context.Context) error {
	return schema.Alter(ctx, "users", func(table *schema.Blueprint) {
		table.String("password").Nullable().Change()
		table.String("provider").Nullable()
		table.String("provider_id").Nullable()

		table.Unique("provider", "provider_id")
	})
}
```

```go
{Name: "2026_11_12_000000_add_social_login_to_users_table", Run: addSocialLoginToUsersTable},
```

Preserve a opção de login por senha para quem já a usa. Para criar uma senha depois, o usuário pode seguir o fluxo de redefinição.

```go
// models/user.go
type User struct {
	ID              int64      `json:"id"`
	Name            string     `json:"name"`
	Email           string     `json:"email"`
	EmailVerifiedAt *time.Time `json:"email_verified_at"`
	Password        *string    `json:"-"`
	RememberToken   *string    `json:"-"`
	Provider        *string    `json:"provider"`
	ProviderID      *string    `json:"-"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}
```

[Redefinição de senhas](passwords.md)

<a name="authentication"></a>
## Da autorização à sessão

Separe a saída para o provedor do processamento da resposta. A primeira etapa inicia a tentativa. A segunda precisa conferir se aquele retorno pertence à sessão que a iniciou.

<a name="routing"></a>
### Rotas de saída e retorno

Declare as duas rotas com o parâmetro `provider` e use `RedirectIfAuthenticated` para visitantes. O handler de saída chama `social.Redirect` com o provedor reconhecido.

```go
route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(route *routing.Router) {
	route.Get("/auth/{provider}/redirect", sociallogin.Redirect)
	route.Get("/auth/{provider}/callback", sociallogin.Callback)
})
```

O nome precisa corresponder a Google, GitHub ou Microsoft nos formatos aceitos pelo pacote. Trate um caminho desconhecido como página ausente.

```go
// handlers/sociallogin/sociallogin.go
package sociallogin

import (
	"github.com/laravel/go-framework/auth/social"
	"github.com/laravel/go-framework/web"
)

func Redirect(r *web.Request) *web.Response {
	return social.Redirect(r, social.Provider(r.PathValue("provider")))
}
```

Um link HTML ou o componente de navegação do Inertia pode iniciar o fluxo.

```tsx
import { Link } from "@inertiajs/react";

<Link href="/auth/google/redirect">Continue with Google</Link>
<Link href="/auth/microsoft/redirect">Continue with Microsoft</Link>
```

[Autenticação](authentication.md#pages-for-guests-only)

<a name="logging-the-user-in"></a>
### Processar o callback

`social.User` confere o estado da tentativa e lê o perfil no provedor. Procure primeiro a combinação de provedor e identificador. Se a aplicação exigir e-mail confirmado e o endereço não atender à regra, informe o problema e retorne ao login. A sessão local começa depois da identificação válida.

```go
package sociallogin

import (
	"cmp"
	"context"
	"database/sql"
	"errors"

	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/auth/social"
	"github.com/laravel/go-framework/date"
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Callback(r *web.Request) *web.Response {
	profile, err := social.User(r, social.Provider(r.PathValue("provider")))
	if err != nil {
		return web.Fail(err)
	}

	user, err := findOrCreateUser(r, profile)
	if err != nil {
		return web.Fail(err)
	}
	if user == nil {
		inertia.Flash(r, "status", "We couldn't confirm your email address.")

		return web.Redirect("/login")
	}

	if err := auth.Login(r, user, true); err != nil {
		return web.Fail(err)
	}

	return auth.RedirectIntended("/dashboard")
}

func findOrCreateUser(ctx context.Context, profile *social.Profile) (*models.User, error) {
	provider := string(profile.Provider)

	linked, err := model.Query[models.User]().Where("provider", "=", provider).Where("provider_id", "=", profile.ID).First(ctx)
	if err == nil {
		return &linked, nil
	}
	if !errors.Is(err, sql.ErrNoRows) {
		return nil, err
	}

	email := profile.VerifiedEmail()
	if email == "" {
		return nil, nil
	}

	user, err := model.Query[models.User]().Where("email", "=", email).First(ctx)
	if errors.Is(err, sql.ErrNoRows) {
		now := date.Now(ctx)
		user = models.User{Name: cmp.Or(profile.Name, email), Email: email, EmailVerifiedAt: &now, Provider: &provider, ProviderID: &profile.ID}

		return &user, model.Create(ctx, &user)
	}
	if err != nil {
		return nil, err
	}

	if user.EmailVerifiedAt == nil {
		if err := model.Update(ctx, &user, db.Values{"password": nil, "email_verified_at": date.Now(ctx)}); err != nil {
			return nil, err
		}
	}
	if user.Provider == nil {
		if err := model.Update(ctx, &user, db.Values{"provider": provider, "provider_id": profile.ID}); err != nil {
			return nil, err
		}
	}

	return &user, nil
}
```

[Verificação de e-mail](verification.md) · [Inertia com React, Vue ou Svelte](inertia.md#flash-data)

<a name="linking-existing-accounts"></a>
### Vincular a uma conta existente

Para associar pelo e-mail, use apenas o endereço confirmado que `VerifiedEmail` devolve. O campo `profile.Email` sozinho pode conter um endereço ainda não comprovado. Se a conta local antiga também não tinha endereço confirmado, o exemplo remove a senha anterior ao estabelecer o vínculo. Essa senha poderia ter sido definida por outra pessoa.

[Redefinição de senhas](passwords.md)

<a name="when-the-user-cancels"></a>
### Cancelamento e falhas

Uma recusa na tela de consentimento produz `social.ErrDenied`. Volte ao login com uma mensagem compreensível. Um retorno que não pertence à sessão gera `social.ErrInvalidState` e HTTP 403. Uma falha do serviço externo pode resultar em `*social.ProviderError` e HTTP 502.

```go
profile, err := social.User(r, social.Provider(r.PathValue("provider")))
if errors.Is(err, social.ErrDenied) {
	return web.Redirect("/login")
}
if err != nil {
	return web.Fail(err)
}
```

<a name="access-scopes-and-optional-parameters"></a>
### Scopes e parâmetros

Um `scope` descreve uma permissão solicitada ao provedor. Peça apenas as necessárias à funcionalidade. `social.RedirectWith` permite configurar `Scopes` e parâmetros como seleção da conta.

```go
func ConnectGitHub(r *web.Request) *web.Response {
	return social.RedirectWith(r, social.GitHub, social.Options{Scopes: []string{"repo"}})
}
```

O pacote controla `state`, `scope` e `redirect_uri`. Não os duplique em `Params`, pois isso causa panic nesta versão.

```go
return social.RedirectWith(r, social.Google, social.Options{Params: url.Values{"prompt": {"select_account"}}})
```

<a name="retrieving-user-details"></a>
## Ler o perfil

Um campo pode estar vazio quando o provedor não oferece o dado. Confira a identidade pelo par de provedor e ID. O token pode conter acesso, renovação, permissões e vencimento.

| Campo | Tipo | Significado |
| --- | --- | --- |
| `Provider` | `social.Provider` | Serviço usado para entrar |
| `ID` | `string` | Identificador permanente da conta no serviço |
| `Name` | `string` | Nome completo |
| `Nickname` | `string` | Nome de usuário do GitHub |
| `Email` | `string` | Endereço informado, mesmo sem confirmação |
| `EmailVerified` | `bool` | Indica se o provedor comprovou o controle do endereço |
| `Avatar` | `string` | URL da imagem fornecida pelo Google ou GitHub |
| `Token` | `social.Token` | Credencial de acesso à API do provedor |
| `Raw` | `map[string]any` | Dados brutos enviados pelo provedor |

A serialização em JSON pode expor o token. Mantenha-o no servidor e use uma coluna criptografada se ele precisar ser recuperado depois.

```go
company, _ := profile.Raw["company"].(string)
```

[Criptografia](encryption.md#encrypting-model-columns)

<a name="restricting-logins-to-your-organization"></a>
### Limitar o acesso à organização

No Microsoft Entra, use o tenant da organização. Para Google, confira a informação `hd` devolvida no perfil. Um parâmetro enviado para sugerir o domínio na tela de login não comprova o vínculo corporativo.

```go
if profile.Provider == social.Google && profile.Raw["hd"] != "example.com" {
	return web.Abort(http.StatusForbidden)
}
```

[Microsoft](#microsoft) · [Scopes e parâmetros](#access-scopes-and-optional-parameters)

<a name="testing"></a>
## Testar o retorno do provedor

`FakeSocial` fornece um perfil simulado ao cliente de testes. Escolha valores explícitos para identificação e confirmação de e-mail. Para cenários corporativos, inclua também o domínio em `Raw`. Com `FakeSocialDenied`, confira o caminho de cancelamento sem abrir uma conta externa.

```go
package feature_test

import (
	"testing"

	"github.com/laravel/go-framework/auth/social"
	"github.com/laravel/go-framework/db"

	"app/tests"
)

func TestPeopleCanSignUpWithGoogle(t *testing.T) {
	client := tests.New(t)
	google := client.FakeSocial(social.Google, &social.Profile{ID: "google-123", Name: "Taylor Otwell", Email: "taylor@laravel.com", EmailVerified: true})

	google.Get("/auth/google/redirect").AssertRedirect("https://social.fake/google/authorize")
	google.Get("/auth/google/callback").AssertRedirect("/dashboard")

	client.Get("/dashboard").AssertOK()
	client.AssertDatabaseHas("users", db.Values{"email": "taylor@laravel.com", "provider_id": "google-123"})
}
```

```go
client.FakeSocialDenied(social.Microsoft).Get("/auth/microsoft/callback").AssertRedirect("/login")
```

[Limitar o acesso à organização](#restricting-logins-to-your-organization) · [Cancelamento e falhas](#when-the-user-cancels)
