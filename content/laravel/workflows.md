<a name="introduction"></a>
## Um processo que dura vários dias

Pense no primeiro acesso de alguém à plataforma. Você envia uma mensagem de boas-vindas, espera três dias e consulta se a pessoa criou um projeto. Se ainda não criou, envia uma orientação. Em vez de manter um programa parado por três dias, registre o andamento em um workflow, um fluxo de etapas com resultados persistidos.

```go
// workflows/onboard_user.go
package workflows

import (
	"context"
	"time"

	"github.com/laravel/go-framework/workflow"
)

type OnboardUser struct {
	UserID int64 `json:"user_id"`
}

func (o OnboardUser) Handle(run *workflow.Run) error {
	if err := run.Do("send welcome email", o.sendWelcomeEmail); err != nil {
		return err
	}
	if err := run.Sleep(3 * 24 * time.Hour); err != nil {
		return err
	}
	projects, err := run.Step("count projects", o.countProjects)
	if err != nil || projects > 0 {
		return err
	}

	return run.Do("send tips", o.sendTips)
}

func (o OnboardUser) sendWelcomeEmail(ctx context.Context) error {
	// Send the welcome email...
	return nil
}

func (o OnboardUser) countProjects(ctx context.Context) (int, error) {
	// Count the user's projects...
	return 0, nil
}

func (o OnboardUser) sendTips(ctx context.Context) error {
	// Send the tips...
	return nil
}
```

<a name="how-a-run-advances"></a>
### Como o fluxo volta a avançar?

Cada avanço é um job executado por um worker. O método `Handle` começa novamente do início. Quando encontra uma etapa concluída, o Laravel devolve o resultado armazenado. Ao alcançar uma etapa inédita, ele executa a função dela.

Uma espera, uma pausa ou o intervalo antes de uma nova tentativa suspendem a execução. O worker fica livre para outros trabalhos. Um novo job retoma o fluxo quando houver algo a fazer.

<a name="setup"></a>
## Preparar o worker

Escolha uma conexão que consiga adiar jobs, como banco, Redis ou uma fila SQS compatível. Crie `workflows/workflows.go` com os tipos disponíveis e registre a lista em `bootstrap/app.go`. O worker usa o nome armazenado para localizar o tipo que precisa executar.

```go
// workflows/workflows.go
package workflows

var All = []any{
	OnboardUser{},
	ApproveExpense{},
}
```

```go
return laravel.Options{
	// ...
	Jobs:      jobs.All,
	Workflows: workflows.All,
}
```

<a name="the-workflow-tables"></a>
### Criar as tabelas

O armazenamento de workflows no banco usa cinco tabelas próprias. Crie a migração seguindo o exemplo, inclua-a em `migrations.All` e execute `go run . migrate`. Para usar uma conexão diferente da padrão, informe o nome em `DB_WORKFLOW_CONNECTION`. Confirme a migração no banco correto antes de iniciar o primeiro processo.

```go
// database/migrations/2026_01_01_000000_create_workflow_tables.go
package migrations

import (
	"context"

	"github.com/laravel/go-framework/schema"
)

func createWorkflowTables(ctx context.Context) error {
	err := schema.Create(ctx, "workflow_runs", func(table *schema.Blueprint) {
		table.String("id").Length(36).Primary()
		table.String("workflow")
		table.LongText("input")
		table.LongText("context")
		table.String("connection")
		table.String("queue")
		table.String("status").Length(16)
		table.LongText("output").Nullable()
		table.Text("error").Nullable()
		table.BigInteger("wake_at").Nullable()
		table.BigInteger("leased_until").Nullable()
		table.BigInteger("created_at")
		table.BigInteger("finished_at").Nullable()
		table.String("unique_key").Nullable().Unique()
		table.Boolean("purge_data").Default(false)

		table.Index("workflow", "id")
		table.Index("status", "wake_at")
		table.Index("finished_at")
	})
	if err != nil {
		return err
	}

	err = schema.Create(ctx, "workflow_steps", func(table *schema.Blueprint) {
		table.ID()
		table.String("run_id").Length(36)
		table.String("kind").Length(8)
		table.String("name")
		table.String("status").Length(16)
		table.Integer("tries")
		table.LongText("output").Nullable()
		table.Text("error").Nullable()
		table.BigInteger("wake_at").Nullable()
		table.BigInteger("started_at")
		table.BigInteger("finished_at").Nullable()

		table.Unique("run_id", "kind", "name")
	})
	if err != nil {
		return err
	}

	err = schema.Create(ctx, "workflow_waits", func(table *schema.Blueprint) {
		table.String("token")
		table.String("run_id").Length(36)
		table.Integer("number").Nullable()
		table.BigInteger("resumed_at").Nullable()

		table.Primary("token", "run_id")
		table.Index("run_id")
	})
	if err != nil {
		return err
	}

	err = schema.Create(ctx, "workflow_resumes", func(table *schema.Blueprint) {
		table.String("token")
		table.BigInteger("number")
		table.LongText("value")
		table.BigInteger("created_at")

		table.Primary("token", "number")
	})
	if err != nil {
		return err
	}

	return schema.Create(ctx, "workflow_attributes", func(table *schema.Blueprint) {
		table.String("run_id").Length(36)
		table.String("name")
		table.String("value")

		table.Primary("run_id", "name")
		table.Index("name", "value")
	})
}
```

