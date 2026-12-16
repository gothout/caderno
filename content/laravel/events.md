<a name="introduction"></a>
## O que acontece depois de criar um pedido?

Uma compra pode gerar um recibo, uma entrada de auditoria e um aviso ao depósito. Registre o fato em um evento, por exemplo `OrderPlaced`. Cada reação fica em uma função chamada listener. Assim, você consegue adicionar uma reação nova sem alterar a lógica de criação do pedido.

<a name="defining-events"></a>
## Definir o fato ocorrido

Um evento pode ser uma estrutura Go simples no pacote `events`. Inclua os identificadores e valores necessários às reações. Evite guardar uma requisição inteira, pois o evento pode nascer em um comando ou ser processado depois que a página fechou. Para publicação em canais, implemente `BroadcastOn`.

```go
// events/order_placed.go
package events

type OrderPlaced struct {
	OrderID int64
	Email   string
	Total   int64
}
```

<a name="defining-listeners"></a>
## Escrever um listener

Um listener recebe contexto e evento e devolve um erro. No exemplo, a função usa os dados da compra para enviar um recibo. O contexto dá acesso à configuração e aos serviços da aplicação. Quando o disparo acontece durante uma requisição, ele também permite consultar o usuário responsável.

```go
// listeners/send_receipt.go
package listeners

import (
	"context"

	"app/events"
	"app/receipts"
)

func SendReceipt(ctx context.Context, e events.OrderPlaced) error {
	return receipts.Send(ctx, e.Email, e.OrderID)
}
```

<a name="registering-listeners"></a>
### Ligar eventos e listeners

Registre as funções com `laravel.Listen` em `listeners.All`. A configuração inicial passa essa lista em `Listeners`. O Go identifica o tipo do evento a partir do parâmetro da função. Os listeners comuns executam em sequência, respeitando a ordem de registro.

```go
// listeners/listeners.go
package listeners

import laravel "github.com/laravel/go-framework"

var All = []laravel.Listener{
	laravel.Listen(SendReceipt),
	laravel.Listen(RecordAuditEntry),
}
```

<a name="listening-for-several-events"></a>
### Uma reação para vários tipos

Vários eventos podem saber produzir uma entrada de auditoria. Declare uma interface com o método necessário e receba essa interface no listener. Todo evento que a implementar participa. Um parâmetro `any` recebe todos os eventos, então use essa opção apenas quando o alcance for realmente desejado.

```go
// listeners/record_audit_entry.go
package listeners

import (
	"context"

	"github.com/laravel/go-framework/db"
)

type Auditable interface {
	AuditEntry() string
}

func RecordAuditEntry(ctx context.Context, e Auditable) error {
	return db.Table("audit_entries").Insert(ctx, db.Values{"entry": e.AuditEntry()})
}
```

<a name="listeners-from-packages"></a>
### Listeners fornecidos por pacotes

Um pacote pode reagir, por exemplo, ao cadastro de um usuário. Ele usa `app.Listeners` durante `Register`. Para o mesmo evento, as reações dos pacotes executam antes das registradas pela aplicação. Considere essa ordem quando uma reação depender de algum estado compartilhado.

```go
func (p *Inspire) Register(app *laravel.Registrar) error {
	app.Listeners(laravel.Listen(p.QuoteOnSignUp))

	return nil
}
```

<a name="dispatching-events"></a>
## Disparar a partir do handler

Depois de gravar o pedido, chame `event.Dispatch` com a requisição e os dados do evento. Um listener comum executa enquanto o handler espera. Inclua esse tempo ao avaliar a demora da resposta. Para ações lentas, vale usar a fila.

```go
// handlers/orders/orders.go
package orders

import (
	"github.com/laravel/go-framework/event"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/events"
	"app/models"
)

type PlaceOrder struct {
	Email string `json:"email"`
	Total int64  `json:"total"`
}

func Store(r *web.Request) *web.Response {
	var form PlaceOrder
	if err := r.Bind(&form); err != nil {
		return web.Fail(err)
	}

	order := models.Order{Email: form.Email, Total: form.Total}
	if err := model.Create(r, &order); err != nil {
		return web.Fail(err)
	}

	err := event.Dispatch(r, events.OrderPlaced{OrderID: order.ID, Email: order.Email, Total: order.Total})
	if err != nil {
		return web.Fail(err)
	}

	return web.Created(order)
}
```

<a name="failures"></a>
### Tratar falhas

Se um listener devolver erro, os seguintes deixam de executar e `Dispatch` devolve a falha. Se a compra já foi gravada, responder com erro pode levar alguém a tentar comprá-la novamente. Defina quais falhas comprometem a operação e quais devem ser registradas para tratamento posterior.

```go
placed := events.OrderPlaced{OrderID: order.ID, Email: order.Email, Total: order.Total}

if err := event.Dispatch(r, placed); err != nil {
	r.Report(err)
}

return web.Created(order)
```

