<a name="introduction"></a>
## O mapa do banco de dados

Um `schema` descreve quais tabelas existem, os campos de cada linha e as regras que relacionam os dados. Com o schema builder, você descreve a estrutura em Go. O driver gera o SQL apropriado ao banco da conexão.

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
		table.String("slug").Unique()
		table.Text("body").Nullable()
		table.Timestamp("published_at").Nullable()
		table.Timestamps()

		table.Index("user_id", "published_at")
	})
}
```

Compare a definição em Go com a instrução SQL resultante. Cada coluna expressa uma decisão sobre o que a aplicação permitirá guardar.

```go
if err := schema.DropIfExists(ctx, "drafts"); err != nil {
	return err
}

return schema.Rename(ctx, "articles", "posts")
```

[Migrações](migrations.md)

<a name="tables"></a>
## Tabelas

Imagine uma planilha de livros. Cada linha representa um exemplar e cada coluna, uma característica. A diferença importante no banco é que as regras de tipo e integridade são aplicadas a toda gravação.

<a name="creating-tables"></a>
### Criar uma tabela

Passe o nome da tabela e uma função para `schema.Create`. O `Blueprint` recebido por essa função é o plano da estrutura. Declare primeiro os identificadores, depois os demais campos e as regras que conectam os registros.

```go
return schema.Create(ctx, "flights", func(table *schema.Blueprint) {
	table.ID()
	table.String("name")
	table.String("airline")
	table.Timestamps()
})
```

<a name="changing-tables"></a>
### Modificar uma tabela existente

`schema.Alter` recebe um plano de mudanças. Nele, acrescente colunas, altere definições ou remova campos. Em SQLite, algumas operações exigem reconstruir a tabela e copiar os registros. Use uma migration para coordenar essas etapas.

```go
return schema.Alter(ctx, "users", func(table *schema.Blueprint) {
	table.Integer("votes").Default(0)
	table.RenameColumn("bio", "about")
	table.DropColumn("legacy_flags")
})
```

[Migrações](migrations.md)

<a name="renaming-and-dropping-tables"></a>
### Renomear ou remover uma tabela

`Rename` muda o nome. Revise referências no código e nomes de restrições antigas. `Drop` apaga tabela e dados. `DropIfExists` tolera a ausência da tabela, mas continua destruindo os dados se ela existir. Experimente apenas numa base descartável.

```go
if err := schema.Rename(ctx, "articles", "posts"); err != nil {
	return err
}

