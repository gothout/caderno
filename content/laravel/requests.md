<a name="introduction"></a>
## O que chegou ao servidor?

Ao cadastrar uma conta, a pessoa envia mais do que nome e e-mail. O navegador informa o caminho, o método, os headers e, dependendo da página, os cookies. `web.Request` reúne essas informações. Use a origem que combina com o dado que procura.

<a name="typed-validated-input"></a>
## Como receber e validar uma struct

Descreva os campos em uma struct com tags `json` e implemente `Rules`. A chamada `r.Validate` preenche a estrutura e aplica as regras do formulário. Se houver erro, retorne `web.Fail`. Uma API pode devolver 422 com os campos inválidos. Só prossiga para a gravação se a validação passar.

```go
package users

import (
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"
)

type NewUser struct {
	Name  string `json:"name"`
	Email string `json:"email"`
}

func (NewUser) Rules() validation.Rules {
	return validation.Rules{
		"name":  {rule.Required, rule.Max(100)},
		"email": {rule.Required, rule.Email},
	}
}

func Store(r *web.Request) *web.Response {
	var user NewUser
	if err := r.Validate(&user); err != nil {
		return web.Fail(err)
	}

	// Store the user...

	return web.RedirectRoute("users.index")
}
```

<a name="accessing-the-request"></a>
## A requisição e o Go padrão

O handler recebe `r`, que incorpora `*http.Request`. Isso permite consultar `r.Method`, `r.URL`, `r.Header` e `r.PathValue`. Se uma biblioteca precisa da requisição original, passe `r.Request`. Se ela espera um contexto, passe `r`.

```go
package users

import "github.com/laravel/go-framework/web"

func Index(r *web.Request) *web.Response {
	search := r.String("search")

	// ...
}
```

<a name="request-path-host-and-method"></a>
## Caminho, domínio e método

Para verificar a área administrativa, compare o caminho com `r.Is("admin/*")`. Para verificar o nome da rota, use `r.RouteIs`. `r.Root()` identifica a origem, enquanto `r.FullURL()` inclui o caminho e os parâmetros. `r.Hostname()` separa o domínio da porta. `r.IsSecure()` e `r.IP()` dependem da configuração correta do proxy quando a aplicação está atrás de um balanceador.

```go
import "net/http"

path := r.URL.Path // "/admin/users"

if r.Is("admin/*") {
	// ...
}

if r.Method == http.MethodPost {
	// ...
}
```

```go
import "net/url"

r.FullURLWithQuery(url.Values{"sort": {"name"}}) // "https://example.com/users?page=2&sort=name"
r.FullURLWithoutQuery("page")                    // "https://example.com/users"
```

<a name="request-headers"></a>
## Como ler headers

`r.Header.Get("User-Agent")` consulta o texto enviado pelo navegador e retorna uma string vazia quando o campo está ausente. `r.BearerToken` extrai a credencial enviada no header Authorization. Extrair o valor é só o primeiro passo. A aplicação ainda precisa validá-lo.

```go
agent := r.Header.Get("User-Agent")

token := r.BearerToken()
```

<a name="content-negotiation"></a>
## Qual formato o cliente aceita?

O header `Accept` comunica quais formatos servem para o cliente. `r.Accepts` verifica compatibilidade, `r.Prefers` escolhe entre as opções disponíveis e `r.WantsJSON` ajuda a distinguir chamadas que pedem JSON. Uma rota de API trata erros em JSON. `r.IsPrefetch` reconhece carregamentos antecipados.

```go
if r.Accepts("text/csv") {
	// Offer the CSV export...
}
```

```go
package users

import (
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	if r.Prefers("text/html", "application/json") == "application/json" {
		return web.JSON(user)
	}

	return web.View("users.show", user)
}
```

```go
if r.WantsJSON() {
	return web.JSON(user)
}
```

```go
if !r.IsPrefetch() {
	// Count the page view...
}
```

<a name="cookies"></a>
## Como ler um cookie