<a name="dispatching-outside-a-request"></a>
### Usar eventos sem navegador

Comandos e jobs usam `event.Dispatch` com o `ctx` recebido. Isso permite que uma importação em lote provoque as mesmas reações de um cadastro pela interface. Quando a gravação usa uma transação, passe o contexto interno para coordenar o momento das reações.

```go
func (ImportOrders) Run(ctx context.Context, c *console.Console) error {
	count := 0

	// Import the orders, counting them...

	return event.Dispatch(ctx, events.OrdersImported{Count: count})
}
```

<a name="dispatching-in-the-background"></a>
### Disparo em segundo plano

Para uma reação rápida e dispensável, como enviar uma estatística, você pode disparar o evento em trabalho de segundo plano. A página termina antes da reação. Uma queda do processo pode perder o trabalho e não há repetição automática. Para uma entrega necessária, use uma fila persistente.

```go
placed := events.OrderPlaced{OrderID: order.ID, Email: order.Email, Total: order.Total}

r.Background(func(ctx context.Context) error {
	return event.Dispatch(ctx, placed)
})
```

<a name="database-transactions"></a>
## Aguardar a confirmação da transação

Um recibo de uma compra cancelada seria um problema. Dentro de `db.Transaction`, passe ao disparo o contexto da função da transação. O Laravel guarda o evento até a confirmação mais externa e o descarta se houver reversão. Usar a requisição original ali faria o listener rodar cedo demais.

Um erro depois da confirmação é registrado sem desfazer o pedido. Para executar uma ação posterior sem definir um evento, use `db.AfterCommit`.

```go
// orders/orders.go
package orders

import (
	"context"

	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/event"
	"github.com/laravel/go-framework/model"

	"app/events"
	"app/models"
)

func Place(ctx context.Context, email string, total int64) (models.Order, error) {
	order := models.Order{Email: email, Total: total}
	err := db.Transaction(ctx, func(ctx context.Context) error {
		if err := model.Create(ctx, &order); err != nil {
			return err
		}
		if err := model.Create(ctx, &models.Payment{OrderID: order.ID, Amount: total}); err != nil {
			return err
		}

		return event.Dispatch(ctx, events.OrderPlaced{OrderID: order.ID, Email: email, Total: total})
	})

	return order, err
}
```

```go
order, err := orders.Place(r, form.Email, form.Total)
if err != nil {
	return web.Fail(err)
}

return web.Created(order)
```

<a name="running-listeners-in-the-transaction"></a>
### Participar da mesma transação

A reserva de estoque deve falhar junto com a compra quando não há quantidade suficiente. Registre esse listener com `laravel.ListenAtDispatch`. A função recebe o contexto da transação em andamento. Propague o erro para que a operação possa ser revertida. Quando todos os listeners tiverem essa característica, o próprio evento pode declarar `AtDispatch` como verdadeiro.

```go
// listeners/reserve_stock.go
package listeners

import (
	"context"

	"github.com/laravel/go-framework/model"

	"app/events"
	"app/models"
)

func ReserveStock(ctx context.Context, e events.OrderPlaced) error {
	return model.Create(ctx, &models.Reservation{OrderID: e.OrderID})
}
```

```go
var All = []laravel.Listener{
	laravel.ListenAtDispatch(ReserveStock),
	laravel.Listen(SendReceipt),
}
```

```go
type StockReserved struct {
	OrderID int64
}

func (StockReserved) AtDispatch() bool {
	return true
}
```

<a name="queued-listeners"></a>
## Enviar uma reação para a fila

Um listener em fila transforma cada evento em um job. Defina como construir o job e implemente `Handle` para o trabalho efetivo. Registre a associação com `laravel.ListenQueued`. Se a fila não aceitar o job, o disparo recebe o erro. Falhas de execução posteriores seguem a política do worker.

```go
// listeners/send_receipt.go
package listeners

import (
	"context"

	"app/events"
	"app/receipts"
)

type SendReceipt struct {
	OrderID int64
	Email   string
}

func QueueReceipt(e events.OrderPlaced) SendReceipt {
	return SendReceipt{OrderID: e.OrderID, Email: e.Email}
}

func (j SendReceipt) Handle(ctx context.Context) error {
	return receipts.Send(ctx, j.Email, j.OrderID)
}
```

```go
var All = []laravel.Listener{
	laravel.ListenQueued(QueueReceipt),
}
```

<a name="queue-options"></a>
### Escolher fila e tentativas

Defina `JobOptions` para selecionar fila, tentativas, intervalo entre falhas e prazo de execução. Também é possível escolher a conexão e adiar o processamento. Ao renomear o tipo de um job que já está na fila, use `JobName` para preservar o nome reconhecido pelas mensagens antigas.

```go
func (SendReceipt) JobOptions() queue.Options {
	return queue.Options{Queue: "emails", Tries: 3, Backoff: []time.Duration{time.Minute}}
}
```