<a name="choosing-a-store"></a>
### Escolher onde persistir

O armazenamento padrão em produção é o banco. Os testes usam memória e dispensam as tabelas. Uma execução em memória desaparece junto com o processo, portanto não é apropriada para uma aprovação que precisa sobreviver a uma publicação. Use `WORKFLOW_STORE` para escolher outra implementação registrada ou forneça `WorkflowStore` diretamente nas opções.

```go
func (p *Package) Register(app *laravel.Registrar) {
	app.WorkflowStore("dynamodb", dynamo.NewStore("workflows"))
}
```

<a name="defining-workflows"></a>
## Definir o fluxo em Go

Os campos da estrutura representam a entrada. Use dados simples, como identificadores com tags JSON. `Handle` recebe `*workflow.Run`, que também é um contexto e permite consultar os serviços da aplicação. O método pode devolver um valor e um erro ou apenas um erro. O resultado aparece na consulta da execução.

O nome padrão inclui pacote e tipo. Use `WorkflowName` para preservar uma identidade estável ao reorganizar os arquivos. `WorkflowOptions` permite indicar a fila. Um método `Failed` pode registrar o encerramento definitivo com erro em um cadastro acompanhado pelo suporte.

```go
func (Checkout) WorkflowName() string {
	return "orders.checkout"
}

func (Checkout) WorkflowOptions() workflow.Options {
	return workflow.Options{Queue: "workflows"}
}
```

```go
func (c Checkout) Failed(ctx context.Context, err error) error {
	_, updateErr := db.Table("orders").Where("id", "=", c.OrderID).Update(ctx, db.Values{"status": "failed"})

	return updateErr
}
```

<a name="starting-runs"></a>
## Iniciar uma execução

`workflow.Start` salva os dados, enfileira o primeiro avanço e devolve o identificador da execução. Guarde esse identificador junto ao registro de negócio. O destino de fila que você escolher na partida acompanha o fluxo inteiro. Também é possível adiar o início.

Dentro de uma transação, a execução aguarda a confirmação. Se houver reversão, ela não começa. Valores de contexto preservados pelo framework, como o cliente ativo da aplicação, acompanham os avanços seguintes.

```go
package registration

import (
	"github.com/laravel/go-framework/web"
	"github.com/laravel/go-framework/workflow"

	"app/models"
	"app/workflows"
)

func Store(r *web.Request) *web.Response {
	user := models.CurrentUser(r)
	if _, err := workflow.Start(r, workflows.OnboardUser{UserID: user.ID}); err != nil {
		return web.Fail(err)
	}

	return web.Redirect("/dashboard")
}
```

```go
id, err := workflow.OnConnection("redis").
	OnQueue("workflows").
	Delay(time.Hour).
	Start(r, workflows.OnboardUser{UserID: user.ID})
```

<a name="starting-a-run-once"></a>
### Impedir duas execuções simultâneas

Uma pessoa pode clicar duas vezes para solicitar o mesmo reembolso. Use `workflow.StartOnce` com uma chave derivada da solicitação. Quando já existe uma execução em andamento com essa chave, você recebe o identificador atual. Confira `Outcome` para saber se houve criação ou reaproveitamento.