`r.Cookie` devolve o cookie ou um erro. Trate `http.ErrNoCookie` como ausência quando a preferência for opcional, por exemplo, um tema claro ou escuro. Com o cookie presente, leia `c.Value`. O grupo web cuida da descriptografia.

```go
theme := "light"
if c, err := r.Cookie("theme"); err == nil {
	theme = c.Value
}
```

<a name="input"></a>
## Dados de entrada

Compare o filtro escrito depois da interrogação da URL com os dados enviados por um formulário. O Laravel oferece uma leitura comum para os campos, mas também permite trabalhar com o corpo original.

<a name="retrieving-input"></a>
### Campos simples, listas e objetos

`r.All` reúne os campos da query string e do corpo. Para obter só o nome dentro de um objeto, use `r.Input("user.name")`. A mesma notação permite acessar `tags.0`. Em formulários, colchetes organizam itens como `items[0][description]`. `Only` e `Except` ajudam a selecionar campos. Ao salvar, prefira indicar explicitamente os campos permitidos.

```go
input := r.All()

name := r.Input("name")
```

```go
name := r.Input("user.name")

firstTag := r.Input("tags.0")
```

```go
items, _ := r.Input("items").([]any)
```

```go
credentials := r.Only("email", "password")

profile := r.Except("_token", "_method")
```

```go
page := r.Query("page")

author := r.Query("filter.author")
```

<a name="determining-if-input-is-present"></a>
### Presente ou preenchido?

Alguém pode enviar um campo vazio de propósito para remover uma informação. `r.Has` verifica se a chave veio no pedido. `r.Filled` verifica se ela veio preenchida. `HasAny` verifica alternativas e `Missing` detecta ausência. Teste com o campo omitido e depois com uma string vazia.

```go
if r.Has("name") {
	// ...
}

if r.Has("name", "email") {
	// ...
}
```

```go
if r.Filled("coupon") {
	// ...
}

if r.HasAny("phone", "email") {
	// ...
}

if r.Missing("newsletter") {
	// ...
}
```

<a name="typed-input-values"></a>
### Como ler números e opções

`r.Input` pode devolver valores de tipos diferentes. Para obter a quantidade de um produto, use `r.Int`. `r.Float` ajuda com decimais. `r.Bool` reconhece valores usuais de formulários, como `on`, `true` e `1`. Confira se zero tem significado próprio antes de substituí-lo por um padrão.

```go
name := r.String("name")
quantity := r.Int("quantity")
price := r.Float("price")
remember := r.Bool("remember")
```

```go
import "cmp"

perPage := cmp.Or(r.Int("per_page"), 15)
```

<a name="binding-input-to-a-struct"></a>
### Como preencher uma struct

`r.Bind` faz a conversão sem exigir uma lista de regras. Se o campo espera um número e recebe `abc`, trate o erro antes de usar a struct. Prefira `r.Validate` quando precisar conferir condições adicionais, como uma idade mínima.

```go
package users

import "github.com/laravel/go-framework/web"

type newUser struct {
	Name   string      `json:"name"`
	Email  string      `json:"email"`
	Age    int         `json:"age"`
	Roles  []string    `json:"roles"`
	Avatar *web.Upload `json:"avatar"`
}

func Store(r *web.Request) *web.Response {
	var input newUser
	if err := r.Bind(&input); err != nil {
		return web.Fail(err)
	}

	// Store the user...
}
```

```go
if input.Email == "" {
	return web.Invalid("email", "The email field is required.")
}
```

<a name="the-raw-body"></a>
### Corpo bruto e listas JSON

O conjunto de campos espera um objeto. Se a API recebe uma lista no nível mais externo do JSON, decodifique `r.Body` diretamente para um slice do tipo desejado. O pacote `encoding/json/v2` aparece no exemplo desta versão.

```go
package orders

import (
	"encoding/json/v2"
	"net/http"

	"github.com/laravel/go-framework/web"
)

type item struct {
	SKU      string `json:"sku"`
	Quantity int    `json:"quantity"`
}

func Import(r *web.Request) *web.Response {
	var items []item
	if err := json.UnmarshalRead(r.Body, &items); err != nil {
		return web.Abortf(http.StatusBadRequest, "Send the items as a JSON list.")
	}

	// Import the items...
}
```

