<a name="introduction"></a>
## Para que serve a paginação

Se a biblioteca tem trinta mil livros, o leitor precisa de uma tela de resultados por vez. `r.Page` interpreta a posição pedida na URL. `Paginate` limita a consulta e calcula como navegar pelos resultados.

[Construtor de consultas](queries.md) · [Introdução aos modelos](models.md) · [Inertia com React, Vue ou Svelte](inertia.md) · [Views](views.md)

<a name="basic-usage"></a>
## Escolher o tipo de página

Para saltar direto à página oito, use uma lista numerada. Se bastam os botões de avançar e voltar, há uma forma mais simples. Quando novos itens entram no começo da lista com frequência, considere um cursor.

<a name="paginating-query-results"></a>
### Paginar uma consulta

`r.Page(15)` indica quinze itens por página. Um número ausente ou inválido abre a primeira. Informe ao query builder o tipo de cada item para receber os resultados já convertidos.

```go
package subscribers

import (
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/web"
)

type Subscriber struct {
	ID    int64  `json:"id"`
	Email string `json:"email"`
}

func Index(r *web.Request) *web.Response {
	subscribers, err := db.Table("subscribers").OrderBy("email").Paginate[Subscriber](r, r.Page(15))
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(subscribers)
}
```

`SimplePaginate` dispensa a contagem total. A interface ainda sabe se pode oferecer a próxima página.

```go
subscribers, err := db.Table("subscribers").OrderBy("id").SimplePaginate[Subscriber](r, r.Page(15))
```

<a name="paginating-models"></a>
### Paginar models

Na consulta de um model, o tipo já está definido. Mantenha a ordenação estável para o mesmo item não mudar de posição entre chamadas.

```go
package posts

import (
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	posts, err := model.Query[models.Post]().
		WhereNotNull("published_at").
		Latest("published_at").
		Paginate(r, r.Page(15))
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(posts)
}
```

`Map` transforma cada registro antes de enviá-lo à interface. É uma oportunidade para selecionar só os campos públicos.

```go
type PostSummary struct {
	ID    int64  `json:"id"`
	Title string `json:"title"`
}

summaries := posts.Map(func(post models.Post) PostSummary {
	return PostSummary{ID: post.ID, Title: post.Title}
})
```

[Introdução aos modelos](models.md)

<a name="cursor-pagination"></a>
### Cursor pagination

O deslocamento por `offset` exige pular as linhas anteriores. Um `cursor` registra os valores da última posição exibida. O banco pode retomar a leitura depois deles usando um índice.

```go
posts, err := model.Query[models.Post]().
	Latest("created_at").
	Latest("id").
	CursorPaginate(r, r.Page(15))
```

Ordene por colunas sem valores nulos que juntas identifiquem a linha, por exemplo data e ID. Inclua esses campos no resultado. Se não houver ordem explícita, o framework usa o ID.

```sql
select * from posts order by created_at desc, id desc limit 15 offset 7485
```

A consulta busca uma linha extra para descobrir se há mais itens. É uma boa opção para feeds, com avanço e retorno sem salto para páginas numeradas.

```sql
select * from posts
where (created_at < ? or (created_at = ? and (id < ?)))
order by created_at desc, id desc
limit 16
```

<a name="customizing-pagination-urls"></a>
### Manter filtros nos links

Se o aluno procura “Go”, a próxima página ainda precisa conter a busca. `WithQueryString` reaproveita os parâmetros atuais. `Appends` permite escolher os parâmetros individualmente com `url.Values`.

```go
users, err := model.Query[models.User]().OrderBy("name").Paginate(r, r.Page(15))
if err != nil {
	return web.Fail(err)
}

return web.JSON(users.WithQueryString())
```

Veja a diferença no endereço gerado. Com `WithPath` também dá para mudar a rota base.

```go
search := r.Query("search")
users, err := model.Query[models.User]().
	When(search != "", func(q *model.Builder[models.User]) *model.Builder[models.User] {
		return q.Where("name", "like", "%"+search+"%")
	}).
	OrderBy("name").
	Paginate(r, r.Page(15))
if err != nil {
	return web.Fail(err)
}

return web.JSON(users.Appends(url.Values{"search": {search}}))
```

```go
return web.JSON(users.WithPath("/admin/users"))
```

<a name="multiple-paginators-per-page"></a>
### Duas listas na mesma tela

Quando usuários e artigos compartilham uma tela, dê a cada lista seu parâmetro com `r.PageNamed`. Aplique `WithQueryString` às duas. Assim, avançar os usuários preserva a posição dos artigos. A regra também vale para cursores.

