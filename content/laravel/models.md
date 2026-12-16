<a name="introduction"></a>
## O model representa um registro

Pense no cadastro de um artigo. A struct `Post` descreve o que uma linha guarda, e o pacote `model` oferece operações de leitura e escrita para esse tipo. Leia as tags ao lado de cada campo e procure quais valores podem faltar.

```go
// models/post.go
package models

import "time"

type Post struct {
	ID          int64      `json:"id"`
	UserID      int64      `json:"user_id"`
	Title       string     `json:"title"`
	Body        *string    `json:"body"`
	Votes       int64      `json:"votes" db:",default"`
	PublishedAt *time.Time `json:"published_at"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}
```

O handler usa a requisição como contexto e recebe um slice de posts. Uma lista vazia pode ser enviada ao navegador como `[]`, o que facilita desenhar a tela sem resultados.

```go
package posts

import (
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	posts, err := model.Query[models.Post]().
		Where("votes", ">", 100).
		WhereNotNull("published_at").
		Latest("published_at").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(posts)
}
```

[Introdução ao banco de dados](database.md) · [Migrações](migrations.md) · [Aproveitar padrões do banco](#database-defaults)

<a name="declaring-models"></a>
## Declarar um model

Escolha o tipo de cada campo de acordo com a coluna. Texto, números, booleanos, bytes e datas têm tipos diretos em Go. Para um documento JSON, use `db.JSON`. Para formatos próprios, implemente `sql.Scanner` e `driver.Valuer`. Conteúdo confidencial pode ser representado por `crypt.Encrypted` e deve ficar fora das respostas públicas.

[Introdução ao banco de dados](database.md#json-columns-and-types-of-your-own) · [Criptografia](encryption.md#encrypting-model-columns)

<a name="table-and-column-names"></a>
### Nomes das tabelas e colunas

O framework aplica convenções para poupar configurações. O tipo `BlogPost` aponta para `blog_posts` e o campo `PublishedAt` para `published_at`. Veja o que ajustar se a estrutura já existir com outros nomes.

| Elemento | Regra normal | Como personalizar |
| --- | --- | --- |
| Tabela | Nome do tipo em snake case e no plural | Método `TableName` |
| Coluna | Nome do campo em snake case | Tag como `db:"is_admin"` |
| Campo auxiliar | Fora das colunas gravadas | `db:"-"` ou tag de [relacionamento](model-relationships.md) |

```go
type Person struct {
	ID    int64  `json:"id"`
	Admin bool   `json:"admin" db:"is_admin"`
	Notes string `json:"-" db:"-"`
}

