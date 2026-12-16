<a name="introduction"></a>
## HTML gerado no servidor

Um handler pode consultar o banco e entregar o resultado a uma view, um arquivo HTML em `resources/views`. O pacote `html/template` do Go trata os valores conforme o contexto em que aparecem, como texto, atributo, endereço ou script.

Essa técnica funciona bem para páginas tradicionais e com htmx. Mesmo quem usa Inertia precisa de uma view para envolver o componente da primeira visita.

```html
<!-- resources/views/greeting.html -->

<html>
    <body>
        <h1>Hello, {{.}}</h1>
    </body>
</html>
```

<a name="creating-and-rendering-views"></a>
## Do arquivo à resposta

Crie `resources/views/greeting.html` e use `web.View` com o nome `greeting` e os dados. A renderização acontece depois que o handler retorna. Um nome inexistente, uma rota incorreta ou um campo ausente na estrutura pode gerar erro 500. Em desenvolvimento, confira o arquivo e a linha indicados no diagnóstico.

Para conteúdo estático, como uma página institucional, `route.View` associa diretamente o endereço à view e aos dados em `routes/web.go`.

```go
package greetings

import "github.com/laravel/go-framework/web"

func Show(r *web.Request) *web.Response {
	return web.View("greeting", "James")
}
```

```go
route.View("/about", "about", nil)
```

<a name="generating-views"></a>
### Levar as views no executável

`resources/resources.go` incorpora os arquivos ao binário. Em `bootstrap/app.go`, a opção `Views` entrega esses arquivos ao framework. Não há uma etapa de compilação manual para o HTML. Ao iniciar, a aplicação analisa os templates. Um erro de sintaxe ou uma função desconhecida pode interromper a inicialização.

```go
// resources/resources.go
package resources

import (
	"embed"
	"io/fs"
)

//go:embed views
var files embed.FS

var Views, _ = fs.Sub(files, "views")
```

```go
// bootstrap/app.go
Views: resources.Views,
```

<a name="nested-view-directories"></a>
### Organização por pastas

Um painel administrativo pode ficar em `resources/views/admin/dashboard.html`. Para usá-lo no Go, escreva `admin.dashboard`. A mesma regra vale na inclusão de outro template. Evite pontos no nome do arquivo, pois eles representam diretórios.

```go
return web.View("admin.dashboard", stats)
```

<a name="determining-if-a-view-exists"></a>
### Escolher uma view disponível

Imagine que alguns planos de assinatura tenham páginas próprias. Consulte `view.Exists` com o nome pretendido. Se ele estiver disponível, renderize a apresentação personalizada. Caso contrário, use a apresentação comum. A consulta também encontra views registradas por pacotes.

```go
name := "plans." + plan.Slug
if !view.Exists(r, name) {
	name = "plans.default"
}

return web.View(name, plan)
```

<a name="rendering-a-view-to-a-string"></a>
### Guardar uma cópia do HTML

Para salvar um relatório, use `view.Render`. Ele produz o HTML como uma sequência de bytes. Em um handler, passe a requisição. Em um comando ou job, passe `ctx`. Nesse segundo caso você ainda pode gerar links e consultar configurações, mas funções que leem a requisição, como `csrfField`, `auth` e `head`, falham.

Separe o miolo do relatório em `reports.summary`. A página e a cópia arquivada incluem o mesmo conteúdo, cada uma com um layout apropriado ao ambiente.

```go
html, err := view.Render(r, "reports.summary", report)
if err != nil {
	return web.Fail(err)
}
```

```html
<!-- resources/views/reports/print.html -->

<!DOCTYPE html>
<html lang="en">
    <head><title>{{.Title}}</title></head>
    <body>{{template "reports.summary" .}}</body>
</html>
```

```go
html, err := view.Render(ctx, "reports.print", report)
```

<a name="passing-data-to-views"></a>
## Quais dados a view enxerga?

