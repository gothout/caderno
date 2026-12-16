Para executar uma instrução SQL que retorna dados, use um dos métodos `Query` do pacote `database/sql`. Cada um deles retorna um `Row` ou um `Rows`. Com o método `Scan`, você pode copiar os dados do resultado para variáveis. Um exemplo de uso desses métodos é a execução de instruções `SELECT`.

Quando a instrução não retorna dados, use um método `Exec` ou `ExecContext`. Saiba mais em [Como executar instruções que não retornam dados](https://go.dev/doc/database/change-data).

O pacote `database/sql` oferece duas formas de fazer consultas que retornam resultados.

* **Consulta de uma única linha.** `QueryRow` retorna no máximo uma linha do banco, representada por `Row`. Saiba mais em [Como consultar uma única linha](https://go.dev/doc/database/querying#single_row).
* **Consulta de várias linhas.** `Query` retorna todas as linhas que atendem à consulta em uma struct `Rows` que o código pode percorrer em um loop. Saiba mais em [Como consultar várias linhas](https://go.dev/doc/database/querying#multiple_rows).

Se o código vai executar a mesma instrução SQL várias vezes, considere usar uma instrução preparada (*prepared statement*). Saiba mais em [Como usar prepared statements](https://go.dev/doc/database/prepared-statements).

> **Atenção!** Não use funções de formatação de strings como `fmt.Sprintf` para montar uma instrução SQL. Isso pode abrir espaço para uma injeção de SQL (*SQL injection*). Saiba mais em [Como evitar o risco de SQL injection](https://go.dev/doc/database/sql-injection).

<a name="single_row"></a>
### Como consultar uma única linha

`QueryRow` recupera no máximo uma linha do banco. É útil, por exemplo, para buscar dados por um ID único. Se a consulta retornar várias linhas, o método `Scan` mantém a primeira e descarta as demais.

`QueryRowContext` funciona como `QueryRow` e recebe também um argumento do tipo `context.Context`. Saiba mais em [Como cancelar operações em andamento](https://go.dev/doc/database/cancel-operations).

O exemplo a seguir usa uma consulta para verificar se há estoque suficiente para uma compra. A instrução SQL retorna `true` quando há estoque suficiente e `false` quando falta estoque. Por meio de um ponteiro, [`Row.Scan`](https://pkg.go.dev/database/sql#Row.Scan) copia esse valor booleano para a variável `enough`.

```go
func canPurchase(id int, quantity int) (bool, error) {
	var enough bool
	// Query for a value based on a single row.
	if err := db.QueryRow("SELECT (quantity >= ?) from album where id = ?",
		quantity, id).Scan(&enough); err != nil {
		if err == sql.ErrNoRows {
			return false, fmt.Errorf("canPurchase %d: unknown album", id)
		}
		return false, fmt.Errorf("canPurchase %d: %v", id, err)
	}
	return enough, nil
}
```

<!-- fala: A função canPurchase recebe o ID do álbum e a quantidade desejada. QueryRow procura o álbum pelo ID e compara o estoque com a quantidade solicitada. Scan guarda em enough o resultado dessa comparação. Se não encontrar nenhuma linha, a função retorna falso e um erro de álbum desconhecido com o ID. Se ocorrer outro erro, retorna falso, o ID e a descrição do erro. Quando a consulta termina com sucesso, devolve o valor de enough e nenhum erro. -->

> **Observação.** Os marcadores de parâmetros, ou *placeholders*, nas instruções preparadas dependem do SGBD e do driver. Por exemplo, o [driver pq](https://pkg.go.dev/github.com/lib/pq) para Postgres exige um marcador como `$1` no lugar de `?`.

<a name="single_row_errors"></a>
#### Como tratar erros

`QueryRow` por si só não retorna erro. É `Scan` que informa qualquer erro ocorrido tanto na busca quanto na leitura dos dados. Se a consulta não encontrar nenhuma linha, `Scan` retorna [`sql.ErrNoRows`](https://pkg.go.dev/database/sql#ErrNoRows).

<a name="single_row_functions"></a>
#### Funções que retornam uma única linha

| Função | Descrição |
| --- | --- |
| [DB.QueryRow](https://pkg.go.dev/database/sql#DB.QueryRow) e [DB.QueryRowContext](https://pkg.go.dev/database/sql#DB.QueryRowContext) | Executam uma consulta avulsa de uma única linha. |
| [Tx.QueryRow](https://pkg.go.dev/database/sql#Tx.QueryRow) e [Tx.QueryRowContext](https://pkg.go.dev/database/sql#Tx.QueryRowContext) | Consultam uma única linha como parte de uma transação maior. Saiba mais em [Como executar transações](https://go.dev/doc/database/execute-transactions). |
| [Stmt.QueryRow](https://pkg.go.dev/database/sql#Stmt.QueryRow) e [Stmt.QueryRowContext](https://pkg.go.dev/database/sql#Stmt.QueryRowContext) | Consultam uma única linha com uma instrução já preparada. Saiba mais em [Como usar prepared statements](https://go.dev/doc/database/prepared-statements). |
| [Conn.QueryRowContext](https://pkg.go.dev/database/sql#Conn.QueryRowContext) | Para usar com conexões reservadas. Saiba mais em [Como gerenciar conexões](https://go.dev/doc/database/manage-connections). |

<a name="multiple_rows"></a>
### Como consultar várias linhas

Para consultar várias linhas, use `Query` ou `QueryContext`. Os dois retornam um `Rows` que representa os resultados da consulta. O código percorre as linhas retornadas com [`Rows.Next`](https://pkg.go.dev/database/sql#Rows.Next). A cada iteração, chama `Scan` para copiar os valores das colunas para variáveis.

`QueryContext` funciona como `Query` e recebe também um argumento do tipo `context.Context`. Saiba mais em [Como cancelar operações em andamento](https://go.dev/doc/database/cancel-operations).

O exemplo a seguir faz uma consulta para buscar os álbuns de determinado artista. Os álbuns vêm em um `sql.Rows`. O código usa [`Rows.Scan`](https://pkg.go.dev/database/sql#Rows.Scan) para copiar os valores das colunas para as variáveis indicadas pelos ponteiros.

```go
func albumsByArtist(artist string) ([]Album, error) {
	rows, err := db.Query("SELECT * FROM album WHERE artist = ?", artist)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	// An album slice to hold data from returned rows.
	var albums []Album

	// Loop through rows, using Scan to assign column data to struct fields.
	for rows.Next() {
		var alb Album
		if err := rows.Scan(&alb.ID, &alb.Title, &alb.Artist,
			&alb.Price, &alb.Quantity); err != nil {
			return albums, err
		}
		albums = append(albums, alb)
	}
	if err = rows.Err(); err != nil {
		return albums, err
	}
	return albums, nil
}
```

<!-- fala: A função albumsByArtist recebe o nome do artista e pede a Query todas as colunas dos álbuns desse artista. Se a consulta falhar, devolve nil e o erro. Se der certo, agenda o fechamento das linhas com defer e declara um slice de álbuns. A cada avanço de Next, Scan copia o ID, o título, o artista, o preço e a quantidade para os campos de um álbum. A função acrescenta o álbum ao slice com append. Se Scan falhar ou se a verificação de erro depois do loop indicar um problema, a função retorna os álbuns que já conseguiu ler junto com o erro. Caso contrário, retorna o slice completo e nenhum erro. -->

Repare que o código usa `defer` para chamar [`rows.Close`](https://pkg.go.dev/database/sql#Rows.Close). Assim, libera todos os recursos mantidos pelas linhas, seja qual for o ponto em que a função retornar. Percorrer todas as linhas até o final também fecha `rows` de forma implícita, mas é melhor usar `defer` para garantir o fechamento em qualquer situação.

> **Observação.** Os marcadores de parâmetros nas instruções preparadas variam conforme o SGBD e o driver. Por exemplo, o [driver pq](https://pkg.go.dev/github.com/lib/pq) para Postgres exige um marcador como `$1` no lugar de `?`.

<a name="multiple_rows_errors"></a>
#### Como tratar erros

Depois de percorrer os resultados da consulta, lembre-se de verificar se `sql.Rows` registrou algum erro. É assim que o código fica sabendo se a consulta falhou.

<a name="multiple_rows_functions"></a>
#### Funções que retornam várias linhas

| Função | Descrição |
| --- | --- |
| [DB.Query](https://pkg.go.dev/database/sql#DB.Query) e [DB.QueryContext](https://pkg.go.dev/database/sql#DB.QueryContext) | Executam uma consulta avulsa. |
| [Tx.Query](https://pkg.go.dev/database/sql#Tx.Query) e [Tx.QueryContext](https://pkg.go.dev/database/sql#Tx.QueryContext) | Executam uma consulta como parte de uma transação maior. Saiba mais em [Como executar transações](https://go.dev/doc/database/execute-transactions). |
| [Stmt.Query](https://pkg.go.dev/database/sql#Stmt.Query) e [Stmt.QueryContext](https://pkg.go.dev/database/sql#Stmt.QueryContext) | Executam uma consulta com uma instrução já preparada. Saiba mais em [Como usar prepared statements](https://go.dev/doc/database/prepared-statements). |
| [Conn.QueryContext](https://pkg.go.dev/database/sql#Conn.QueryContext) | Para usar com conexões reservadas. Saiba mais em [Como gerenciar conexões](https://go.dev/doc/database/manage-connections). |

<a name="nullable_columns"></a>
### Como lidar com colunas que aceitam valores nulos

O pacote `database/sql` oferece vários tipos especiais que você pode passar como argumentos de `Scan` quando uma coluna puder ter valor nulo. Cada tipo inclui um campo `Valid` que indica se o valor é diferente de nulo e outro campo que guarda o valor quando ele existe.

No exemplo a seguir, o código consulta o nome de um cliente. Se o nome for nulo, o código fornece outro valor para a aplicação usar.

```go
var s sql.NullString
err := db.QueryRow("SELECT name FROM customer WHERE id = ?", id).Scan(&s)
if err != nil {
	log.Fatal(err)
}

// Find customer name, using placeholder if not present.
name := "Valued Customer"
if s.Valid {
	name = s.String
}
```

<!-- fala: O código declara a variável s do tipo NullString e consulta o nome do cliente pelo ID. Scan grava o resultado em s. Se houver erro, o programa registra o problema e termina. Para o nome, o valor inicial é Valued Customer, algo como cliente especial. Se o campo Valid for verdadeiro, o código substitui esse texto pelo nome que veio do banco, armazenado no campo String. -->

Saiba mais sobre cada tipo na referência do pacote `sql`.

* [`NullBool`](https://pkg.go.dev/database/sql#NullBool)
* [`NullFloat64`](https://pkg.go.dev/database/sql#NullFloat64)
* [`NullInt32`](https://pkg.go.dev/database/sql#NullInt32)
* [`NullInt64`](https://pkg.go.dev/database/sql#NullInt64)
* [`NullString`](https://pkg.go.dev/database/sql#NullString)
* [`NullTime`](https://pkg.go.dev/database/sql#NullTime)

<a name="column_data"></a>
### Como obter os dados das colunas

Ao percorrer as linhas que uma consulta retorna, use `Scan` para copiar os valores das colunas de cada linha para valores em Go, conforme descrito na referência de [`Rows.Scan`](https://pkg.go.dev/database/sql#Rows.Scan).

Todos os drivers dão suporte a um conjunto básico de conversões de dados, como a de `INT` do SQL para `int` do Go. Alguns drivers também aceitam outras conversões. Para conhecer os detalhes, consulte a documentação de cada driver.

Como você deve imaginar, `Scan` converte os tipos das colunas nos tipos correspondentes em Go. Por exemplo, ele converte `CHAR`, `VARCHAR` e `TEXT` do SQL em `string` do Go. Mas `Scan` também pode converter o valor de uma coluna em outro tipo Go adequado ao conteúdo. Por exemplo, se uma coluna `VARCHAR` sempre contiver um número, você pode indicar um tipo numérico de Go, como `int`, para receber o valor. `Scan` faz a conversão com `strconv.Atoi` para você.

Para mais detalhes sobre as conversões realizadas por `Scan`, consulte a referência de [`Rows.Scan`](https://pkg.go.dev/database/sql#Rows.Scan).

<a name="multiple_result_sets"></a>
### Como lidar com vários conjuntos de resultados

Se uma operação no banco puder retornar vários conjuntos de resultados, use [`Rows.NextResultSet`](https://pkg.go.dev/database/sql#Rows.NextResultSet) para recuperá-los. Isso é útil, por exemplo, quando você envia um trecho de SQL que consulta várias tabelas separadamente e retorna um conjunto de resultados para cada tabela.

`Rows.NextResultSet` prepara o próximo conjunto de resultados para que uma chamada de `Rows.Next` recupere a primeira linha desse novo conjunto. O método retorna um booleano que informa se existe um próximo conjunto.

No exemplo a seguir, o código usa `DB.Query` para executar duas instruções SQL. O primeiro conjunto de resultados vem da primeira consulta do procedimento e traz todas as linhas da tabela `album`. O próximo vem da segunda consulta, que recupera as linhas da tabela `song`.

```go
rows, err := db.Query("SELECT * from album; SELECT * from song;")
if err != nil {
	log.Fatal(err)
}
defer rows.Close()

// Loop through the first result set.
for rows.Next() {
	// Handle result set.
}

// Advance to next result set.
rows.NextResultSet()

// Loop through the second result set.
for rows.Next() {
	// Handle second set.
}

// Check for any error in either result set.
if err := rows.Err(); err != nil {
	log.Fatal(err)
}
```

<!-- fala: Uma só chamada de Query envia duas consultas. A primeira seleciona todas as colunas e linhas de album. A segunda faz o mesmo para song. Se houver erro, o programa registra a mensagem e termina. Caso contrário, agenda o fechamento com defer. O primeiro loop usa Next para percorrer os álbuns. NextResultSet avança para o conjunto seguinte e um segundo loop percorre as músicas com Next. Por fim, o código chama Err para verificar se houve erro em algum dos dois conjuntos e, se houve, registra e encerra. -->
