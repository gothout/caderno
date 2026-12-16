<a name="introduction"></a>
## Como os registros se ligam

Numa biblioteca, um autor pode ter escrito vários livros. Se cada livro tiver um autor cadastrado, a busca também pode partir do livro para chegar à pessoa. Os exemplos seguem essa ideia com usuários, posts e comentários.

```go
// models/post.go
package models

import "time"

type Post struct {
	ID          int64      `json:"id"`
	UserID      int64      `json:"user_id"`
	Title       string     `json:"title"`
	Votes       int64      `json:"votes" db:",default"`
	PublishedAt *time.Time `json:"published_at"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`

	User     *User     `json:"user,omitzero" model:"belongs_to"`
	Comments []Comment `json:"comments,omitzero" model:"has_many"`
}
```

A tag no model descreve a ligação. `With` pede os registros associados junto com a lista principal.

```go
// models/comment.go
package models

type Comment struct {
	ID       int64  `json:"id"`
	PostID   int64  `json:"post_id"`
	UserID   int64  `json:"user_id"`
	Body     string `json:"body"`
	Approved bool   `json:"approved" db:",default"`

	User *User `json:"user,omitzero" model:"belongs_to"`
}
```

Veja no JSON a diferença entre o registro principal e os dados que vieram de outras tabelas.

```go
package posts

import (
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	post, err := model.Query[models.Post]().
		With("user", "comments").
		Find(r, r.PathValue("post"))
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"title":    post.Title,
		"author":   post.User.Name,
		"comments": len(post.Comments),
	})
}
```