return schema.Drop(ctx, "legacy_posts")
```

<a name="table-options"></a>
### Opções do Blueprint

MySQL e MariaDB entendem todas as opções abaixo. Em outros bancos, uma configuração específica pode ser ignorada. Revise o SQL antes de depender de uma opção para a aplicação funcionar.

| Método | Efeito |
| --- | --- |
| `table.Temporary()` | Tabela temporária visível na sessão atual |
| `table.Engine("InnoDB")` | Escolhe o mecanismo de armazenamento de MySQL ou MariaDB |
| `table.Charset("utf8mb4")` | Conjunto de caracteres padrão |
| `table.Collation("utf8mb4_unicode_ci")` | Regras de comparação e ordenação de textos |
| `table.Comment("Blog posts")` | Comentário da tabela em PostgreSQL, MySQL e MariaDB. Aceito também em `Alter` |

<a name="columns"></a>
## Colunas

Para cada dado, pergunte qual tipo o representa, se pode faltar e o que deve acontecer quando a aplicação não enviar valor algum. Um ano, um código de barras e um preço parecem números, mas têm necessidades diferentes.

<a name="column-types"></a>
### Tipos de coluna

Comece pelo tipo de dado. Os métodos sem parênteses na lista recebem o nome da coluna. Métodos de conveniência podem acrescentar mais de uma coluna ou criar índices automaticamente.

| Método | Coluna criada |
| --- | --- |
| `ID()` | Chave primária inteira grande e automática chamada `id` |
| `Increments`, `BigIncrements`, `MediumIncrements`, `SmallIncrements`, `TinyIncrements` | Chave primária inteira automática do tamanho indicado |
| `Integer`, `BigInteger`, `MediumInteger`, `SmallInteger`, `TinyInteger` | Número inteiro no tamanho escolhido |
| `Float`, `Double` | Número de ponto flutuante |
| `Decimal(name, total, places)` | Decimal com `total` dígitos, dos quais `places` ficam após a vírgula |
| `Boolean` | Verdadeiro ou falso |
| `Char`, `String` | Texto com limite inicial de 255 caracteres, ajustável com `Length` |
| `TinyText`, `Text`, `MediumText`, `LongText` | Texto longo. Os limites variam em MySQL e MariaDB |
| `Enum(name, "draft", "published")` | Texto restrito a uma das opções |
| `Set(name, "parking", "wifi")` | Combinação das opções listadas em MySQL e MariaDB |
| `JSON`, `JSONB` | Documento JSON. O tipo JSONB tem tratamento próprio em PostgreSQL |
| `Date`, `Time`, `TimeTZ`, `DateTime`, `DateTimeTZ`, `Timestamp`, `TimestampTZ` | Data ou horário. PostgreSQL oferece os tipos com fuso |
| `Timestamps()`, `TimestampsTZ()` | `created_at` e `updated_at`, ambos opcionais |
| `SoftDeletes()`, `SoftDeletesTZ()` | `deleted_at` opcional para exclusão lógica |
| `Year` | Ano |
| `Binary` | Dados binários |
| `UUID`, `ULID` | Identificador UUID ou ULID |
| `ForeignID`, `ForeignUUID`, `ForeignULID` | Campo preparado para receber uma [foreign key](#foreign-keys) |
| `IPAddress`, `MACAddress` | Endereço de rede |
| `Geometry`, `Geography` | Dado espacial. PostgreSQL requer PostGIS |
| `Vector(name, dimensions)` | Embedding para [busca vetorial](#vector-columns) com pgvector ou MariaDB a partir de 11.7 |
| `Morphs`, `UUIDMorphs`, `ULIDMorphs` e variantes `Nullable` | Tipo e ID para associar registros de tabelas diferentes, com índice composto |
| `RememberToken()` | Campo opcional `remember_token` de 100 caracteres |

Na struct Go, escolha um tipo que comporte o intervalo completo. Um ponteiro como `*time.Time` permite distinguir ausência de valor de uma data preenchida.

| Colunas | Tipo em Go |
| --- | --- |
| `ID`, `ForeignID` e inteiros | `int64` ou inteiro menor compatível |
| `Float`, `Double` | `float64` |
| `Decimal` | `string` para preservar os dígitos |
| `Boolean` | `bool` |
| Texto, enumerações, identificadores e endereços | `string` |
| `JSON`, `JSONB` | `string` ou `[]byte` |
| Datas, timestamps, variantes com fuso e exclusão lógica | `time.Time` |
| `Time`, `TimeTZ` | `string` |
| `Year` | `int64` |
| `Binary` | `[]byte` |
| `Vector` | `db.Vector` |

[Introdução aos modelos](models.md)

<a name="column-modifiers"></a>
### Modificadores

Por padrão, a coluna exige um valor. Encadeie modificadores para aceitar nulos, limitar o tamanho, definir uma posição ou criar um índice. Em MySQL e MariaDB, `table.After` preserva a sequência de novos campos colocados após uma coluna.

| Modificador | Como altera a coluna |
| --- | --- |
| `.Nullable()` | Permite `NULL` |
| `.Default(value)` | Define o [valor padrão](#defaults) |
| `.UseCurrent()` | Usa o instante atual quando o campo é omitido |
| `.UseCurrentOnUpdate()` | Atualiza o horário em alterações no MySQL e MariaDB |
| `.StoredAs(expr)`, `.VirtualAs(expr)` | Calcula o conteúdo por uma expressão |
| `.Unsigned()` | Número sem sinal em MySQL e MariaDB |
| `.AutoIncrement()` | Inteiro automático como chave primária |
| `.StartingValue(1000)` | Primeiro valor automático em PostgreSQL, MySQL e MariaDB |
| `.Length(n)` | Comprimento de texto ou binário |
| `.Precision(n)` | Casas dos segundos ou precisão em bits de um Float |
| `.Fixed()` | Quantidade fixa de bytes no MySQL e MariaDB |
| `.Comment(text)` | Comentário no PostgreSQL, MySQL e MariaDB |
| `.Charset(name)`, `.Collation(name)` | Codificação ou comparação de texto no MySQL e MariaDB |
| `.After(column)`, `.First()` | Posição da coluna no MySQL e MariaDB |
| `.Invisible()` | Omite o campo em `select *` no MySQL e MariaDB |
| `.Instant()`, `.Lock(schema.LockNone)` | Limita cópia e bloqueios no MySQL e MariaDB |
| `.Primary()`, `.Unique()`, `.Index()`, `.FullText()`, `.SpatialIndex()` | Cria um [índice](#indexes) |

```go
return schema.Alter(ctx, "users", func(table *schema.Blueprint) {
	table.String("nickname").Length(50).Nullable().Comment("Shown next to posts")
})
```

```go
return schema.Alter(ctx, "users", func(table *schema.Blueprint) {
	table.After("password", func(table *schema.Blueprint) {
		table.String("address_line1")
		table.String("address_line2").Nullable()
		table.String("city")
	})
})
```

<a name="defaults"></a>
### Valores padrão

Se a inserção omite uma coluna, o banco pode preencher um valor padrão. `.Default` aceita valores fixos. Uma expressão com `db.Raw` é calculada pelo banco. No MySQL, mantenha a expressão entre parênteses. Um valor nulo explícito é diferente de um campo omitido.

```go
return schema.Create(ctx, "flights", func(table *schema.Blueprint) {
	table.ID()
	table.String("status").Default("scheduled")
	table.Integer("seats").Default(180)
	table.Boolean("international").Default(false)
	table.JSON("movies").Default("[]")
	table.Date("booked_on").Default(db.Raw("(current_date)"))
	table.Timestamp("checked_at").UseCurrent()
})
```

<a name="generated-columns"></a>
### Colunas calculadas

O total de uma linha de pedido pode ser a quantidade multiplicada pelo preço. `StoredAs` recalcula na gravação e guarda o resultado. `VirtualAs` calcula na leitura. Para colunas virtuais em PostgreSQL, confira se a versão é pelo menos 18.

```go
return schema.Create(ctx, "line_items", func(table *schema.Blueprint) {
	table.ID()
	table.Integer("price")
	table.Integer("quantity")
	table.Integer("total").StoredAs("price * quantity")
})
```

<a name="changing-columns"></a>
### Modificar a definição

Descreva a coluna como ela ficará e termine com `.Change()` dentro de `Alter`. Reaplique modificadores que devem continuar valendo, como `.Nullable()`. Verifique antes se os dados atuais cabem no tipo novo.

```go
return schema.Alter(ctx, "users", func(table *schema.Blueprint) {
	table.String("name").Length(100).Nullable().Change()
})
```

Se o PostgreSQL precisar de instruções para converter valores existentes, indique a conversão com `.Using`.

```go
table.Date("birthday").Change().Using("birthday::date")
```

<a name="renaming-and-dropping-columns"></a>
### Renomear ou apagar colunas

Dentro de `Alter`, use `RenameColumn` para preservar o conteúdo ou `DropColumn` para eliminá-lo. Os métodos `DropTimestamps`, `DropSoftDeletes`, `DropRememberToken` e `DropMorphs` desfazem os conjuntos criados pelos respectivos atalhos.

```go
return schema.Alter(ctx, "users", func(table *schema.Blueprint) {
	table.RenameColumn("bio", "about")
	table.DropColumn("legacy_flags", "legacy_notes")
})
```

<a name="indexes"></a>
## Índices

Um índice mantém uma estrutura auxiliar de busca. Ele pode acelerar o catálogo por autor, mas cada inserção também precisa atualizá-lo. Escolha os índices a partir das consultas reais.

<a name="creating-indexes"></a>
### Definir um índice

O nome automático combina tabela, colunas e finalidade. Use `.Name` para escolher outro. A ordem das colunas importa em um índice composto.

| Método | Finalidade |
| --- | --- |
| `Primary(columns...)` | Chave primária |
| `Unique(columns...)` | Impedir combinações repetidas |
| `Index(columns...)` | Acelerar buscas |
| `FullText(columns...)` | Busca textual em PostgreSQL, MySQL e MariaDB |
| `SpatialIndex(columns...)` | Busca espacial fora do SQLite |
| `VectorIndex(column)` | Índice por distância de cosseno em PostgreSQL e MariaDB |

No PostgreSQL, `.Algorithm` escolhe um algoritmo como `gin`. Faça a configuração de idioma da consulta textual coincidir com a do índice. Para construir com escritas em andamento, use `.Online()` em uma migration sem transação.

```go
return schema.Create(ctx, "users", func(table *schema.Blueprint) {
	table.ID()
	table.String("email").Unique()
	table.ForeignID("team_id")
	table.Timestamps()

	table.Index("team_id", "created_at")
})
```

```go
table.Unique("team_id", "email").Name("users_team_email_unique")
```

```go
table.Index("attributes").Algorithm("gin")
```

```go
table.Index("last_seen_at").Online()
```

[Construtor de consultas](queries.md#full-text-search) · [Migrações](migrations.md#running-a-migration-without-a-transaction)

<a name="renaming-and-dropping-indexes"></a>
### Remover ou renomear índices

Localize pelo nome o índice que será alterado. Use o método correspondente ao tipo, como `DropUnique` ou `DropFullText`. `DropPrimary` cuida da chave primária. Verifique as consultas e relações que dependem dela.

```go
return schema.Alter(ctx, "users", func(table *schema.Blueprint) {
	table.DropUnique("users_email_unique")
	table.DropIndex("users_team_id_created_at_index")
	table.RenameIndex("users_name_index", "users_display_name_index")
})
```

<a name="foreign-keys"></a>
## Foreign keys

Uma `foreign key` exige que a referência exista. Cada post com `user_id` precisa apontar para um usuário. `Constrained` infere a tabela e a coluna pela convenção. Use `Foreign` e `References` para relações fora desse padrão.

```go
return schema.Create(ctx, "posts", func(table *schema.Blueprint) {
	table.ID()
	table.ForeignID("user_id").Constrained().CascadeOnDelete()
})
```

Defina se a referência admite nulo antes de usar uma ação que possa limpá-la. Escolha o que fazer quando o registro de origem muda ou desaparece.

| Método | Efeito sobre o registro dependente |
| --- | --- |
| `CascadeOnDelete()`, `CascadeOnUpdate()` | Replica a remoção ou a mudança de chave |
| `RestrictOnDelete()`, `RestrictOnUpdate()` | Impede a alteração |
| `NullOnDelete()`, `NullOnUpdate()` | Limpa a referência com `NULL` |
| `NoActionOnDelete()`, `NoActionOnUpdate()` | Rejeita referências inválidas ao concluir a instrução |

Remova a regra com `DropForeign` pelo nome gerado ou pelo nome que definiu.

```go
table.ForeignID("author_id").Nullable().References("users").NullOnDelete()
table.ForeignUUID("team_uuid").References("teams", "uuid")
table.Foreign("order_number").References("orders", "number").CascadeOnUpdate()
```

```go
table.DropForeign("posts_user_id_foreign")
table.DropConstrainedForeignID("author_id")
```

<a name="turning-foreign-key-checks-off"></a>
### Verificação temporária das referências

Ao importar dados interdependentes, `WithoutForeignKeyConstraints` coordena as verificações no contexto recebido. Use esse contexto em todas as operações e termine com referências válidas.

```go
err := schema.WithoutForeignKeyConstraints(ctx, func(ctx context.Context) error {
	if _, err := db.Table("posts").Delete(ctx); err != nil {
		return err
	}

	_, err := db.Table("comments").Delete(ctx)

	return err
})
```

SQLite confere antes da confirmação. PostgreSQL só adia as verificações das chaves criadas com `.Deferrable()`.

```go
table.ForeignID("post_id").Constrained().Deferrable()
```

[Carga inicial de dados](seeding.md)

<a name="check-constraints"></a>
## Check constraints

Um `check constraint` é uma condição aplicada pelo banco a cada linha. Por exemplo, um preço pode precisar ser maior ou igual a zero. Dê um nome claro à regra para identificá-la em erros e em mudanças futuras com `DropCheck`.

```go
return schema.Create(ctx, "products", func(table *schema.Blueprint) {
	table.ID()
	table.Decimal("price", 8, 2)
	table.Check("products_price_check", "price >= 0")
})
```

<a name="vector-columns"></a>
## Colunas vetoriais

Guarde cada embedding numa coluna com a dimensão produzida pelo modelo. No PostgreSQL, `EnsureVectorExtension` prepara o pgvector. MariaDB a partir de 11.7 oferece suporte próprio. Crie o índice na coluna ou com `VectorIndex` para acelerar a comparação.

```go
func createDocumentsTable(ctx context.Context) error {
	if err := schema.EnsureVectorExtension(ctx); err != nil {
		return err
	}

	return schema.Create(ctx, "documents", func(table *schema.Blueprint) {
		table.ID()
		table.String("title")
		table.Vector("embedding", 1536).Index()
	})
}
```

[Construtor de consultas](queries.md#vector-similarity)

<a name="changing-large-tables"></a>
## Mudanças em tabelas grandes

Uma alteração rápida em dez linhas pode travar uma tabela com milhões. PostgreSQL oferece criação online de índices. MySQL e MariaDB aceitam `Instant` para operações de metadados e `LockNone` ou `LockShared` para limitar bloqueios. Se o limite não puder ser atendido, o comando falha em vez de iniciar uma cópia ou bloqueio maior.

```go
return schema.Alter(ctx, "orders", func(table *schema.Blueprint) {
	table.String("coupon").Nullable().Instant()
	table.Index("coupon").Lock(schema.LockNone)
	table.DropColumn("legacy_notes").Instant()
})
```

[Definir um índice](#creating-indexes)

<a name="inspecting-the-schema"></a>
## Inspecionar a estrutura

Antes de aplicar uma alteração condicional, descubra se a tabela, coluna ou índice já existe. `Columns` reproduz os nomes de tipos e os padrões relatados pelo próprio banco. Eles podem variar entre drivers.

| Função | Informação disponível |
| --- | --- |
| `HasTable(ctx, table)` | Existência da tabela |
| `HasColumn(ctx, table, column)`, `HasColumns(ctx, table, columns...)` | Existência de uma ou de todas as colunas pedidas |
| `HasView(ctx, view)` | Existência da view |
| `HasIndex(ctx, table, nameOrColumns...)`, `HasUnique(...)` | Índice comum ou exclusivo pelo nome ou pelas colunas em ordem |
| `Tables(ctx)`, `Views(ctx)` | Tabelas e views da base |
| `Columns(ctx, table)`, `Indexes(ctx, table)`, `ForeignKeys(ctx, table)` | Colunas, índices e chaves estrangeiras da tabela |
| `Types(ctx)` | Tipos específicos criados em PostgreSQL |

```go
has, err := schema.HasColumn(ctx, "users", "email")
if err != nil {
	return err
}
if !has {
	return schema.Alter(ctx, "users", func(table *schema.Blueprint) {
		table.String("email").Nullable()
	})
}

return nil
```

```go
indexed, err := schema.HasIndex(ctx, "orders", "user_id", "created_at")
```