A chave fica livre após conclusão, falha ou cancelamento. Em uma transação, `StartedOnCommit` indica que a decisão sobre a chave será tomada na confirmação.

```go
func Submit(r *web.Request) *web.Response {
	expenseID, err := strconv.ParseInt(r.PathValue("expense"), 10, 64)
	if err != nil {
		return web.Abort(http.StatusNotFound)
	}
	key := fmt.Sprintf("expenses.%d", expenseID)

	started, err := workflow.StartOnce(r, key, workflows.ApproveExpense{ExpenseID: expenseID})
	if err != nil {
		return web.Fail(err)
	}
	if started.Outcome == workflow.StartedExisting {
		slog.InfoContext(r, "The expense is already waiting for approval.", "run", started.ID)
	}

	return web.Redirect("/expenses")
}
```

<a name="attributes"></a>
### Atributos de acompanhamento

Marque uma execução com o identificador da organização e a fase atual, como aguardando análise. `workflow.Attribute` define informações iniciais. Atualizar uma chave substitui o valor anterior quando o avanço termina. Consulte os atributos em `workflow:show` e filtre com `workflow:list --attribute`. Use rótulos curtos, sem dados confidenciais.

```go
id, err := workflow.Attribute("tenant", "acme").
	Attribute("plan", "pro").
	Start(r, workflows.OnboardUser{UserID: user.ID})
```

```go
if _, err := run.Step("charge card", c.chargeCard); err != nil {
	return err
}
run.SetAttribute("phase", "shipping")
```

<a name="deleting-a-runs-data"></a>
### Remover os dados ao encerrar

O histórico normalmente conserva a entrada, as saídas das etapas e o resultado final até uma limpeza. Com `PurgeWhenFinished`, esses conteúdos são removidos na conclusão, falha ou cancelamento. Identificador, estado, atributos e informações de tempo permanecem. Guarde em uma etapa qualquer saída que precise preservar. Uma execução com dados removidos não pode ser repetida após falha.

```go
id, err := workflow.PurgeWhenFinished().Start(r, workflows.VerifyBankAccount{AccountID: account.ID})
```

<a name="steps"></a>
## Nomear e guardar resultados

`run.Step` recebe um nome e uma função. Depois que o resultado é salvo, os avanços seguintes reutilizam esse valor. O resultado passa por JSON desde a primeira execução, então use tipos que suportem a ida e a volta. Se a etapa só puder devolver um erro, use `run.Do`.

Dê um nome único a cada etapa. Dentro de um laço, acrescente um identificador estável do item. Esse mesmo nome serve para consultar o histórico e substituir a resposta em um teste.

```go
receipt, err := run.Step("charge card", c.chargeCard)
if err != nil {
	return err
}

total, err := run.Step("total the order", func(ctx context.Context) (int64, error) {
	order, err := model.Find[models.Order](ctx, c.OrderID)
	if err != nil {
		return 0, err
	}

	return order.Total, nil
})
```

```go
if err := run.Do("send receipt", c.sendReceipt); err != nil {
	return err
}
```

```go
for _, day := range []int{1, 3, 7} {
	if err := run.Sleep(time.Duration(day) * 24 * time.Hour); err != nil {
		return err
	}
	if err := run.Do(fmt.Sprintf("send reminder %d", day), o.sendReminder(day)); err != nil {
		return err
	}
}
```

<a name="retries-and-timeouts"></a>
### Prazos e repetição das etapas

Uma etapa pode ter até três tentativas por padrão, com esperas de dez segundos e um minuto. Um panic conta como falha. Ajuste a quantidade, os intervalos e o prazo de cada tentativa. `workflow.RetryAfter` e `workflow.RetryAt` permitem respeitar o instante sugerido por um fornecedor. O worker fica livre durante a espera.

Há uma situação importante. O serviço externo pode concluir uma cobrança e o worker cair antes de salvar a resposta. Para evitar uma cobrança duplicada, envie ao provedor uma chave de idempotência estável, como `workflow.CurrentStep(ctx).Key`. Use `Number` para identificar a tentativa atual.

