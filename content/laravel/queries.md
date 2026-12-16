<a name="introduction"></a>
## O que faz o query builder

Pense numa pergunta como “quais são os posts mais recentes?”. O query builder permite montá-la em etapas. `db.Table` escolhe a origem dos dados. A cada método você define colunas, filtros e ordem.

```go
// handlers/posts/posts.go
package posts

import (
	"time"

	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/web"
)

type Post struct {
	ID          int64      `json:"id"`
	UserID      int64      `json:"user_id"`
	Title       string     `json:"title"`
	Votes       int64      `json:"votes"`
	PublishedAt *time.Time `json:"published_at"`
}

func Index(r *web.Request) *web.Response {
	var posts []Post
	err := db.Table("posts").
		Where("votes", ">", 100).
		WhereNotNull("published_at").
		OrderByDesc("votes").
		Limit(10).
		Get(r, &posts)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(posts)
}
```

O banco só recebe a consulta na operação final, por exemplo `Get`, `Count` ou `Update`. Passe a requisição ou outro `context.Context` nessa etapa.

```go
published := db.Table("posts").WhereNotNull("published_at")

total, err := published.Count(ctx)
if err != nil {
	return err
}

var posts []Post
err = published.OrderByDesc("votes").Limit(20).Get(ctx, &posts)
```