```go
users, err := model.Query[models.User]().OrderBy("name").Paginate(r, r.PageNamed("users", 15))
if err != nil {
	return web.Fail(err)
}

posts, err := model.Query[models.Post]().Latest("id").Paginate(r, r.PageNamed("posts", 15))
if err != nil {
	return web.Fail(err)
}

return inertia.Render("Dashboard", inertia.Props{
	"users": users.WithQueryString(),
	"posts": posts.WithQueryString(),
})
```

<a name="reading-a-page-from-elsewhere"></a>
### Ler a posição de outro lugar

Um cliente pode mandar a posição no corpo da requisição. Crie `pagination.Page` com tamanho e número ou interprete o cursor com `pagination.ParseCursor`. Trate entradas inválidas. O cursor de valor zero representa o início.

```go
type UserSearch struct {
	Page int `json:"page"`
}

func Search(r *web.Request) *web.Response {
	var search UserSearch
	if err := r.Bind(&search); err != nil {
		return web.Fail(err)
	}

	page := r.Page(15)
	page.Number = search.Page
	users, err := model.Query[models.User]().OrderBy("id").Paginate(r, page)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(users)
}
```

Confira a URL usada como base dos links, sobretudo quando o número veio de fora da query string.

```go
posts, err := model.Query[models.Post]().OrderBy("id").Paginate(ctx, pagination.Page{Number: 2, Size: 15})
```

[Console](console.md)

<a name="manually-creating-a-paginator"></a>
### Montar o paginador manualmente

Se o resultado veio de SQL direto, use `page.Offset()` para calcular quantas linhas pular. `pagination.New` recebe a fatia da página, o total e a configuração. Na variante simples, busque um item extra para sinalizar a próxima página.

```go
package subscribers

import (
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/pagination"
	"github.com/laravel/go-framework/web"
)

type Subscriber struct {
	ID    int64  `json:"id"`
	Email string `json:"email"`
}

func Index(r *web.Request) *web.Response {
	page := r.Page(15)

	var subscribers []Subscriber
	err := db.Select(r, &subscribers, "select id, email from subscribers order by id limit ? offset ?", page.Size, page.Offset())
	if err != nil {
		return web.Fail(err)
	}

	var total int
	if err := db.SelectOne(r, &total, "select count(*) from subscribers"); err != nil {
		return web.Fail(err)
	}

	return web.JSON(pagination.New(subscribers, total, page))
}
```

<a name="displaying-pagination-results"></a>
## Apresentar a navegação

Uma página combina dados e caminhos de navegação. A mesma consulta pode alimentar uma API, um componente do Inertia ou um template HTML.

<a name="converting-results-to-json"></a>
### Resposta JSON

`web.JSON` coloca os registros em `data` e inclui os metadados disponíveis. Leia o exemplo procurando o próximo endereço e o número de registros por página.

```json
{
    "current_page": 2,
    "data": [{ "id": 16, "name": "Taylor" }],
    "first_page_url": "https://example.com/users?page=1",
    "from": 16,
    "last_page": 3,
    "last_page_url": "https://example.com/users?page=3",
    "links": [
        { "url": "https://example.com/users?page=1", "label": "&laquo; Previous", "page": 1, "active": false },
        { "url": "https://example.com/users?page=1", "label": "1", "page": 1, "active": false },
        { "url": "https://example.com/users?page=2", "label": "2", "page": 2, "active": true },
        { "url": "https://example.com/users?page=3", "label": "3", "page": 3, "active": false },
        { "url": "https://example.com/users?page=3", "label": "Next &raquo;", "page": 3, "active": false }
    ],
    "next_page_url": "https://example.com/users?page=3",
    "path": "https://example.com/users",
    "per_page": 15,
    "prev_page_url": "https://example.com/users?page=1",
    "to": 16,
    "total": 45
}
```

`OnEachSide` controla a quantidade de links ao redor da página ativa. Na versão simples faltam o total e a última página. Com cursor, use as URLs de ida e volta ou os próprios cursores retornados.

```go
return web.JSON(users.OnEachSide(1))
```

<a name="rendering-links-with-inertia"></a>
### Links com Inertia

O Inertia entrega o paginador como uma propriedade da página. Percorra `links`, destaque a página atual e use o componente `Link` quando houver destino. Uma reticência representa uma lacuna entre os números.

```tsx
import { Link } from '@inertiajs/react';

export default function Index({ users }) {
    return (
        <nav>
            {users.links.map((link, index) =>
                link.url ? (
                    <Link key={index} href={link.url} className={link.active ? 'font-bold' : ''} dangerouslySetInnerHTML={{ __html: link.label }} />
                ) : (
                    <span key={index} dangerouslySetInnerHTML={{ __html: link.label }} />
                ),
            )}
        </nav>
    );
}
```