func (Person) TableName() string {
	return "members"
}
```

<a name="primary-keys"></a>
### Chave primária

`ID` é o campo que identifica a linha. Com uma chave inteira automática, o banco pode escolher o valor ao criar o registro. Para uma chave textual ou UUID, preencha o ID antes de salvar. Um tipo próprio pode implementar `encoding.TextUnmarshaler` para interpretar a chave recebida numa URL.

[Criar um model](#creating-models) · [Carregar o model pela rota](#finding-a-model-from-a-route)

<a name="timestamps"></a>
### Timestamps

`CreatedAt` registra a criação. `UpdatedAt` guarda a última mudança. Quando esses campos existem, `model.Create` preenche ambos e as atualizações renovam o segundo. Use `time.Time` ou um ponteiro se a data puder faltar.

<a name="database-defaults"></a>
### Aproveitar padrões do banco

Go inicia números com zero, textos com string vazia e booleanos com falso. Esses valores podem ser gravados mesmo sem atribuição explícita. A tag `db:",default"` permite deixar o valor inicial para o banco. Se falso for uma escolha explícita, um `*bool` ajuda a separar falso de campo omitido.

```go
type Order struct {
	ID        int64     `json:"id"`
	Status    string    `json:"status" db:",default"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}
```

<a name="json-columns"></a>
### Documentos JSON

Preferências com vários campos cabem em uma struct dentro de `db.JSON`. O documento fica disponível em `V`. Declare também a coluna JSON na migration.

```go
// models/user.go
type Preferences struct {
	Theme         string `json:"theme"`
	Notifications bool   `json:"notifications"`
}

type User struct {
	ID          int64                `json:"id"`
	Name        string               `json:"name"`
	Preferences db.JSON[Preferences] `json:"preferences"`
}
```

Para trocar apenas o tema, indique o caminho interno com `->`. Essa abordagem preserva outras opções, como o recebimento de avisos.

```go
err := model.Update(r, &user, db.Values{"preferences->theme": "dark"})
```

A mesma forma de indicar o caminho permite filtrar os registros pelo valor interno.

```go
_, err := model.Query[models.User]().Update(r, db.Values{"preferences->notifications": false})

dark, err := model.Query[models.User]().Where("preferences->theme", "=", "dark").Get(r)
```

[Introdução ao banco de dados](database.md#json-columns-and-types-of-your-own) · [Atualizar campos escolhidos](#updating-models) · [Construtor de consultas](queries.md#json-columns)

<a name="values-over-several-columns"></a>
### Um valor distribuído em várias colunas

Um preço combina quantidade e moeda. Com `db:",embed"`, os campos da struct interna podem virar colunas prefixadas, como `total_amount` e `total_currency`. O prefixo permite reutilizar o tipo na mesma tabela para um reembolso.

```go
// models/order.go
type Money struct {
	Amount   int64  `json:"amount"`
	Currency string `json:"currency"`
}

type Order struct {
	ID       int64 `json:"id"`
	Total    Money `json:"total" db:",embed"`
	Refunded Money `json:"refunded" db:"refund,embed"`
}
```

Um nome explícito na tag muda o prefixo. Uma struct anônima incorporada pode oferecer os campos diretamente.

```go
order := models.Order{Total: models.Money{Amount: 1500, Currency: "USD"}}
err := model.Create(r, &order)

err = model.Update(r, &order, db.Values{"refund": models.Money{Amount: 500, Currency: "USD"}})

paid, err := model.Query[models.Order]().Where("total", "=", order.Total).Get(r)
large, err := model.Query[models.Order]().Where("total_amount", ">", 1000).Get(r)
```

[Construtor de consultas](queries.md)

<a name="retrieving-models"></a>
## Recuperar registros

`model.Query` parte do tipo Go e sabe qual tabela consultar. Aplique condições, combine tabelas e termine com o método que corresponde ao resultado desejado. Confira sempre o erro.

| Método | Resultado |
| --- | --- |
| `Get(ctx)` | `[]Post` |
| `First(ctx)` | Primeiro post ou erro de ausência |
| `Find(ctx, key)` | Post com a chave indicada ou erro de ausência |
| `Sole(ctx)` | Um único post. Zero ou vários produzem erro |
| `Count(ctx)` | `int` |
| `CountDistinct(ctx, column)` | Quantidade de valores distintos na coluna |
| `Exists(ctx)` | `bool` |
| `Pluck[V](ctx, column)` | Lista de valores do tipo `V` |
| `Value[V](ctx, column)` | Valor da primeira linha ou erro de ausência |
| `Sum[V](ctx, column)` | Soma ou zero se não houver registros |
| `Avg[V](ctx, column)`, `Min[V]`, `Max[V]` | Média, menor valor ou maior valor |

Uma consulta individual sem resultado devolve `*db.NotFoundError`. Você pode encaminhá-lo com `web.Fail` ou verificar `errors.Is(err, sql.ErrNoRows)` para escolher uma resposta.

```go
post, err := model.Query[models.Post]().Where("title", "=", "Hello").First(r)
if err != nil {
	return web.Fail(err) // a 404 when no post has the title
}
```

```go
posts, err := model.Query[models.Post]().OrderBy("title").FindMany(r, form.PostIDs)
```

`FindMany` trabalha com várias chaves e `model.Keys` extrai os identificadores de uma coleção. Para resultados de uma coluna, informe o tipo de valor esperado.

```go
users, err := model.Query[models.User]().OrderBy("name").Limit(10).Get(r)
// ...
posts, err := model.Query[models.Post]().WhereIn("user_id", model.Keys(users)).Get(r)
```

```go
titles, err := model.Query[models.Post]().OrderBy("title").Pluck[string](r, "title")
votes, err := model.Query[models.Post]().Where("user_id", "=", user.ID).Sum[int64](r, "votes")
```

```go
posts, err := model.Query[models.Post]().
	Where("votes", ">", 100).
	Union(model.Query[models.Post]().WhereNull("published_at")).
	Latest("id").
	Get(r)
```

[Construtor de consultas](queries.md) · [Subconsultas entre models](#subqueries)

<a name="subqueries"></a>
### Subconsultas entre models

Uma lista pode depender de outra. Para achar artigos de autores banidos, selecione os identificadores desses usuários e passe a consulta para `WhereIn`. Outra possibilidade é testar se há uma associação correspondente com `WhereExists`.

```go
banned := model.Query[models.User]().Where("banned", "=", true).Select("id")

posts, err := model.Query[models.Post]().WhereIn("user_id", banned).Get(r)
```

[Construtor de consultas](queries.md#subqueries-and-exists) · [Validação dos nomes de coluna](#column-names-are-checked)

<a name="column-names-are-checked"></a>
### Validação dos nomes de coluna

Um nome escrito errado dentro de uma string pode escapar à compilação. O framework verifica as colunas conhecidas do model ao montar a consulta. Observe como o erro aponta para o nome incorreto.

```text
model: Post has no column "vots": its columns are id, user_id, title, body, votes, published_at, created_at, updated_at
```

Expressões SQL livres, como `WhereRaw`, ficam sob responsabilidade de quem escreve a consulta.

```go
posts, err := model.Query[models.Post]().
	Join("users", "users.id", "=", "user_id").
	Where("users.active", "=", true).
	Get(r)
```

<a name="comparing-models"></a>
### Mesma linha ou mesmos dados

`model.Is` compara a identidade de dois registros pelos ponteiros dos models. Isso permite verificar se o autor do comentário é a mesma pessoa que publicou o artigo. Comparar todos os campos responderia a outra pergunta, pois um dos objetos pode conter dados mais recentes.

```go
post, err := model.Query[models.Post]().With("user", "comments.user").Find(r, r.PathValue("post"))
if err != nil {
	return web.Fail(err)
}

for _, comment := range post.Comments {
	fromAuthor := model.Is(comment.User, post.User)
	// ...
}
```

[Relacionamentos](model-relationships.md)

<a name="ordering-results"></a>
### Ordenar o resultado

Combine `OrderBy` ou `OrderByDesc` com uma chave de desempate para manter uma lista previsível. `Latest` e `Oldest` facilitam a ordenação por data. Use a mesma ordem quando trocar `Get` por `Paginate`.

```go
posts, err := model.Query[models.Post]().
	OrderByDesc("votes").
	OrderBy("title").
	Get(r)
```

```go
posts, err := model.Query[models.Post]().Latest("created_at").Limit(10).Get(r)
```

[Paginação](pagination.md)

<a name="scopes"></a>
### Scopes reutilizáveis

Um `scope` reúne condições que se repetem, como “já publicado” ou “popular”. Extraia essas regras para uma função e aplique-a com `Scope`. Assim o blog e a pesquisa usam o mesmo critério.

```go
// models/post.go
func Popular(q *model.Builder[Post]) *model.Builder[Post] {
	return q.Where("votes", ">", 100)
}

func Published(q *model.Builder[Post]) *model.Builder[Post] {
	return q.WhereNotNull("published_at")
}
```

```go
posts, err := model.Query[models.Post]().
	Scope(models.Popular).
	Scope(models.Published).
	Latest("published_at").
	Get(r)
```

Quando um filtro depende da escolha do visitante, `When` permite incluí-lo apenas no caso necessário.

```go
func By(userID int64) func(*model.Builder[Post]) *model.Builder[Post] {
	return func(q *model.Builder[Post]) *model.Builder[Post] {
		return q.Where("user_id", "=", userID)
	}
}
```

```go
search := r.Query("search")

posts, err := model.Query[models.Post]().
	When(search != "", func(q *model.Builder[models.Post]) *model.Builder[models.Post] {
		return q.Where("title", "like", "%"+search+"%")
	}).
	Get(r)
```

<a name="chunking-and-streaming"></a>
### Vários registros sem lotar a memória

Para atualizar um arquivo grande, processe lotes com `ChunkByID` ou percorra `LazyByID`. Há variantes em ordem decrescente. Um cursor lê uma linha por vez na mesma conexão. Se precisar gravar durante a leitura, avalie lotes para liberar a conexão entre as consultas.

```go
func DeleteUnvotedPosts(ctx context.Context) error {
	unvoted := model.Query[models.Post]().Where("votes", "=", 0)

	for posts, err := range unvoted.ChunkByID(ctx, 100) {
		if err != nil {
			return err
		}
		for _, post := range posts {
			if err := model.Delete(ctx, &post); err != nil {
				return err
			}
		}
	}

	return nil
}
```

[Console](console.md) · [Relacionamentos](model-relationships.md#eager-loading)

<a name="finding-a-model-from-a-route"></a>
## Carregar o model pela rota

Na URL `/posts/42`, o trecho variável corresponde à chave do artigo. `model.FromRoute` recebe o nome do parâmetro, converte o texto no tipo da chave e busca o registro. Um valor incompatível ou ausente pode resultar em HTTP 404.

```go
// routes/web.go
route.Get("/posts/{post}", posts.Show).Name("posts.show")
```

Observe a diferença entre ler o ID para repassá-lo a outra operação e carregar o artigo inteiro. Para uma chave já disponível em Go, existe `model.Find`.

```go
func Show(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(post)
}
```

```go
author, err := model.Find[models.User](r, post.UserID)
```

<a name="customizing-the-key"></a>
### Identificar por slug

Um `slug` é uma forma curta de escrever o título na URL. Se todas as rotas procuram posts pelo slug, informe o nome da coluna em `RouteKeyName`. Use uma restrição única para impedir endereços ambíguos.

```go
// models/post.go
func (Post) RouteKeyName() string { return "slug" }
```

```go
return web.RedirectRoute("posts.show", "post", model.RouteKey(&post)) // /posts/hello-world
```

Também é possível definir a coluna em apenas uma rota ou chamar `FromRouteBy`. Em uma consulta filtrada, `FromRoute` respeita as condições anteriores. Assim um rascunho pode ficar fora do blog público.

```go
// routes/web.go
route.Get("/blog/{post:slug}", posts.Show).Name("blog.show")
```

```go
post, err := model.FromRouteBy[models.Post](r, "post", "slug")
```

```go
post, err := model.Query[models.Post]().Scope(models.Published).FromRoute(r, "post")
```

<a name="nested-models"></a>
### Rotas com dois níveis

Em `/users/{user}/posts/{post}`, o post precisa pertencer ao usuário indicado. Faça a segunda busca dentro da relação do primeiro model. A mesma ideia vale para procurar uma pessoa entre os membros de uma equipe. Depois, confira a permissão de quem fez a requisição.

```go
func Show(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	post, err := model.Related[models.Post](&user, "posts").FromRoute(r, "post")
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(post)
}
```

[Relacionamentos](model-relationships.md#querying-related-models)

<a name="creating-models"></a>
## Criar um model

Preencha a struct com os dados permitidos e passe seu endereço a `model.Create`. Assim a função pode preencher o ID gerado pelo banco. Para um conflito de chave única, `db.IsUniqueViolation` ajuda a explicar ao visitante por que o registro foi recusado.

```go
post := models.Post{Title: "My first post"}
if err := model.Create(r, &post); err != nil {
	return web.Fail(err)
}

return web.RedirectRoute("posts.show", "post", post.ID)
```

[Timestamps](#timestamps) · [Aproveitar padrões do banco](#database-defaults)

<a name="taking-values-from-a-form"></a>
### Dados vindos de formulários

Um navegador pode enviar campos que nunca apareceram no formulário. Defina uma estrutura de entrada com o que o usuário pode informar, valide-a e copie os campos aceitos. No cadastro de um artigo, determine no servidor o autor e a quantidade inicial de votos.

```go
package posts

import (
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"

	"app/models"
)

type StorePost struct {
	Title string `json:"title"`
	Body  string `json:"body"`
}

func (StorePost) Rules() validation.Rules {
	return validation.Rules{
		"title": {rule.Required, rule.Max(255)},
		"body":  {rule.Required},
	}
}

func Store(r *web.Request) *web.Response {
	var form StorePost
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	post := models.Post{Title: form.Title, Body: &form.Body}
	if err := model.Create(r, &post); err != nil {
		return web.Fail(err)
	}

	return web.RedirectRoute("posts.show", "post", post.ID)
}
```

[Validação](validation.md)

<a name="creating-many-models"></a>
### Criar registros em lote

`CreateMany` processa os models com o ciclo de criação individual. Para uma carga grande, `InsertMany` agrupa inserções e evita recuperar os registros. Nesse caminho os IDs gerados ficam fora das structs locais e não são disparados hooks ou eventos.

```go
posts := []models.Post{
	{Title: "Release notes", UserID: user.ID},
	{Title: "Upgrade guide", UserID: user.ID},
}
if err := model.CreateMany(r, posts); err != nil {
	return web.Fail(err)
}

// posts[0].ID and posts[1].ID hold the new IDs.
```

[Hooks antes da escrita](#hooks) · [Eventos depois da operação](#events) · [Relacionamentos](model-relationships.md#creating-related-models)

<a name="finding-or-creating-models"></a>
### Encontrar ou criar

Ao digitar uma etiqueta, o visitante pode estar escolhendo uma já existente. `FirstOrCreate` procura pelas condições indicadas e cadastra o que faltar. Uma restrição única no slug protege a operação quando há requisições simultâneas.

```go
// models/tag.go
type Tag struct {
	ID        int64     `json:"id"`
	Slug      string    `json:"slug"`
	Name      string    `json:"name"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}
```

```go
package tags

import (
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Store(r *web.Request) *web.Response {
	var form StoreTag
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	tag, _, err := model.FirstOrCreate[models.Tag](r,
		db.Values{"slug": form.Slug},
		db.Values{"name": form.Name},
	)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(tag)
}
```

Se os dados de um registro existente também devem mudar, use `UpdateOrCreate`. Separe os campos que identificam a linha daqueles que podem receber novos valores.

```go
tag, _, err := model.UpdateOrCreate[models.Tag](r,
	db.Values{"slug": form.Slug},
	db.Values{"name": form.Name},
)
```

```go
user, created, err := model.FirstOrCreate[models.User](r,
	db.Values{"email": profile.Email},
	db.Values{"name": profile.Name},
)
if err != nil {
	return web.Fail(err)
}

if created {
	// Queue the welcome email to user.Email...
}
```

[Atualizar campos escolhidos](#updating-models)

<a name="upserts"></a>
### Sincronização com upsert

Uma lista enviada pelo fornecedor contém produtos novos e antigos. `model.Upsert` usa a chave única, como `sku`, para decidir entre inserir e atualizar. Escolha as colunas editáveis e preserve a data de criação dos itens existentes.

```go
// models/product.go
type Product struct {
	ID        int64     `json:"id"`
	SKU       string    `json:"sku"`
	Name      string    `json:"name"`
	Price     int64     `json:"price"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}
```

```go
func ImportProducts(ctx context.Context) error {
	products := []models.Product{
		{SKU: "TSHIRT-M", Name: "T-shirt, medium", Price: 2500},
		{SKU: "TSHIRT-L", Name: "T-shirt, large", Price: 2500},
	}

	_, err := model.Upsert(ctx, products, []string{"sku"}, "name", "price")

	return err
}
```

<a name="replicating-models"></a>
### Duplicar um registro

`model.Replicate` prepara uma cópia com ID e horários zerados. Altere o que difere, como o tipo de endereço, e crie outra linha. Revise também campos únicos para não reaproveitar identificadores que o banco exige que sejam diferentes.

```go
billing := model.Replicate(shipping)
billing.Kind = "billing"

if err := model.Create(r, &billing); err != nil {
	return web.Fail(err)
}
```

```go
billing := model.Replicate(shipping)
billing.Kind = "billing"
billing.Instructions = nil
```

<a name="updating-models"></a>
## Atualizar campos escolhidos

Com `model.Update`, informe só as colunas que podem mudar. A função ajusta o horário de atualização. Reaproveite a validação do cadastro quando o formulário for equivalente. Se outro processo já removeu a linha, trate o erro de registro ausente.

```go
package posts

import (
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Update(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	var form UpdatePost
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	if err := model.Update(r, &post, db.Values{"title": form.Title}); err != nil {
		return web.Fail(err)
	}

	return web.RedirectRoute("posts.show", "post", post.ID)
}
```

```go
published, err := model.Query[models.Post]().
	WhereNull("published_at").
	Update(r, db.Values{"published_at": date.Now(r)})
```

<a name="saving-every-column"></a>
### Salvar a struct inteira

`model.Save` escreve o conjunto dos campos editáveis. Use quando o model carregado contém o estado que deve ir ao banco. Dados antigos podem substituir mudanças simultâneas em outras colunas. Para uma linha nova, escolha `model.Create`.

```go
published := date.Now(r)
post.Title = "Release notes"
post.PublishedAt = &published

err := model.Save(r, &post)
```

<a name="incrementing-a-column"></a>
### Contadores

Se dois leitores votarem juntos, ler o total antigo e escrever o novo no programa pode perder um voto. `model.Increment` faz a soma diretamente no banco. `Decrement` permite o caminho inverso. Para uma expressão mais elaborada, passe `db.Raw` no mapa de atualização.

```go
err := model.Increment(r, &post, "votes", 1)
err = model.Decrement(r, &post, "votes", 1)
```

```go
changed, err := model.Query[models.Post]().Where("user_id", "=", user.ID).Increment(r, "votes", 1)
```

[Hooks antes da escrita](#hooks) · [Eventos depois da operação](#events)

<a name="reloading-from-the-database"></a>
### Buscar o estado mais recente

Outra requisição pode ter alterado o mesmo registro. `Refresh` atualiza a struct que você já possui. `Fresh` entrega outra instância, útil para comparar o antes e o depois. Os dois dependem de o registro ainda existir.

```go
if err := model.Refresh(r, &post); err != nil {
	return web.Fail(err)
}
```

```go
stored, err := model.Fresh(r, &post)
```

<a name="deleting-models"></a>
## Excluir registros

`model.Delete` remove a linha do model carregado. Quando você tem uma seleção de IDs, `Destroy` carrega os itens e executa cada exclusão numa transação, com os hooks correspondentes. IDs inexistentes são ignorados nessa operação em lote. Confira a quantidade removida.

```go
func Destroy(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &post); err != nil {
		return web.Fail(err)
	}

	return web.RedirectRoute("posts.index")
}
```

```go
deleted, err := model.Destroy[models.Post](r, form.PostIDs...)
```

```go
deleted, err := model.Query[models.Post]().WhereNull("published_at").Delete(r)
```

[Hooks antes da escrita](#hooks) · [Eventos depois da operação](#events)

<a name="models-in-transactions"></a>
## Transações com models

Um voto e a atualização do contador precisam ser confirmados juntos. Dentro de `db.Transaction`, use o contexto fornecido à função em cada operação. Devolva o erro assim que uma delas falhar para que o framework desfaça as anteriores.

```go
func Vote(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	err = db.Transaction(r, func(ctx context.Context) error {
		vote := models.Vote{PostID: post.ID}
		if err := model.Create(ctx, &vote); err != nil {
			return err
		}

		return model.Update(ctx, &post, db.Values{"votes": db.Raw("votes + ?", 1)})
	})
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(post)
}
```

[Introdução ao banco de dados](database.md#transactions)

<a name="serializing-models"></a>
## Serializar a resposta

`web.JSON` e o Inertia levam os campos exportados até o navegador. Ajuste os nomes com tags `json` e use `omitzero` quando a ausência for significativa. Oculte segredos com `json:"-"`, inclusive se a coluna estiver criptografada no banco.

```go
// models/user.go
type User struct {
	ID            int64     `json:"id"`
	Name          string    `json:"name"`
	Email         string    `json:"email"`
	Password      string    `json:"-"`
	RememberToken *string   `json:"-"`
	InternalNotes *string   `json:"-"`
	CreatedAt     time.Time `json:"created_at"`
}
```

```go
type PublicProfile struct {
	ID   int64  `json:"id"`
	Name string `json:"name"`
}

func Show(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(PublicProfile{ID: user.ID, Name: user.Name})
}
```

[Inertia com React, Vue ou Svelte](inertia.md) · [Relacionamentos](model-relationships.md#relationships-in-json) · [Criptografia](encryption.md#encrypting-model-columns)

<a name="hooks"></a>
## Hooks antes da escrita

Um `hook` é um método executado durante a operação no model. Ele pode calcular um slug ou recusar a alteração de um artigo bloqueado. Em uma edição, o model ainda contém o valor antigo. Procure o título novo no mapa `values` e grave nele as alterações desejadas.

| Hook | Entrada | Momento |
| --- | --- | --- |
| `Creating(ctx)` | Model a ser criado | Antes da inserção. Alterações entram na nova linha |
| `Updating(ctx, values)` | Model anterior e mapa das mudanças | Antes da edição. O mapa define os valores gravados |
| `Deleting(ctx)` | Model selecionado | Antes de apagar |

Um erro devolvido pelo hook interrompe a escrita. No handler, transforme conflitos previstos numa resposta adequada, como HTTP 409.

```go
// models/article.go
package models

import (
	"context"
	"errors"
	"strings"
	"time"

	"github.com/laravel/go-framework/db"
)

var ErrLocked = errors.New("the article is locked")

type Article struct {
	ID        int64     `json:"id"`
	Title     string    `json:"title"`
	Slug      string    `json:"slug"`
	Locked    bool      `json:"locked"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

func (a *Article) Creating(ctx context.Context) error {
	a.Slug = slug(a.Title)

	return nil
}

func (a *Article) Updating(ctx context.Context, values db.Values) error {
	if a.Locked {
		return ErrLocked
	}
	if title, ok := values["title"].(string); ok {
		values["slug"] = slug(title)
	}

	return nil
}

func (a *Article) Deleting(ctx context.Context) error {
	if a.Locked {
		return ErrLocked
	}

	return nil
}

func slug(title string) string {
	return strings.ToLower(strings.Join(strings.Fields(title), "-"))
}
```

[Tratamento de erros](errors.md#errors-with-their-own-status) · [Qual operação dispara cada mecanismo](#which-writes-run-hooks)

<a name="events"></a>
## Eventos depois da operação

Com eventos, outras partes do programa podem reagir à criação, edição ou exclusão. Cadastre um listener para um tipo específico, como `model.Created[models.User]`, e inclua-o em `listeners.All`. A reação pode ocorrer depois da confirmação da transação.

```go
// listeners/send_welcome_email.go
package listeners

import (
	"context"

	"github.com/laravel/go-framework/model"

	"app/models"
)

func SendWelcomeEmail(ctx context.Context, e model.Created[models.User]) error {
	// Send the welcome email to e.Model.Email...

	return nil
}
```

```go
// listeners/listeners.go
var All = []laravel.Listener{
	laravel.Listen(SendWelcomeEmail),
}
```

Diferencie o que precisa validar ou mudar o registro antes de salvar do que apenas reage à operação concluída.

```go
func NotifyPreviousEmail(ctx context.Context, e model.Updated[models.User]) error {
	change, ok := e.Changed("email")
	if !ok {
		return nil
	}

	// Tell change.Old.(string), the previous address, that the account
	// now uses e.Model.Email...

	return nil
}
```

[Eventos](events.md) · [Transações com models](#models-in-transactions)

<a name="muting-events"></a>
### Silenciar eventos

Um seeder de demonstração pode criar usuários sem iniciar mensagens de boas-vindas. Passe `event.Muted(ctx)` às operações. Os hooks continuam ativos, portanto os campos calculados por eles permanecem preenchidos.

```go
// database/seeders/users.go
package seeders

import (
	"context"

	"github.com/laravel/go-framework/event"
	"github.com/laravel/go-framework/model"

	"app/models"
)

func users(ctx context.Context) error {
	users := []models.User{
		{Name: "Taylor", Email: "taylor@laravel.com"},
		{Name: "Abigail", Email: "abigail@laravel.com"},
	}

	return model.CreateMany(event.Muted(ctx), users)
}
```

[Carga inicial de dados](seeding.md)

<a name="which-writes-run-hooks"></a>
### Qual operação dispara cada mecanismo

As operações individuais conhecem o estado do model. Escritas em massa feitas diretamente na consulta podem alterar muitas linhas sem carregá-las. Confira a tabela antes de depender de um hook para uma regra obrigatória.

| Operação | Hook | Evento |
| --- | --- | --- |
| `model.Create`, `model.CreateMany`, `model.CreateRelated` e `model.CreateManyRelated` | `Creating` | `Created` |
| `model.FirstOrCreate` | `Creating` na inserção | `Created` na inserção |
| `model.UpdateOrCreate` | `Creating` ou `Updating` | `Created` ou `Updated` |
| `model.Update` e `model.Save` | `Updating` | `Updated` |
| `model.Delete` e `model.Destroy` | `Deleting` | `Deleted` para cada model |
| `model.Upsert`, `model.InsertMany` e `Update` ou `Delete` na consulta | Nenhum | Nenhum |

<a name="testing"></a>
## Testar pela identidade

Use uma factory para criar os dados, faça a requisição e confira a existência do registro com `AssertModelExists` ou `AssertModelMissing`. Use o ID realmente devolvido pela criação para o teste funcionar mesmo se a sequência do banco começar em outro número.

```go
// tests/feature/posts_test.go
func TestUsersCanDeleteTheirPosts(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	post := client.Create(factories.Post.For("user", user))

	client.ActingAs(&user).Delete(fmt.Sprintf("/posts/%d", post.ID)).AssertRedirect("/posts")

	client.AssertModelMissing(&post)
}
```

[Fábricas de modelos](factories.md) · [Testes](testing.md#refreshing-the-database)
