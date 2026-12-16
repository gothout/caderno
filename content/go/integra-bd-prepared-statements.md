Você pode definir uma instrução preparada (*prepared statement*) para reutilizá-la várias vezes. Isso pode acelerar um pouco a execução do código, já que ele evita o custo de recriar a instrução a cada operação no banco.

> **Observação.** Os marcadores de parâmetros nas instruções preparadas variam conforme o SGBD e o driver. Por exemplo, o [driver pq](https://pkg.go.dev/github.com/lib/pq) para Postgres exige um marcador como `$1` no lugar de `?`.

<a name="what_prepared_statement"></a>
### O que é um prepared statement?

É uma instrução SQL que o sistema de gerenciamento de banco de dados (SGBD) analisa e armazena. Em geral, ela contém marcadores (*placeholders*) para os parâmetros, ainda sem os valores de fato. Mais tarde, você pode executar a instrução com um conjunto de valores para esses parâmetros.

<a name="use_prepared_statement"></a>
### Como usar prepared statements

Quando você sabe que vai executar o mesmo SQL várias vezes, pode usar um `sql.Stmt` para preparar a instrução SQL com antecedência e executá-la sempre que precisar.

O exemplo a seguir cria uma instrução preparada que seleciona um álbum específico no banco. [`DB.Prepare`](https://pkg.go.dev/database/sql#DB.Prepare) retorna um [`sql.Stmt`](https://pkg.go.dev/database/sql#Stmt) que representa a instrução preparada a partir do texto SQL fornecido. Para executá-la, passe os parâmetros da instrução SQL a `Stmt.Exec`, `Stmt.QueryRow` ou `Stmt.Query`.

```go
// AlbumByID retrieves the specified album.
func AlbumByID(id int) (Album, error) {
	// Define a prepared statement. You'd typically define the statement
	// elsewhere and save it for use in functions such as this one.
	stmt, err := db.Prepare("SELECT * FROM album WHERE id = ?")
	if err != nil {
		log.Fatal(err)
	}
	defer stmt.Close()

	var album Album

	// Execute the prepared statement, passing in an id value for the
	// parameter whose placeholder is ?
	err := stmt.QueryRow(id).Scan(&album.ID, &album.Title, &album.Artist, &album.Price, &album.Quantity)
	if err != nil {
		if err == sql.ErrNoRows {
			// Handle the case of no rows returned.
		}
		return album, err
	}
	return album, nil
}
```

<!-- fala: AlbumByID recupera o álbum com o ID informado. Prepare recebe uma consulta que seleciona todas as colunas da tabela album pelo ID, com um ponto de interrogação no lugar do valor. Em geral, você prepararia a instrução em outro lugar e a guardaria para reutilizar em funções como esta. Se o preparo falhar, o programa registra o erro e termina. Em caso de sucesso, defer agenda o fechamento da instrução. QueryRow recebe o ID e Scan preenche os campos de ID, título, artista, preço e quantidade do álbum. Há uma verificação específica para o caso em que nenhuma linha foi encontrada. Se houver erro, a função devolve o álbum e o erro. Se der certo, devolve o álbum e nil. -->

> **Nota do Caderno.** Para executar o trecho original acima, troque `err := stmt.QueryRow(id).Scan(...)` por `err = stmt.QueryRow(id).Scan(...)`. A variável `err` já foi declarada na chamada de `db.Prepare` e essa linha não cria nenhuma variável nova.

<a name="behavior"></a>
### Como um prepared statement se comporta

Um [`sql.Stmt`](https://pkg.go.dev/database/sql#Stmt) já preparado oferece os métodos habituais `Exec`, `QueryRow` e `Query` para executar a instrução. Para saber como usá-los, consulte [Como consultar dados](https://go.dev/doc/database/querying) e [Como executar instruções SQL que não retornam dados](https://go.dev/doc/database/change-data).

Como o `sql.Stmt` já representa uma instrução SQL definida de antemão, os métodos `Exec`, `QueryRow` e `Query` recebem apenas os valores dos parâmetros que correspondem aos marcadores. Você deixa de passar o texto SQL a cada chamada.

Há diferentes maneiras de definir um `sql.Stmt`, conforme o uso que você pretende dar a ele.

* `DB.Prepare` e `DB.PrepareContext` criam uma instrução preparada que pode ser executada de forma avulsa, fora de uma transação, assim como acontece com `DB.Exec` e `DB.Query`.
* `Tx.Prepare`, `Tx.PrepareContext`, `Tx.Stmt` e `Tx.StmtContext` criam uma instrução preparada para uso em uma transação específica. `Prepare` e `PrepareContext` usam o texto SQL para definir a instrução. Já `Stmt` e `StmtContext` usam o resultado de `DB.Prepare` ou `DB.PrepareContext`. Ou seja, convertem um `sql.Stmt` preparado para uso fora de transações em um `sql.Stmt` associado àquela transação.
* `Conn.PrepareContext` cria uma instrução preparada a partir de um `sql.Conn`, que representa uma conexão reservada.

Lembre-se de chamar `stmt.Close` quando terminar de usar a instrução. Isso libera os recursos do banco que possam estar associados a ela, como as conexões usadas internamente. Quando a instrução existe apenas como variável local de uma função, basta usar `defer stmt.Close()`.

<a name="prepared_statement_functions"></a>
#### Funções para criar um prepared statement

| Função | Descrição |
| --- | --- |
| [DB.Prepare](https://pkg.go.dev/database/sql#DB.Prepare) e [DB.PrepareContext](https://pkg.go.dev/database/sql#DB.PrepareContext) | Preparam uma instrução para execução avulsa ou para conversão com `Tx.Stmt` em uma instrução preparada vinculada a uma transação. |
| [Tx.Prepare](https://pkg.go.dev/database/sql#Tx.Prepare), [Tx.PrepareContext](https://pkg.go.dev/database/sql#Tx.PrepareContext), [Tx.Stmt](https://pkg.go.dev/database/sql#Tx.Stmt) e [Tx.StmtContext](https://pkg.go.dev/database/sql#Tx.StmtContext) | Preparam uma instrução para uso em uma transação específica. Saiba mais em [Como executar transações](https://go.dev/doc/database/execute-transactions). |
| [Conn.PrepareContext](https://pkg.go.dev/database/sql#Conn.PrepareContext) | Para usar com conexões reservadas. Saiba mais em [Como gerenciar conexões](https://go.dev/doc/database/manage-connections). |