O ponto representa o valor recebido pelo template. Para entregar título e lista de pessoas juntos, monte uma estrutura com campos exportados, iniciados por maiúscula. O template acessa cada campo pelo nome. Se o nome estiver errado, a renderização falha. Em um mapa, uma chave ausente exibe texto vazio. Recursos como `csrfField` e `old` funcionam sem que o handler precise incluir esses valores na estrutura.

```go
package users

import (
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

type IndexPage struct {
	Title string
	Users []models.User
}

func Index(r *web.Request) *web.Response {
	users, err := model.Query[models.User]().OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.View("users.index", IndexPage{Title: "Users", Users: users})
}
```

```html
<!-- resources/views/users/index.html -->

<h1>{{.Title}}</h1>

<ul>
    {{range .Users}}
        <li>{{.Name}}</li>
    {{end}}
</ul>
```

<a name="sharing-data-with-all-views"></a>
### A equipe atual na barra de navegação

Quando todas as telas mostram a mesma equipe, um middleware pode carregá-la e guardá-la no contexto daquela requisição. O exemplo mantém a chave e a leitura em um pacote próprio.

Registre `ShareTeam` no grupo web. Use `ViewFuncs` para disponibilizar ao template uma função que consulta o contexto. Não guarde a equipe em uma variável global, pois outro usuário poderia receber os dados errados. Para dados que já existem, use `user` e `config.App.Name`.

```go
package shared

import (
	"context"

	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/session"
	"github.com/laravel/go-framework/web"

	"app/models"
)

type teamKey struct{}

// Team returns the team that ShareTeam found, or nil.
func Team(ctx context.Context) *models.Team {
	team, _ := ctx.Value(teamKey{}).(*models.Team)

	return team
}

// ShareTeam makes the team whose ID the session holds available to every
// view.
func ShareTeam(r *web.Request, next web.Next) *web.Response {
	id, ok := session.Value[int64](r.Session(), "team_id")
	if !ok {
		return next(r)
	}

	team, err := model.Find[models.Team](r, id)
	if err != nil {
		return web.Fail(err)
	}

	return next(r.WithContext(context.WithValue(r.Context(), teamKey{}, &team)))
}
```

```go
// bootstrap/app.go
ViewFuncs: func(ctx context.Context) template.FuncMap {
	return template.FuncMap{"team": func() *models.Team { return shared.Team(ctx) }}
},
```

```html
{{with team}}<span>{{.Name}}</span>{{end}}
```

<a name="passing-markup"></a>
### Quando o conteúdo já é HTML

Uma string com marcação aparece como texto por padrão. Se você converteu Markdown em HTML e já fez a sanitização, pode entregar o resultado como `template.HTML`. Essa conversão informa ao template que a marcação é confiável. Nunca aplique o tipo diretamente ao que alguém digitou, pois isso pode permitir a execução de scripts na página de outra pessoa.

```go
return web.View("posts.show", ShowPage{Post: post, Body: template.HTML(renderMarkdown(post))})
```

```html
<h1>{{.Post.Title}}</h1>
<article>
    {{.Body}}
</article>
```

<a name="rendering-fragments"></a>
## Atualizar só o formulário

Em uma página de criação de artigos, isole o formulário em um bloco. Uma visita normal recebe a página inteira. Quando o htmx enviar `HX-Request`, chame `Fragment` para devolver só o bloco. Dessa forma, uma alteração no formulário vale para as duas respostas.

Se houver erros, reconheça o tipo com `errors.AsType` e devolva o bloco com `WithErrors`. Como não houve redirecionamento, passe os campos digitados de volta à view e use-os como padrão de `old`. Caso responda com 422, configure o htmx para aceitar a troca do fragmento nesse status.

```html
<!-- resources/views/posts/create.html -->

{{template "layout" .}}

{{define "content"}}{{template "form" .}}{{end}}

{{define "form"}}
<form method="POST" action="/posts" hx-post="/posts" hx-swap="outerHTML">
    {{csrfField}}
    <input name="title" value="{{old "title" .}}">
    {{with error "title"}}<p class="error">{{.}}</p>{{end}}
    ...
</form>
{{end}}
```