```go
laravel.ListenQueued(QueueReceipt).Connection("reports").Delay(10 * time.Minute)
```

<a name="skipping-the-queue"></a>
### Decidir se o job é necessário

Um vale-presente pode ser reservado para compras acima de determinado total. Implemente `ShouldQueue` para verificar a condição antes da inserção. Confira a unidade monetária, pois o exemplo representa os valores em centavos. Dentro de uma transação, a decisão ocorre depois da confirmação.

```go
type RewardGiftCard struct {
	OrderID int64
	Total   int64
}

func QueueGiftCard(e events.OrderPlaced) RewardGiftCard {
	return RewardGiftCard{OrderID: e.OrderID, Total: e.Total}
}

func (j RewardGiftCard) ShouldQueue() bool {
	return j.Total >= 5000
}

func (j RewardGiftCard) Handle(ctx context.Context) error {
	return model.Create(ctx, &models.GiftCard{OrderID: j.OrderID, Amount: 500})
}
```

<a name="model-events"></a>
## Eventos de modelos

Para reagir à criação de um usuário independentemente da tela de origem, escute `model.Created` com o tipo do modelo. Atualizações e exclusões de registros individuais também oferecem `model.Updated` e `model.Deleted`. Confira o caminho de gravação usado pela aplicação antes de depender desses eventos.

```go
func SendWelcomeEmail(ctx context.Context, e model.Created[models.User]) error {
	// Send the welcome email to e.Model.Email...
	return nil
}
```

<a name="testing-events"></a>
## Verificar se houve disparo

`eventtest.New` registra os eventos sem executar os listeners. Faça a operação e confira o tipo, a quantidade e os campos recebidos. Ao testar a ausência total de eventos, prepare os registros antes de instalar a simulação. O próprio preparo pode disparar eventos dos modelos.

```go
package feature_test

import (
	"testing"

	"github.com/laravel/go-framework/eventtest"

	"app/events"
	"app/tests"
)

func TestPlacingAnOrderDispatchesAnEvent(t *testing.T) {
	client := tests.New(t)
	dispatched := eventtest.New(client)

	client.PostJSON("/api/orders", map[string]any{"email": "taylor@example.com", "total": 2500}).AssertStatus(201)

	dispatched.AssertDispatched[events.OrderPlaced]()
	dispatched.AssertDispatched(func(e events.OrderPlaced) bool {
		return e.Email == "taylor@example.com" && e.Total == 2500
	})
	dispatched.AssertDispatchedTimes[events.OrderPlaced](1)
}
```

```go
client := tests.New(t)
user := client.Create(factories.User)
dispatched := eventtest.New(client)

client.ActingAs(&user).Post("/orders", url.Values{"total": {"0"}}).AssertInvalid("total")

dispatched.AssertNothingDispatched()
```

<a name="faking-selected-events"></a>
### Simular apenas os eventos escolhidos

Com `eventtest.Only`, simule a parte que chamaria um fornecedor externo e permita que os outros listeners executem. `eventtest.Except` inverte a seleção. As asserções da simulação enxergam somente os eventos que ela registrou.

```go
dispatched := eventtest.New(client, eventtest.Only(events.OrderPlaced{}, events.OrderCancelled{}))
```

<a name="testing-a-listener"></a>
### Testar a reação separadamente

Chame a função do listener diretamente com `client.Context()` e um evento conhecido. Verifique a alteração produzida. Com `RefreshDatabase`, os listeners adiados podem executar após a confirmação da transação da aplicação, ainda que o teste reverta seus dados no final.

```go
func TestReservingStock(t *testing.T) {
	client := tests.New(t)

	if err := listeners.ReserveStock(client.Context(), events.OrderPlaced{OrderID: 42}); err != nil {
		t.Fatal(err)
	}

	client.AssertDatabaseHas("reservations", db.Values{"order_id": 42})
}
```

<a name="testing-queued-listeners"></a>
### Conferir o job produzido

Instale uma fila simulada e verifique o conteúdo do job e seu destino. Evite simular também o evento que deveria acionar o listener, pois isso impediria a entrada na fila. Para verificar o processamento, construa o job e execute uma tentativa com `client.Attempt`.

```go
func TestPlacingAnOrderQueuesTheReceipt(t *testing.T) {
	client := tests.New(t)
	queued := queuetest.New(client)

	client.PostJSON("/api/orders", map[string]any{"email": "taylor@example.com", "total": 2500}).AssertStatus(201)

	queued.AssertPushed(func(job queuetest.Job[listeners.SendReceipt]) bool {
		return job.Job.Email == "taylor@example.com" && job.Queue == "emails"
	})
}
```

```go
client.Attempt(listeners.QueueReceipt(events.OrderPlaced{OrderID: 42, Email: "taylor@example.com"})).AssertSucceeded()
```