```go
receipt, err := run.Step("charge card", c.chargeCard,
	workflow.Tries(5),
	workflow.Backoff(10*time.Second, time.Minute, 10*time.Minute),
	workflow.Timeout(30*time.Second),
)
```

```go
func (s SyncContacts) syncContacts(ctx context.Context) error {
	_, err := httpclient.Post(ctx, "https://crm.example.com/contacts/sync")
	if status, ok := errors.AsType[*httpclient.StatusError](err); ok {
		if wait, ok := status.Response.RetryAfter(ctx); ok {
			return workflow.RetryAfter(wait, errors.New("the CRM is busy"))
		}
	}

	return err
}
```

```go
func (c Checkout) chargeCard(ctx context.Context) (Receipt, error) {
	var receipt Receipt
	res, err := httpclient.Header("Idempotency-Key", workflow.CurrentStep(ctx).Key).
		JSON(map[string]int64{"order_id": c.OrderID}).
		Post(ctx, "https://payments.example.com/charges")
	if err != nil {
		return receipt, err
	}

	return receipt, res.JSON(&receipt)
}
```

<a name="permanent-step-failures"></a>
### Falhas definitivas e compensações

Para uma recusa que repetir a chamada não resolveria, retorne `workflow.Fatal`. Quando uma etapa falha definitivamente, o fluxo recebe um erro que identifica a etapa e o motivo. Devolvê-lo em `Handle` encerra a execução.

Você também pode tratar a falha antes de encerrar. Se o voo foi reservado e o hotel recusou a solicitação, crie uma etapa para cancelar o voo. Essa compensação terá tentativas e resultado persistido como as demais.

```go
receipt, err := gateway.Charge(ctx, c.OrderID)
if errors.Is(err, gateway.ErrDeclined) {
	return Receipt{}, workflow.Fatal(err)
}
```

```go
flight, err := run.Step("book flight", t.bookFlight)
if err != nil {
	return err
}
if _, err := run.Step("book hotel", t.bookHotel); err != nil {
	if cancelErr := run.Do("cancel flight", t.cancelFlight(flight)); cancelErr != nil {
		return cancelErr
	}

	return err
}
```

<a name="parallel-steps"></a>
### Etapas paralelas

Quando duas consultas são independentes, use `run.Go` para executar as etapas no mesmo worker. Aguarde cada tarefa com `Wait` antes de seguir. Se uma delas precisar de nova tentativa, os resultados das outras ficam guardados para a retomada.

Para distribuir o trabalho entre vários workers, dispare um lote dentro de uma etapa e espere um token. O callback `Then` do lote retoma o fluxo. Registre o tipo desse callback em `jobs.All`.

```go
projects := run.Go("count projects", o.countProjects)
teammates := run.Go("count teammates", o.countTeammates)

p, err := projects.Wait()
if err != nil {
	return err
}
t, err := teammates.Wait()
if err != nil {
	return err
}
```

```go
// jobs/import_finished.go
type ImportFinished struct {
	Token workflow.Token[bool] `json:"token"`
}

func (c ImportFinished) Then(ctx context.Context, batch *queue.Batch) error {
	_, err := workflow.Resume(ctx, c.Token, true)

	return err
}
```

```go
func (i ImportContacts) Handle(run *workflow.Run) error {
	token := workflow.Token[bool](fmt.Sprintf("imports.%d.done", i.ImportID))

	if err := run.Do("dispatch batch", func(ctx context.Context) error {
		chunks := make([]any, len(i.Chunks))
		for n, rows := range i.Chunks {
			chunks[n] = jobs.ImportCSV{Rows: rows}
		}
		_, err := queue.NewBatch(chunks...).Then(jobs.ImportFinished{Token: token}).Dispatch(ctx)

		return err
	}); err != nil {
		return err
	}
	if _, err := run.WaitFor(token); err != nil {
		return err
	}

	return run.Do("mark import complete", i.markComplete)
}
```

<a name="rules-for-handle"></a>
## Escrever um Handle que possa recomeçar

Cada avanço precisa percorrer o mesmo caminho até o ponto salvo. Coloque consultas, chamadas HTTP, leitura do horário atual e valores aleatórios dentro de etapas. Decida os próximos passos com base na entrada persistida e nos resultados já guardados. `run.ID()` e `run.StartedAt()` permanecem estáveis.

