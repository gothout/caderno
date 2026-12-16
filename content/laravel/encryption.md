<a name="introduction"></a>
## Quando o segredo precisa voltar a ser lido

Uma aplicação que usa um token para chamar outro serviço precisa recuperar o valor original. A criptografia permite essa recuperação com uma chave. O pacote `crypt` protege os dados e confere a integridade antes de devolver o conteúdo. Para conferir senhas, use hashing.

[Cookies](cookies.md#cookies-and-encryption)

<a name="configuration"></a>
## Chave e algoritmo

`APP_KEY` é o segredo da aplicação. Gere uma chave para cada ambiente e mantenha-a fora do repositório. O padrão desta versão é AES-256-CBC. A configuração `APP_CIPHER` também aceita as variantes AES-128-CBC, AES-128-GCM e AES-256-GCM. Defina o algoritmo antes de gerar a chave. A troca posterior pode impedir a leitura dos registros antigos.

```shell
go run . key:generate
```

[Instalação](installation.md) · [Geração de URLs](urls.md#signed-urls)

<a name="rotating-your-encryption-key"></a>
### Rotação de chaves

Ao substituir a chave, pense nos cookies, links assinados e colunas criptografadas antes da mudança. Para uma rotação planejada, liste as chaves antigas ainda válidas em `APP_PREVIOUS_KEYS`. Os valores do exemplo são fictícios e não devem ser usados em sua aplicação.

```ini
APP_KEY=base64:J63qRTDLub5NuZvP+kb8YIorGS6qFYHKVo6u7179stY=
APP_PREVIOUS_KEYS=base64:2nLsGFGzyoae2ax3EF2Lyq/hH6QghBGLIq5uL+Gp8/w=
```

A chave atual protege novas gravações. Na leitura, o framework pode recorrer às anteriores. `key:generate --force` substitui uma chave existente. Confira a estratégia de recuperação antes de executar essa operação.

```shell
go run . key:generate --force
```

[Migrar os registros para outra chave](#re-encrypting-columns)

<a name="encrypting-model-columns"></a>
## Criptografar campos do model

Um token salvo em `crypt.Encrypted[string]` é protegido durante a escrita e recuperado ao carregar o model. Reserve espaço para um texto maior que o original. Um ponteiro representa a ausência de token. A tag `json:"-"` impede que o valor carregado entre na resposta pública.

```go
package models

import (
	"time"

	"github.com/laravel/go-framework/crypt"
)

type User struct {
	ID          int64                    `json:"id"`
	Name        string                   `json:"name"`
	Email       string                   `json:"email"`
	GitHubToken *crypt.Encrypted[string] `json:"-" db:"github_token"`
	CreatedAt   time.Time                `json:"created_at"`
	UpdatedAt   time.Time                `json:"updated_at"`
}
```

O formulário fornece o valor ao model e o banco guarda o conteúdo cifrado.

```go
package settings

import (
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"

	"app/models"
)

type GitHubToken struct {
	Token string `json:"token"`
}

func (GitHubToken) Rules() validation.Rules {
	return validation.Rules{"token": {rule.Required}}
}

func StoreGitHubToken(r *web.Request) *web.Response {
	var form GitHubToken
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	user := r.User[models.User]()
	if err := model.Update(r, user, db.Values{"github_token": form.Token}); err != nil {
		return web.Fail(err)
	}

	return web.Redirect("/settings")
}
```

Ao chamar o serviço correspondente, o código acessa `Value`. Evite registrar esse conteúdo em logs.

```go
import "github.com/laravel/go-framework/httpclient"

func Repositories(r *web.Request) *web.Response {
	user := r.User[models.User]()
	if user.GitHubToken == nil {
		return web.Redirect("/settings")
	}

	res, err := httpclient.Token(user.GitHubToken.Value).Get(r, "https://api.github.com/user/repos")
	if err != nil {
		return web.Fail(err)
	}

	return web.Text(res.Text())
}
```

[Introdução aos modelos](models.md) · [Hashing](hashing.md#storing-hashes) · [Cliente HTTP](http-client.md)

<a name="encrypted-lists-and-structs"></a>
### Listas e structs

`crypt.Encrypted` também aceita uma estrutura, lista ou mapa. A representação JSON é criptografada como uma unidade. Para ler o conjunto de códigos de recuperação, acesse o campo `Value` do model carregado.

```go
RecoveryCodes *crypt.Encrypted[[]string] `json:"-"`
```

<a name="querying-encrypted-columns"></a>
### Como consultar sem revelar o segredo

Duas gravações do mesmo texto podem produzir conteúdos cifrados diferentes. Por isso, comparar a coluna criptografada ao texto original não localiza a linha. Ainda é possível verificar valores nulos. Quando precisar localizar uma chave de API pelo valor recebido, use uma representação derivada própria para a busca.

[Autenticação](authentication.md#authenticating-requests-without-a-session)

<a name="re-encrypting-columns"></a>
### Migrar os registros para outra chave

Uma rotação muda a chave usada nas próximas gravações. Os dados antigos permanecem protegidos pela chave anterior. `UsesPreviousKey` permite identificar o que ainda depende dela. Regrave esses registros em lotes e confira a migração antes de remover a chave antiga.

```go
users := model.Query[models.User]().WhereNotNull("github_token")

for user, err := range users.LazyByID(ctx, 100) {
	if err != nil {
		return err
	}
	if !user.GitHubToken.UsesPreviousKey() {
		continue
	}

	if err := model.Update(ctx, &user, db.Values{"github_token": user.GitHubToken}); err != nil {
		return err
	}
}
```

[Rotação de chaves](#rotating-your-encryption-key) · [Console](console.md)

<a name="using-the-encrypter"></a>
## Usar o pacote crypt diretamente

Um convite pode transportar dados que não estão em um model. O pacote aceita a requisição ou outro contexto da aplicação para acessar a configuração de criptografia.

[Criptografar campos do model](#encrypting-model-columns)

<a name="encrypting-a-value"></a>
### Proteger uma string

`crypt.EncryptString` recebe o texto e devolve um conteúdo cifrado ou um erro. No exemplo, o convite transporta o endereço sem expô-lo diretamente. Se a chave da aplicação estiver ausente ou for incompatível, trate o erro antes de criar o link.

```go
package invitations

import (
	"net/url"

	"github.com/laravel/go-framework/crypt"
	"github.com/laravel/go-framework/urls"
	"github.com/laravel/go-framework/web"

	"app/store"
)

func Store(r *web.Request) *web.Response {
	email := r.String("email")

	invitation, err := crypt.EncryptString(r, email)
	if err != nil {
		return web.Fail(err)
	}

	link := urls.To(r, "/invitations/accept?"+url.Values{"invitation": {invitation}}.Encode())
	if err := store.SendInvitation(r, email, link); err != nil {
		return web.Fail(err)
	}

	return web.Back().With("status", "Invitation sent.")
}
```

<a name="decrypting-a-value"></a>
### Recuperar a string

`crypt.DecryptString` devolve o valor original quando o conteúdo passa pelas verificações. Um convite alterado, uma chave indisponível ou um valor de outra aplicação podem causar erro. Interrompa o processamento nesse caso.

```go
import "net/http"

func Accept(r *web.Request) *web.Response {
	email, err := crypt.DecryptString(r, r.Query("invitation"))
	if err != nil {
		return web.Abortf(http.StatusForbidden, "This invitation is not valid.")
	}

	r.Session().Put("invitation.email", email)

	return web.Redirect("/register")
}
```

[Geração de URLs](urls.md#signed-urls)

<a name="encrypting-other-types"></a>
### Criptografar outros tipos

Para transportar endereço e papel de acesso juntos, reúna-os em uma struct. `crypt.Encrypt` protege a representação desse valor.

```go
type Invitation struct {
	Email string `json:"email"`
	Role  string `json:"role"`
}

invitation, err := crypt.Encrypt(r, Invitation{Email: r.String("email"), Role: "editor"})
if err != nil {
	return web.Fail(err)
}
```

Na outra ponta, `crypt.Decrypt` precisa de um destino compatível. Ainda cabe à aplicação decidir se o convite permanece válido e se a ação é permitida.

```go
import "net/http"

var invitation Invitation
if err := crypt.Decrypt(r, r.Query("invitation"), &invitation); err != nil {
	return web.Abortf(http.StatusForbidden, "This invitation is not valid.")
}
```

<a name="testing"></a>
## Comprovar a proteção nos testes

O cliente de testes usa uma chave aleatória. Leia a coluna com SQL em uma string para observar exatamente o que foi salvo. Depois recupere o valor com `client.Context()` e confira se corresponde à entrada. Ler apenas pelo model esconderia essa diferença.

```go
package feature_test

import (
	"net/url"
	"testing"

	"github.com/laravel/go-framework/crypt"
	"github.com/laravel/go-framework/db"

	"app/database/factories"
	"app/tests"
)

func TestTheGitHubTokenIsStoredEncrypted(t *testing.T) {
	client := tests.New(t)
	ctx := client.Context()
	user := client.Create(factories.User)

	client.ActingAs(&user).Post("/settings/github-token", url.Values{"token": {"ghp_secret"}}).AssertRedirect("/settings")

	var stored string
	if err := db.SelectOne(ctx, &stored, "select github_token from users where id = ?", user.ID); err != nil {
		t.Fatal(err)
	}

	token, err := crypt.DecryptString(ctx, stored)
	if err != nil || token != "ghp_secret" || stored == "ghp_secret" {
		t.Errorf("the column holds %q, which decrypts to %q, %v", stored, token, err)
	}
}
```

[Testes](testing.md#configuring-your-tests) · [Criptografar campos do model](#encrypting-model-columns)
