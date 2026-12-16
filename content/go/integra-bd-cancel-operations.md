Você pode gerenciar operações em andamento com [`context.Context`](https://pkg.go.dev/context#Context) do Go. Um `Context` é um valor padrão do Go que representa a operação como um todo. Ele pode informar se essa operação foi cancelada e deixou de ser necessária. Ao passar um `context.Context` entre as chamadas de funções e os serviços da aplicação, você permite que eles interrompam o trabalho mais cedo e retornem um erro quando o processamento deixar de ser necessário. Para saber mais sobre `Context`, leia [Padrões de concorrência em Go com Context](https://go.dev/blog/context).

Por exemplo, você pode querer fazer o seguinte.

* Interromper operações demoradas, inclusive operações no banco que estão levando tempo demais para terminar.
* Repassar pedidos de cancelamento vindos de outros pontos da aplicação, por exemplo, quando um cliente fecha uma conexão.

Muitas APIs para quem desenvolve em Go incluem métodos que recebem um argumento do tipo `Context`. Isso facilita o uso de `Context` em toda a aplicação.

<a name="timeout_cancel"></a>
### Como cancelar operações no banco após um tempo limite

Com um `Context`, você pode definir um tempo limite (*timeout*) ou um prazo final (*deadline*). Assim que esse limite for atingido, a operação será cancelada. Para derivar um `Context` com tempo limite ou prazo final, chame [`context.WithTimeout`](https://pkg.go.dev/context#WithTimeout) ou [`context.WithDeadline`](https://pkg.go.dev/context#WithDeadline).

No exemplo a seguir, que usa um tempo limite, o código deriva um `Context` e o passa ao método [`QueryContext`](https://pkg.go.dev/database/sql#DB.QueryContext) de `sql.DB`.

```go
func QueryWithTimeout(ctx context.Context) {
	// Create a Context with a timeout.
	queryCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()

	// Pass the timeout Context with a query.
	rows, err := db.QueryContext(queryCtx, "SELECT * FROM album")
	if err != nil {
		log.Fatal(err)
	}
	defer rows.Close()

	// Handle returned rows.
}
```

<!-- fala: A função QueryWithTimeout recebe um contexto. WithTimeout deriva dele um novo contexto para a consulta, com limite de cinco segundos, e devolve também uma função de cancelamento. O código usa defer para agendar essa chamada. Depois, passa o novo contexto a QueryContext, que seleciona todas as colunas de todos os álbuns. Se houver erro, o programa registra o problema e termina. Em caso de sucesso, defer agenda o fechamento de rows e o código pode processar as linhas retornadas. -->

Quando um contexto deriva de um contexto externo, como acontece com `queryCtx` e `ctx` neste exemplo, cancelar o contexto externo cancela automaticamente o contexto derivado. Por exemplo, nos servidores HTTP, o método `http.Request.Context` retorna um contexto associado à requisição. Esse contexto é cancelado se o cliente HTTP se desconectar ou cancelar a requisição HTTP, o que é possível em HTTP/2. Se você passasse o contexto de uma requisição HTTP para a função `QueryWithTimeout` acima, a consulta ao banco seria interrompida se a requisição HTTP como um todo fosse cancelada *ou* se a consulta demorasse mais de cinco segundos.

> **Observação.** Sempre use `defer` para agendar a chamada da função `cancel` retornada ao criar um `Context` com tempo limite ou prazo final. Assim, quando a função que o criou terminar, os recursos mantidos pelo novo `Context` serão liberados. Isso também cancela `queryCtx`, mas, a essa altura, nada mais deve estar usando `queryCtx`.
