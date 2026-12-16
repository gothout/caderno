<a name="introduction"></a>
## O primeiro teste de uma página

Escolha algo observável. Ao abrir a página inicial, o visitante deve receber HTTP 200 e ver o título esperado. Um cliente de teste percorre as rotas e o middleware dentro do próprio processo. Assim você pode exercitar a aplicação sem iniciar um servidor nem clicar no navegador.

```go
package feature_test

import (
	"testing"

	"app/tests"
)

func TestTheWelcomePageRenders(t *testing.T) {
	client := tests.New(t)

	client.Get("/").AssertOK()
}
```

Leia o teste como uma sequência de preparação, ação e verificação. Se o título mudar sem intenção, a verificação mostra exatamente o que deixou de acontecer.

[O contexto](context.md#background-work)

<a name="writing-tests"></a>
## Escrever um teste Go

Um arquivo terminado em `_test.go` pode declarar uma função iniciada por `Test` que recebe `*testing.T`. No esqueleto, os testes de funcionalidade ficam em `tests/feature`. O auxiliar `tests.New` reúne as opções de inicialização usadas pelo projeto.

```go
package tests

import (
	"testing"

	"github.com/laravel/go-framework/laraveltest"

	"app/bootstrap"
)

func New(t testing.TB, with ...laraveltest.Option) *laraveltest.Client {
	with = append([]laraveltest.Option{laraveltest.RefreshDatabase}, with...)

	return laraveltest.New(t, bootstrap.Options(), with...)
}
```

`laraveltest.New` cria uma aplicação independente para o teste. O cliente devolve a resposta de cada chamada e permite encadear verificações. Quando os auxiliares não cobrirem o caso, consulte status, cabeçalhos e corpo diretamente.

```go
client.Get("/").AssertOK().AssertSee("Laravel").AssertHeader("Content-Type", "text/html; charset=utf-8")
```

[Estrutura de diretórios](structure.md#the-bootstrap-directory) · [Armazenamento de arquivos](filesystem.md#testing) · [Preparar a base com RefreshDatabase](#refreshing-the-database) · [Testar só uma função ou handler](#testing-without-the-application)

<a name="running-tests"></a>
### Executar a suíte

O executor de testes do Go percorre os pacotes do projeto com o comando abaixo.

```shell
go test ./...
```

Para investigar apenas um comportamento, indique o pacote e uma expressão com `-run`. A opção `-v` mostra mais detalhes e `-race` ajuda a detectar acesso concorrente indevido a dados compartilhados.

```shell
go test ./tests/feature -run TestTheWelcomePageRenders
```

<a name="configuring-your-tests"></a>
## Configurar o ambiente de testes

`laraveltest.Config` prepara o ambiente `testing`, habilita diagnóstico, gera uma chave de criptografia temporária e mantém sessões e feature flags em memória. O custo de bcrypt é reduzido para a suíte. O teste não herda automaticamente as configurações comuns de `.env`. A preparação do banco tem regras próprias.

```go
func TestErrorsHideTheirDetailsInProduction(t *testing.T) {
	options := bootstrap.Options()
	options.Config = laraveltest.Config()
	options.Config.App.Debug = false

	client := laraveltest.New(t, options)

	client.Get("/reports/broken").AssertStatus(500).AssertDontSee("connection refused")
}
```

Mude apenas o que for relevante para o cenário. Por exemplo, desabilite o diagnóstico para testar a tela pública de uma falha. Para configurações de serviços próprios, forneça `laraveltest.Env`.

[Configuração](configuration.md#determining-the-current-environment) · [Tratamento de erros](errors.md#debug-mode) · [Criptografia](encryption.md#configuration) · [Sessão](session.md#configuration) · [Feature flags](feature-flags.md) · [Hashing](hashing.md) · [Desenvolvimento de pacotes](packages.md) · [Substituir dependências externas](#replacing-dependencies)

<a name="making-requests"></a>
## Simular requisições

Use os métodos do cliente para enviar GET, POST e outras operações HTTP. O endereço pode incluir parâmetros de busca. Quando precisar montar uma requisição personalizada, crie um `*http.Request` com `httptest.NewRequest` e entregue-o a `client.Do`.

```go
client.Get("/users?page=2")
client.Post("/users", url.Values{"name": {"Taylor"}})
client.Put("/users/1", url.Values{"name": {"Taylor Otwell"}})
client.Patch("/users/1", url.Values{"name": {"Taylor Otwell"}})
client.Delete("/users/1")
```

<a name="customizing-request-headers"></a>
### Cabeçalhos e endereço de origem

`WithHeader` produz um cliente que acrescenta um cabeçalho às chamadas. O exemplo envia uma credencial fictícia de API.

```go
client := tests.New(t).WithHeader("Authorization", "Bearer test-token")

client.GetJSON("/api/user").AssertOK()
```

O cliente derivado continua compartilhando os cookies. O cliente de teste simula uma navegação da mesma origem com `Sec-Fetch-Site`.

```go
client.WithHeader("X-Requested-With", "XMLHttpRequest").Get("/notifications").AssertOK()
```

Para testar limites por endereço, `WithIP` permite fornecer outro IP de origem.

```go
client.WithIP("203.0.113.7").Get("/").AssertOK()
```

[Proteção contra CSRF](csrf.md#testing) · [Middleware](middleware.md#trusting-proxies) · [Limitação de requisições](rate-limiting.md#testing)

<a name="sending-input"></a>
### Enviar formulários e arquivos

`Post`, `Put` e `Patch` recebem `url.Values`. Como uma chave pode aparecer várias vezes no formulário, cada campo contém uma lista de textos.

```go
func TestAUserCanBeCreated(t *testing.T) {
	client := tests.New(t)

	form := url.Values{
		"name":  {"Taylor"},
		"email": {"taylor@laravel.com"},
		"roles": {"admin", "editor"},
	}

	client.Post("/users", form).AssertRedirect("/users")
}
```

Para validar uma API, escolha os métodos JSON. Para uploads, `webtest.File` e os auxiliares de arquivos falsos permitem simular nome, campo e tamanho sem usar documentos pessoais.

```go
import "github.com/laravel/go-framework/webtest"

png, err := os.ReadFile("testdata/avatar.png")
if err != nil {
	t.Fatal(err)
}

client.Upload("/profile/avatar", url.Values{"caption": {"Me"}}, webtest.File{
	Field:   "avatar",
	Name:    "avatar.png",
	Content: png,
}).AssertRedirect("/profile")
```

```go
client.Upload("/profile/avatar", nil, webtest.FakeImage("avatar", "avatar.png", 640, 480)).
	AssertRedirect("/profile")

client.Upload("/documents", nil, webtest.FakeFile("document", "report.pdf", 6000)).
	AssertInvalid("document")
```

[Testar uma API JSON](#testing-json-apis)

<a name="cookies-and-sessions"></a>
### Cookies e sessões

Um mesmo cliente mantém os cookies recebidos entre as chamadas. Prepare valores de sessão com `WithSession` e confira o que restou com `AssertSessionHas` ou `AssertSessionMissing`.

```go
func TestTheCartRemembersItsItems(t *testing.T) {
	client := tests.New(t)

	client.Post("/cart", url.Values{"product": {"42"}}).AssertRedirect("/cart")

	client.Get("/cart").AssertOK().AssertSee("1 item")
}
```

```go
client.Post("/cart", url.Values{"product": {"42"}}).
	AssertSessionHas("cart.items", []any{"42"}).
	AssertSessionHas("status", "Added to your cart.")
```

`WithCookie` recebe o valor lógico do cookie. A asserção examina o conteúdo antes da criptografia. Para simular um segundo aparelho, use `NewBrowser`. Ele tem cookies próprios e compartilha a aplicação, o relógio e os dados do teste.

```go
client.WithCookie("theme", "dark").Get("/settings").AssertSee("Dark mode")

client.Post("/settings", url.Values{"theme": {"light"}}).AssertCookie("theme", "light")
```

```go
func TestChangingThePasswordLogsOutOtherDevices(t *testing.T) {
	client := tests.New(t)
	client.Create(factories.User, func(u *models.User) { u.Email = "taylor@laravel.com" })
	login := url.Values{"email": {"taylor@laravel.com"}, "password": {"password"}}

	laptop := client
	laptop.Post("/login", login).AssertAuthenticated()
	phone := client.NewBrowser()
	phone.Post("/login", login).AssertAuthenticated()

	laptop.Put("/settings/password", url.Values{
		"current_password":      {"password"},
		"password":              {"new-password"},
		"password_confirmation": {"new-password"},
	}).AssertValid()

	laptop.Get("/dashboard").AssertOK()
	phone.Get("/dashboard").AssertRedirect("/login")
}
```

[Sessão](session.md#testing) · [Cookies](cookies.md#cookies-and-encryption)

<a name="acting-as-a-user"></a>
### Requisições em nome de uma pessoa

Crie o usuário com uma factory e chame `ActingAs` para testar o acesso à área privada. Essa simulação identifica a requisição.

```go
package feature_test

import (
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestUsersSeeTheirDashboard(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).Get("/dashboard").AssertOK()
}
```

Para saber quem ficou conectado na sessão depois de um verdadeiro login, use `AssertAuthenticatedAs`. Uma requisição com `ActingAs` por si só não demonstra que o handler persistiu uma sessão.

```go
client.Post("/login", url.Values{"email": {user.Email}, "password": {"password"}}).
	AssertRedirect("/dashboard").
	AssertAuthenticatedAs(&user)

client.NewBrowser().Post("/login", url.Values{"email": {user.Email}, "password": {"wrong"}}).
	AssertGuest()
```

[Preparar a base com RefreshDatabase](#refreshing-the-database) · [Autenticação](authentication.md#testing)

<a name="following-redirects"></a>
### Acompanhar redirecionamentos

Por padrão, o cliente segue os redirecionamentos internos. `AssertRedirect` examina o destino original e o restante das verificações pode conferir a tela final. Erros de validação e dados da sessão ainda podem ser examinados na resposta que iniciou a navegação.

```go
client.Post("/login", url.Values{"email": {"taylor@laravel.com"}, "password": {"secret"}}).
	AssertRedirect("/dashboard").
	AssertOK().
	AssertSee("Welcome back, Taylor")
```

Para ler o status e os cabeçalhos do redirecionamento original, use `WithoutRedirects`. Destinos externos não são visitados. A coleção `Redirects` conserva o histórico dos saltos seguidos.

```go
client.WithoutRedirects().Post("/posts", form).
	AssertFound().
	AssertHeader("Location", "/posts/1")
```

Uma rota nomeada ou assinada também pode ser testada sem fixar o endereço completo no arquivo de teste.

```go
client.Post("/posts", url.Values{"title": {"Hello"}}).AssertRedirectToRoute("posts.show", "post", 1)

client.Post("/invitations", form).AssertRedirectToSignedRoute("invitations.accept", "invitation", 7)
```

[Sessão](session.md#flash-data) · [Geração de URLs](urls.md)

<a name="redirecting-back"></a>
### Voltar ao formulário

`From` informa a página de origem por meio do cabeçalho `Referer`. Envie uma entrada inválida e verifique se o visitante voltou ao formulário com os erros esperados. Confira se os valores que devem reaparecer ficaram guardados para a próxima tela.

```go
func TestSignUpsNeedAValidEmail(t *testing.T) {
	client := tests.New(t)

	form := url.Values{"name": {"Taylor"}, "email": {"taylor"}, "password": {"secret123"}}

	client.From("/sign-up").Post("/sign-up", form).
		AssertRedirectBackWithErrors("email").
		AssertSessionHasInput("email", "taylor").
		AssertSessionMissingInput("password")
}
```

[Validação](validation.md#errors-and-old-input)

<a name="available-assertions"></a>
## Catálogo de assertions

Uma `assertion` é uma expectativa que o teste pode conferir. Escolha a que descreve o comportamento relevante. Quando o método recebe `check`, forneça uma função cujo argumento tenha o tipo que você quer analisar.

| Assertion | O que comprova |
| --- | --- |
| `AssertStatus(status)` | Código HTTP exato |
| `AssertOK()`, `AssertCreated()`, `AssertAccepted()` | Sucesso com 200, criação com 201 ou aceite com 202 |
| `AssertNoContent()` | HTTP 204 sem corpo |
| `AssertSuccessful()`, `AssertClientError()`, `AssertServerError()` | Classificação do status em 2xx, 4xx ou 5xx |
| `AssertBadRequest()`, `AssertUnauthorized()`, `AssertPaymentRequired()`, `AssertForbidden()`, `AssertNotFound()` | Respostas 400, 401, 402, 403 ou 404 |
| `AssertMethodNotAllowed()`, `AssertNotAcceptable()`, `AssertRequestTimeout()`, `AssertConflict()`, `AssertGone()` | Respostas 405, 406, 408, 409 ou 410 |
| `AssertUnsupportedMediaType()`, `AssertUnprocessable()`, `AssertFailedDependency()`, `AssertTooManyRequests()` | Respostas 415, 422, 424 ou 429 |
| `AssertInternalServerError()`, `AssertServiceUnavailable()` | Erro 500 ou indisponibilidade 503 |
| `AssertMovedPermanently()`, `AssertFound()`, `AssertNotModified()`, `AssertTemporaryRedirect()`, `AssertPermanentRedirect()` | Respostas 301, 302, 304, 307 ou 308 com [redirecionamento automático desativado](#following-redirects) |
| `AssertRedirect(location)`, `AssertRedirectContains(text)` | Endereço de destino completo ou um trecho dele |
| `AssertRedirectToRoute(name, params...)`, `AssertRedirectToSignedRoute(name, params...)` | Destino de uma rota nomeada ou [assinada](urls.md#signed-urls) |
| `AssertRedirectBack()`, `AssertRedirectBackWithErrors(fields...)`, `AssertRedirectBackWithoutErrors()` | Retorno à página de [origem](#redirecting-back), com ou sem erros |
| `AssertInvalid(fields...)` | Erro de validação em cada campo indicado por resposta 422 ou pela sessão |
| `AssertInvalidMessage(field, text)` | Mensagem de validação que contém o texto esperado |
| `AssertInvalidIn`, `AssertInvalidMessageIn`, `AssertValidIn` | Validação no grupo de erros de um [formulário específico](validation.md#pages-with-several-forms) |
| `AssertValid(fields...)` | Validação bem-sucedida ou ausência de erros nos campos escolhidos |
| `AssertHeader(key, value)`, `AssertHeaderContains(key, text)` | Cabeçalho completo ou parte do valor |
| `AssertHeaderPresent(key)`, `AssertHeaderMissing(key)` | Presença ou ausência do cabeçalho |
| `AssertDownload(name)` | Download com o nome previsto |
| `AssertSee(text)`, `AssertDontSee(text)` | Presença ou ausência do texto, inclusive com o escape de HTML |
| `AssertSeeInOrder(texts...)` | Trechos na ordem esperada |
| `AssertSeeHTML(markup)`, `AssertDontSeeHTML(markup)` | Marcação HTML literal presente ou ausente |
| `AssertRenders(name, data)` | Renderização do template com os dados fornecidos |
| `AssertViewIs(name)`, `AssertViewHas(path, want)` | Nome e dados da [view](views.md#testing-views) |
| `AssertViewWhere(path, check)` | Valor da view aprovado pela função |
| `AssertViewPresent(path)`, `AssertViewMissing(path)` | Presença ou ausência de um dado da view |
| `AssertJSON(want)` e demais métodos JSON | Conteúdo da [resposta JSON](#testing-json-apis) |
| `AssertCookie(name, value)` | Valor definido no cookie |
| `AssertCookiePresent(name)` | Cookie criado com qualquer valor |
| `AssertCookieExpired(name)` | Cookie removido pelo servidor |
| `AssertCookieMissing(name)` | Nenhuma alteração naquele cookie |
| `AssertSessionHas(key, want)`, `AssertSessionMissing(key)` | Valor guardado na sessão ou ausência da chave |
| `AssertSessionPresent(key)`, `AssertSessionWhere(key, check)` | Valor presente ou aprovado pelo predicado |
| `AssertSessionHasInput(key, want)`, `AssertSessionMissingInput(key)` | Dados do formulário mantidos para a próxima página |
| `AssertAuthenticated()`, `AssertAuthenticatedAs(&user)`, `AssertGuest()` | Estado da [sessão de login](authentication.md#testing) |
| `AssertError(target)`, `AssertErrorWhere(check)` | Erro que originou a resposta |
| `AssertReported(target)`, `AssertReportedWhere(check)`, `AssertNotReported(target)`, `AssertNothingReported()` | Erros relatados durante o processamento |

```go
res := client.Get("/users/7").AssertOK()

if name := res.Request.Route().Name; name != "users.show" {
	t.Errorf("the route was %q", name)
}
```

[Páginas do Inertia](#testing-inertia-pages) · [Views renderizadas no servidor](#testing-views) · [Título e metadados](#testing-head-metadata)

<a name="testing-json-apis"></a>
## Testar uma API JSON

`GetJSON` informa ao servidor que o cliente espera JSON. `PostJSON`, `PutJSON` e `PatchJSON` também convertem a entrada para esse formato. Uma struct ou um mapa pode representar o corpo.

```go
package feature_test

import (
	"testing"

	"app/tests"
)

func TestAUserCanBeCreatedThroughTheAPI(t *testing.T) {
	client := tests.New(t)

	client.PostJSON("/api/users", map[string]any{"name": "Taylor", "email": "taylor@laravel.com"}).
		AssertCreated().
		AssertJSONPath("data.name", "Taylor")
}
```

```go
client.GetJSON("/api/users").AssertOK().AssertJSON(map[string]any{
	"data": []any{map[string]any{"name": "Taylor"}, map[string]any{"name": "Abigail"}},
})
```

`AssertJSON` verifica os dados relevantes. `AssertExactJSON` exige a estrutura completa e `AssertSimilarJSON` tolera outra ordem nas listas. Um caminho como `data.1.name` aponta para o nome do segundo elemento.

```go
client.GetJSON("/api/users").AssertOK().
	AssertJSONPath("data.0.name", "Taylor").
	AssertJSONCount("data", 2)
```

```go
client.GetJSON("/api/users").AssertOK().
	AssertJSONPathWhere("meta.total", func(total int) bool { return total >= 2 }).
	AssertJSONMissingPath("data.0.password")
```

```go
res.AssertJSONPathWhere("errors", func(errors map[string][]string) bool {
	return slices.Contains(errors["items.0.quantity"], "The items.0.quantity field must be at least 1.")
})
```

Verifique o número de itens e a ausência de propriedades privadas. Quando preferir um tipo Go, decodifique com `JSON` e use tags que coincidam com as chaves recebidas.

```go
client.GetJSON("/api/users").AssertOK().
	AssertJSONFragment(map[string]any{"name": "Taylor", "role": "admin"}).
	AssertJSONMissing(map[string]any{"name": "Jess"})
```

```go
client.GetJSON("/api/users").AssertOK().AssertJSONStructure(map[string]any{
	"data": map[string]any{"*": []any{"id", "name", map[string]any{"team": []any{"id", "name"}}}},
	"meta": []any{"total"},
})
```

Teste também entradas inválidas. `AssertInvalid` aceita erros vindos de JSON ou de uma sessão após redirecionamento. `AssertInvalidMessage` confere parte do texto.

```go
var body struct {
	Data []struct {
		Name string `json:"name"`
	} `json:"data"`
}
client.GetJSON("/api/users").AssertOK().JSON(&body)

if len(body.Data) != 2 {
	t.Errorf("got %d users, want 2", len(body.Data))
}
```

```go
client.PostJSON("/api/users", map[string]any{"name": ""}).
	AssertInvalid("name", "email").
	AssertInvalidMessage("email", "The email field is required.")
```

<a name="fluent-json-assertions"></a>
### Assertions fluentes para JSON

Uma resposta pode trazer corretamente o nome e ainda expor por engano um campo privado. `AssertJSONMatches` permite declarar as chaves aceitas por nível e rejeitar campos inesperados. Use `Etc` apenas onde outras chaves forem deliberadamente permitidas.

| Método | Condição |
| --- | --- |
| `Has(path)`, `HasAny(paths...)`, `Missing(path)` | Um caminho existe, algum entre vários existe ou o caminho está ausente |
| `Equals(path, want)` | Igualdade de valor no caminho |
| `Where(path, check)` | Predicado aprovado com o tipo de argumento indicado |
| `Contains(path, item)` | Presença de item na lista ou objeto |
| `Count(path, n)`, `CountBetween(path, least, most)` | Quantidade exata de elementos ou intervalo permitido |
| `Scope(path, check)`, `First(path, check)`, `Each(path, check)` | Conferência de uma parte, do primeiro elemento ou de todos os itens |
| `Etc()` | Permissão para chaves adicionais fora das verificações |

Para objetos internos, use `Scope`. Para listas, escolha entre conferir o primeiro elemento e percorrer todos.

```go
package feature_test

import (
	"testing"

	"github.com/laravel/go-framework/webtest"

	"app/tests"
)

func TestUsersAreShownWithoutTheirPassword(t *testing.T) {
	client := tests.New(t)

	client.GetJSON("/api/users/1").AssertJSONMatches(func(j *webtest.JSON) {
		j.Equals("id", 1).
			Equals("name", "Taylor").
			Missing("password").
			Scope("team", func(team *webtest.JSON) { team.Has("id").Etc() })
	})
}
```

```go
client.GetJSON("/api/users").AssertJSONMatches(func(j *webtest.JSON) {
	j.Count("data", 2).
		First("data", func(user *webtest.JSON) { user.Equals("name", "Taylor").Etc() }).
		Each("data", func(user *webtest.JSON) {
			user.Where("id", func(id int) bool { return id > 0 }).Missing("password").Etc()
		}).
		Etc()
})
```

[Inertia com React, Vue ou Svelte](inertia.md#testing-pages)

<a name="testing-inertia-pages"></a>
## Páginas do Inertia

Confira o nome do componente com `AssertInertia`. Depois teste as propriedades passadas ao cliente. `AssertPropMissing` é útil para dados que devem permanecer no servidor. Para uma estrutura inteira, use `AssertInertiaMatches`.

```go
client.Get(fmt.Sprintf("/users/%d", user.ID)).
	AssertOK().
	AssertInertia("Users/Show").
	AssertProp("user.name", "Taylor").
	AssertPropMissing("user.password")
```

[Inertia com React, Vue ou Svelte](inertia.md)

<a name="testing-views"></a>
## Views renderizadas no servidor

`AssertViewIs` confirma qual template foi escolhido. `AssertViewHas` lê os dados entregues pelo handler. Um caminho como `Posts.0.Title` alcança o primeiro título. `AssertRenders` permite conferir o resultado renderizado com o contexto daquela requisição.

```go
client.Get("/posts").
	AssertOK().
	AssertViewIs("posts.index").
	AssertViewHas("Posts.0.Title", "Hello")
```

[Views](views.md)

<a name="testing-head-metadata"></a>
## Título e metadados

Examine as informações de página com `AssertTitle`, `AssertMeta` e `AssertMetaMissing`. Em uma tela privada, por exemplo, confira se a política de indexação e o título foram definidos conforme o esperado.

```go
client.Get("/posts/1").
	AssertOK().
	AssertTitle("Hello World · Laravel").
	AssertMeta("og:title", "Hello World · Laravel").
	AssertMetaMissing("robots")
```

[Metadados da página](head.md)

<a name="testing-errors"></a>
## Erros tratados e relatados

Uma falha tem duas perspectivas. O visitante recebe um status e uma mensagem. A aplicação registra a causa para diagnóstico. `AssertError` inspeciona o erro original e `AssertReported` verifica o que foi relatado. Use `AssertNothingReported` para um cenário em que nenhum relato de falha era esperado.

```go
client.Get("/users/999").AssertNotFound()

client.GetJSON("/api/users/999").AssertNotFound().AssertJSONPath("message", "Not Found")
```

[Tratamento de erros](errors.md#testing-errors)

<a name="testing-the-database"></a>
## Testes que usam banco

Um fluxo de cadastro precisa de tabelas e de uma base isolada. Para cada cenário, prepare só os registros relevantes. Em seguida, envie a requisição e confira as linhas que devem existir ou desaparecer ao final.

<a name="refreshing-the-database"></a>
### Preparar a base com RefreshDatabase

O esqueleto inclui `laraveltest.RefreshDatabase` em `tests.New`. Essa opção pode consultar `DATABASE_URL` para montar cópias numeradas de teste, como `laravel_test_1`. Os pacotes em paralelo podem usar cópias distintas. Mudanças de código ou migrations podem causar uma reconstrução.

```go
package feature_test

import (
	"net/url"
	"testing"

	"github.com/laravel/go-framework/db"

	"app/tests"
)

func TestPublishingAPostSavesIt(t *testing.T) {
	client := tests.New(t)

	client.Post("/posts", url.Values{"title": {"Hello"}}).AssertRedirect("/posts")

	client.AssertDatabaseHas("posts", db.Values{"title": "Hello"})
}
```

Se você definir explicitamente uma base na configuração de teste, ela pode ser usada diretamente. Reserve um banco isolado para esse fim. As operações do cliente compartilham uma transação desfeita ao terminar. Uma sequência de IDs pode continuar avançando mesmo depois do rollback. Use os IDs devolvidos pelas factories.

```go
options := bootstrap.Options()
options.Config = laraveltest.Config()
options.Config.Database.URL = "postgres://postgres@127.0.0.1/blog_ci"

client := laraveltest.New(t, options, laraveltest.RefreshDatabase)
```

Dentro da transação do teste, transações da aplicação viram savepoints. Operações de criação de tabela podem causar commit implícito em MySQL. Defina a estrutura em migrations.

```go
package feature_test

import (
	"fmt"
	"testing"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestThePostPageShowsThePost(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	post := client.Create(factories.Post.For("user", user), func(p *models.Post) { p.Title = "Hello" })

	client.Get(fmt.Sprintf("/posts/%d", post.ID)).AssertOK().AssertSee("Hello")
}
```

[Migrações](migrations.md) · [Chamar funções diretamente](#calling-your-code-directly) · [Introdução ao banco de dados](database.md#running-queries) · [Fábricas de modelos](factories.md) · [Conferir efeitos persistidos](#database-assertions) · [Construtor de consultas](queries.md)

<a name="seeding-the-database"></a>
### Carregar dados com seeders

`client.Seed` prepara dados antes da primeira requisição do cenário. Escolha os seeders necessários. As gravações participam da transação do teste.

```go
package feature_test

import (
	"testing"

	"app/tests"
)

func TestTheArchiveListsEveryPost(t *testing.T) {
	client := tests.New(t)

	client.Seed("posts").Get("/archive").AssertOK().AssertSee("Archive")
}
```

Para cadastros compartilhados por muitos testes, `laraveltest.SeedOnce` permite preparar cada cópia da base depois de aplicar as migrations.

```go
// tests/tests.go
package tests

import (
	"testing"

	"github.com/laravel/go-framework/laraveltest"

	"app/bootstrap"
)

func New(t testing.TB, with ...laraveltest.Option) *laraveltest.Client {
	with = append([]laraveltest.Option{laraveltest.RefreshDatabase, laraveltest.SeedOnce("roles")}, with...)

	return laraveltest.New(t, bootstrap.Options(), with...)
}
```

[Carga inicial de dados](seeding.md)

<a name="database-assertions"></a>
### Conferir efeitos persistidos

Teste os valores que o handler deveria salvar. Uma resposta bem-sucedida é apenas parte da verificação. Para uma base secundária, escolha `OnConnection` e confira se ela também está isolada do ambiente real.

| Assertion | Condição |
| --- | --- |
| `AssertDatabaseHas(table, values)` | Há uma linha com todos os valores indicados |
| `AssertDatabaseMissing(table, values)` | Nenhuma linha satisfaz o conjunto de valores |
| `AssertDatabaseCount(table, count)` | Quantidade exata de registros na tabela |
| `AssertDatabaseEmpty(table)` | Tabela vazia |
| `AssertModelExists(&model)` | Existe uma linha com o ID do model |
| `AssertModelMissing(&model)` | Não há linha com o ID do model |

```go
client.Delete(fmt.Sprintf("/posts/%d", post.ID)).AssertRedirect("/posts")

client.AssertDatabaseMissing("posts", db.Values{"id": post.ID})
client.AssertDatabaseHas("posts", db.Values{"title": "Draft", "published_at": nil})
client.AssertDatabaseCount("posts", 1)
```

```go
client.OnConnection("reporting").AssertDatabaseHas("audits", db.Values{"action": "login"})
```

[Introdução ao banco de dados](database.md#using-more-than-one-database)

<a name="testing-commands"></a>
## Comandos de console

`Command` executa o comando dentro da aplicação do teste. Você pode preparar respostas para perguntas interativas com `laraveltest.Answer`. Confira o resultado devolvido, a saída e os efeitos no banco quando houver escrita.

```go
client := tests.New(t)

client.Command("posts:prune --days=30").AssertSuccessful().AssertOutputContains("Deleted")
```

[Console](console.md)

<a name="calling-your-code-directly"></a>
## Chamar funções diretamente

Um cálculo, listener ou hook pode ser testado sem fazer uma requisição. Para funções do framework, passe `client.Context()`. Esse contexto contém os serviços, o relógio e a conexão da aplicação de teste. Um contexto Go genérico sozinho não contém essas dependências.

```go
package digest

import (
	"context"

	"github.com/laravel/go-framework/model"

	"app/models"
)

func PopularPosts(ctx context.Context, user models.User) ([]models.Post, error) {
	return model.Query[models.Post]().Where("user_id", "=", user.ID).OrderByDesc("votes").Limit(5).Get(ctx)
}
```

```go
package feature_test

import (
	"testing"

	"app/database/factories"
	"app/digest"
	"app/models"
	"app/tests"
)

func TestPopularPostsStartWithTheMostVoted(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	client.Create(factories.Post.For("user", user), func(p *models.Post) { p.Votes = 10 })
	popular := client.Create(factories.Post.For("user", user), func(p *models.Post) { p.Votes = 150 })

	posts, err := digest.PopularPosts(client.Context(), user)
	if err != nil {
		t.Fatal(err)
	}

	if len(posts) != 2 || posts[0].ID != popular.ID {
		t.Errorf("got %v, want the post with 150 votes first", posts)
	}
}
```

Se a função consulta a pessoa atual, obtenha o contexto de `client.ActingAs(&user)`. Para observar uma tentativa de job com seu middleware, use `client.Attempt`.

```go
err := db.Table("tags").Insert(client.Context(), db.Values{"name": "laravel"})
```

[Construtor de consultas](queries.md) · [Autenticação](authentication.md#testing) · [Filas](queues.md#testing)

<a name="replacing-dependencies"></a>
## Substituir dependências externas

Uma aplicação de teste pode usar serviços reais por engano se o código ler endereços externos. Forneça configurações controladas com `laraveltest.Env` e ajuste a dependência antes da primeira requisição. Se ela implementa uma interface, um tipo pequeno de teste pode substituí-la.

```go
client := tests.New(t, laraveltest.Env(map[string]string{"BILLING_CURRENCY": "eur"}))
```

Para um SDK que possui cliente HTTP próprio, use um servidor local de `httptest`. Quando o serviço usa o cliente do framework, `httpclienttest` intercepta as chamadas.

```go
package feature_test

import (
	"io"
	"net/http"
	"net/http/httptest"
	"testing"

	"app/billing"
	"app/services"
	"app/tests"
)

func TestInvoicesAreListed(t *testing.T) {
	provider := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		io.WriteString(w, `[{"id": 1, "total": 4200}]`)
	}))
	t.Cleanup(provider.Close)

	billingClient := billing.NewClient("sk_test_key", "usd")
	billingClient.BaseURL = provider.URL

	client := tests.New(t)
	services.From(client.Context()).Billing = billingClient

	client.Get("/invoices").AssertOK().AssertSee("4200")
}
```

[Estrutura de diretórios](structure.md#the-services-directory) · [Cliente HTTP](http-client.md#base-urls-and-reusable-clients) · [Fakes do Laravel](#laravels-fakes)

<a name="laravels-fakes"></a>
### Fakes do Laravel

Um `fake` é uma implementação de teste que registra uma operação sem executá-la externamente. Instale um de cada tipo na aplicação antes de agir e use o mesmo objeto para consultar as chamadas.

| Fake | Operação registrada | Guia |
| --- | --- | --- |
| `mailtest.New(client)` | E-mail | [E-mail](mail.md#testing) |
| `notificationtest.New(client)` | Notificação | [Notificações](notifications.md#testing) |
| `smstest.New(client)` | SMS | [SMS](sms.md#testing) |
| `slacktest.New(client)` | Mensagem e resposta de uma interação Slack | [Slack](slack.md#testing) |
| `eventtest.New(client)` | Evento com os listeners substituídos | [Eventos](events.md#testing-events) |
| `queuetest.New(client)` | Job despachado | [Filas](queues.md#faking-the-queue) |
| `broadcasttest.New(client)` | Transmissão em tempo real | [Broadcasting](broadcasting.md#testing) |
| `httpclienttest.New(client)` | Requisição HTTP e resposta simulada | [Cliente HTTP](http-client.md#testing) |
| `processtest.New(client)` | Processo com resultado simulado | [Processos](processes.md#testing) |

Para arquivos e recursos condicionais existem também `FakeDisk` e `FakeFeature`. Se o objetivo for avaliar um worker, use uma fila de teste isolada em vez de simular o envio.

```go
func TestPlacingAnOrder(t *testing.T) {
	client := tests.New(t)
	dispatched := eventtest.New(client)
	emails := mailtest.New(client)

	client.Post("/orders", url.Values{"total": {"2500"}}).AssertRedirect("/orders")

	emails.AssertSent[mails.OrderConfirmed]()
	dispatched.AssertDispatched[events.OrderPlaced]()
}
```

[Armazenamento de arquivos](filesystem.md#testing) · [Feature flags](feature-flags.md#testing) · [Filas](queues.md#testing-the-worker)

<a name="time-travel"></a>
## Controlar o relógio

Uma tela de convite precisa funcionar agora e expirar amanhã. Simule o avanço com `Travel` e repita a consulta. `TravelTo` seleciona um instante e `TravelBack` restaura o relógio. Cada aplicação de teste tem seu próprio tempo.

```go
package feature_test

import (
	"testing"
	"time"

	"app/tests"
)

func TestInvitationsExpireAfterADay(t *testing.T) {
	client := tests.New(t)

	var invitation struct {
		Link string `json:"link"`
	}
	client.PostJSON("/invitations", nil).AssertCreated().JSON(&invitation)

	client.Travel(25 * time.Hour)

	client.Get(invitation.Link).AssertForbidden()
}
```

Para acompanhar essas mudanças, use `date.Now(ctx)` no código e `fake.Now()` nas factories. O mesmo relógio influencia sessões, cache, URLs assinadas, limites de requisições e jobs agendados.

```go
import "github.com/laravel/go-framework/date"

if invitation.ExpiresAt.Before(date.Now(r)) {
	return web.Abort(http.StatusForbidden)
}
```

[Geração de URLs](urls.md#signed-urls) · [Limitação de requisições](rate-limiting.md) · [Redefinição de senhas](passwords.md) · [Filas](queues.md#job-options) · [Agendamento de tarefas](scheduling.md#testing) · [Datas e horários](time.md#the-current-time)

<a name="testing-without-the-application"></a>
## Testar só uma função ou handler

Se a função só calcula um resultado a partir de argumentos, um teste Go comum já atende. Isso ajuda a cobrir limites e entradas inválidas sem preparar banco, sessão e roteamento.

```go
package orders

import "testing"

func TestShippingIsFreeOverFiftyDollars(t *testing.T) {
	if got := Shipping(Order{Subtotal: 6000}); got != 0 {
		t.Errorf("shipping was %d, want 0", got)
	}
}
```

Para um `http.Handler` independente, `webtest.New` fornece o cliente HTTP e suas verificações. Sem a aplicação completa, os auxiliares de sessão e o campo de requisição próprio do framework ficam indisponíveis.

```go
client := webtest.New(t, http.FileServer(http.Dir("testdata")))

client.Get("/robots.txt").AssertOK().AssertSee("User-agent")
```
