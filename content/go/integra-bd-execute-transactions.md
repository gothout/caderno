Para executar transações no banco de dados, use um [`sql.Tx`](https://pkg.go.dev/database/sql#Tx), que representa uma transação. Além dos métodos `Commit` e `Rollback`, que cuidam de ações específicas das transações, `sql.Tx` oferece todos os métodos que você usa nas operações comuns de banco de dados. Para obter um `sql.Tx`, chame `DB.Begin` ou `DB.BeginTx`.

Uma [transação de banco de dados](https://en.wikipedia.org/wiki/Database_transaction) agrupa várias operações que fazem parte de um objetivo maior. Ou todas dão certo, ou nenhuma delas pode ser efetivada. Nos dois casos, a integridade dos dados é preservada.

Em geral, uma transação segue este fluxo.

1. Inicie a transação.
2. Execute uma série de operações no banco.
3. Se não houver erro, faça o *commit* da transação para efetivar as mudanças no banco.
4. Se houver erro, faça o *rollback* da transação para deixar o banco como estava.

O pacote `sql` oferece métodos para iniciar e encerrar uma transação e para executar as operações no banco entre esses dois momentos. Esses métodos correspondem às quatro etapas que acabamos de ver.

* Inicie uma transação.

  [`DB.Begin`](https://pkg.go.dev/database/sql#DB.Begin) ou [`DB.BeginTx`](https://pkg.go.dev/database/sql#DB.BeginTx) iniciam uma nova transação no banco e retornam um `sql.Tx` que a representa.

* Execute as operações no banco.

  Com um `sql.Tx`, você pode consultar ou atualizar o banco em uma série de operações que usam uma única conexão. Para isso, `Tx` exporta os métodos a seguir.

  * [`Exec`](https://pkg.go.dev/database/sql#Tx.Exec) e [`ExecContext`](https://pkg.go.dev/database/sql#Tx.ExecContext) para fazer alterações no banco com instruções SQL como `INSERT`, `UPDATE` e `DELETE`. Saiba mais em [Como executar instruções SQL que não retornam dados](https://go.dev/doc/database/change-data).
  * [`Query`](https://pkg.go.dev/database/sql#Tx.Query), [`QueryContext`](https://pkg.go.dev/database/sql#Tx.QueryContext), [`QueryRow`](https://pkg.go.dev/database/sql#Tx.QueryRow) e [`QueryRowContext`](https://pkg.go.dev/database/sql#Tx.QueryRowContext) para operações que retornam linhas. Saiba mais em [Como consultar dados](https://go.dev/doc/database/querying).
  * [`Prepare`](https://pkg.go.dev/database/sql#Tx.Prepare), [`PrepareContext`](https://pkg.go.dev/database/sql#Tx.PrepareContext), [`Stmt`](https://pkg.go.dev/database/sql#Tx.Stmt) e [`StmtContext`](https://pkg.go.dev/database/sql#Tx.StmtContext) para deixar as instruções preparadas com antecedência. Saiba mais em [Como usar prepared statements](https://go.dev/doc/database/prepared-statements).

* Encerre a transação com *uma* das opções a seguir.

  * Faça o commit com [`Tx.Commit`](https://pkg.go.dev/database/sql#Tx.Commit).

    Se `Commit` for bem-sucedido, ou seja, se retornar `nil` como erro, a validade de todos os resultados das consultas fica confirmada e o banco aplica todas as atualizações executadas como uma única alteração atômica. Se `Commit` falhar, descarte todos os resultados das chamadas de `Query` e `Exec` feitas no `Tx`, pois não podem ser considerados válidos.

  * Faça o rollback com [`Tx.Rollback`](https://pkg.go.dev/database/sql#Tx.Rollback).

    Mesmo que `Tx.Rollback` falhe, a transação deixa de ser válida e não terá sido efetivada no banco.

<a name="best_practices"></a>
### Boas práticas

As transações às vezes envolvem regras de funcionamento e um gerenciamento de conexões complicados. Siga estas boas práticas para lidar melhor com essas situações.

* Use as APIs descritas nesta seção para gerenciar as transações. *Não* execute diretamente instruções SQL de controle de transações como `BEGIN` e `COMMIT`. Isso pode deixar o banco em um estado imprevisível, especialmente em programas concorrentes.
* Ao usar uma transação, tome cuidado para não chamar também os métodos de `sql.DB` que operam fora dela. Essas chamadas serão executadas à parte e podem fazer o código enxergar um estado inconsistente do banco ou até causar *deadlocks*, em que operações ficam bloqueadas à espera umas das outras.

<a name="example"></a>
### Exemplo

O código a seguir usa uma transação para criar um novo pedido de um álbum para um cliente. Ao longo do processo, ele segue estas etapas.

1. Inicia uma transação.
2. Usa `defer` para agendar o rollback da transação. Se tudo der certo, o commit acontece antes que a função termine e a chamada de rollback agendada não tem efeito algum. Se a transação falhar, não haverá commit e o rollback entrará em ação quando a função terminar.
3. Confirma se há unidades suficientes do álbum que o cliente está pedindo.
4. Se houver, atualiza o estoque, descontando a quantidade de álbuns do pedido.
5. Cria um pedido e obtém o ID gerado para o novo pedido, que será devolvido ao cliente.
6. Faz o commit da transação e retorna o ID.

O exemplo usa métodos de `Tx` que recebem um argumento do tipo `context.Context`. Assim, é possível cancelar a execução da função, inclusive as operações de banco de dados, se ela demorar demais ou se a conexão do cliente for encerrada. Saiba mais em [Como cancelar operações em andamento](https://go.dev/doc/database/cancel-operations).

```go
// CreateOrder creates an order for an album and returns the new order ID.
func CreateOrder(ctx context.Context, albumID, quantity, custID int) (orderID int64, err error) {

	// Create a helper function for preparing failure results.
	fail := func(err error) (int64, error) {
		return 0, fmt.Errorf("CreateOrder: %v", err)
	}

	// Get a Tx for making transaction requests.
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return fail(err)
	}
	// Defer a rollback in case anything fails.
	defer tx.Rollback()

	// Confirm that album inventory is enough for the order.
	var enough bool
	if err = tx.QueryRowContext(ctx, "SELECT (quantity >= ?) from album where id = ?",
		quantity, albumID).Scan(&enough); err != nil {
		if err == sql.ErrNoRows {
			return fail(fmt.Errorf("no such album"))
		}
		return fail(err)
	}
	if !enough {
		return fail(fmt.Errorf("not enough inventory"))
	}

	// Update the album inventory to remove the quantity in the order.
	_, err = tx.ExecContext(ctx, "UPDATE album SET quantity = quantity - ? WHERE id = ?",
		quantity, albumID)
	if err != nil {
		return fail(err)
	}

	// Create a new row in the album_order table.
	result, err := tx.ExecContext(ctx, "INSERT INTO album_order (album_id, cust_id, quantity, date) VALUES (?, ?, ?, ?)",
		albumID, custID, quantity, time.Now())
	if err != nil {
		return fail(err)
	}
	// Get the ID of the order item just created.
	orderID, err = result.LastInsertId()
	if err != nil {
		return fail(err)
	}

	// Commit the transaction.
	if err = tx.Commit(); err != nil {
		return fail(err)
	}

	// Return the order ID.
	return orderID, nil
}
```

<!-- fala: CreateOrder recebe o contexto, o ID do álbum, a quantidade e o ID do cliente. Uma função auxiliar, fail, devolve zero e um erro identificado com o nome da operação. BeginTx inicia a transação com o contexto e as opções padrão. Se isso der certo, defer agenda o rollback. QueryRowContext consulta se a quantidade em estoque é maior ou igual à pedida, e Scan grava a resposta em enough. Há erros específicos para álbum inexistente e estoque insuficiente. A primeira chamada de ExecContext desconta a quantidade pedida do estoque. A segunda insere na tabela de pedidos o ID do álbum, o ID do cliente, a quantidade e a data e hora atuais. LastInsertId recupera o ID do pedido criado. Se qualquer etapa falhar, a função usa fail e encerra a execução. Por fim, Commit confirma a transação. Se falhar, a função também retorna o erro. Se der certo, ela devolve o ID e nenhum erro. Nesse caso, o rollback agendado já não tem efeito. -->
