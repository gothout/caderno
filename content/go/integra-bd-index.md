Com Go, você pode integrar aos seus aplicativos diversos bancos de dados e formas de acessar os dados. Os guias desta seção mostram como usar o pacote [`database/sql`](https://pkg.go.dev/database/sql) da biblioteca padrão para acessar bancos de dados relacionais.

Para dar os primeiros passos no acesso a dados com Go, acompanhe o [tutorial de acesso a um banco de dados relacional](https://go.dev/doc/tutorial/database-access).

Go também oferece suporte a outras tecnologias de acesso a dados, como as bibliotecas de ORM, que permitem trabalhar com bancos relacionais em um nível mais alto de abstração, e os bancos de dados não relacionais, conhecidos como NoSQL.

* **Bibliotecas de mapeamento objeto-relacional (ORM).** O pacote `database/sql` oferece funções para implementar a lógica de acesso aos dados em baixo nível. Com Go, você também pode trabalhar em um nível mais alto de abstração. Conheça duas bibliotecas de ORM populares na comunidade Go, o [GORM](https://gorm.io/index.html) ([referência do pacote](https://pkg.go.dev/gorm.io/gorm)) e o [ent](https://entgo.io/) ([referência do pacote](https://pkg.go.dev/entgo.io/ent)).
* **Bancos de dados NoSQL.** A comunidade Go desenvolveu drivers para a maioria dos bancos de dados NoSQL, entre eles o [MongoDB](https://docs.mongodb.com/drivers/go/) e o [Couchbase](https://docs.couchbase.com/go-sdk/current/hello-world/overview.html). Você pode procurar outros em [pkg.go.dev](https://pkg.go.dev/).

<a name="supported_dbms"></a>
### Sistemas de gerenciamento de banco de dados compatíveis

Go oferece suporte a todos os principais sistemas de gerenciamento de bancos de dados relacionais, entre eles MySQL, Oracle, Postgres, SQL Server e SQLite.

A página [SQLDrivers](https://go.dev/wiki/SQLDrivers) traz a lista completa de drivers.

<a name="functions"></a>
### Funções para consultar ou alterar dados no banco

O pacote `database/sql` tem funções específicas para cada tipo de operação no banco. Por exemplo, tanto `Query` quanto `QueryRow` executam consultas. Quando você espera uma única linha, `QueryRow` evita o custo extra de retornar um `sql.Rows` com apenas uma linha. Para alterar o banco com instruções SQL como `INSERT`, `UPDATE` ou `DELETE`, use a função `Exec`.

Para saber mais, consulte os guias a seguir.

* [Como executar instruções SQL que não retornam dados](https://go.dev/doc/database/change-data)
* [Como consultar dados](https://go.dev/doc/database/querying)

<a name="transactions"></a>
### Transações

Com `sql.Tx`, você pode escrever código para executar operações no banco dentro de uma transação. Uma transação permite agrupar várias operações e, no fim, fazer um *commit* para aplicar todas as alterações em uma única etapa atômica ou um *rollback* para descartá-las.

Para saber mais, consulte [Como executar transações](https://go.dev/doc/database/execute-transactions).

<a name="query_cancellation"></a>
### Cancelamento de consultas

Use `context.Context` quando quiser ter a opção de cancelar uma operação no banco. Isso pode ser útil, por exemplo, quando a conexão do cliente é encerrada ou a operação demora mais do que você gostaria.

Para qualquer operação no banco, há uma função do pacote `database/sql` que recebe um `Context` como argumento. Com esse `Context`, você pode definir um tempo limite (*timeout*) ou um prazo final (*deadline*) para a operação. Também pode usar o `Context` para repassar um pedido de cancelamento pela aplicação até a função que executa a instrução SQL. Assim, os recursos são liberados quando deixam de ser necessários.

Para saber mais, consulte [Como cancelar operações em andamento](https://go.dev/doc/database/cancel-operations).

<a name="connection_pool"></a>
### Gerenciamento do pool de conexões

Ao usar um `sql.DB` como referência para acessar o banco, o chamado *handle*, você se conecta por meio de um pool de conexões integrado. Esse pool cria e encerra conexões conforme as necessidades do código. Usar um handle do tipo `sql.DB` é a forma mais comum de acessar bancos de dados com Go. Para saber mais, consulte [Como abrir um handle para o banco de dados](https://go.dev/doc/database/open-handle).

O pacote `database/sql` gerencia o pool de conexões para você. Se tiver necessidades mais avançadas, ajuste as propriedades do pool conforme descrito em [Como configurar as propriedades do pool de conexões](https://go.dev/doc/database/manage-connections#connection_pool_properties).

Para as operações que exigem uma única conexão reservada, o pacote `database/sql` oferece [`sql.Conn`](https://pkg.go.dev/database/sql#Conn). O tipo `Conn` é especialmente útil em situações em que uma transação com `sql.Tx` seria uma escolha ruim.

Por exemplo, talvez seu código precise realizar uma das tarefas a seguir.

* Alterar o esquema do banco com instruções da linguagem de definição de dados (DDL), com uma lógica que já tenha regras próprias para transações. Misturar as funções de transação do pacote `sql` com instruções de transação em SQL é uma prática ruim, como explica o guia [Como executar transações](https://go.dev/doc/database/execute-transactions).
* Executar operações de bloqueio em consultas que criam tabelas temporárias.

Para saber mais, consulte [Como usar conexões dedicadas](https://go.dev/doc/database/manage-connections#dedicated_connections).
