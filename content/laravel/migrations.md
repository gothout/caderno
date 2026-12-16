<a name="introduction"></a>
## Histórico de mudanças do banco

Uma `migration` é uma mudança registrada no código da aplicação. Imagine acrescentar a coluna de autor à tabela de livros. Depois de executar a mudança, o framework registra o nome da migration. Outra pessoa pode executar o mesmo histórico para montar uma base equivalente.

[Construtor de esquemas](schema.md)

<a name="generating-migrations"></a>
## Gerar uma migration

`make:migration` cria o arquivo em `database/migrations` e inclui a função na lista `All`. Um nome como `create_posts_table` sugere a tabela e a operação desejada.

```shell
go run . make:migration create_posts_table
```

Ao acrescentar um campo a uma tabela existente, escolha um nome que descreva a mudança. Confira o arquivo gerado antes de executá-lo.

```shell
go run . make:migration add_featured_flag --table=posts
```

[Registrar as funções](#registering-migrations)

<a name="migration-structure"></a>
## Como ler o arquivo

A função recebe o contexto da conexão e devolve um erro. Dentro dela, descreva a estrutura com `schema.Create` ou `schema.Alter`. Também é possível preencher registros com `db.Table` ou executar SQL com `db.Exec`. Reutilize o contexto fornecido para participar da transação quando ela estiver disponível.

```go
// database/migrations/2026_11_10_120000_create_posts_table.go
package migrations

import (
	"context"

	"github.com/laravel/go-framework/schema"
)

func createPostsTable(ctx context.Context) error {
	return schema.Create(ctx, "posts", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.String("title")
		table.Timestamp("published_at").Nullable()
		table.Timestamps()

		table.Index("user_id", "published_at")
	})
}
```

[Construtor de esquemas](schema.md) · [Construtor de consultas](queries.md) · [Introdução aos modelos](models.md)

<a name="changing-a-migration-that-has-run"></a>
### Corrigir uma mudança já aplicada

Nesta versão as migrations avançam em uma direção. O framework não executa uma função `down`. Se uma coluna saiu com o tipo errado em uma base compartilhada, adicione outra migration que corrija o tipo e preserve os dados. Editar o arquivo executado deixa o histórico diferente do estado real.

```go
// database/migrations/2026_11_12_090000_drop_posts_published_at.go
func dropPostsPublishedAt(ctx context.Context) error {
	return schema.Alter(ctx, "posts", func(table *schema.Blueprint) {
		table.DropColumn("published_at")
	})
}
```

[Recriar uma base descartável](#dropping-all-tables)

<a name="running-a-migration-without-a-transaction"></a>
### Operações sem transação

Um índice online do PostgreSQL precisa ser construído fora de uma transação. Separe essa etapa de outras mudanças e assinale `NoTransaction` no registro correspondente em `All`.

```go
// database/migrations/migrations.go
var All = []db.Migration{
	// ...
	{Name: "2026_11_10_160000_index_posts_slug", Run: indexPostsSlug, NoTransaction: true},
}
```

Uma interrupção pode deixar parte das mudanças aplicada. Prepare um caminho de retomada verificando o estado da tabela antes de repetir a operação.

```go
// database/migrations/2026_11_10_160000_index_posts_slug.go
func indexPostsSlug(ctx context.Context) error {
	// A failed concurrent build leaves an invalid index behind, so drop it before trying again.
	if _, err := db.Exec(ctx, "drop index concurrently if exists posts_slug_index"); err != nil {
		return err
	}

	return schema.Alter(ctx, "posts", func(table *schema.Blueprint) {
		table.Index("slug").Online()
	})
}
```

[Construtor de esquemas](schema.md#creating-indexes)

<a name="supporting-several-databases"></a>
### Compatibilidade com vários bancos

Um pacote distribuído para projetos diferentes precisa considerar dialetos SQL. Use o schema builder para o que for comum e consulte `db.From(ctx).Dialect()` onde o banco exigir tratamento específico.

```go
// database/migrations/2026_11_11_090000_index_published_posts.go
func indexPublishedPosts(ctx context.Context) error {
	sql := "create index posts_published_at_index on posts (published_at) where published_at is not null"
	if dialect := db.From(ctx).Dialect(); dialect == db.MySQL || dialect == db.MariaDB {
		// MySQL and MariaDB have no partial indexes, so they index every row.
		sql = "create index posts_published_at_index on posts (published_at)"
	}

	_, err := db.Exec(ctx, sql)

	return err
}
```

[Desenvolvimento de pacotes](packages.md)

<a name="running-migrations"></a>
## Aplicar as pendências

O comando `migrate` prepara a tabela de controle, procura os nomes ainda ausentes e executa as funções pendentes. Revise a conexão selecionada antes de iniciar.

```shell
go run . migrate
```

<a name="creating-a-missing-database"></a>
### Quando a base ainda não existe

Se o endereço apontar para uma base ausente, o comando pode oferecer a criação. As credenciais precisam ter essa permissão. Em SQLite o próprio driver cria o arquivo. A opção `--force` elimina a confirmação.

<a name="checking-which-migrations-have-run"></a>
### Consultar o histórico

`migrate:status` distingue mudanças executadas de pendentes. `Pending, out of order` aponta uma mudança antiga que chegou depois, por exemplo após juntar branches. Ela ainda será executada. `Ran, not registered` indica um nome já aplicado que desapareceu da lista de funções.

```text
Migration                                Batch  Status
2026_09_01_120000_create_audits_table    1      Ran, not registered
2026_10_20_090000_create_teams_table     1      Ran
2026_10_21_110000_add_team_to_users             Pending, out of order
2026_10_27_143000_create_posts_table     2      Ran
2026_10_28_101500_create_comments_table         Pending
```

<a name="dropping-all-tables"></a>
### Recriar uma base descartável

**Atenção.** `migrate:fresh` apaga todas as tabelas e views, inclusive as criadas por outros programas. Os dados se perdem. Reserve o comando para uma base local de estudo que possa ser descartada. Antes de usá-lo, confirme qual conexão está selecionada.

```shell
go run . migrate:fresh
```

A opção `--seed` carrega exemplos após a reconstrução. Com `--seeder` escolha uma carga específica.

```shell
go run . migrate:fresh --seed
```

```shell
go run . migrate:fresh --seeder posts
```

[Carga inicial de dados](seeding.md)

<a name="choosing-a-connection"></a>
### Escolher a conexão

`--database` seleciona uma conexão cadastrada para executar, consultar ou recriar o histórico. O contexto aponta para ela ao longo da migration. Cada base mantém seu próprio controle de execução.

```shell
go run . migrate --database reporting
```

[Introdução ao banco de dados](database.md#using-more-than-one-database)

<a name="running-migrations-in-production"></a>
### Executar em produção

Trate mudanças de estrutura como parte do deploy. Revise o SQL e a estratégia de recuperação. Em produção, ou quando o ambiente não está definido, há confirmação. Um processo sem terminal precisa de `--force` para seguir. Use o binário compilado depois da revisão.

```shell
./app migrate --force
```

<a name="registering-migrations"></a>
## Registrar as funções

O Go precisa conhecer as funções em tempo de compilação. `database/migrations/migrations.go` reúne nome e função em `All`. O gerador atualiza esse registro.

```go
// database/migrations/migrations.go
package migrations

import "github.com/laravel/go-framework/db"

// All are the application's migrations, which migrate runs in name order.
var All = []db.Migration{
	{Name: "2026_11_10_120000_create_posts_table", Run: createPostsTable},
	{Name: "2026_11_10_160000_index_posts_slug", Run: indexPostsSlug, NoTransaction: true},
}
```

Em `bootstrap/app.go` a lista chega à aplicação. Confira esse vínculo se uma migration manual não aparecer no status.

```go
return laravel.Options{
	// ...
	Migrations: migrations.All,
}
```

[Desenvolvimento de pacotes](packages.md#migrations)

<a name="testing"></a>
## Banco dos testes

`laraveltest.RefreshDatabase` cria a estrutura de teste a partir das migrations. Quando o binário de testes muda, o framework pode reconstruir a base seguindo todo o histórico. Assim uma migration incorreta também aparece ao preparar um ambiente limpo.

[Testes](testing.md#refreshing-the-database)