```go
return web.View("posts.create", "").Fragment("form")
```

```go
res := web.View("posts.create", "")
if r.Header.Get("HX-Request") != "" {
	res = res.Fragment("form")
}

return res
```

```go
package posts

import (
	"errors"
	"net/http"

	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"
)

type StorePost struct {
	Title string `json:"title"`
}

func (StorePost) Rules() validation.Rules {
	return validation.Rules{"title": {rule.Required, rule.Max(255)}}
}

func Store(r *web.Request) *web.Response {
	var form StorePost
	if err := r.Validate(&form); err != nil {
		invalid, ok := errors.AsType[*web.InputError](err)
		if !ok {
			return web.Fail(err)
		}

		return web.View("posts.create", form.Title).Fragment("form").WithErrors(invalid).
			WithStatus(http.StatusUnprocessableEntity)
	}

	// Store the post...

	return web.Redirect("/posts")
}
```

<a name="error-pages"></a>
## Páginas para erros HTTP

Para um endereço desconhecido, crie `resources/views/errors/404.html`. Os arquivos `4xx.html` e `5xx.html` cobrem as demais respostas da categoria. A estrutura `web.ErrorPage` traz `Status`, `Title` e `Message`. Se a view faltar ou falhar, o Laravel usa a página interna.

Clientes de JSON ainda recebem JSON. A depuração de erros de servidor preserva o diagnóstico. Uma rota com middleware do Inertia pode usar o componente de erro configurado para ela.

```html
<!-- resources/views/errors/404.html -->

{{template "layout" .}}

{{define "content"}}<h1>Sorry, we couldn't find that page.</h1>{{end}}
```

```html
<!-- resources/views/errors/4xx.html -->

{{template "layout" .}}

{{define "content"}}<h1>{{.Status}}: {{.Message}}</h1>{{end}}
```

<a name="reloading-and-deploying-views"></a>
## Da edição à publicação

Em modo de depuração, o Laravel lê os arquivos do disco novamente após uma edição. Com `npm run dev`, salvar o HTML atualiza o navegador. Mudanças em Go ou no `.env` reiniciam o processo. Em produção, refaça o binário para incluir as alterações. O servidor usa a cópia incorporada, sem exigir uma pasta de views ou limpeza de cache.

<a name="views-from-packages"></a>
## Personalizar uma view de pacote

Em `inspire::quote`, a primeira parte identifica o pacote e a segunda identifica a view. Para adaptar a aparência ao seu site, coloque a substituição em `resources/views/vendor/inspire/quote.html`. Os demais arquivos seguem vindo do pacote. Use `vendor:publish` para começar com uma cópia do original.

```shell
go run . vendor:publish inspire quote
```

<a name="testing-views"></a>
## Testar a página renderizada

`AssertSee` procura um texto mesmo quando os caracteres especiais viraram entidades HTML. `AssertRenders` renderiza a view esperada com a requisição e a sessão do teste e compara o resultado, inclusive quando a resposta contém só um fragmento.

Confira o nome com `AssertViewIs` e valores específicos com `AssertViewHas`. O caminho `Posts.0.Title` identifica o título do primeiro artigo. `AssertViewWhere` aceita uma condição e `AssertViewMissing` confirma a ausência de um dado. Teste a lista vazia e a preenchida para percorrer os diferentes caminhos do template.

```go
package feature_test

import (
	"testing"

	"app/tests"
)

func TestTheGreetingShowsTheName(t *testing.T) {
	client := tests.New(t)

	client.Get("/greeting").AssertOK().AssertSee("Hello, James")
}
```

```go
func TestTheGreetingGreetsJames(t *testing.T) {
	client := tests.New(t)

	client.Get("/greeting").AssertOK().AssertRenders("greeting", "James")
}
```

```go
client.Get("/posts").AssertOK().
	AssertViewIs("posts.index").
	AssertViewHas("Posts.0.Title", "Hello").
	AssertViewWhere("Posts", func(posts []models.Post) bool { return len(posts) == 3 }).
	AssertViewMissing("Drafts")
```