[Introdução ao banco de dados](database.md#running-queries) · [Introdução aos modelos](models.md)

<a name="running-queries"></a>
## Quando a consulta é executada

Antes de escolher o método final, decida se você espera uma lista, um único registro ou um número calculado. Isso também determina como tratar a ausência de dados.

<a name="retrieving-rows"></a>
### Buscar registros

Uma busca por ID pode usar `r.PathInt` para validar o número antes do SQL. `web.Fail` converte o erro de registro ausente em HTTP 404. Se você só precisa saber se existe algo, use `Exists`.

| Método | Destino dos dados |
| --- | --- |
| `Get(ctx, &rows)` | Todas as linhas em um slice |
| `First(ctx, &row)` | Primeiro registro ou erro de ausência |
| `Find(ctx, &row, id)` | Registro identificado pelo ID ou erro de ausência |
| `Sole(ctx, &row)` | Exatamente um resultado. Vários geram `*db.MultipleRowsError` e nenhum gera `*db.NotFoundError` |
| `Value(ctx, column, &value)` | Valor de uma coluna da primeira linha ou erro de ausência |
| `Pluck(ctx, column, &values)` | Lista com os valores da coluna |

Um campo que aceita `NULL` pede um destino que consiga distinguir ausência de texto vazio. Para `Value`, por exemplo, passe o endereço de um `*string`.

```go
func Show(r *web.Request) *web.Response {
	id, err := r.PathInt("post")
	if err != nil {
		return web.Fail(err)
	}

	var post Post
	if err := db.Table("posts").Find(r, &post, id); err != nil {
		return web.Fail(err)
	}

	return web.JSON(post)
}
```

```go
var email string
err := db.Table("users").Where("name", "=", "Taylor").Value(ctx, "email", &email)

var titles []string
err = db.Table("posts").Where("featured", "=", true).OrderBy("title").Pluck(ctx, "title", &titles)
```

```go
exists, err := db.Table("users").Where("email", "=", "taylor@laravel.com").Exists(ctx)
```

<a name="aggregates"></a>
### Cálculos sobre várias linhas

Conte pedidos com `Count` ou clientes diferentes com `CountDistinct`, que ignora valores nulos. Para somar, encontrar extremos e tirar médias, use `Sum`, `Min`, `Max` e `Avg`.

```go
users, err := db.Table("users").Count(ctx)

var votes int64
err = db.Table("posts").Where("user_id", "=", 42).Sum(ctx, "votes", &votes)

var average float64
err = db.Table("posts").Avg(ctx, "votes", &average)
```

Sem registros, a soma é zero. Os outros três cálculos podem devolver `NULL`. Reserve um ponteiro para esse caso. Para valores exatos em colunas decimais, use `numeric.Decimal`.

```go
var highest *int64
err := db.Table("posts").Where("user_id", "=", 42).Max(ctx, "votes", &highest)
```

```go
import "github.com/laravel/go-framework/numeric"

var revenue numeric.Decimal
err := db.Table("orders").Where("status", "=", "paid").Sum(ctx, "total", &revenue)
```

```go
buyers, err := db.Table("orders").WhereMonth("created_at", "=", 11).CountDistinct(ctx, "user_id")
```

[Introdução ao banco de dados](database.md#dates-times-and-decimals)

<a name="chunking-and-streaming"></a>
### Lotes e leitura contínua

Se um relatório tem milhares de linhas, leia um lote por vez. `ChunkByID` e `LazyByID` guardam a posição pela chave. Há variantes em ordem decrescente. Já `Chunk` exige ordenação e desloca a posição entre lotes. Alterar os registros filtrados durante essa leitura pode fazer a consulta pular itens.

```go
type User struct {
	ID    int64
	Email string
}

inactive := db.Table("users").Where("active", "=", false)

for users, err := range inactive.ChunkByID[User](ctx, 100, "id") {
	if err != nil {
		return err
	}

	ids := make([]int64, len(users))
	for i, user := range users {
		ids[i] = user.ID
	}

	if _, err := db.Table("users").WhereIn("id", ids).Update(ctx, db.Values{"archived": true}); err != nil {
		return err
	}
}
```

```go
for user, err := range db.Table("users").LazyByID[User](ctx, 500, "id") {
	if err != nil {
		return err
	}

	fmt.Println(user.ID, user.Email)
}
```

`Cursor` mantém uma conexão ocupada até terminar o laço. Evite trabalho lento ali. Na mesma transação, carregue as linhas antes de fazer novas consultas.

```go
for email, err := range db.Table("subscribers").Select("email").OrderBy("id").Cursor[string](ctx) {
	if err != nil {
		return err
	}

	// Send the newsletter...
}
```

<a name="select-statements"></a>
## Quais colunas trazer

`Select` limita as colunas e `Distinct` remove combinações repetidas. Retorne ao navegador apenas os campos necessários. Se a tela aceita uma coluna como parâmetro de ordenação, confira o nome contra uma lista permitida. Um nome SQL válido ainda pode revelar dados privados.

```go
var authors []struct {
	ID     int64
	Author string
}
err := db.Table("users").Select("id", "users.name as author").Get(ctx, &authors)

var roles []string
err = db.Table("users").Distinct().Pluck(ctx, "role", &roles)
```

O método trata nomes como identificadores. Para uma expressão como `count(*)`, escolha `SelectRaw`.

```go
var totals []struct {
	UserID        int64
	LifetimeTotal int64
}
err := db.Table("orders").Select("user_id").SelectRaw("sum(total) as lifetime_total").GroupBy("user_id").Get(ctx, &totals)
```

[Unir resultados](#unions) · [Construtor de esquemas](schema.md#column-types)

<a name="conditions"></a>
## Filtros

Um filtro responde se uma linha entra no resultado. Teste os valores nos limites e considere também colunas ausentes, acentos e diferenças entre letras maiúsculas e minúsculas.

<a name="comparing-columns-and-values"></a>
### Comparar dados

Em `Where`, informe coluna, operador e valor. O framework reconhece operadores de comparação e padrões com `like`. A sensibilidade a maiúsculas varia conforme o banco. `WhereLike` e `WhereNotLike` tornam a intenção mais clara.

```go
db.Table("users").Where("votes", ">=", 100)
db.Table("users").Where("role", "<>", "admin")
db.Table("users").Where("name", "like", "T%")
```

Compare colunas com `WhereColumn`. A igualdade com `nil` se transforma em `IS NULL` e a desigualdade, em `IS NOT NULL`.

```go
db.Table("users").WhereLike("name", "%taylor%", false)
db.Table("coupons").WhereLike("code", "SUMMER%", true)
```

```go
db.Table("posts").WhereColumn("updated_at", ">", "created_at")
```

<a name="combining-conditions"></a>
### Combinar condições

Pense em publicar artigos em destaque ou com muitos votos, desde que já publicados. SQL avalia `AND` antes de `OR`. Agrupe as alternativas com `WhereGroup` ou `OrWhereGroup` para a condição de publicação valer nos dois caminhos.

```go
posts := db.Table("posts").
	WhereNotNull("published_at").
	WhereGroup(func(q *db.Query) *db.Query {
		return q.Where("featured", "=", true).OrWhere("votes", ">=", 50)
	})
```

Confira os parênteses da instrução resultante.

```sql
select * from "posts" where "published_at" is not null and ("featured" = $1 or "votes" >= $2)
```

<a name="lists-nulls-and-ranges"></a>
### Listas, valores nulos e intervalos

`WhereIn` aceita uma lista de opções e `WhereNotIn` exclui aquelas opções.

```go
db.Table("users").WhereIn("id", []int64{3, 7, 42})
db.Table("posts").WhereNotIn("status", []string{"draft", "archived"})
```

Use `WhereNull` para encontrar campos sem valor e `WhereNotNull` para exigir preenchimento.

```go
db.Table("users").WhereNotNull("email_verified_at")
```

`WhereBetween` aceita os dois limites do intervalo.

```go
db.Table("users").WhereBetween("votes", 1, 100)
```

Em SQL, “diferente de 2” pode excluir quem está sem equipe. `WhereDistinctFrom` considera o valor nulo na comparação. `WhereNotDistinctFrom` permite tratar dois nulos como iguais.

```go
var teamID *int64 // nil for users without a team

db.Table("users").WhereDistinctFrom("team_id", 2)
db.Table("users").WhereNotDistinctFrom("team_id", teamID)
```

<a name="subqueries-and-exists"></a>
### Subconsultas e existência

Uma segunda consulta pode fornecer a lista de IDs para `WhereIn` ou um valor para comparação. Quando basta saber se há pelo menos um pedido daquele cliente, use `WhereExists` e associe as chaves com `WhereColumn`. `WhereNotExists` encontra quem ficou de fora.

```go
following := db.Table("follows").Select("followed_id").Where("follower_id", "=", 42)

var feed []Post
err := db.Table("posts").WhereIn("user_id", following).Latest("created_at").Get(ctx, &feed)
```

```go
largest := db.Table("orders").SelectRaw("max(total)")

db.Table("orders").Where("total", "=", largest)
```

Uma subconsulta que produz um valor pode participar de um filtro com `WhereSub` ou de uma coluna do resultado com `SelectSub`.

```go
orders := db.Table("orders").WhereColumn("orders.user_id", "=", "users.id")

var customers []User
err := db.Table("users").WhereExists(orders).Get(ctx, &customers)
```

```go
plan := db.Table("plans").Select("name").WhereColumn("plans.id", "=", "users.plan_id")

db.Table("users").WhereSub(plan, "=", "Pro")
```

```go
posts := db.Table("posts").SelectRaw("count(*)").WhereColumn("posts.user_id", "=", "users.id")

var authors []struct {
	Name       string
	PostsCount int64
}
err := db.Table("users").Select("name").SelectSub(posts, "posts_count").Get(ctx, &authors)
```

<a name="json-columns"></a>
### Consultar dentro de JSON

O caminho `options->languages[0]` chega ao primeiro idioma salvo. Compare um número com outro número. Em SQLite, texto e número podem produzir resultados diferentes.

```go
db.Table("users").Where("options->language", "=", "en")
db.Table("users").Where("options->languages[0]", "=", "en")
db.Table("users").Where("options->notifications->mentions", "=", true)
```

`WhereJSONContains` procura valores dentro de arrays. Também há métodos para excluir valores, verificar se uma chave existe e filtrar pelo comprimento do array. Uma chave presente com valor nulo ainda existe.

```go
db.Table("users").WhereJSONContains("options->languages", "en")
db.Table("users").WhereJSONContains("options->languages", []string{"en", "de"})
db.Table("users").WhereJSONDoesntContain("roles", "admin")
db.Table("users").WhereJSONContainsKey("options->theme")
db.Table("users").WhereJSONLength("options->languages", ">", 1)
```

```go
var users []struct {
	Name     string
	Language string
}
err := db.Table("users").Select("name", "options->language as language").Get(ctx, &users)
```

[Editar linhas](#updates)

<a name="dates"></a>
### Filtrar por data

Use `WhereDate`, `WhereTime`, `WhereYear`, `WhereMonth` e `WhereDay` quando importa só uma parte do horário. Converta os limites para o fuso esperado antes de consultar uma coluna UTC.

```go
db.Table("orders").WhereDate("created_at", "=", "2026-10-31")
db.Table("orders").WhereDate("created_at", "=", date.Now(ctx))
db.Table("orders").WhereTime("created_at", ">=", "17:00:00")
db.Table("orders").WhereYear("created_at", "=", 2026)
db.Table("orders").WhereMonth("created_at", "=", 10)
db.Table("orders").WhereDay("created_at", "<=", 15)
```

Para intervalos use `WhereBetween`. Para vencimentos escolha se o instante atual deve entrar. `WherePast` considera apenas o passado, enquanto `WhereNowOrPast` inclui agora. Datas nulas ficam de fora.

```go
db.Table("invoices").WherePast("due_at").WhereNull("paid_at")
db.Table("orders").WhereToday("created_at")
db.Table("events").WhereAfterToday("starts_at")
```

```go
chicago, err := time.LoadLocation("America/Chicago")
if err != nil {
	return err
}

start := date.TodayIn(ctx, chicago)

db.Table("orders").Where("created_at", ">=", start).Where("created_at", "<", start.AddDate(0, 0, 1))
```

<a name="full-text-search"></a>
### Full-text search

Um índice de busca textual ajuda o banco a encontrar termos em textos longos e ordenar por relevância. Crie o índice para as mesmas colunas consultadas. `WhereFullText` filtra e `OrderByRelevance` classifica.

```go
func Search(r *web.Request) *web.Response {
	search := db.FullText{Columns: []string{"title", "body"}, Terms: r.Query("q")}

	var posts []Post
	err := db.Table("posts").
		WhereFullText(search).
		OrderByRelevance(search).
		Limit(10).
		Get(r, &posts)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(posts)
}
```

O idioma influencia a análise das palavras. Reserve o modo booleano para expressões preparadas pela aplicação. Uma entrada comum como `C++` pode ter significado especial no analisador.

| Modo | Banco | Como interpreta a busca |
| --- | --- | --- |
| `db.NaturalLanguage` | Bancos compatíveis | Palavras comuns. PostgreSQL exige todas. MySQL e MariaDB admitem parte e classificam pela correspondência |
| `db.WebSearch` | PostgreSQL | Aspas formam expressões. Use `or` para alternativas e `-` para exclusões |
| `db.Phrase` | PostgreSQL | Palavras juntas na ordem informada |
| `db.Boolean` | MySQL e MariaDB | Use `+` para exigir uma palavra, `-` para excluir e `*` para prefixo |
| `db.Expanded` | MySQL e MariaDB | Amplia os termos a partir dos melhores resultados |

[Construtor de esquemas](schema.md#creating-indexes) · [Testes](testing.md#seeding-the-database)

<a name="vector-similarity"></a>
### Busca por similaridade vetorial

“Carro” e “automóvel” podem aparecer em documentos diferentes sobre o mesmo assunto. Um `embedding` transforma cada texto em uma sequência de números. A busca vetorial compara essas sequências. Use o mesmo modelo e a mesma dimensão para os documentos e a pergunta.

```go
// The embedding your AI provider returns for the document's text...
embedding := []float32{0.12, -0.53, 0.88}

err := db.Table("documents").Insert(ctx, db.Values{
	"title":     "Napa Valley wineries",
	"embedding": db.Vector(embedding),
})
```

`WhereVectorSimilarTo` limita a similaridade mínima e `OrderByVectorDistance` aproxima os resultados relevantes. A consulta exige suporte do banco. MySQL e SQLite não aceitam essa operação nesta versão.

```go
type Document struct {
	ID        int64     `json:"id"`
	Title     string    `json:"title"`
	Embedding db.Vector `json:"-"`
}

func Search(r *web.Request) *web.Response {
	// The embedding your AI provider returns for the search box's text...
	embedding := []float32{0.12, -0.53, 0.88}

	var documents []Document
	err := db.Table("documents").
		WhereVectorSimilarTo("embedding", embedding, 0.4).
		Limit(10).
		Get(r, &documents)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(documents)
}
```

```go
func Related(r *web.Request) *web.Response {
	id, err := r.PathInt("document")
	if err != nil {
		return web.Fail(err)
	}

	var document Document
	if err := db.Table("documents").Find(r, &document, id); err != nil {
		return web.Fail(err)
	}

	var related []Document
	err = db.Table("documents").
		Where("id", "<>", document.ID).
		OrderByVectorDistance("embedding", document.Embedding).
		Limit(5).
		Get(r, &related)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(related)
}
```

[github.com](https://github.com/pgvector/pgvector) · [Construtor de esquemas](schema.md#vector-columns)

<a name="ordering-grouping-limit-and-offset"></a>
## Ordem, grupos e limites

`OrderBy` começa pelos menores valores. `OrderByDesc` inverte a direção. Para empates, acrescente uma chave única. `Latest` e `Oldest` ajudam com datas. Decida como tratar valores nulos antes de ordenar.

```go
db.Table("users").OrderByDesc("created_at").OrderBy("name")
```

```go
db.Table("logins").Latest("created_at").Limit(10)
```

`InOrderOf` preserva uma sequência escolhida. Também é possível usar uma subconsulta ou ordem aleatória. Para uma direção vinda da URL, defina um padrão e valide com `db.ParseDirection`.

```go
db.Table("tickets").InOrderOf("status", "escalated", "open", "pending").OrderBy("id")
```

```go
lastLogin := db.Table("logins").SelectRaw("max(created_at)").WhereColumn("logins.user_id", "=", "users.id")

err := db.Table("users").OrderBySub(lastLogin, db.Desc).Get(ctx, &users)
```

`GroupBy` reúne linhas para cálculos e `Having` filtra os grupos. `Limit` define quantas linhas devolver e `Offset` quantas pular. Se a tela precisa de links para avançar, veja paginação.

```go
var quote string
err := db.Table("quotes").InRandomOrder().Value(ctx, "body", &quote)

newest := db.Table("posts").Latest("created_at")
byTitle := newest.Reorder().OrderBy("title")
```

```go
import (
	"cmp"

	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/web"
)

func Index(r *web.Request) *web.Response {
	direction, err := db.ParseDirection(cmp.Or(r.Query("direction"), "asc"))
	if err != nil {
		return web.Fail(err)
	}

	var posts []Post
	if err := db.Table("posts").OrderByDirection("title", direction).Get(r, &posts); err != nil {
		return web.Fail(err)
	}

	return web.JSON(posts)
}
```

```go
var authors []struct {
	UserID int64
	Posts  int64
}
err := db.Table("posts").
	Select("user_id").
	SelectRaw("count(*) as posts").
	GroupBy("user_id").
	Having("count(*)", ">", 10).
	Get(ctx, &authors)
```

```go
db.Table("users").OrderBy("id").ForPage(3, 15) // limit 15 offset 30
```

[Paginação](pagination.md)

<a name="limiting-each-group"></a>
### Limitar as linhas de cada grupo

Para mostrar os três comentários mais recentes de cada publicação, ordene por data e use `LimitPer` com a coluna da publicação. Um `Limit(3)` comum daria apenas três comentários no conjunto inteiro.

```go
type Comment struct {
	ID     int64  `json:"id"`
	PostID int64  `json:"post_id"`
	Body   string `json:"body"`
}

func NewestComments(ctx context.Context, postIDs []int64) ([]Comment, error) {
	var comments []Comment
	err := db.Table("comments").
		WhereIn("post_id", postIDs).
		Latest("created_at").
		Limit(3).
		LimitPer("post_id").
		Get(ctx, &comments)

	return comments, err
}
```

[Relacionamentos](model-relationships.md#constraining-eager-loads)

<a name="conditional-clauses"></a>
## Aplicar só alguns filtros

Quando um filtro é opcional, `When` decide se o trecho de montagem será executado. Também pode ser mais legível manter uma variável `*db.Query` e aplicar as condições em um bloco `if`. Observe qual consulta é devolvida em cada caminho.

```go
func Search(r *web.Request) *web.Response {
	title := r.Query("title")
	author := r.Int("author")

	var posts []Post
	err := db.Table("posts").
		When(title != "", func(q *db.Query) *db.Query {
			return q.Where("title", "like", "%"+title+"%")
		}).
		When(author != 0, func(q *db.Query) *db.Query {
			return q.Where("user_id", "=", author)
		}).
		Latest("created_at").
		Get(r, &posts)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(posts)
}
```

```go
func published(q *db.Query) *db.Query {
	return q.Where("status", "=", "published").WhereNotNull("published_at")
}

var posts []Post
err := published(db.Table("posts")).Latest("published_at").Limit(10).Get(ctx, &posts)

count, err := published(db.Table("posts")).Where("user_id", "=", 42).Count(ctx)
```

<a name="joins"></a>
## Cruzar tabelas com joins

Um `Join` associa linhas por uma condição, como o ID do cliente no pedido. `LeftJoin` mantém pedidos mesmo sem correspondência do outro lado. Nesse caso os campos associados podem ser nulos. Identifique colunas ambíguas pelo nome da tabela ou pelo alias.

```go
var lines []struct {
	ID       int64
	Email    string
	Refunded *int64
}
err := db.Table("orders as o").
	Join("users as u", "u.id", "=", "o.user_id").
	LeftJoin("refunds as r", "r.order_id", "=", "o.id").
	Select("o.id", "u.email", "r.amount as refunded").
	Get(ctx, &lines)
```

`RightJoin` preserva o lado direito. `CrossJoin` combina todas as linhas. As variantes `JoinOn` permitem agrupar comparações entre colunas e filtros por valor.

```go
err := db.Table("orders as o").
	LeftJoinOn("refunds as r", func(q *db.Query) *db.Query {
		return q.WhereColumn("r.order_id", "=", "o.id").Where("r.status", "=", "approved")
	}).
	Select("o.id", "r.amount as refunded").
	Get(ctx, &lines)
```

<a name="subquery-joins-and-sources"></a>
### Usar uma consulta como tabela

Para juntar cada autor à data do último artigo, primeiro calcule essa data por autor. `JoinSub` ou `LeftJoinSub` trata o resultado como uma tabela associada. Com `db.TableSub` a subconsulta vira a própria origem da consulta externa.

```go
latest := db.Table("posts").
	Select("user_id").
	SelectRaw("max(created_at) as last_posted_at").
	GroupBy("user_id")

var authors []struct {
	Name         string
	LastPostedAt time.Time
}
err := db.Table("users").
	JoinSub(latest, "latest", "latest.user_id", "=", "users.id").
	Select("users.name", "latest.last_posted_at").
	Get(ctx, &authors)
```

```go
totals := db.Table("orders").Select("user_id").SelectRaw("sum(total) as spent").GroupBy("user_id")

var bigSpenders []int64
err := db.TableSub(totals, "totals").Where("spent", ">", 1000).Pluck(ctx, "user_id", &bigSpenders)
```

<a name="unions"></a>
## Unir resultados

`Union` combina listas de colunas compatíveis e elimina linhas repetidas. `UnionAll` preserva as repetições. Se uma mesma pessoa aparece nos dois grupos, essa escolha afeta diretamente a contagem final.

```go
unnamed := db.Table("users").Select("id", "email").WhereNull("first_name")

var users []struct {
	ID    int64
	Email string
}
err := db.Table("users").
	Select("id", "email").
	WhereNull("last_name").
	Union(unnamed).
	OrderBy("id").
	Get(ctx, &users)
```

[Paginação](pagination.md)

<a name="raw-expressions"></a>
## Expressões SQL personalizadas

Uma função específica do banco pode exigir SQL escrito à mão. Coloque na expressão apenas a estrutura controlada pela aplicação e forneça os valores em separado pelos marcadores `?`. `db.Raw` sinaliza que o trecho deve ser interpretado como expressão.

| Método | Trecho que será incluído |
| --- | --- |
| `SelectRaw(sql, args...)` | Uma coluna calculada |
| `WhereRaw(sql, args...)`, `OrWhereRaw(sql, args...)` | Uma condição entre parênteses |
| `HavingRaw(sql, args...)` | Um filtro para grupos |
| `OrderByRaw(sql, args...)` | Um critério de ordenação |

```go
var ranked []struct {
	Name     string
	Position int64
}
err := db.Table("players").
	Select("name").
	SelectRaw("rank() over (order by score desc) as position").
	WhereRaw("score * ? > ?", 2, 1000).
	OrderByRaw("score desc").
	Get(ctx, &ranked)
```

```go
db.Table("posts").Where("votes", ">", db.Raw("downvotes * ?", 2))
```

```go
db.Table("players").WhereRaw("season in (?)", db.In([]int{2025, 2026}))
```

[Introdução ao banco de dados](database.md#binding-values)

<a name="inserts"></a>
## Inserir registros

Um `db.Values` associa cada coluna ao valor que receberá. `Insert` aceita uma ou mais linhas. Informe explicitamente os horários que deseja guardar.

```go
err := db.Table("users").Insert(ctx, db.Values{"name": "Taylor", "email": "taylor@laravel.com", "votes": 0})

err = db.Table("users").Insert(ctx,
	db.Values{"name": "Taylor", "email": "taylor@laravel.com"},
	db.Values{"name": "Abigail", "email": "abigail@laravel.com"},
)
```

`InsertGetID` devolve a chave criada. `InsertOrIgnore` deixa o banco ignorar certos conflitos, cujo alcance depende do driver. `InsertUsing` grava os resultados de outra consulta sem trazê-los à memória do programa.

```go
func Store(r *web.Request) *web.Response {
	now := date.Now(r)

	id, err := db.Table("posts").InsertGetID(r, db.Values{
		"title":      r.String("title"),
		"created_at": now,
		"updated_at": now,
	})
	if err != nil {
		return web.Fail(err)
	}

	return web.RedirectRoute("posts.show", "post", id)
}
```

```go
inserted, err := db.Table("subscribers").InsertOrIgnore(ctx,
	db.Values{"email_address": "taylor@laravel.com"},
	db.Values{"email_address": "abigail@laravel.com"},
)
```

```go
inactive := db.Table("users").Select("id", "email").Where("active", "=", false)

archived, err := db.Table("archived_users").InsertUsing(ctx, []string{"user_id", "email"}, inactive)
```

[Validação](validation.md)

<a name="upserts"></a>
### Upsert para sincronizar cadastros

Imagine uma tabela de preços atualizada por um fornecedor. `Upsert` tenta inserir e, em caso de conflito com uma chave única, atualiza as colunas indicadas. Defina no banco a restrição que identifica o mesmo produto.

```go
_, err := db.Table("flights").Upsert(ctx,
	[]db.Values{
		{"departure": "Oakland", "destination": "San Diego", "price": 99},
		{"departure": "Chicago", "destination": "New York", "price": 150},
	},
	[]string{"departure", "destination"},
	[]string{"price"},
)
```

Em `UpsertSet` você escolhe as expressões de atualização. `db.Excluded` faz referência ao valor novo proposto.

```go
_, err := db.Table("page_views").UpsertSet(ctx,
	[]db.Values{{"path": "/pricing", "views": 1}},
	[]string{"path"},
	db.Values{"views": db.Raw("page_views.views + ?", db.Excluded("views"))},
)
```

<a name="updates"></a>
## Editar linhas

Monte o filtro antes de chamar `Update`. Sem filtro, todas as linhas podem ser alteradas. A quantidade retornada inclui as linhas correspondentes, mesmo quando o valor já era igual.

```go
changed, err := db.Table("users").
	Where("id", "=", 1).
	Update(ctx, db.Values{"name": "Taylor", "votes": db.Raw("votes * ?", 2)})
```

Para contadores, `Increment` e `Decrement` fazem a conta no servidor. Expressões podem combinar dados existentes.

```go
_, err := db.Table("users").
	Where("id", "=", 1).
	Update(ctx, db.Values{"options->language": "es", "options->notifications->mentions": false})
```

```go
_, err := db.Table("posts").Where("id", "=", 1).Increment(ctx, "votes", 1)
```

`UpdateOrInsert` verifica se há uma linha e decide entre os dois caminhos. Para escritas concorrentes com garantia por chave única, considere `Upsert`.

```go
_, err := db.Table("accounts").Where("id", "=", 42).Decrement(ctx, "balance", numeric.MustParse("25.00"))
```

```go
err := db.Table("users").UpdateOrInsert(ctx,
	db.Values{"email": "taylor@laravel.com"},
	db.Values{"name": "Taylor"},
)
```

[Consultar dentro de JSON](#json-columns) · [Upsert para sincronizar cadastros](#upserts)

<a name="deletes"></a>
## Apagar linhas

`Delete` remove as linhas que passaram pelo filtro e devolve a quantidade excluída. Antes de experimentar, confira a seleção com uma leitura em uma base de estudo. `Truncate` esvazia a tabela inteira.

```go
deleted, err := db.Table("users").Where("votes", "<", 10).Delete(ctx)

err = db.Table("sessions").Truncate(ctx)
```

<a name="returning-the-rows-a-write-changes"></a>
## Receber os registros alterados

`InsertReturning`, `UpdateReturning` e `DeleteReturning` permitem recuperar os registros dentro da operação. Um slice recebe o conjunto, uma struct recebe a primeira linha. Para atualização e remoção sem correspondência, uma struct pode produzir erro de registro ausente.

```go
func Store(r *web.Request) *web.Response {
	var post Post
	err := db.Table("posts").InsertReturning(r, &post, db.Values{"title": r.String("title"), "user_id": 42})
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(post)
}
```

PostgreSQL e SQLite oferecem as três operações. MariaDB admite inserir e remover com retorno. Em MySQL, faça uma leitura separada.

```go
var archived []int64
err := db.Table("posts").Select("id").Where("votes", "<", 10).UpdateReturning(ctx, &archived, db.Values{"archived": true})
```

<a name="pessimistic-locking"></a>
## Bloqueio pessimista

Duas pessoas podem tentar reservar o último exemplar ao mesmo tempo. Em uma transação, `LockForUpdate` impede que outra escrita passe enquanto você verifica e altera o registro. `SharedLock` protege a leitura contra alterações incompatíveis.

```go
import (
	"context"
	"errors"

	"github.com/laravel/go-framework/db"
)

var ErrInsufficientFunds = errors.New("the account's balance is too low")

func Withdraw(ctx context.Context, id, amount int64) error {
	return db.Transaction(ctx, func(ctx context.Context) error {
		var balance int64
		err := db.Table("accounts").Where("id", "=", id).LockForUpdate().Value(ctx, "balance", &balance)
		if err != nil {
			return err
		}
		if balance < amount {
			return ErrInsufficientFunds
		}

		_, err = db.Table("accounts").Where("id", "=", id).Decrement(ctx, "balance", amount)

		return err
	})
}
```

Em filas de trabalho, `SkipLocked` permite seguir para outra linha. `NoWait` pede uma falha imediata diante do conflito. Trate o erro de bloqueio e limite as tentativas.

```go
func ClaimExport(ctx context.Context, worker string) error {
	return db.Transaction(ctx, func(ctx context.Context) error {
		var id int64
		err := db.Table("exports").WhereNull("started_at").OrderBy("id").SkipLocked().Value(ctx, "id", &id)
		if err != nil {
			return err // a *db.NotFoundError when every export is taken
		}

		_, err = db.Table("exports").Where("id", "=", id).Update(ctx, db.Values{"started_at": date.Now(ctx), "worker": worker})

		return err
	})
}
```

[Introdução ao banco de dados](database.md#transactions)

<a name="debugging"></a>
## Inspecionar o SQL

Antes de modificar a consulta, confira a instrução com `ToSQL` e compare a posição dos parâmetros com seus valores. O nível `debug` do log ajuda a observar o que realmente chegou à execução.

```go
sql, args, err := db.Table("users").Where("votes", ">", 100).ToSQL(ctx)

// On PostgreSQL, sql is: select * from "users" where "votes" > $1
// and args is []any{100}.
```

[Introdução ao banco de dados](database.md#listening-for-queries)