[Inertia com React, Vue ou Svelte](inertia.md)

<a name="infinite-scroll"></a>
### Rolagem infinita

Envolva a consulta em `inertia.Scroll` para informar como combinar páginas sucessivas. O componente `InfiniteScroll` pede novos resultados quando a pessoa se aproxima do fim.

```go
package posts

import (
	"context"

	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	return inertia.Render("Posts/Index", inertia.Props{
		"posts": inertia.Scroll(func(ctx context.Context) (any, error) {
			return model.Query[models.Post]().Latest("id").CursorPaginate(ctx, r.Page(15))
		}),
		"authors": inertia.Lazy(model.Query[models.User]().OrderBy("name").Get),
	})
}
```

Se a resposta também carrega autores, preserve a associação entre os registros ao juntar as páginas. Ao trocar filtros, reinicie os resultados acumulados.

```tsx
import { InfiniteScroll } from '@inertiajs/react';

export default function Index({ posts }) {
    return (
        <InfiniteScroll data="posts">
            {posts.data.map((post) => (
                <article key={post.id}>{post.title}</article>
            ))}
        </InfiniteScroll>
    );
}
```

[inertiajs.com](https://inertiajs.com/docs/v3/data-props/infinite-scroll)

<a name="rendering-links-in-views"></a>
### Links em templates HTML

O template `pagination::links` desenha a navegação numerada. Para uma versão simples ou por cursor use `pagination::simple`. Confira se os estilos desses componentes entram no build da folha CSS.

```go
return web.View("posts.index", posts)
```

```html
<!-- resources/views/posts/index.html -->

{{range .Items}}
    <article>{{.Title}}</article>
{{end}}

{{template "pagination::links" .}}
```

Para fazer seu próprio componente, consulte `PreviousPageURL` e `NextPageURL`. Quando o endereço está vazio, não há para onde navegar naquele sentido.

```html
{{template "pagination::simple" .}}
```

```css
@source inline("flex items-center justify-between gap-1 rounded-md border border-gray-200 border-gray-300 border-gray-900 bg-gray-900 hover:bg-gray-50 px-3 py-1.5 text-sm text-white text-gray-400 text-gray-700");
```

A coleção `Links` reúne a indicação do item atual, o texto e o endereço de cada opção.

```html
<nav>
    {{with .PreviousPageURL}}<a href="{{.}}" rel="prev">Previous</a>{{end}}
    <span>Page {{.CurrentPage}} of {{.LastPage}}</span>
    {{with .NextPageURL}}<a href="{{.}}" rel="next">Next</a>{{end}}
</nav>
```

```html
<nav>
    {{range .Links}}
        {{if .URL}}<a href="{{.URL}}" class="{{if .Active}}active{{end}}">{{.Label}}</a>{{else}}<span>{{.Label}}</span>{{end}}
    {{end}}
</nav>
```

```shell
go run . vendor:publish pagination
```

[Views](views.md) · [Paginar uma consulta](#paginating-query-results) · [Cursor pagination](#cursor-pagination)

<a name="paginator-methods"></a>
## Referência dos métodos

A primeira tabela reúne ações comuns. A segunda mostra o que depende do tipo de paginação escolhido.

| Método | Para que serve |
| --- | --- |
| `Items()` | Ler os registros desta página |
| `PerPage()` | Saber quantos itens cabem por página |
| `HasMorePages()` | Descobrir se há uma página seguinte |
| `PreviousPageURL()`, `NextPageURL()` | Obter os destinos vizinhos ou texto vazio ao alcançar os limites |
| `Map(fn)` | Transformar cada item mantendo a navegação |
| `WithQueryString()`, `Appends(values)`, `WithPath(path)` | Personalizar os endereços gerados |

| Método | Tipos | Resultado |
| --- | --- | --- |
| `CurrentPage()` | `Paginator`, `SimplePaginator` | Página atual a partir de 1 |
| `URL(page)` | `Paginator`, `SimplePaginator` | Endereço da página solicitada |
| `LastPage()` | `Paginator` | Número da última página |
| `Total()` | `Paginator` | Total de registros que atendem ao filtro |
| `Links()` | `Paginator` | Lista de links para desenhar na tela |
| `OnEachSide(count)` | `Paginator` | Define quantos números aparecem de cada lado da página ativa |
| `PreviousCursor()`, `NextCursor()` | `CursorPaginator` | Cursores vizinhos ou cursor zero nos limites |
| `OnFirstPage()` | `CursorPaginator` | Indica se a leitura está no começo |