Reserve nomes distintos para etapas e pausas. Aguarde cada token uma única vez ou abra uma caixa de entrada. Coordene o paralelismo com `run.Go` e aguarde as tarefas antes de pausar ou criar um token. Funções registradas com `defer` também executam na suspensão. Não dependa delas para enviar uma mensagem que deve sair apenas uma vez.

<a name="changing-a-workflow-with-runs-in-flight"></a>
### Publicar mudanças com execuções em andamento

Uma aprovação iniciada ontem pode retomar com o código de hoje. Uma etapa acrescentada será executada ao ser alcançada. Retirar uma etapa deixa de usar o resultado antigo. Renomeá-la faz o Laravel enxergar uma etapa nova e pode repetir um efeito externo.

Se alterar o tipo de retorno, confirme que o JSON já salvo ainda pode ser lido. Para uma mudança profunda, crie outro tipo de workflow e mantenha o anterior registrado até terminar as execuções antigas.

<a name="sleeping"></a>
## Pausar por um intervalo

Use `run.Sleep` para esperar uma duração ou `run.SleepUntil` para aguardar um horário. Atribua um nome com `workflow.Named` quando ele ajudar a identificar a pausa. As retomadas dependem de jobs adiados. Filas FIFO do SQS não aceitam esse atraso individual. Em modo síncrono, uma execução pode ficar parada até o avanço do teste ou uma recuperação.

```go
if err := run.Sleep(3 * 24 * time.Hour); err != nil {
	return err
}
if err := run.Sleep(time.Hour, workflow.Named("trial grace period")); err != nil {
	return err
}
if err := run.SleepUntil(t.TrialEndsAt); err != nil {
	return err
}
```

<a name="waiting-and-resuming"></a>
## Esperar a decisão de alguém

`run.WaitFor` suspende o fluxo até a chegada de um valor pelo token. Um handler autorizado chama `workflow.Resume` para registrar a decisão. Com `run.WaitWithin`, você também pode tratar o caso em que o prazo expira. Consulte `workflow.WaitingFor` para encontrar as execuções que já chegaram à espera.

Uma resposta pode chegar antes da espera. Nesse caso, `ResumeKept` indica que o valor ficou guardado. `ResumeDelivered` indica que uma execução o recebeu e poderá avançar. Em uma transação, `ResumeOnCommit` registra a entrega para a confirmação. Um token identifica o destino. A aplicação ainda precisa autorizar quem responde.

```go
// workflows/approve_expense.go
package workflows

import (
	"fmt"

	"github.com/laravel/go-framework/workflow"
)

type Decision string

const (
	Approved Decision = "approved"
	Rejected Decision = "rejected"
)

type ApproveExpense struct {
	ExpenseID int64 `json:"expense_id"`
}

func (a ApproveExpense) Handle(run *workflow.Run) error {
	if err := run.Do("ask the manager", a.askManager); err != nil {
		return err
	}
	token := workflow.Token[Decision](fmt.Sprintf("expenses.%d.decision", a.ExpenseID))
	decision, err := run.WaitFor(token)
	if err != nil {
		return err
	}
	if decision == Approved {
		return run.Do("pay out", a.payOut)
	}

	return run.Do("notify the employee", a.notifyRejected)
}
```

```go
func Approve(r *web.Request) *web.Response {
	token := workflow.Token[workflows.Decision]("expenses." + r.PathValue("expense") + ".decision")
	if _, err := workflow.Resume(r, token, workflows.Approved); err != nil {
		return web.Fail(err)
	}

	return web.Redirect("/expenses")
}
```

```go
decision, decided, err := run.WaitWithin(token, 3*24*time.Hour)
if err != nil {
	return err
}
if !decided {
	return run.Do("escalate", a.escalate)
}
```

```go
waiting, err := workflow.WaitingFor(r, token)
if err != nil {
	return web.Fail(err)
}
for _, run := range waiting {
	// Check run.Attributes before resuming...
}
```

<a name="typed-tokens"></a>
### Tokens com tipo definido