[Introdução aos modelos](models.md) · [Eager loading](#eager-loading)

<a name="declaring-relationships"></a>
## Declarar uma relação

Para uma associação individual, use um ponteiro. Para uma coleção, use um slice. O nome usado em consultas segue a forma snake case do campo. A tag `model` diz ao framework como encontrar os registros.

| Tag | Tipo do campo | O que contém |
| --- | --- | --- |
| `model:"belongs_to"` | `*User` | Registro indicado por uma chave desta linha |
| `model:"has_one"` | `*Profile` | Registro que aponta para esta linha |
| `model:"has_many"` | `[]Comment` | Coleção de registros que apontam para esta linha |
| `model:"belongs_to_many"` | `[]Tag` | Registros unidos por uma tabela intermediária |
| `model:"morph_to"` | Interface `Commentable` | Registro identificado por um tipo e uma chave |
| `model:"morph_one,name=imageable"` | `*Image` | Um registro associado por tipo e chave |
| `model:"morph_many,name=commentable"` | `[]Comment` | Vários registros associados por tipo e chave |
| `model:"morph_to_many,name=taggable"` | `[]Tag` | Registros ligados por tabela intermediária polimórfica |
| `model:"morphed_by_many,name=taggable"` | `[]Post` | Registros de um tipo específico na associação polimórfica |
| `model:"has_one_through,through=car.owner"` | `*Owner` | Registro alcançado por outro relacionamento |
| `model:"has_many_through,through=environments.deployments"` | `[]Deployment` | Coleção alcançada por uma sequência de relacionamentos |

Os exemplos usam `With` para carregar a relação e `Has` para filtrar pela existência dela.

```text
model: Post has no relationship "coments": its relationships are user, comments
```

[Relações polimórficas](#polymorphic-relationships)

<a name="belongs-to"></a>
### Belongs to

Um post pertence a um usuário. O campo `user_id` fica no próprio post e informa qual usuário procurar. A partir do nome `User`, o framework deduz o nome da chave.

```go
type Post struct {
	ID       int64  `json:"id"`
	UserID   int64  `json:"user_id"`
	EditorID *int64 `json:"editor_id"`

	User   *User `json:"user,omitzero" model:"belongs_to"`
	Editor *User `json:"editor,omitzero" model:"belongs_to"`
}
```

Se os nomes diferirem, `foreign_key` identifica a coluna local e `owner_key` a coluna da tabela consultada. Por exemplo, uma referência pode usar o e-mail em vez do ID.

```go
Author *User `json:"author,omitzero" model:"belongs_to,foreign_key=author_email,owner_key=email"`
```

<a name="has-one-and-has-many"></a>
### Has one e has many

Na direção inversa, um usuário procura posts que tenham seu ID em `user_id`. `has_many` guarda todos os encontrados. `has_one` serve para um vínculo único, como um perfil. Garanta a unicidade necessária no banco.

```go
// models/user.go
type User struct {
	ID    int64  `json:"id"`
	Name  string `json:"name"`
	Email string `json:"email"`
	// Other fields...

	Posts []Post `json:"posts,omitzero" model:"has_many"`
}
```

`foreign_key` aponta agora para a coluna na outra tabela. `local_key` permite escolher um campo de origem diferente do ID.

```go
Profile *Profile `json:"profile,omitzero" model:"has_one"`
```

```go
AuthoredPosts []Post `json:"authored_posts,omitzero" model:"has_many,foreign_key=author_email,local_key=email"`
```

<a name="belongs-to-many"></a>
### Belongs to many

Um post pode ter várias etiquetas e uma etiqueta pode pertencer a muitos posts. Uma tabela intermediária contém um par de identificadores para cada vínculo. Ao adicionar uma etiqueta existente, crie só a ligação.

| Opção | Convenção | Exemplo com Post e Tag |
| --- | --- | --- |
| `table` | Tipos em snake case, em ordem alfabética e unidos por sublinhado | `post_tag` |
| `parent_column` | Tipo de origem seguido de `_id` | `post_id` |
| `related_column` | Tipo de destino seguido de `_id` | `tag_id` |

O nome das colunas e da tabela pode ser ajustado na tag quando o banco usa outra convenção.

```go
// models/post.go
type Post struct {
	ID int64 `json:"id"`
	// ...

	Tags []Tag `json:"tags,omitzero" model:"belongs_to_many"`
}
```

```go
// models/tag.go
type Tag struct {
	ID   int64  `json:"id"`
	Name string `json:"name"`

	Posts []Post `json:"posts,omitzero" model:"belongs_to_many"`
}
```

```go
// database/migrations/2026_11_10_130000_create_post_tag_table.go
package migrations

import (
	"context"

	"github.com/laravel/go-framework/schema"
)

func createPostTagTable(ctx context.Context) error {
	return schema.Create(ctx, "post_tag", func(table *schema.Blueprint) {
		table.ForeignID("post_id").Constrained().CascadeOnDelete()
		table.ForeignID("tag_id").Constrained().CascadeOnDelete()

		table.Unique("post_id", "tag_id")
	})
}
```

```go
Roles []Role `json:"roles,omitzero" model:"belongs_to_many,table=role_user,parent_column=member_id,related_column=role_id"`
```

[Migrações](migrations.md)

<a name="has-one-of-many"></a>
### Escolher um registro entre muitos

Um cliente tem um histórico de pedidos, mas o painel mostra apenas o último. Combine `has_one` e `of_many`. É possível escolher o mais antigo, o maior ou o menor valor de uma coluna.

```go
// models/user.go
type User struct {
	ID int64 `json:"id"`
	// ...

	Orders      []Order `json:"orders,omitzero" model:"has_many"`
	LatestOrder *Order  `json:"latest_order,omitzero" model:"has_one,of_many=latest"`
}
```

```go
LatestOrder  *Order `json:"latest_order,omitzero" model:"has_one,of_many=max:placed_at"`
LargestOrder *Order `json:"largest_order,omitzero" model:"has_one,of_many=max:price"`
```

Ao filtrar a relação, a condição é examinada no pedido escolhido. O último pedido estar pendente é uma pergunta diferente de existir algum pedido pendente.

```go
waiting, err := model.Query[models.User]().
	WhereHas("latest_order", func(q *model.Builder[models.Order]) *model.Builder[models.Order] {
		return q.Where("status", "=", "pending")
	}).
	With("latest_order").
	Get(r)
```

[Relações through](#has-many-through) · [Restringir o que será carregado](#constraining-eager-loads) · [Relações com filtro fixo](#filtered-relationships)

<a name="filtered-relationships"></a>
### Relações com filtro fixo

Um `scope` aplica condições sempre que a relação é consultada. Assim, um campo de posts publicados pode ser usado com `With`, contagens e filtros de existência.

```go
// models/post.go
func (Post) Published(q *model.Builder[Post]) *model.Builder[Post] {
	return q.WhereNotNull("published_at")
}
```

```go
// models/user.go
type User struct {
	ID int64 `json:"id"`
	// ...

	Posts          []Post `json:"posts,omitzero" model:"has_many"`
	PublishedPosts []Post `json:"published_posts,omitzero" model:"has_many,scope=Published"`
}
```

Em uma relação de muitos para muitos, a sincronização respeita o conjunto filtrado. Ao criar o vínculo, informe os campos necessários para que ele entre nesse conjunto. O filtro por cargo de administrador, por exemplo, não atribui o cargo sozinho.

```go
authors, err := model.Query[models.User]().Has("published_posts").With("published_posts").Get(r)
```

```go
// models/role.go
func (Role) Administered(q *model.Builder[Role]) *model.Builder[Role] {
	return q.Where("role_user.level", "=", "admin")
}
```

```go
AdminRoles []Role `json:"admin_roles,omitzero" model:"belongs_to_many,table=role_user,scope=Administered"`
```

```go
err := model.AttachWith(r, &user, "admin_roles", map[int64]db.Values{
	role.ID: {"level": "admin"},
})
```

[Introdução aos modelos](models.md#scopes) · [Somas e outros indicadores](#sums-extremes-averages-and-existence) · [Attach, detach, sync e toggle](#attaching-and-syncing-join-rows) · [Relações through](#has-many-through)

<a name="has-many-through"></a>
### Relações through

Um projeto possui ambientes e cada ambiente registra deploys. Para buscar os deploys do projeto, `through` descreve o trajeto pelas duas relações. Use `has_many_through` para a coleção e `has_one_through` para um resultado individual.

```go
// models/project.go
type Project struct {
	ID   int64  `json:"id"`
	Name string `json:"name"`

	Environments []Environment `json:"environments,omitzero" model:"has_many"`
	Deployments  []Deployment  `json:"deployments,omitzero" model:"has_many_through,through=environments.deployments"`
}
```

```go
// models/environment.go
type Environment struct {
	ID        int64  `json:"id"`
	ProjectID int64  `json:"project_id"`
	Name      string `json:"name"`

	Deployments []Deployment `json:"deployments,omitzero" model:"has_many"`
}
```

A consulta inclui a tabela intermediária. Você pode filtrar o ambiente de produção e depois recuperar os deploys correspondentes.

```go
CarOwner         *Owner      `json:"car_owner,omitzero" model:"has_one_through,through=car.owner"`
LatestDeployment *Deployment `json:"latest_deployment,omitzero" model:"has_one_through,through=environments.deployments,of_many=latest"`
```

```go
deployments, err := model.Related[models.Deployment](&project, "deployments").
	Where("environments.name", "=", "production").
	Get(r)
```

[Relações com filtro fixo](#filtered-relationships) · [Escolher um registro entre muitos](#has-one-of-many)

<a name="eager-loading"></a>
## Eager loading

Uma lista de cem posts pode executar uma consulta para a lista e mais cem para descobrir cada autor. Esse desperdício é conhecido como problema N+1. Com `With`, o framework reúne as chaves e busca os dados relacionados em conjunto. Solicite apenas os vínculos que a tela usa.

```go
posts, err := model.Query[models.Post]().With("user").Latest("created_at").Get(r)
if err != nil {
	return web.Fail(err)
}

for _, post := range posts {
	fmt.Println(post.Title, "by", post.User.Name)
}
```

[Paginação](pagination.md)

<a name="nested-eager-loading"></a>
### Eager loading em níveis

Para mostrar comentários e seus autores, indique o caminho com pontos. O framework percorre as relações em sequência. Confira se o segundo nome pertence ao model carregado no primeiro passo.

```go
posts, err := model.Query[models.Post]().With("user", "comments.user").Get(r)
```

<a name="constraining-eager-loads"></a>
### Restringir o que será carregado

`WithQuery` aceita uma função para configurar a consulta dos registros associados. Você pode ordenar e limitar os posts por autor. O filtro atua nos filhos carregados. Para remover do resultado os autores sem correspondência, use uma condição de existência.

```go
users, err := model.Query[models.User]().
	WithQuery("posts", func(q *model.Builder[models.Post]) *model.Builder[models.Post] {
		return q.With("comments").Latest("created_at").Limit(3)
	}).
	Get(r)
```

<a name="counting-related-models"></a>
### Contagem das relações

Se a tela mostra apenas o número de comentários, economize a transferência dos textos. Declare o campo de contagem no model e solicite `WithCount`. Para contar apenas comentários aprovados, use `WithCountQuery`.

```go
type Post struct {
	// ...

	Comments      []Comment `json:"comments,omitzero" model:"has_many"`
	CommentsCount int       `json:"comments_count" model:"count"`
}
```

```go
posts, err := model.Query[models.Post]().WithCount("comments").Get(r)
if err != nil {
	return web.Fail(err)
}

for _, post := range posts {
	fmt.Println(post.Title, "has", post.CommentsCount, "comments")
}
```

Um ponteiro para inteiro ajuda a distinguir zero resultados de uma contagem que ainda não foi solicitada.

```go
posts, err := model.Query[models.Post]().
	WithCountQuery("comments", func(q *model.Builder[models.Comment]) *model.Builder[models.Comment] {
		return q.Where("approved", "=", true)
	}).
	Get(r)
```

<a name="sums-extremes-averages-and-existence"></a>
### Somas e outros indicadores

Os métodos `WithSum`, `WithAvg`, `WithMin`, `WithMax` e `WithExists` calculam informações sobre o conjunto relacionado. Defina a operação, o caminho da relação e a coluna.

| Tag | Tipo | Quando faltam registros |
| --- | --- | --- |
| `sum=posts.votes` | Inteiro ou ponto flutuante | 0 |
| `avg=posts.votes` | Ponto flutuante, geralmente `*float64` | `nil` |
| `min=posts.votes`, `max=posts.votes` | Tipo da coluna ou ponteiro para ele | `nil` ou valor zero |
| `exists=posts` | `bool` | `false` |

Repare no comportamento quando a relação está vazia. Uma média ausente e uma média igual a zero comunicam coisas diferentes.

```go
// models/user.go
type User struct {
	ID int64 `json:"id"`
	// ...

	Posts         []Post     `json:"posts,omitzero" model:"has_many"`
	PostsVotes    int64      `json:"posts_votes" model:"sum=posts.votes"`
	LastPublished *time.Time `json:"last_published" model:"max=posts.published_at"`
	HasPosts      bool       `json:"has_posts" model:"exists=posts"`
}
```

```go
users, err := model.Query[models.User]().
	WithSum("posts", "votes").
	WithMax("posts", "published_at").
	WithExists("posts").
	Get(r)
if err != nil {
	return web.Fail(err)
}

for _, user := range users {
	fmt.Println(user.Name, "has", user.PostsVotes, "votes")
}
```

[Relações com filtro fixo](#filtered-relationships)

<a name="loading-into-models-you-already-have"></a>
### Carregar vínculos depois da busca

Se o handler já recebeu o usuário da rota, use `model.Load` para preencher as relações necessárias. Para uma lista, `LoadMany` evita repetir a consulta para cada item.

```go
func Show(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Load(r, &user, "posts.comments", "profile"); err != nil {
		return web.Fail(err)
	}

	return web.JSON(user)
}
```

```go
err := model.LoadMany(r, users, "posts")
```

`LoadMissing` e `LoadManyMissing` preservam relações já carregadas. Se os dados mudaram no banco e precisam ser atualizados, carregue-os novamente de forma explícita.

```go
func withAuthors(ctx context.Context, posts []models.Post) error {
	return model.LoadManyMissing(ctx, posts, "user")
}
```

```go
func Show(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	if err := model.LoadCount(r, &user, "posts"); err != nil {
		return web.Fail(err)
	}
	if err := model.LoadSum(r, &user, "posts", "votes"); err != nil {
		return web.Fail(err)
	}

	return web.JSON(user)
}
```

[Somas e outros indicadores](#sums-extremes-averages-and-existence)

<a name="querying-related-models"></a>
## Consultar a partir de um model

`model.Related` cria uma consulta limitada aos vínculos de um registro. Dela você pode obter apenas uma contagem, projetar uma coluna ou buscar outra relação. Informe o tipo de destino de acordo com o campo consultado.

```go
post, err := model.FromRoute[models.Post](r, "post")
if err != nil {
	return web.Fail(err)
}

comments, err := model.Related[models.Comment](&post, "comments").
	Where("approved", "=", true).
	Latest("id").
	Limit(10).
	Get(r)
```

```go
approved, err := model.Related[models.Comment](&post, "comments").Where("approved", "=", true).Count(r)
```

```go
viewer := r.User[models.User]()

comments, err := model.Related[models.Comment](&post, "comments").
	WhereGroup(func(q *model.Builder[models.Comment]) *model.Builder[models.Comment] {
		return q.Where("approved", "=", true).OrWhere("user_id", "=", viewer.ID)
	}).
	Get(r)
```

[Introdução aos modelos](models.md#retrieving-models)

<a name="filtering-by-related-models"></a>
## Filtrar pela existência

Primeiro escolha quem deve aparecer na lista principal. Depois escolha quais dados dos registros associados deseja levar junto. `WhereHas` resolve a primeira tarefa e `WithQuery` resolve a segunda.

| Método | Quem permanece no resultado |
| --- | --- |
| `Has("posts")` | Quem possui ao menos uma publicação |
| `WhereHas("posts", query)` | Quem possui uma publicação que atende à consulta |
| `DoesntHave("posts")` | Quem ainda não publicou |
| `WhereDoesntHave("posts", query)` | Quem não possui publicação que satisfaça a consulta, inclusive quem nunca publicou |

Os caminhos podem conter níveis como `posts.comments`. As variantes iniciadas por `Or` combinam alternativas com a condição anterior.

```go
authors, err := model.Query[models.User]().Has("posts").Get(r)
lurkers, err := model.Query[models.User]().DoesntHave("posts").Get(r)
```

```go
popular, err := model.Query[models.User]().
	WhereHas("posts", func(q *model.Builder[models.Post]) *model.Builder[models.Post] {
		return q.Where("votes", ">", 100)
	}).
	Get(r)
```

```go
users, err := model.Query[models.User]().
	WhereLike("email", "%@laravel.com", false).
	OrWhereHas("posts", func(q *model.Builder[models.Post]) *model.Builder[models.Post] {
		return q.Where("votes", ">", 100)
	}).
	Get(r)
```

<a name="filtering-by-a-parent"></a>
### Filtrar por um registro conhecido

Se o handler já conhece o usuário, `WhereBelongsTo` restringe os posts àquele vínculo. Ele respeita a chave configurada no model. Essa escolha evita espalhar o nome da coluna pela aplicação.

```go
posts, err := model.Query[models.Post]().WhereBelongsTo("user", &user).Latest("created_at").Get(r)
```

<a name="filtering-by-the-number-of-related-models"></a>
### Filtrar pela quantidade

`HasCount` seleciona quem possui determinada quantidade de relações. Para listar autores com pelo menos três posts populares, combine o limite numérico a um filtro dentro de `WhereHasCount`. Os operadores incluem igualdade, diferença e comparações de tamanho.

```go
prolific, err := model.Query[models.User]().HasCount("posts", ">=", 3).Get(r)
```

```go
popular, err := model.Query[models.User]().
	WhereHasCount("posts", ">=", 3, func(q *model.Builder[models.Post]) *model.Builder[models.Post] {
		return q.Where("votes", ">", 10)
	}).
	Get(r)
```

<a name="creating-related-models"></a>
## Criar registros relacionados

Ao responder a um post, deixe `CreateRelated` preencher a chave do comentário. O próprio vínculo informa qual coluna recebe o identificador. Você também pode criar vários filhos.

```go
type StoreComment struct {
	Body string `json:"body"`
}

func (StoreComment) Rules() validation.Rules {
	return validation.Rules{
		"body": {rule.Required, rule.Max(2000)},
	}
}

func Store(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	var form StoreComment
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	comment := models.Comment{UserID: r.User[models.User]().ID, Body: form.Body}
	if err := model.CreateRelated(r, &post, "comments", &comment); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}
```

```go
user := r.User[models.User]()

post := models.Post{Title: "Release notes"}
model.Associate(&post, "user", user)

if err := model.Create(r, &post); err != nil {
	return web.Fail(err)
}
```

No sentido de `belongs_to`, `Associate` configura a ligação na struct e a gravação vem em seguida. Em muitos para muitos, `CreateRelated` cria o registro e a ligação dentro de uma transação.

```go
tag := models.Tag{Name: "Go"}
if err := model.CreateRelated(r, &post, "tags", &tag); err != nil {
	return web.Fail(err)
}
```

```go
tags := []models.Tag{{Name: "Go"}, {Name: "Laravel"}}
if err := model.CreateManyRelated(r, &post, "tags", tags); err != nil {
	return web.Fail(err)
}
```

[Introdução aos modelos](models.md#creating-models)

<a name="attaching-and-syncing-join-rows"></a>
## Attach, detach, sync e toggle

Imagine uma tela para escolher etiquetas de um artigo. Se o formulário manda a lista final, use `Sync`. Se o botão muda uma única etiqueta, escolha a operação correspondente ao clique.

| Função | Alteração |
| --- | --- |
| `model.Attach(ctx, &post, "tags", ids...)` | Insere as associações para os IDs indicados |
| `model.Detach(ctx, &post, "tags", ids...)` | Remove os vínculos escolhidos e devolve a quantidade |
| `model.Sync(ctx, &post, "tags", ids)` | Em uma transação, ajusta a lista para conter exatamente os IDs recebidos |
| `model.Toggle(ctx, &post, "tags", ids)` | Em uma transação, inverte o estado dos vínculos indicados |

Os métodos que alteram o conjunto podem informar quais identificadores foram associados ou removidos. Use esse resultado ao atualizar a tela.

```go
type PostTags struct {
	TagIDs []int64 `json:"tag_ids"`
}

func (PostTags) Rules() validation.Rules {
	return validation.Rules{
		"tag_ids":   {rule.Max(20)},
		"tag_ids.*": {rule.Exists("tags", "id")},
	}
}

func UpdateTags(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	var form PostTags
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	if _, err := model.Sync(r, &post, "tags", form.TagIDs); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}
```

```go
func AddTag(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	tag, err := model.FromRoute[models.Tag](r, "tag")
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Attach(r, &post, "tags", tag.ID); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}
```

```go
changes, err := model.Sync(r, &post, "tags", form.TagIDs)
if err != nil {
	return web.Fail(err)
}

if len(changes.Attached) > 0 {
	// Tell the followers of the new tags...
}
```

<a name="writing-join-row-columns"></a>
### Dados extras na tabela intermediária

Um usuário pode participar de uma equipe com nível de editor ou de proprietário. Esse nível pertence ao vínculo. `AttachWith` e `SyncWith` aceitam um mapa em que cada chave identifica o registro ligado e cada valor descreve a associação.

```go
type GrantRole struct {
	RoleID int64  `json:"role_id"`
	Level  string `json:"level"`
}

func (GrantRole) Rules() validation.Rules {
	return validation.Rules{
		"role_id": {rule.Required, rule.Exists("roles", "id")},
		"level":   {rule.Required, rule.In("owner", "member")},
	}
}

func Grant(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	var form GrantRole
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	err = model.AttachWith(r, &user, "roles", map[int64]db.Values{
		form.RoleID: {"level": form.Level},
	})
	if err != nil {
		return web.Fail(err)
	}

	return web.Back()
}
```

```go
changes, err := model.SyncWith(r, &user, "roles", map[int64]db.Values{
	owner.ID:  {"level": "owner"},
	editor.ID: {"level": "member"},
})
```

`UpdateJoinRow` altera apenas uma ligação existente. Se ela faltar, nenhuma linha muda.

```go
err := model.UpdateJoinRow(r, &user, "roles", owner.ID, db.Values{"level": "member"})
```

<a name="reading-join-row-columns"></a>
## Ler os dados do vínculo

Defina uma struct para os dados específicos da ligação. Outra struct incorpora o model relacionado e inclui um campo com a tag `model:"join"`. Assim a aplicação lê, por exemplo, o nome da função e o nível de acesso da pessoa.

```go
// models/role.go
package models

import "time"

type Role struct {
	ID   int64  `json:"id"`
	Name string `json:"name"`
}

// Membership is a row of role_user: a user's level in a role.
type Membership struct {
	Level     string    `json:"level"`
	CreatedAt time.Time `json:"created_at"`
}

// UserRole is one of a user's roles, with its row of role_user.
type UserRole struct {
	Role
	Join Membership `json:"join" model:"join"`
}
```

```go
// models/user.go
type User struct {
	ID int64 `json:"id"`
	// ...

	Roles []UserRole `json:"roles,omitzero" model:"belongs_to_many"`
}
```

Os campos `CreatedAt` e `UpdatedAt` permitem controlar os horários da associação. `Related` também pode recuperar esses dados apenas nas telas que precisam deles.

```go
func Show(r *web.Request) *web.Response {
	user, err := model.Query[models.User]().With("roles").Find(r, r.PathValue("user"))
	if err != nil {
		return web.Fail(err)
	}

	for _, role := range user.Roles {
		fmt.Println(role.Name, "as", role.Join.Level)
	}

	// {"id":1,...,"roles":[{"id":2,"name":"admin","join":{"level":"owner","created_at":"..."}}]}
	return web.JSON(user)
}
```

```go
roles, err := model.Related[models.UserRole](&user, "roles").
	OrderBy("name").
	Paginate(r, r.Page(15))
```

<a name="filtering-and-ordering-by-join-row-columns"></a>
### Filtrar e ordenar pelos dados da ligação

Identifique a coluna com o nome da tabela intermediária, por exemplo `role_user.level`. Esse filtro pode ser usado na lista relacionada, no carregamento, numa contagem ou em `WhereHas`. Confira se a intenção é escolher os cargos da pessoa ou as pessoas que possuem um cargo.

```go
users, err := model.Query[models.User]().
	WithQuery("roles", func(q *model.Builder[models.UserRole]) *model.Builder[models.UserRole] {
		return q.Where("role_user.level", "=", "owner").Latest("role_user.created_at")
	}).
	Get(r)
```

```go
isOwner, err := model.Related[models.Role](&user, "roles").
	Where("name", "=", "billing").
	Where("role_user.level", "=", "owner").
	Exists(r)
```

```go
owners, err := model.Query[models.User]().
	WhereHas("roles", func(q *model.Builder[models.Role]) *model.Builder[models.Role] {
		return q.Where("role_user.level", "=", "owner")
	}).
	Get(r)
```

[Autorização](authorization.md#abilities-that-query-the-database)

<a name="polymorphic-relationships"></a>
## Relações polimórficas

Um comentário pode responder a um vídeo ou a um artigo. Se ambos tiverem um item com ID 10, falta dizer qual tabela consultar. `Morphs` cria um par de colunas para o tipo e o ID, com variantes para UUID, ULID e valores opcionais.

```go
// database/migrations/2026_11_13_090000_create_comments_table.go
package migrations

import (
	"context"

	"github.com/laravel/go-framework/schema"
)

func createCommentsTable(ctx context.Context) error {
	return schema.Create(ctx, "comments", func(table *schema.Blueprint) {
		table.ID()
		table.Text("body")
		table.Morphs("commentable")
		table.Timestamps()
	})
}
```

<a name="declaring-polymorphic-relationships"></a>
### Declarar os tipos possíveis

Defina uma interface que represente os destinos permitidos. Na relação `morph_to`, o tipo armazenado informa qual model concreto preencher. Registre os tipos aceitos e preserve os nomes usados no banco.

```go
// models/comment.go
package models

import "time"

// Commentable is a model that users comment on: a *Post or a *Video.
type Commentable interface{ commentable() }

type Comment struct {
	ID              int64     `json:"id"`
	Body            string    `json:"body"`
	CommentableType string    `json:"commentable_type"`
	CommentableID   int64     `json:"commentable_id"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`

	Commentable Commentable `json:"commentable,omitzero" model:"morph_to"`
}
```

```go
// models/post.go
func (*Post) commentable() {}
```

A origem pode declarar `morph_one` ou `morph_many` para navegar no sentido inverso. O nome compartilhado identifica o par de colunas. Se a ligação for opcional, use tipos que representem a ausência de chave.

```go
// models/video.go
func (*Video) commentable() {}
```

```go
func (Video) MorphName() string { return "clip" }
```

```go
// bootstrap/app.go
return laravel.Options{
	// ...
	Morphs: []any{models.Post{}, models.Video{}},
}
```

```go
// models/post.go
type Post struct {
	ID    int64  `json:"id"`
	Title string `json:"title"`

	Comments []Comment `json:"comments,omitzero" model:"morph_many,name=commentable"`
	Image    *Image    `json:"image,omitzero" model:"morph_one,name=imageable"`
}
```

<a name="loading-polymorphic-relationships"></a>
### Carregar uma relação polimórfica

`With` reúne os destinos por tipo e busca os registros do grupo correspondente. No código Go, confira qual tipo concreto veio na interface antes de acessar campos específicos. Relações internas comuns aos destinos podem ser solicitadas pelo caminho com pontos.

```go
func Index(r *web.Request) *web.Response {
	comments, err := model.Query[models.Comment]().
		With("commentable").
		Latest("created_at").
		Limit(50).
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	for _, comment := range comments {
		switch parent := comment.Commentable.(type) {
		case *models.Post:
			fmt.Println(comment.Body, "on", parent.Title)
		case *models.Video:
			fmt.Println(comment.Body, "on", parent.Name)
		}
	}

	return web.JSON(comments)
}
```

```go
comments, err := model.Query[models.Comment]().
	WithQuery("commentable", func(q *model.Builder[models.Post]) *model.Builder[models.Post] {
		return q.With("user")
	}).
	WithQuery("commentable", func(q *model.Builder[models.Video]) *model.Builder[models.Video] {
		return q.With("channel", "tags")
	}).
	Get(r)
```

<a name="filtering-polymorphic-relationships"></a>
### Filtrar pelo destino

`Has` confere se o objeto apontado existe. `WhereHas` acrescenta critérios. Quando o pai já foi carregado, a consulta da relação inversa identifica os comentários daquele objeto pelo par de tipo e chave. Assim um vídeo e um artigo com o mesmo ID continuam separados.

```go
aboutGo, err := model.Query[models.Comment]().
	WhereHas("commentable", func(q *model.Builder[models.Post]) *model.Builder[models.Post] {
		return q.Where("title", "like", "%Go%")
	}).
	Get(r)
```

```go
comments, err := model.Query[models.Comment]().WhereBelongsTo("commentable", &post).Get(r)
```

```go
onVideos, err := model.Query[models.Comment]().
	Where("commentable_type", "=", model.MorphName[models.Video]()).
	Get(r)
```

<a name="writing-polymorphic-relationships"></a>
### Gravar o destino

Criar um comentário pela relação de um artigo preenche o tipo e a chave. `Associate` permite escolher outro destino em memória. Grave o comentário com `Save` para persistir a mudança.

```go
comment := models.Comment{Body: form.Body}
if err := model.CreateRelated(r, &post, "comments", &comment); err != nil {
	return web.Fail(err)
}
```

Quando a entrada fornece tipo e identificador, use os tipos registrados e trate os erros de `FindMorph`. Confira também se a pessoa tem permissão para usar o destino.

```go
comment := models.Comment{Body: "Great video!"}
model.Associate(&comment, "commentable", &video)

if err := model.Create(r, &comment); err != nil {
	return web.Fail(err)
}
```

```go
type ImageOwner struct {
	ImageableType string `json:"imageable_type"`
	ImageableID   int64  `json:"imageable_id"`
}

func (ImageOwner) Rules() validation.Rules {
	return validation.Rules{
		"imageable_type": {rule.Required, rule.In("post", "user")},
		"imageable_id":   {rule.Required},
	}
}

func UpdateOwner(r *web.Request) *web.Response {
	image, err := model.FromRoute[models.Image](r, "image")
	if err != nil {
		return web.Fail(err)
	}

	var form ImageOwner
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	owner, err := model.FindMorph[models.Imageable](r, form.ImageableType, form.ImageableID)
	if err != nil {
		return web.Fail(err)
	}

	model.Associate(&image, "imageable", owner)
	if err := model.Save(r, &image); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}
```

[Criar registros relacionados](#creating-related-models)

<a name="many-to-many-polymorphic-relationships"></a>
### Muitos para muitos com vários tipos

A mesma etiqueta pode classificar vídeos e posts. A tabela intermediária passa a guardar o ID da etiqueta e o par tipo e ID do item classificado. Na origem use `morph_to_many`. Na etiqueta, `morphed_by_many` identifica cada conjunto de destinos.

```go
func createTaggablesTable(ctx context.Context) error {
	return schema.Create(ctx, "taggables", func(table *schema.Blueprint) {
		table.ForeignID("tag_id").Constrained().CascadeOnDelete()
		table.Morphs("taggable")

		table.Unique("tag_id", "taggable_type", "taggable_id")
	})
}
```

```go
// models/post.go
Tags []Tag `json:"tags,omitzero" model:"morph_to_many,name=taggable"`
```

O atributo `name` deve concordar com o prefixo das colunas nos dois sentidos. Se a estrutura fugir da convenção, ajuste a tabela e as chaves na declaração.

```go
// models/tag.go
type Tag struct {
	ID   int64  `json:"id"`
	Name string `json:"name"`

	Posts  []Post  `json:"posts,omitzero" model:"morphed_by_many,name=taggable"`
	Videos []Video `json:"videos,omitzero" model:"morphed_by_many,name=taggable"`
}
```

```go
if _, err := model.Sync(r, &post, "tags", form.TagIDs); err != nil {
	return web.Fail(err)
}
```

[Belongs to many](#belongs-to-many) · [Ler os dados do vínculo](#reading-join-row-columns)

<a name="relationships-in-json"></a>
## Relacionamentos na resposta JSON

A tag `json` escolhe o nome que o cliente verá. Com `omitzero`, um campo não carregado pode desaparecer da resposta. Uma lista carregada sem itens pode aparecer como `[]`. Um vínculo individual sem registro pode aparecer como `null`. Defina um contrato claro para o navegador diferenciar esses estados.

```go
func Show(r *web.Request) *web.Response {
	user, err := model.Query[models.User]().With("posts").Find(r, r.PathValue("user"))
	if err != nil {
		return web.Fail(err)
	}

	// {"id":1,"name":"Taylor",...,"posts":[]}
	return web.JSON(user)
}
```

```json
{"id":4,"body":"Great video!","commentable_type":"clip","commentable_id":1,"commentable":{"id":1,"name":"Intro"}}
```
