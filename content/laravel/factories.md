<a name="introduction"></a>
## Uma factory para os testes

Uma `factory` é uma receita para criar dados de exemplo. Se dez testes precisam de um usuário diferente, a receita define os valores comuns e cada teste informa o que deseja variar. `factory.New` recebe uma função que usa o gerador de dados fictícios, o `Faker`.

```go
user := client.Create(factories.User)
posts := client.CreateMany(3, factories.Post.For("user", user))
```

O cliente de teste pode criar um ou vários registros e devolver os models gravados.

```go
// database/factories/user.go
package factories

import (
	"github.com/laravel/go-framework/factory"

	"app/models"
)

// User makes a verified user whose password is "password".
var User = factory.New(func(fake *factory.Faker) models.User {
	return models.User{
		Name:            fake.Name(),
		Email:           fake.Unique().Email(),
		EmailVerifiedAt: new(fake.Now()),
		Password:        fake.Password(),
	}
})

// Unverified makes the user's email address unverified.
func Unverified(_ *factory.Faker, user *models.User) {
	user.EmailVerifiedAt = nil
}
```

[Gerar dados fictícios](#fake-data) · [Estados da factory](#factory-states) · [Introdução aos modelos](models.md#creating-models)

<a name="defining-factories"></a>
## Organizar as definições

Mantenha uma receita por model em `database/factories`. Inclua os campos exigidos pelo banco e deixe os valores automáticos por conta do model. Observe o comportamento das tags `db:",default"`.

<a name="generating-factories"></a>
### Gerar uma factory

`make:factory` inspeciona o tipo do model e sugere valores para os campos que reconhece. O nome da coluna ajuda a escolher textos, e-mails e outros dados.

```shell
go run . make:factory Post
```

Revise as sugestões à luz das regras reais. Uma chave de usuário precisa de alguém já cadastrado ou de uma relação que o crie.

```text
◆ Factory created at `database/factories/post.go`.
```

[Definir o registro pai](#parents-in-a-factory)

<a name="parents-in-a-factory"></a>
### Definir o registro pai

Um post precisa apontar para um autor. `For("user", User)` cria a associação usando a factory indicada. Para uma referência polimórfica, escolha qual tipo será o pai neste cenário.

```go
// database/factories/post.go
package factories

import (
	"github.com/laravel/go-framework/factory"

	"app/models"
)

// Post makes a draft post, with a user of its own.
var Post = factory.New(func(fake *factory.Faker) models.Post {
	return models.Post{Title: fake.Sentence()}
}).For("user", User)

// Published makes the post published a day ago.
func Published(fake *factory.Faker, post *models.Post) {
	post.PublishedAt = new(fake.Now().AddDate(0, 0, -1))
}
```

[Relacionamentos](model-relationships.md#belongs-to) · [For e belongs to](#belongs-to)

<a name="factory-states"></a>
### Estados da factory

Um `state` reúne alterações recorrentes. A mesma receita de post pode criar um rascunho ou uma publicação visível. Defina os campos que caracterizam o estado e aplique-os à factory.

```go
user := client.Create(factories.User.State(factories.Unverified))
post := client.Create(factories.Post.State(factories.Published))
```

```go
client := tests.New(t).TravelTo(time.Date(2030, time.March, 4, 9, 0, 0, 0, time.UTC))
client.Create(factories.Post.State(factories.Published), func(p *models.Post) { p.Title = "Hello" })

client.Get("/posts/recent").AssertSee("Hello")
```

Use `fake.Now()` para respeitar o relógio da aplicação, inclusive nos testes que simulam outra data.

```go
// database/factories/post.go
var PublishedPost = Post.State(Published)
```

[Testes](testing.md#time-travel) · [Escolher valores específicos](#overriding-columns)

<a name="creating-models-with-factories"></a>
## Criar no banco

`Create` e `CreateMany` persistem os dados e permitem usar os identificadores no restante do teste. Uma base administrada por `RefreshDatabase` isola essas modificações.

```go
user := client.Create(factories.User)
users := client.CreateMany(3, factories.User.State(factories.Unverified))
```

[Testes](testing.md#refreshing-the-database)

<a name="overriding-columns"></a>
### Escolher valores específicos

Se a página deve exibir um nome exato, informe esse valor na chamada da factory. Extraia um estado reutilizável quando a mesma substituição começar a aparecer em várias partes da suíte.

```go
taylor := client.Create(factories.User, func(u *models.User) {
	u.Name = "Taylor"
	u.Email = "taylor@laravel.com"
})
```

<a name="making-models-without-saving-them"></a>
### Produzir sem gravar

Uma regra de autorização pode precisar apenas dos campos de uma struct. `Make` cria o valor em memória. Verifique se o cenário exige relações e identificadores persistidos antes de escolher esse caminho.

```go
post := client.Make(factories.Post.State(factories.Published))
```

[Autorização](authorization.md)

<a name="sequences"></a>
### Sequências

Com `Sequence`, defina uma alternância de estados entre os registros de `CreateMany`. Um catálogo que intercala posts públicos e rascunhos permite conferir se a consulta esconde o conjunto correto.

```go
posts := client.CreateMany(10, factories.Post.Sequence(func(fake *factory.Faker, post *models.Post, i int) {
	if i%2 == 0 {
		factories.Published(fake, post)
	}
}))
```

<a name="factory-relationships"></a>
## Associar as receitas

O nome da relação acompanha o declarado no model. Pense na direção da ligação. `For` informa de quem o registro depende e `Has` indica os registros que ele terá. Se precisar acessar a relação depois da criação, carregue-a com `model.Load`.

<a name="belongs-to"></a>
### For e belongs to

Uma postagem pode usar um usuário já criado ou uma nova factory de usuário. Ao passar um model existente, você controla quais posts compartilham o mesmo autor. A associação também funciona com um destino de `morph_to`.

```go
user := client.Create(factories.User)

posts := client.CreateMany(3, factories.Post.For("user", user))
posts = client.CreateMany(3, factories.Post.For("user", factories.User.State(factories.Unverified)))
```

```go
video := client.Create(factories.Video)

comments := client.CreateMany(3, factories.Comment.For("commentable", video))
comments = client.CreateMany(3, factories.Comment.For("commentable", factories.Post))
```

[Relacionamentos](model-relationships.md#polymorphic-relationships)

<a name="has-one-and-has-many"></a>
### Has e as coleções de filhos

`Has` cria o perfil ou os artigos pertencentes a cada usuário. A relação preenche a chave dos filhos. Encadeie outras receitas para criar, por exemplo, um post com dois comentários para cada autor.

```go
user := client.Create(factories.User.Has("posts", 3, factories.Post.State(factories.Published)))

fmt.Println(len(user.Posts)) // 3
```

```go
users := client.CreateMany(5, factories.User.Has("posts", 3, factories.Post.Has("comments", 2, factories.Comment)))
```

<a name="belongs-to-many"></a>
### Relações muitos para muitos

Para criar etiquetas novas, use `Has`. Para reutilizar etiquetas existentes, use `Attach`. A factory também monta os vínculos intermediários. Nas variantes `HasWith` e `AttachWith`, informe as colunas adicionais do vínculo.

```go
post := client.Create(factories.Post.Has("tags", 3, factories.Tag))

tags := client.CreateMany(3, factories.Tag)
posts := client.CreateMany(5, factories.Post.Attach("tags", tags[0].ID, tags[1].ID, tags[2].ID))
```

```go
post := client.Create(factories.Post.HasWith("tags", 2, factories.Tag, func(i int) db.Values {
	return db.Values{"pinned": i == 0}
}))
```

```go
posts := client.CreateMany(5, factories.Post.AttachWith("tags", map[int64]db.Values{
	tags[0].ID: {"pinned": true},
	tags[1].ID: {"pinned": false},
}))
```

[Relacionamentos](model-relationships.md#many-to-many-polymorphic-relationships)

<a name="recycling-models"></a>
### Reaproveitar registros

Ao criar um comentário, sua factory pode gerar um usuário para o comentário e outro para o post. `Recycle` permite reutilizar um usuário ou escolher entre os de uma coleção. Isso facilita montar uma discussão entre pessoas conhecidas pelo teste.

```go
user := client.Create(factories.User)

comments := client.CreateMany(3, factories.Comment.Recycle(user))
```

<a name="callbacks"></a>
## Callbacks

Um `callback` é uma função chamada pela factory em um momento específico. `AfterCreating` recebe um registro já persistido. Use o contexto fornecido quando o próximo passo exigir o ID gerado ou uma ação além das colunas e associações declaradas.

```go
// database/factories/user.go
var Admin = User.AfterCreating(func(ctx context.Context, user *models.User) error {
	role, _, err := model.FirstOrCreate[models.Role](ctx, db.Values{"name": "admin"}, nil)
	if err != nil {
		return err
	}

	return model.Attach(ctx, user, "roles", role.ID)
})
```

<a name="inserting-many-rows"></a>
## Inserir grandes quantidades

`InsertMany` agrupa os dados para reduzir viagens ao banco. É útil para medir uma listagem com milhares de registros. Confira as dependências da receita. Esse caminho não devolve cada model salvo nem executa `AfterCreating`.

```go
func comments(ctx context.Context) error {
	users, err := factories.User.CreateMany(ctx, 10)
	if err != nil {
		return err
	}

	posts, err := factories.Post.Recycle(users).CreateMany(ctx, 50)
	if err != nil {
		return err
	}

	return factories.Comment.Recycle(users, posts).InsertMany(ctx, 10_000)
}
```

[Usar em seeders](#using-factories-in-seeders)

<a name="using-factories-in-seeders"></a>
## Usar em seeders

Uma carga inicial não possui o cliente de testes. Chame os métodos da própria factory passando o contexto do seeder e trate o erro. Se a carga não deve enviar notificações, considere `event.Muted(ctx)`.

```go
// database/seeders/users.go
package seeders

import (
	"context"

	"app/database/factories"
)

func users(ctx context.Context) error {
	_, err := factories.User.Has("posts", 3, factories.Post).CreateMany(ctx, 10)

	return err
}
```

[Carga inicial de dados](seeding.md) · [Valores únicos](#unique-values) · [Hashing](hashing.md) · [Introdução aos modelos](models.md#events)

<a name="fake-data"></a>
## Gerar dados fictícios

`factory.Faker` fornece valores para cenários realistas. Escolha dados que exercitem a regra estudada. Para filtrar publicações recentes, por exemplo, gere uma data dentro dos últimos sete dias.

| Método | Exemplo de uso |
| --- | --- |
| `Name()`, `FirstName()`, `LastName()`, `UserName()` | Nome completo ou partes de um nome |
| `Email()` | E-mail em domínio reservado para exemplos |
| `Word()`, `Words(5)`, `Sentence()`, `Paragraph()`, `Paragraphs(3)` | Texto fictício de diferentes tamanhos |
| `Number(1, 100)` | Inteiro entre 1 e 100 |
| `Boolean(25)` | Verdadeiro com 25% de probabilidade |
| `Pick("draft", "review", "live")` | Uma das opções informadas |
| `Past(30 * 24 * time.Hour)`, `Future(7 * 24 * time.Hour)` | Horário dentro do intervalo passado ou futuro, relativo ao relógio da aplicação |
| `Company()`, `City()`, `StreetAddress()`, `PhoneNumber()`, `URL()` | Informações de contato |
| `UUID()`, `Alphanumeric(10)` | Identificadores |
| `Password()` | Hash da senha fictícia `password` |

[Testes](testing.md#time-travel)

<a name="unique-values"></a>
### Valores únicos

Um índice exclusivo impede dois cadastros com o mesmo e-mail. `Unique` reduz colisões ao gerar valores distintos na sequência. Um intervalo de dez números, porém, só oferece dez escolhas diferentes. Planeje a quantidade de registros antes de exigir unicidade.

```go
Email: fake.Unique().Email(),
```

<a name="passwords"></a>
### Senhas de demonstração

`Password` entrega um hash bcrypt da senha conhecida `password` para testes de login. A geração pode reaproveitar o hash para reduzir o custo dos testes. Nunca use essa senha previsível para uma conta real.

[Testes](testing.md#configuring-your-tests)

<a name="repeatable-values"></a>
### Exemplos reproduzíveis

Ao investigar uma falha que depende dos dados fictícios, mantenha uma semente fixa com `Seed`. Gere a mesma sequência na mesma ordem. Use `client.Faker()` no teste e `factory.WithFaker` quando precisar fornecer o gerador ao contexto.

```go
ctx = factory.WithFaker(ctx, &factory.Faker{Hasher: hash.Hasher{Rounds: config.From(ctx).Hashing.Rounds}, Seed: 42})
```

<a name="testing-with-factories"></a>
## Fechar o cenário de teste

Crie um registro, execute a ação e confira o estado final pelo model que a factory devolveu. `AssertModelExists` e `AssertModelMissing` ajudam a comprovar a mudança no banco. Compare também os dados públicos que a página mostrou.

```go
// tests/feature/posts_test.go
package feature_test

import (
	"fmt"
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestUsersCanDeleteTheirPosts(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	post := client.Create(factories.Post.For("user", user))

	client.ActingAs(&user).Delete(fmt.Sprintf("/posts/%d", post.ID)).AssertRedirect("/posts")

	client.AssertModelMissing(&post)
}
```

[Testes](testing.md#database-assertions)
