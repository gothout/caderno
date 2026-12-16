<a name="introduction"></a>
## Quais tarefas podem ocorrer juntas?

Um painel precisa da quantidade de pedidos e do total de usuários. Quando as consultas são independentes, iniciar ambas permite aproveitar o tempo de espera. O pacote `task` coordena o trabalho em goroutines e trata falhas dentro do fluxo da aplicação.

<a name="running-work-concurrently"></a>
## Esperar todos os resultados

Passe as funções a `task.Run` e escreva cada resultado em uma variável própria. Leia os valores depois que todas terminarem. Use o contexto recebido por cada função. Se uma falhar, as outras recebem o cancelamento e uma consulta em andamento pode terminar mais cedo.

```go
package dashboard

import (
	"context"

	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/task"
	"github.com/laravel/go-framework/web"
)

func Show(r *web.Request) *web.Response {
	var users, orders int
	err := task.Run(r,
		func(ctx context.Context) (err error) {
			users, err = db.Table("users").Count(ctx)
			return err
		},
		func(ctx context.Context) (err error) {
			orders, err = db.Table("orders").Count(ctx)
			return err
		},
	)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]int{"users": users, "orders": orders})
}
```

<a name="taking-the-first-result"></a>
### A primeira resposta vence

`task.First` serve quando dois serviços conseguem responder à mesma pergunta. A primeira função que termina decide o resultado, inclusive se ela falhar. Os demais contextos são cancelados e seus resultados descartados. Para tentar outra fonte apenas após uma falha, programe essa escolha explicitamente.

```go
package rates

import (
	"context"

	"github.com/laravel/go-framework/httpclient"
	"github.com/laravel/go-framework/task"
	"github.com/laravel/go-framework/web"
)

func Latest(r *web.Request) *web.Response {
	res, err := task.First(r,
		func(ctx context.Context) (*httpclient.Response, error) {
			return httpclient.Get(ctx, "https://rates.example.com/latest")
		},
		func(ctx context.Context) (*httpclient.Response, error) {
			return httpclient.Get(ctx, "https://backup-rates.example.com/latest")
		},
	)
	if err != nil {
		return web.Fail(err)
	}

	return web.Text(res.Text())
}
```

<a name="time-limits-and-pauses"></a>
## Limites de tempo e pausas

Use `task.Timeout` para limitar a espera por um serviço externo. Quando o prazo vence, o erro `task.TimeoutError` pode gerar uma resposta 504. Também é possível reconhecer `context.DeadlineExceeded` e oferecer uma informação guardada em cache.

A função pode continuar rodando se ignorar o contexto. Passe esse contexto a cada operação. Em pausas entre tentativas, `task.Sleep` permite que o cancelamento interrompa a espera.

```go
res, err := task.Timeout(r, 3*time.Second, func(ctx context.Context) (*httpclient.Response, error) {
	return httpclient.Get(ctx, "https://rates.example.com/latest")
})
if err != nil {
	return web.Fail(err)
}
```

```go
if _, ok := errors.AsType[*task.TimeoutError](err); ok {
	// Return the cached rates...
}
```

```go
for _, order := range orders {
	if err := shipping.Notify(ctx, order); err != nil {
		return err
	}
	if err := task.Sleep(ctx, 500*time.Millisecond); err != nil {
		return err
	}
}
```

<a name="starting-a-task"></a>
## Começar agora e obter o resultado depois

`task.Go` inicia uma função e devolve uma tarefa. Enquanto ela consulta o banco, o handler pode preparar outra parte da resposta. Use `Wait` no ponto em que precisa do resultado. Para tarefas que devem sobreviver ao envio da página, escolha o mecanismo de segundo plano apropriado.

```go
func Show(r *web.Request) *web.Response {
	orders := task.Go(r, db.Table("orders").Count)

	users, err := db.Table("users").Count(r)
	if err != nil {
		return web.Fail(err)
	}
	orderCount, err := orders.Wait()
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]int{"users": users, "orders": orderCount})
}
```

<a name="tasks-in-a-transaction"></a>
## Dentro de uma transação

Uma transação executa uma consulta por vez. Nesse contexto, as funções de `task.Run` rodam em sequência na ordem declarada. `task.Go` termina o trabalho antes de retornar e `task.First` usa a primeira função. Esse comportamento também vale em testes que usam `RefreshDatabase`.

<a name="background-work"></a>
## Trabalho após a resposta

Chame `r.Background` em um handler ou `laravel.Background` em um comando ou job. O novo contexto conserva a aplicação, sem herdar a transação nem o cancelamento da requisição. O servidor aguarda o encerramento até o limite de `SERVER_SHUTDOWN_TIMEOUT` e registra erros.

Uma interrupção abrupta pode perder o trabalho. Para ações importantes, como emitir recibos, prefira um job persistido em fila com política de tentativas.

```go
r.Background(func(ctx context.Context) error {
	return webhooks.OrderShipped(ctx, order.ID)
})
```

<a name="ticks"></a>
## Trabalho periódico em cada processo

Um tick é uma função que roda em intervalos dentro de cada processo do servidor. Use `Options.Ticks` para descarregar no banco contagens que o processo acumulou na memória. Se há vários servidores, cada um executa a própria rotina. Para controlar o início e variar os instantes de execução, veja `Immediately` e `Jitter` no agendamento.

```go
Ticks: []laravel.Tick{
	{Name: "flush-view-counts", Every: 10 * time.Second, Run: counts.Flush, RunOnShutdown: true},
},
```

```go
if err := client.Tick("flush-view-counts"); err != nil {
	t.Fatal(err)
}
```
