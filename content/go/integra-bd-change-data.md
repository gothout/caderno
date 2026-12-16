Ao executar operações no banco que não retornam dados, use um método `Exec` ou `ExecContext` do pacote `database/sql`. Entre as instruções SQL que você pode executar dessa maneira estão `INSERT`, `DELETE` e `UPDATE`.

Quando a consulta puder retornar linhas, use um método `Query` ou `QueryContext`. Saiba mais em [Como consultar um banco de dados](https://go.dev/doc/database/querying).

O método `ExecContext` funciona como `Exec` e recebe um argumento adicional do tipo `context.Context`, conforme descrito em [Como cancelar operações em andamento](https://go.dev/doc/database/cancel-operations).

No exemplo a seguir, o código usa [`DB.Exec`](https://pkg.go.dev/database/sql#DB.Exec) para executar uma instrução que inclui um novo álbum na tabela `album`.

```go
func AddAlbum(alb Album) (int64, error) {
	result, err := db.Exec("INSERT INTO album (title, artist) VALUES (?, ?)", alb.Title, alb.Artist)
	if err != nil {
		return 0, fmt.Errorf("AddAlbum: %v", err)
	}

	// Get the new album's generated ID for the client.
	id, err := result.LastInsertId()
	if err != nil {
		return 0, fmt.Errorf("AddAlbum: %v", err)
	}
	// Return the new album's ID.
	return id, nil
}
```

<!-- fala: A função AddAlbum recebe um álbum. Exec executa um INSERT na tabela album e passa como argumentos o título e o artista, na ordem dos dois marcadores da instrução. Se algo der errado, a função retorna zero e um erro que identifica AddAlbum. Se a inserção der certo, ela pede ao resultado o ID gerado para o novo álbum com LastInsertId. Se essa etapa falhar, retorna zero e o erro. Caso contrário, devolve o ID ao cliente e nil para indicar que não houve erro. -->

`DB.Exec` retorna dois valores, um [`sql.Result`](https://pkg.go.dev/database/sql#Result) e um erro. Quando o erro é `nil`, você pode usar o `Result` para obter o ID do último item inserido, como no exemplo, ou o número de linhas afetadas pela operação.

> **Observação.** Os marcadores de parâmetros nas instruções preparadas variam conforme o SGBD e o driver. Por exemplo, o [driver pq](https://pkg.go.dev/github.com/lib/pq) para Postgres exige um marcador como `$1` no lugar de `?`.

Se o código vai executar a mesma instrução SQL várias vezes, considere usar um `sql.Stmt` para criar uma instrução preparada reutilizável a partir desse SQL. Saiba mais em [Como usar prepared statements](https://go.dev/doc/database/prepared-statements).

> **Atenção!** Não use funções de formatação de strings como `fmt.Sprintf` para montar uma instrução SQL. Isso pode abrir espaço para uma injeção de SQL (*SQL injection*). Saiba mais em [Como evitar o risco de SQL injection](https://go.dev/doc/database/sql-injection).

<a name="no_rows_functions"></a>
#### Funções para executar instruções SQL que não retornam linhas

| Função | Descrição |
| --- | --- |
| [DB.Exec](https://pkg.go.dev/database/sql#DB.Exec) e [DB.ExecContext](https://pkg.go.dev/database/sql#DB.ExecContext) | Executam uma única instrução SQL de forma avulsa. |
| [Tx.Exec](https://pkg.go.dev/database/sql#Tx.Exec) e [Tx.ExecContext](https://pkg.go.dev/database/sql#Tx.ExecContext) | Executam uma instrução SQL como parte de uma transação maior. Saiba mais em [Como executar transações](https://go.dev/doc/database/execute-transactions). |
| [Stmt.Exec](https://pkg.go.dev/database/sql#Stmt.Exec) e [Stmt.ExecContext](https://pkg.go.dev/database/sql#Stmt.ExecContext) | Executam uma instrução SQL já preparada. Saiba mais em [Como usar prepared statements](https://go.dev/doc/database/prepared-statements). |
| [Conn.ExecContext](https://pkg.go.dev/database/sql#Conn.ExecContext) | Para usar com conexões reservadas. Saiba mais em [Como gerenciar conexões](https://go.dev/doc/database/manage-connections). |
