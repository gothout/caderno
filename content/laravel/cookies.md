<a name="introduction"></a>
## O que é um cookie?

Imagine escolher o tema escuro e encontrar a mesma aparência ao voltar amanhã. O servidor pode enviar um valor pequeno para o navegador guardar. Nas próximas requisições compatíveis com o domínio e o caminho, o navegador envia esse cookie de volta. No grupo web, o Laravel cuida da criptografia.

<a name="reading-cookies"></a>
## Como ler

`r.Cookie` procura um cookie pelo nome. Se o navegador ainda não o enviou, você pode receber `http.ErrNoCookie`. Trate essa situação com uma preferência inicial. `c.Value` contém o valor e `r.Cookies` permite percorrer os cookies recebidos.

```go
package settings

import "github.com/laravel/go-framework/web"

func Show(r *web.Request) *web.Response {
	theme := "light"
	if c, err := r.Cookie("theme"); err == nil {
		theme = c.Value
	}

	return web.Text("Your theme is " + theme)
}
```

<a name="sending-cookies"></a>
## Como enviar

Crie o cookie com `cookie.New` e inclua-o na resposta com `WithCookie`. A mudança viaja do servidor ao navegador. Você verá o novo valor na próxima requisição. Um middleware também pode anexar o cookie depois de chamar `next`.

```go
package settings

import (
	"github.com/laravel/go-framework/cookie"
	"github.com/laravel/go-framework/web"
)

func Update(r *web.Request) *web.Response {
	return web.Text("Saved").WithCookie(cookie.New("theme", "dark"))
}
```

```go
return web.Redirect("/settings").WithCookie(cookie.New("theme", "dark"))
```

<a name="cookie-attributes"></a>
### Prazo, domínio e acesso

`cookie.Lasting` define uma duração. Apesar do nome, `cookie.Forever` usa um prazo de 400 dias. Por padrão, os helpers criam cookies `HttpOnly`, o que impede a leitura por JavaScript. Caminho, domínio, `Secure` e `SameSite` seguem os padrões da sessão quando você não os define.

Para casos que realmente exijam `SameSite=None`, configure também `Secure` e use HTTPS. Mantenha o conteúdo curto. Um cookie acima de 4 KB pode ser ignorado pelo navegador e provocar erro nos testes ou em debug.

```go
import "time"

return web.Text("Saved").
	WithCookie(cookie.Lasting("theme", "dark", 30*24*time.Hour)).
	WithCookie(cookie.Forever("cookie_consent", "accepted"))
```

```go
import "net/http"

embed := cookie.New("embed", "1")
embed.SameSite = http.SameSiteNoneMode
embed.Secure = true

return web.Text("Saved").WithCookie(embed)
```

<a name="deleting-cookies"></a>
### Como remover

Envie o resultado de `cookie.Forget` na resposta. O navegador precisa reconhecer o mesmo nome, domínio e caminho do cookie original para remover a entrada correta.

```go
func Dismiss(r *web.Request) *web.Response {
	return web.Text("Dismissed").WithCookie(cookie.Forget("tour"))
}
```

```go
tour := cookie.Forget("tour")
tour.Path = "/admin"

return web.Text("Dismissed").WithCookie(tour)
```

<a name="cookies-and-encryption"></a>
## Como a criptografia funciona no grupo web

`EncryptCookies` prepara os valores na saída e recupera os dados na entrada. Se a pessoa alterar o cookie e a verificação falhar, a aplicação pode enxergá-lo como ausente. Leia pelo helper da requisição em vez de tentar decodificar o header por conta própria.

<a name="excluding-cookies-from-encryption"></a>
### Quando o JavaScript precisa do valor

Uma preferência visual que o JavaScript lê diretamente pode precisar de uma exceção em `EncryptCookies`. Verifique também `HttpOnly`. Reserve essa exceção a dados que podem ser lidos e alterados pelo cliente. Identidade e permissões devem continuar sendo verificadas no servidor.

```go
import (
	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/middleware"
)

Middleware: func(m *laravel.Middleware, cfg *config.Config) {
	m.Replace(middleware.EncryptCookies{Except: []string{"theme"}})
},
```

```go
theme := cookie.Forever("theme", "dark")
theme.HttpOnly = false
```

<a name="testing"></a>
## Como testar cookies

Use `WithCookie` para simular uma visita com preferência já salva. Inspecione o cookie devolvido e os atributos relevantes, depois teste a remoção com `AssertCookieMissing`. O cliente também guarda os cookies entre chamadas consecutivas.

```go
package feature_test

import (
	"testing"

	"app/tests"
)

func TestTheThemeIsRemembered(t *testing.T) {
	client := tests.New(t)

	client.Post("/settings/theme", nil).AssertCookie("theme", "dark")
	client.Get("/settings").AssertSee("Your theme is dark")

	client.WithCookie("theme", "solarized").Get("/settings").AssertSee("Your theme is solarized")

	client.Post("/tour/dismiss", nil).AssertCookieExpired("tour")
}
```