Use `workflow.Token[T]` para que a função que aguarda e o handler que responde concordem sobre o formato da decisão. Uma função compartilhada pode construir o mesmo token nos dois pontos. Ele pode ficar em um registro do banco. Quando o acesso ocorrer apenas por uma URL de retomada, `workflow.NewToken` gera um identificador associado à execução.

```go
func DecisionFor(expenseID int64) workflow.Token[Decision] {
	return workflow.Token[Decision](fmt.Sprintf("expenses.%d.decision", expenseID))
}
```

```go
// In the workflow...
decision, err := run.WaitFor(DecisionFor(a.ExpenseID))

// In the route's handler...
_, err := workflow.Resume(r, workflows.DecisionFor(expenseID), workflows.Approved)
```

```go
decision := workflow.NewToken[Decision](run)
```

<a name="resume-urls"></a>
### Um link que retoma o fluxo

`workflow.ResumeURL` cria uma URL assinada que entrega um valor definido na criação do link. Gere-a dentro da etapa que prepara a mensagem. Um GET ou POST válido retoma o fluxo e recebe 202. HEAD não confirma a operação. Uma assinatura inválida ou vencida resulta em 403. Para decisões sensíveis, prefira uma página de confirmação com autenticação.

```go
token := DecisionFor(a.ExpenseID)

if err := run.Do("email the manager", func(ctx context.Context) error {
	approve, err := workflow.ResumeURL(ctx, token, Approved, workflow.Expires(3*24*time.Hour))
	if err != nil {
		return err
	}

	manager := mail.Address{Email: a.ManagerEmail}

	return mail.To(manager).Send(ctx, mails.ApproveExpense{ApproveURL: approve})
}); err != nil {
	return err
}
decision, err := run.WaitFor(token)
```

<a name="webhook-urls"></a>
#### Receber um webhook

`workflow.WebhookURL` cria um endereço assinado para outro serviço enviar JSON por POST. Um leitor de recibos, por exemplo, pode devolver o total encontrado. Um corpo sem JSON válido recebe 400 e o fluxo continua esperando. Se o JSON for válido mas incompatível com o tipo do token, o erro surge na retomada.

```go
type Scan struct {
	TotalCents int64 `json:"total_cents"`
}
```

```go
token := workflow.Token[Scan](fmt.Sprintf("expenses.%d.scan", a.ExpenseID))

if err := run.Do("request receipt scan", func(ctx context.Context) error {
	callback, err := workflow.WebhookURL(ctx, token)
	if err != nil {
		return err
	}
	_, err = httpclient.JSON(map[string]string{"receipt_url": a.ReceiptURL, "callback_url": callback}).
		Post(ctx, "https://scanner.example.com/scans")

	return err
}); err != nil {
	return err
}
scan, err := run.WaitFor(token)
```

<a name="customizing-the-resume-response"></a>
#### Personalizar a confirmação

Escolha uma rota própria com `workflow.Through` e use `workflow.Accept` no handler para verificar a assinatura e processar a resposta. Trate uma segunda visita ao link sem prometer que a ação ocorreu outra vez.

A assinatura confirma a origem do endereço. Um encaminhamento de e-mail pode colocar esse endereço nas mãos de outra pessoa e um leitor automático de links também pode abri-lo. Para aprovações importantes, exija autenticação, confira permissões e solicite uma confirmação explícita pelo formulário.

```go
approve, err := workflow.ResumeURL(ctx, token, Approved,
	workflow.Expires(3*24*time.Hour),
	workflow.Through("expenses.decided", "expense", a.ExpenseID),
)
```

```go
// routes/web.go
route.Get("/expenses/{expense}/decided", expenses.Decided).Name("expenses.decided")
```

```go
func Decided(r *web.Request) *web.Response {
	resume, err := workflow.Accept[workflows.Decision](r)
	if err != nil {
		return web.Fail(err)
	}

	return web.View("expenses.decided", map[string]any{
		"expense":        r.PathValue("expense"),
		"approved":       resume.Value == workflows.Approved,
		"alreadyDecided": resume.Outcome == workflow.ResumeKept,
	})
}
```

<a name="inboxes"></a>
### Receber várias respostas

