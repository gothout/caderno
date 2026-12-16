<a name="introduction"></a>
## O primeiro conjunto de dados

Um `seeder` é uma rotina que preenche a base com registros úteis. Depois de criar a tabela de livros, por exemplo, você pode cadastrar alguns gêneros e exemplares fictícios. Registre a rotina em `database/seeders/seeders.go`, confira o vínculo com o bootstrap e execute `db:seed`.

```go
// database/seeders/seeders.go
package seeders

import laravel "github.com/laravel/go-framework"

var All = []laravel.Seeder{
	{Name: "roles", Run: roles},
	{Name: "products", Run: products},
}
```

```go
return laravel.Options{
	// ...
	Migrations: migrations.All,
	Seeders:    seeders.All,
}
```

```shell
go run . db:seed
```

[Migrações](migrations.md)

<a name="writing-seeders"></a>
## Escrever um seeder

A função `Run` recebe um contexto e retorna erro. Inclua a função em `All` com um nome que você consiga chamar no terminal. Passe o contexto às funções auxiliares para compartilhar a transação.

```go
// database/seeders/roles.go
package seeders

import (
	"context"

	"github.com/laravel/go-framework/db"
)

func roles(ctx context.Context) error {
	_, err := db.Table("roles").InsertOrIgnore(ctx,
		db.Values{"name": "admin"},
		db.Values{"name": "editor"},
		db.Values{"name": "viewer"},
	)

	return err
}
```

Os models podem executar hooks e disparar eventos. Se o cadastro de exemplo não deve acionar o envio de boas-vindas, use `event.Muted(ctx)` para silenciar os eventos. A senha ainda precisa passar pelo hasher.

```go
// database/seeders/users.go
package seeders

import (
	"context"

	"github.com/laravel/go-framework/event"
	"github.com/laravel/go-framework/hash"
	"github.com/laravel/go-framework/model"

	"app/models"
)

func users(ctx context.Context) error {
	password, err := hash.Make(ctx, "password")
	if err != nil {
		return err
	}

	user := models.User{Name: "Taylor", Email: "taylor@laravel.com", Password: password}

	return model.Create(event.Muted(ctx), &user)
}
```

[Introdução aos modelos](models.md) · [Construtor de consultas](queries.md) · [Console](console.md) · [Hashing](hashing.md)

<a name="writing-many-rows"></a>
### Criar várias linhas

Use um laço para variar os exemplos ou uma factory para inventar valores coerentes. `model.Create` processa cada registro. `model.InsertMany` agrupa inserções, preenche horários e dispensa hooks e eventos. Escolha essa opção quando não precisar dos models de volta.

```go
// database/seeders/products.go
package seeders

import (
	"context"
	"fmt"
	"math/rand/v2"

	"github.com/laravel/go-framework/model"

	"app/models"
)

func products(ctx context.Context) error {
	for i := range 50 {
		product := models.Product{
			SKU:   fmt.Sprintf("SKU-%03d", i+1),
			Name:  fmt.Sprintf("Product %d", i+1),
			Price: rand.Int64N(10_000) + 100,
		}
		if err := model.Create(ctx, &product); err != nil {
			return err
		}
	}

	return nil
}
```

[Introdução aos modelos](models.md#upserts) · [Fábricas de modelos](factories.md#using-factories-in-seeders)

<a name="calling-other-seeders"></a>
### Dependências entre seeders

Um comentário precisa de um post existente. Chame o seeder de posts com `laravel.CallSeeder` antes de criar os comentários. A mesma rotina roda no máximo uma vez em cada execução conjunta e compartilha as configurações do contexto recebido.

```go
// database/seeders/comments.go
package seeders

import (
	"context"

	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/db"
)

func comments(ctx context.Context) error {
	if err := laravel.CallSeeder(ctx, "posts"); err != nil {
		return err
	}

	var posts []int64
	if err := db.Table("posts").Pluck(ctx, "id", &posts); err != nil {
		return err
	}
	for _, post := range posts {
		if err := db.Table("comments").Insert(ctx, db.Values{"post_id": post, "body": "First!"}); err != nil {
			return err
		}
	}

	return nil
}
```

<a name="seeders-you-can-run-again"></a>
### Poder executar de novo

Uma segunda carga com o mesmo código de produto pode violar uma chave única. Decida se o dado antigo deve ser mantido ou atualizado. `FirstOrCreate` preserva, `UpdateOrCreate` atualiza e `Upsert` ajuda com lotes. Dados indispensáveis a toda instalação cabem no histórico de migrations.

[Introdução aos modelos](models.md#finding-or-creating-models) · [Migrações](migrations.md)

<a name="running-seeders"></a>
## Executar as rotinas

O comando sem argumento percorre `All`. Passe um nome para rodar uma carga específica e suas dependências. Seeders de pacotes entram antes dos da aplicação.

```shell
go run . db:seed
go run . db:seed roles
```

A execução compartilha uma transação. Um erro pode desfazer as escritas anteriores. Em MySQL e MariaDB, comandos como `truncate` podem confirmar a transação antecipadamente.

```text
◇ Seeding `roles`...
◇ Seeding `products`...
◆ Database seeded.
```

[Dependências entre seeders](#calling-other-seeders) · [Desenvolvimento de pacotes](packages.md#seeders)

<a name="seeding-after-migrating"></a>
### Combinar estrutura e carga

Use `migrate --seed` para aplicar pendências e alimentar a base. **Atenção.** A variante `migrate:fresh` apaga as tabelas e seus dados antes da reconstrução. Use apenas em uma base descartável de desenvolvimento. `--seeder` seleciona uma rotina pelo nome.

```shell
go run . migrate:fresh --seed
```

```shell
go run . migrate:fresh --seeder posts
```

<a name="choosing-a-connection"></a>
### Conexão de destino

`--database` indica uma conexão nomeada. Os comandos dentro do seeder devem usar o contexto que receberam para gravar no destino escolhido.

```shell
go run . db:seed --database reporting
```

[Introdução ao banco de dados](database.md#using-more-than-one-database)

<a name="forcing-seeders-to-run-in-production"></a>
### Cuidados em produção

Um seeder pode substituir dados reais. O comando pede confirmação em produção. A opção `--force` pula essa pergunta e só deve entrar em um processo já revisado para aquela base.

```shell
./app db:seed roles --force
```

<a name="seeding-in-tests"></a>
## Dados para testes

Use `client.Seed` para criar os registros necessários ao cenário. Com `RefreshDatabase` eles participam da transação isolada. Para dados comuns a quase todos os testes, `laraveltest.SeedOnce` prepara uma carga por cópia da base depois das migrations.

```go
// tests/feature/products_test.go
package feature_test

import (
	"testing"

	"app/tests"
)

func TestTheCatalogListsTheProducts(t *testing.T) {
	client := tests.New(t)

	client.Seed("products").Get("/products").AssertOK()
	client.AssertDatabaseCount("products", 50)
}
```

[Testes](testing.md#refreshing-the-database)