```go
import "io"

payload, err := io.ReadAll(r.Body)
if err != nil {
	return web.Fail(err)
}

signature := r.Header.Get("Stripe-Signature")

// Verify the signature against the payload...
```

<a name="old-input"></a>
### O que a pessoa já digitou

Ao voltar de um erro de validação, um formulário pode reaproveitar os valores anteriores salvos temporariamente na sessão. Use `old` na view ou `OldInput` no código. Não reapresente senhas. Os nomes usuais de campos de senha ficam fora dessa recuperação.

```go
email, ok := r.Session().OldInput("email")
```

```go
return web.Back().WithInput(r.All())
```

<a name="files"></a>
## Arquivos enviados

Um upload chega como conteúdo multipart. O servidor guarda um arquivo temporário durante o pedido. Sua aplicação decide se aquele conteúdo pode ser aceito e onde vai permanecer.

<a name="retrieving-uploaded-files"></a>
### Um arquivo ou vários?

Configure `enctype="multipart/form-data"` no formulário. `r.File` recupera um único envio e `r.HasFile` verifica a presença. Para uma seleção múltipla, use um campo como `photos[]` e percorra o resultado de `r.Files`.

```go
import "net/http"

avatar := r.File("avatar")
if avatar == nil {
	return web.Abortf(http.StatusUnprocessableEntity, "Choose a photo to upload.")
}
```

```go
if r.HasFile("avatar") {
	// ...
}
```

```go
for _, photo := range r.Files("photos") {
	// ...
}
```

<a name="file-names-types-and-extensions"></a>
### Nome, tipo e extensão

O nome vem do navegador. Use o tipo detectado a partir dos bytes com `ContentType` e confira o tamanho. `Extension` indica a extensão derivada do conteúdo. Evite usar `Name` como caminho. Para importar um CSV, `Path` informa a localização temporária. Arquivos grandes merecem leitura em partes.

```go
avatar.Name          // "holiday photo.PNG"
avatar.Size          // 482113, in bytes
avatar.ContentType() // "image/png"
avatar.Extension()   // "png"
```

```go
import "os"

contents, err := os.ReadFile(avatar.Path())
```

<a name="keeping-uploaded-files"></a>
### Como manter o arquivo

Depois da resposta, o arquivo temporário é removido. Chame `Store` durante o pedido para salvar o conteúdo. Se a aplicação definir o nome, use `StoreAs` com um caminho controlado. Escolha um disco privado para documentos de acesso restrito.

```go
package avatars

import (
	"net/http"

	"github.com/laravel/go-framework/storage"
	"github.com/laravel/go-framework/web"
)

func Store(r *web.Request) *web.Response {
	avatar := r.File("avatar")
	if avatar == nil || avatar.ContentType() != "image/png" {
		return web.Abortf(http.StatusUnprocessableEntity, "Upload a PNG image.")
	}

	path, err := avatar.Store(r, storage.Use("public"), "avatars")
	if err != nil {
		return web.Fail(err)
	}

	// Save the path on the user...

	return web.Back().With("status", "Photo saved.")
}
```

```go
path, err := avatar.StoreAs(r, storage.Use("public"), "avatars", "profile.png")
```

<a name="input-in-middleware"></a>
## Normalização no middleware

`r.Merge` acrescenta ou atualiza valores, `r.Replace` substitui a entrada e `r.Transform` aplica uma função a campos escolhidos. Por exemplo, um middleware pode remover espaços do e-mail antes de validar. Documente esse comportamento para que o handler saiba o que vai receber.

```go
r.Merge(map[string]any{"source": "api"})

r.Replace(map[string]any{"source": "api"})
```

```go
package input

import (
	"strings"

	"github.com/laravel/go-framework/web"
)

func LowercaseEmails(r *web.Request, next web.Next) *web.Response {
	r.Transform(func(key string, value any) any {
		if email, ok := value.(string); ok && key == "email" {
			return strings.ToLower(email)
		}

		return value
	})

	return next(r)
}
```