Abra uma caixa com `run.Inbox` e consuma cada resposta com `Next`, na ordem de chegada. Mensagens que chegaram cedo também entram nessa sequência. No exemplo, uma despesa exige dois gestores diferentes. Uma recusa encerra a análise e a falta de votos pode levar à expiração.

A mesma execução admite até mil leituras de uma caixa. Para conversas mais longas, planeje a passagem do estado a uma nova execução.

```go
type Vote struct {
	ApproverID int64 `json:"approver_id"`
	Approve    bool  `json:"approve"`
}

type Outcome string

type ApproveLargeExpense struct {
	ExpenseID int64 `json:"expense_id"`
}

func VotesFor(expenseID int64) workflow.Token[Vote] {
	return workflow.Token[Vote](fmt.Sprintf("expenses.%d.votes", expenseID))
}

func (a ApproveLargeExpense) Handle(run *workflow.Run) (Outcome, error) {
	if err := run.Do("ask the approvers", a.askApprovers); err != nil {
		return "", err
	}

	votes := run.Inbox(VotesFor(a.ExpenseID))
	approvers := map[int64]bool{}
	for len(approvers) < 2 {
		vote, ok, err := votes.NextWithin(5 * 24 * time.Hour)
		switch {
		case err != nil:
			return "", err
		case !ok:
			return "expired", nil
		case !vote.Approve:
			return "rejected", nil
		}
		approvers[vote.ApproverID] = true
	}

	return "approved", nil
}
```

<a name="inspecting-and-cancelling-runs"></a>
## Consultar e cancelar

`workflow.Find` devolve estado, etapas, tentativas, tempos, saída, erro e atributos. `WaitingFor` mostra os tokens aguardados e `TimedOut` permite distinguir uma espera vencida de uma respondida. Filtre os dados antes de mostrá-los em uma tela pública.

Com `workflow.Cancel`, uma etapa em execução pode terminar, mas nenhuma nova etapa começa. A aplicação registra o motivo e emite `RunCancelled`. Guarde o `RunID` no seu modelo se quiser localizar essa execução mais tarde.

```go
func Show(r *web.Request) *web.Response {
	run, found, err := workflow.Find(r, workflow.RunID(r.PathValue("run")))
	if err != nil {
		return web.Fail(err)
	}
	if !found {
		return web.Abort(http.StatusNotFound)
	}

	return web.JSON(run)
}
```

```go
cancelled, err := workflow.Cancel(ctx, id, "the customer closed their account")
```

```go
type User struct {
	ID              int64   `db:"id"`
	OnboardingRunID *string `db:"onboarding_run_id"`
}
```

<a name="commands"></a>
### Ferramentas do terminal

Use `workflow:list` para localizar uma execução e `workflow:show` para analisar seu histórico. Os dois aceitam `--json`. `workflow:retry` retoma uma falha preservando os resultados das etapas anteriores. `workflow:cancel` aceita um motivo. Revise os filtros de estado, nome e atributo antes de cancelar em lote.

Se o registro da espera foi salvo mas o job de retomada se perdeu, `workflow:recover` procura execuções que já deveriam ter avançado. `workflow:prune` remove registros concluídos há mais de 24 horas por padrão. Planeje essas rotinas no agendador e ajuste o prazo de retenção.

```shell
go run . workflow:cancel --attribute tenant=acme --reason "the tenant closed their account"
```

```go
func Schedule(ctx context.Context, s *schedule.Schedule) {
	s.Command("workflow:recover").EveryFiveMinutes()
	s.Command("workflow:prune").Daily()
}
```

<a name="events"></a>
## Eventos e rastreamento

Escute `RunCompleted`, `RunFailed` e `RunCancelled` para acompanhar os estados finais. A falha definitiva é comunicada depois do método `Failed`. Os listeners recebem os valores de contexto preservados na partida. No rastreamento, cada avanço registra uma operação principal e cada tentativa registra uma operação filha com o nome da etapa e o número da tentativa.

```go
// listeners/log_failed_workflow.go
package listeners

import (
	"context"
	"log/slog"

	"github.com/laravel/go-framework/workflow"
)

func LogFailedWorkflow(ctx context.Context, e workflow.RunFailed) error {
	slog.ErrorContext(ctx, "A workflow run failed.", "run", e.RunID, "error", e.Err)

	return nil
}
```

<a name="writing-a-store"></a>
## Criar um armazenamento

Uma implementação de `workflow.Store` precisa coordenar operações atômicas para reservar uma execução, numerar os valores de um token e associar a espera à resposta recebida. O framework continua cuidando das tentativas e do avanço. Execute `workflowtest.StoreContract` sobre um armazenamento vazio antes de registrá-lo em `WorkflowStore`.

```go
func TestDynamoStore(t *testing.T) {
	workflowtest.StoreContract(t, t.Context(), dynamo.NewStore(testTable(t)))
}
```

<a name="testing"></a>
## Preparar os testes

Por padrão, o teste usa memória para o histórico e a conexão síncrona para a fila. Você pode simular dias de espera sem criar tabelas, manter um worker externo ou depender de um serviço real.

<a name="faking-starts"></a>
### Verificar a partida sem executar

Instale `workflowtest.New` ao testar se um formulário inicia o fluxo correto. Confira os dados de entrada, o número de partidas e os casos que não deveriam iniciar nada. Com `Only` e `Except`, escolha quais tipos serão simulados.

```go
func TestRegisteringStartsOnboarding(t *testing.T) {
	client := laraveltest.New(t, bootstrap.Options())
	started := workflowtest.New(client)

	client.Post("/register", url.Values{"email": {"taylor@laravel.com"}}).AssertRedirect("/dashboard")

	started.AssertStarted[workflows.OnboardUser]()
	started.AssertStarted(func(w workflows.OnboardUser) bool { return w.UserID == 1 })
}
```

<a name="running-a-workflow-in-a-test"></a>
### Avançar o fluxo em um teste

Use `workflowtest.Start` para executar até a primeira suspensão ou conclusão. Avance o relógio com `client.Travel` e retome com `Advance`. Confira etapas, tentativas e resultado final. Com `workflowtest.WithStep`, forneça o resultado de uma integração específica. Uma etapa substituída aparece concluída com zero tentativas reais.

```go
func TestOnboardingSendsTipsWhenTheUserHasNoProjects(t *testing.T) {
	client := laraveltest.New(t, bootstrap.Options())
	sent := mailtest.New(client)
	user := client.Create(factories.User)

	run := workflowtest.Start(client, workflows.OnboardUser{UserID: user.ID})

	sent.AssertSent[mails.Welcome]()
	run.AssertSleeping()

	client.Travel(3 * 24 * time.Hour)
	run.Advance()

	sent.AssertSent[mails.GettingStartedTips]()
	run.AssertCompleted()
}
```

```go
run := workflowtest.Start(client, workflows.Checkout{OrderID: 1},
	workflowtest.WithStep("charge card", workflows.Receipt{ID: "re_1"}),
)
```

<a name="testing-waits-and-resumes"></a>
### Testar uma aprovação e um prazo vencido

Primeiro confirme o token esperado com `AssertWaitingFor`. Entregue a decisão com `run.Resume` e verifique a etapa seguinte. Para uma caixa de entrada, simule uma resposta por vez e teste votos duplicados. Para o cenário de tempo esgotado, avance o relógio além do prazo e retome sem fornecer uma resposta.

```go
func TestApprovedExpensesArePaidOut(t *testing.T) {
	client := laraveltest.New(t, bootstrap.Options())
	token := workflows.DecisionFor(42)

	run := workflowtest.Start(client, workflows.ApproveExpense{ExpenseID: 42})
	run.AssertWaitingFor(token)

	run.Resume(token, workflows.Approved).AssertStepRan("pay out").AssertCompleted()
}
```

```go
token := workflows.VotesFor(42)
run := workflowtest.Start(client, workflows.ApproveLargeExpense{ExpenseID: 42})
run.AssertWaitingFor(token)

run.Resume(token, workflows.Vote{ApproverID: 1, Approve: true}).AssertWaitingFor(token)
run.Resume(token, workflows.Vote{ApproverID: 2, Approve: true}).AssertCompletedWith(workflows.Outcome("approved"))
```

```go
run := workflowtest.Start(client, workflows.ApproveExpense{ExpenseID: 42})

client.Travel(4 * 24 * time.Hour)
run.Advance().AssertCompleted()
```
