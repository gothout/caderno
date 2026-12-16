<a name="introduction"></a>
## Por que colocar trabalho em uma fila?

Imagine uma plataforma de estudos que recebe um áudio de uma hora. A pessoa quer saber se o arquivo chegou. Ela não precisa manter a página aberta enquanto o servidor gera outras versões. Grave o arquivo, envie uma tarefa para a fila e mostre que o processamento começou.

A tarefa é um job. O programa que retira jobs da fila e executa o método `Handle` é o worker. Uma fila persistente também permite recuperar trabalhos após uma interrupção e repetir falhas temporárias.

<a name="connections-and-queues"></a>
### Conexão e fila têm papéis diferentes

A conexão identifica o serviço onde os jobs ficam guardados. Uma fila é uma lista nomeada dentro desse serviço. Em uma conexão com o banco, você pode separar pedidos urgentes em `high` e relatórios de rotina em `default`. A prioridade depende da ordem em que o worker procura trabalho.

```shell
go run . queue:work --queue=high,default
```

<a name="configuration"></a>
## Escolher onde guardar os jobs

`QUEUE_CONNECTION` define a conexão padrão. Com `DATABASE_URL` configurada, o padrão é `database`. Sem banco, é `sync` e a execução acontece no próprio processo. Ao investigar por que uma página continua lenta, confira essa opção primeiro.

`DB_QUEUE_CONNECTION`, `DB_QUEUE_TABLE` e `DB_QUEUE` ajustam o destino no banco. As falhas definitivas podem usar uma tabela e uma conexão separadas. Para o Redis, confira `REDIS_QUEUE_CONNECTION` e `REDIS_QUEUE`. Registre conexões adicionais em `cfg.Queue.Connections` se algum processamento exigir isolamento.

```go
// bootstrap/app.go
func configure(cfg *config.Config, env *config.Env) {
	cfg.Queue.Connections["reports"] = config.QueueConnection{
		Driver:     "database",
		Connection: "reporting",
		Table:      "report_jobs",
		Queue:      "reports",
	}
}
```

<a name="drivers"></a>
### Drivers disponíveis

O driver `database` usa uma tabela. `redis` guarda os jobs no Redis. `sqs` usa filas da AWS e `cloud` usa o serviço gerenciado pelo Laravel Cloud. `sync` executa durante a chamada. `discard` descarta o trabalho. Cuidado com essa última opção em ambientes que precisam enviar notificações reais.

<a name="the-jobs-table"></a>
### Tabelas de jobs e falhas

A migração inicial cria `jobs` para os trabalhos pendentes e `failed_jobs` para falhas definitivas. Ela também cria `job_batches` e `job_batch_jobs` para acompanhar lotes. Aplique as migrações antes de iniciar os workers. É possível descartar falhas com `cfg.Queue.Failed.Discard`, mas você perderá o histórico usado nas novas tentativas manuais.

```shell
go run . migrate
```

<a name="redis"></a>
### Usar Redis

Selecione `QUEUE_CONNECTION=redis`. A configuração inicial utiliza a conexão Redis padrão. Para separar o tráfego da fila e do cache, registre outra conexão e indique-a em `REDIS_QUEUE_CONNECTION`. Confira também as tabelas de falhas e lotes, pois elas ainda podem depender do banco relacional.

```go
cfg.Redis.Connections["queues"] = config.RedisConnection{URL: env.String("REDIS_QUEUES_URL", "redis://queues.internal:6379")}
```

<a name="blocking"></a>
#### Aguardar a chegada de um job

Um worker ocioso costuma esperar alguns segundos antes de consultar a fila de novo. Durante esse intervalo, um job recém-chegado pode ficar parado. Com `BlockFor`, o worker espera diretamente no Redis e pode receber o trabalho assim que ele chega.

```go
redisQueue := cfg.Queue.Connections["redis"]
redisQueue.BlockFor = 5 * time.Second
cfg.Queue.Connections["redis"] = redisQueue
```

<a name="amazon-sqs"></a>
### Usar o Amazon SQS

Crie as filas na AWS antes de escolher `QUEUE_CONNECTION=sqs`. Defina a região e as credenciais apropriadas ao ambiente. `SQS_PREFIX` informa a base dos endereços. `SQS_SUFFIX` distingue ambientes e `SQS_QUEUE` escolhe a fila principal. Para um emulador, ajuste `AWS_ENDPOINT_URL_SQS`.

Configure a espera de recebimento na própria fila se quiser consultas longas, de até 20 segundos. A aplicação ainda pode usar `failed_jobs` no banco para registrar falhas.

<a name="fifo-queues"></a>
#### Preservar a ordem com FIFO

No SQS, uma fila terminada em `.fifo` preserva a ordem dentro de cada grupo. Use `OnGroup` com o identificador do cliente para que os pedidos dele sejam processados em sequência e os de outros clientes avancem em paralelo. Sem um grupo explícito, os jobs compartilham um só grupo.

`DeduplicationID` permite identificar envios repetidos dentro de cinco minutos. Por padrão cada envio ganha seu próprio identificador. Para atrasar um job individual, escolha uma fila comum.

```go
func Ship(r *web.Request) *web.Response {
	order, err := model.FromRoute[models.Order](r, "order")
	if err != nil {
		return web.Fail(err)
	}

	_, err = queue.OnQueue("orders.fifo").
		OnGroup(fmt.Sprintf("customer-%d", order.CustomerID)).
		Dispatch(r, jobs.ShipOrder{OrderID: order.ID})
	if err != nil {
		return web.Fail(err)
	}

	return web.Back()
}
```

```go
_, err := queue.OnQueue("orders.fifo").
	DeduplicationID(fmt.Sprintf("ship-order-%d", order.ID)).
	Dispatch(r, jobs.ShipOrder{OrderID: order.ID})
```

<a name="large-payloads"></a>
#### Mensagens muito grandes

Uma mensagem do SQS aceita até 1 MiB. Prefira guardar o arquivo em um armazenamento persistente e enviar apenas a referência no job. Quando a mensagem ainda precisar ser grande, `SQS_OVERFLOW_ENABLED` permite guardar o conteúdo excedente em cache. Escolha em `SQS_OVERFLOW_STORE` um armazenamento acessível a todos os workers.

<a name="laravel-cloud"></a>
### Filas do Laravel Cloud

Com filas gerenciadas habilitadas no Laravel Cloud, selecione `QUEUE_CONNECTION=cloud`. A plataforma administra a infraestrutura. Para cargas grandes, confira `CLOUD_QUEUE_OVERFLOW_ENABLED` e o armazenamento escolhido. Consulte o painel do serviço para controlar as falhas dessas filas.

<a name="creating-jobs"></a>
## Criar um job

Use `make:job` ou defina uma estrutura com o método `Handle(ctx context.Context) error`. Registre o tipo em `jobs.All` para que o worker consiga reconstruí-lo. Um job pode morar junto do código de negócio quando isso facilitar a organização do pacote.

Guarde apenas os dados necessários em campos que possam virar JSON. Campos excluídos da serialização não chegam ao worker. Use o contexto de `Handle` para obter recursos da aplicação.

```shell
go run . make:job ProcessPodcast
```

```go
// jobs/process_podcast.go
package jobs

import (
	"context"

	"github.com/laravel/go-framework/model"

	"app/models"
	"app/store"
)

type ProcessPodcast struct {
	PodcastID int64
}

func (j ProcessPodcast) Handle(ctx context.Context) error {
	podcast, err := model.Find[models.Podcast](ctx, j.PodcastID)
	if err != nil {
		return err
	}

	return store.ProcessPodcast(ctx, podcast)
}
```

```go
// jobs/jobs.go
package jobs

var All = []any{
	ProcessPodcast{},
}
```

```shell
go run . make:job store.FulfillOrder
```

<a name="models-in-jobs"></a>
### Enviar um modelo

Com a tag `queue:"model"`, a fila guarda o identificador do modelo salvo. Antes do processamento, o worker busca o registro atual. Alterações feitas depois do envio podem influenciar a tarefa. Se for necessário preservar um preço histórico, transporte o valor registrado na compra.

Carregue explicitamente os relacionamentos necessários e indique a conexão quando o modelo morar em outro banco. A ausência de um registro individual pode gerar `queue.MissingModelsError` definitivo, sem chamar `Failed`. Uma lista ignora os registros que sumiram. Use `DeleteWhenMissingModels` quando a exclusão tornar o job desnecessário.

```go
// jobs/send_welcome_email.go
package jobs

import (
	"context"

	"app/models"
)

type SendWelcomeEmail struct {
	User models.User `queue:"model"`
}

func (j SendWelcomeEmail) Handle(ctx context.Context) error {
	// Send the welcome email to j.User.Email...

	return nil
}
```

```go
type SummarizeRegion struct {
	Region models.Region `queue:"model,connection=reporting"`
}
```

```go
func (SendWelcomeEmail) JobOptions() queue.Options {
	return queue.Options{DeleteWhenMissingModels: true}
}
```

<a name="services-in-jobs"></a>
### Acessar serviços dentro do worker

Um cliente de pagamentos ou uma conexão com o banco pertencem ao processo em execução. Reconstrua o acesso por `services.From(ctx)` em `Handle` ou `Failed`. O login do navegador não acompanha o job. Se uma operação exigir uma identidade, recupere o usuário apropriado e passe o contexto de `auth.WithUser`.

```go
// jobs/charge_invoice.go
package jobs

import (
	"context"

	"app/services"
)

type ChargeInvoice struct {
	InvoiceID int64
}

func (j ChargeInvoice) Handle(ctx context.Context) error {
	return services.From(ctx).Billing.Charge(ctx, j.InvoiceID)
}
```

<a name="job-names"></a>
### Nomes e compatibilidade entre versões

O nome persistido normalmente combina o caminho do pacote e o tipo Go. Ao mover um job para outro pacote, preserve o nome antigo com `JobName` enquanto existirem trabalhos daquela versão. Pense também nos novos campos. Jobs antigos podem chegar sem os dados que a versão nova espera.

```go
func (ProcessPodcast) JobName() string { return "podcasts.process" }
```

<a name="debounced-jobs"></a>
### Agrupar edições rápidas

Ao editar um artigo três vezes em poucos segundos, basta atualizar a busca com a última versão. `DebounceFor` define o intervalo e `DebounceID` identifica quais envios competem entre si. Inclua o identificador do artigo para que uma edição não substitua o trabalho de outro artigo.

Use `MaxWait` para evitar que edições contínuas adiem a atualização indefinidamente. Os processos precisam compartilhar o cache que guarda essas decisões. A conexão síncrona executa cada chamada imediatamente.

```go
type UpdateSearchIndex struct {
	PostID int64
}

func (UpdateSearchIndex) JobOptions() queue.Options {
	return queue.Options{DebounceFor: 30 * time.Second}
}

func (j UpdateSearchIndex) DebounceID() string {
	return strconv.FormatInt(j.PostID, 10)
}

func (j UpdateSearchIndex) Handle(ctx context.Context) error {
	// Update the post's search index...

	return nil
}
```

```go
return queue.Options{DebounceFor: 30 * time.Second, MaxWait: 2 * time.Minute}
```

<a name="dispatching-jobs"></a>
## Enviar para processamento

Chame `queue.Dispatch` depois de registrar os dados necessários ao trabalho. No exemplo, o podcast é cadastrado antes do envio para processamento. Guarde o identificador retornado e trate o erro de envio. Uma resposta que promete processamento futuro precisa considerar se a fila realmente aceitou a tarefa.

```go
package podcasts

import (
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/queue"
	"github.com/laravel/go-framework/web"

	"app/jobs"
	"app/models"
)

func Store(r *web.Request) *web.Response {
	podcast := models.Podcast{Title: r.String("title")}
	if err := model.Create(r, &podcast); err != nil {
		return web.Fail(err)
	}

	if _, err := queue.Dispatch(r, jobs.ProcessPodcast{PodcastID: podcast.ID}); err != nil {
		return web.Fail(err)
	}

	return web.Redirect("/podcasts")
}
```

<a name="connections-queues-and-delays"></a>
### Destino e atraso

Combine `OnConnection`, `OnQueue` e `Delay` antes de `Dispatch` para escolher o serviço, a lista e o instante a partir do qual o job poderá executar. A fila indicada no disparo prevalece sobre o padrão do job. Na conexão síncrona, você não obtém a espera normal de um worker.

```go
_, err := queue.OnConnection("reports").
	OnQueue("podcasts").
	Delay(10*time.Minute).
	Dispatch(r, jobs.ProcessPodcast{PodcastID: podcast.ID})
```

<a name="running-a-job-straight-away"></a>
### Executar no processo atual

`DispatchSync` percorre os middlewares do job e devolve o erro diretamente. Pode ser útil em uma operação manual na qual a pessoa deseja acompanhar a conclusão. Considere a duração do processamento antes de colocar essa chamada em um handler.

```go
err := queue.DispatchSync(r, jobs.ProcessPodcast{PodcastID: podcast.ID})
```

<a name="dispatching-jobs-in-bulk"></a>
### Enviar muitos jobs juntos

Quando cada assinante precisa de uma notificação, `Bulk` reduz a quantidade de gravações necessárias para enviar os jobs. Use essa opção quando os trabalhos forem independentes. Caso queira saber quando o grupo inteiro terminou ou cancelá-lo em conjunto, modele um lote.

```go
var subscriberIDs []int64
err := db.Table("subscribers").Where("podcast_id", "=", podcast.ID).Pluck(r, "id", &subscriberIDs)
if err != nil {
	return web.Fail(err)
}

notify := make([]any, len(subscriberIDs))
for i, id := range subscriberIDs {
	notify[i] = jobs.NotifySubscriber{PodcastID: podcast.ID, SubscriberID: id}
}

if _, err := queue.OnQueue("notifications").Bulk(r, notify...); err != nil {
	return web.Fail(err)
}
```

<a name="jobs-and-database-transactions"></a>
### Coordenar com uma transação

Um worker pode começar cedo demais e procurar uma linha ainda não confirmada. Dentro de `db.Transaction`, passe ao envio o contexto recebido pela função. O trabalho enfileirado aguarda a confirmação e é descartado em caso de reversão. `DispatchSync` continua executando diretamente.

Uma falha no envio após a confirmação não desfaz a compra. Acompanhe os registros e planeje como reenviar o trabalho sem duplicar o efeito.

```go
err := db.Transaction(r, func(ctx context.Context) error {
	podcast := models.Podcast{Title: r.String("title")}
	if err := model.Create(ctx, &podcast); err != nil {
		return err
	}

	_, err := queue.Dispatch(ctx, jobs.ProcessPodcast{PodcastID: podcast.ID})

	return err
})
```

<a name="job-options"></a>
## Tentativas e prazo de execução

Sem ajustes, um job tem uma tentativa e 60 segundos para executar. Em `JobOptions`, configure `Tries`, `Timeout` e `Backoff`. No exemplo, após a primeira falha o worker espera dez segundos e, após a segunda, um minuto. Quando as esperas acabam, o último intervalo se repete.

`RetryFor` substitui o número de tentativas por uma janela de tempo. Um prazo vencido cancela o contexto. Encaminhe esse contexto a todas as consultas e chamadas externas, pois o Go não consegue interromper arbitrariamente uma goroutine.

```go
func (ProcessPodcast) JobOptions() queue.Options {
	return queue.Options{
		Queue:   "podcasts",
		Tries:   3,
		Backoff: []time.Duration{10 * time.Second, time.Minute},
		Timeout: 2 * time.Minute,
	}
}
```

<a name="limiting-errors"></a>
### Limitar falhas efetivas

Um serviço pode pedir várias esperas antes de aceitar uma operação. Se o job precisa voltar à fila com frequência, combine uma janela `RetryFor` com `MaxErrors`. A primeira limita o tempo total e a segunda limita as falhas efetivas. O contador de erros precisa de cache compartilhado entre os workers.

```go
func (SyncContacts) JobOptions() queue.Options {
	return queue.Options{RetryFor: time.Hour, MaxErrors: 3}
}
```

<a name="inside-a-job"></a>
## Identificar a execução atual

`queue.AttemptOf(ctx)` permite consultar o identificador, a conexão, a fila e o número da tentativa. A contagem começa em um. Registre esses dados em conjunto para descobrir se várias mensagens de erro pertencem à mesma tarefa ou a envios diferentes.

```go
func (j ProcessPodcast) Handle(ctx context.Context) error {
	attempt := queue.AttemptOf(ctx)
	slog.InfoContext(ctx, "processing podcast", "id", attempt.ID(), "run", attempt.Number())

	// ...

	return nil
}
```

<a name="releasing-deleting-and-failing"></a>
### Adiar, remover ou encerrar com erro

Retorne `queue.Release` com uma duração quando o arquivo ainda estiver sendo enviado. A nova execução conta para o total de tentativas. `queue.Delete` remove o trabalho que perdeu a utilidade. `queue.Fail` registra uma falha definitiva sem nova tentativa.

Falhas comuns seguem as opções do job. Um erro de limite de chamadas pode devolver o job à fila pelo tempo necessário. Se a espera ultrapassar a janela de `RetryFor`, a falha será definitiva.

```go
func (ProcessPodcast) JobOptions() queue.Options {
	return queue.Options{RetryFor: time.Hour}
}

func (j ProcessPodcast) Handle(ctx context.Context) error {
	podcast, err := model.Find[models.Podcast](ctx, j.PodcastID)
	switch {
	case errors.Is(err, sql.ErrNoRows):
		return queue.Delete()
	case err != nil:
		return err
	case !podcast.Uploaded:
		return queue.Release(30 * time.Second)
	}

	// Process the uploaded podcast...

	return nil
}
```

<a name="handling-failures"></a>
### Reagir à última falha

O método `Failed` recebe o erro final e pode registrar uma explicação ou atualizar o estado do podcast. Ele recebe uma nova cópia dos dados do job. Mudanças que existiram apenas na memória durante `Handle` não estarão disponíveis. Guarde qualquer informação necessária à recuperação em um local persistente.

```go
func (j ProcessPodcast) Failed(ctx context.Context, err error) error {
	_, updateErr := db.Table("podcasts").Where("id", "=", j.PodcastID).
		Update(ctx, db.Values{"failure": err.Error()})

	return updateErr
}
```

<a name="job-middleware"></a>
## Middleware para jobs

Um middleware pode verificar o limite de envio de e-mails ou impedir uma notificação para uma conta sem confirmação. Cada função recebe o contexto, o trabalho a executar em seguida e a oportunidade de interromper o fluxo. Ao prosseguir, repasse o contexto a `next`.

Monte em `Middleware` a lista usada pelo job. Se um limite puder devolver o trabalho à fila, ajuste `Tries` ou `RetryFor`. Inclua no prazo da tentativa o tempo gasto pelos middlewares.

```go
// jobs/middleware.go
package jobs

import (
	"context"

	"github.com/laravel/go-framework/rate"
)

func MailRateLimit(ctx context.Context, next func(ctx context.Context) error) error {
	if _, err := rate.Attempt(ctx, "mail", rate.PerSecond(14)); err != nil {
		return err
	}

	return next(ctx)
}
```

```go
func SkipUnverifiedUsers(userID int64) queue.Middleware {
	return func(ctx context.Context, next func(ctx context.Context) error) error {
		user, err := model.Find[models.User](ctx, userID)
		switch {
		case errors.Is(err, sql.ErrNoRows):
			return queue.Delete()
		case err != nil:
			return err
		case user.EmailVerifiedAt == nil:
			return queue.Delete()
		}

		return next(ctx)
	}
}
```

```go
type SendNewsletter struct {
	UserID int64
}

func (j SendNewsletter) Middleware() []queue.Middleware {
	return []queue.Middleware{SkipUnverifiedUsers(j.UserID), MailRateLimit}
}
```

```go
func ReleaseOnError(ctx context.Context, next func(ctx context.Context) error) error {
	if err := next(ctx); err != nil {
		slog.WarnContext(ctx, "Releasing the job after an error.", "error", err)

		return queue.Release(time.Minute)
	}

	return nil
}
```

<a name="job-chains"></a>
## Encadear tarefas dependentes

Para publicar um podcast, primeiro processe o áudio, depois otimize o arquivo e só então libere o episódio. Crie a sequência com `queue.NewChain`. Cada etapa aguarda o sucesso da anterior. Confira a fila e a conexão usadas pela cadeia.

Projete cada etapa para tolerar repetição. Se o processamento terminar, mas o envio da próxima etapa falhar, o worker pode executar novamente a etapa que já havia terminado.

```go
func Publish(r *web.Request) *web.Response {
	podcast, err := r.PathInt("podcast")
	if err != nil {
		return web.Fail(err)
	}
	id := int64(podcast)

	_, err = queue.NewChain(
		jobs.ProcessPodcast{PodcastID: id},
		jobs.OptimizePodcast{PodcastID: id},
		jobs.ReleasePodcast{PodcastID: id},
	).Dispatch(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.Back()
}
```

```go
chain := queue.NewChain(jobs.ProcessPodcast{PodcastID: id})
if r.Bool("transcribe") {
	chain = chain.Then(jobs.TranscribePodcast{PodcastID: id})
}

_, err := chain.Then(jobs.ReleasePodcast{PodcastID: id}).Dispatch(r)
```

<a name="adding-jobs-to-the-chain"></a>
### Acrescentar etapas durante o trabalho

Talvez a inspeção do áudio revele a necessidade de transcrição. Use `PrependToChain` na tentativa atual para incluir uma tarefa logo depois da etapa em execução. `AppendToChain` coloca o trabalho no fim. Uma tarefa isolada também pode iniciar uma sequência dessa forma.

```go
func (j ProcessPodcast) Handle(ctx context.Context) error {
	// ...

	attempt := queue.AttemptOf(ctx)
	attempt.PrependToChain(TranscribePodcast{PodcastID: j.PodcastID})
	attempt.AppendToChain(NotifyHosts{PodcastID: j.PodcastID})

	return nil
}
```

<a name="chain-failures"></a>
### Quando uma etapa da cadeia falha

Uma falha definitiva interrompe as etapas seguintes. Registre um callback `Catch` para guardar o motivo no cadastro do episódio. O callback é um tipo que o worker precisa reconhecer. Inclua-o em `jobs.All`. Se você repetir a tarefa que falhou e ela terminar com sucesso, a sequência pode seguir.

```go
type PodcastFailed struct {
	PodcastID int64
}

func (c PodcastFailed) Catch(ctx context.Context, batch *queue.Batch, err error) error {
	_, updateErr := db.Table("podcasts").Where("id", "=", c.PodcastID).
		Update(ctx, db.Values{"failure": err.Error()})

	return updateErr
}
```

```go
_, err := queue.NewChain(jobs.ProcessPodcast{PodcastID: id}, jobs.OptimizePodcast{PodcastID: id}).
	Catch(jobs.PodcastFailed{PodcastID: id}).
	Dispatch(r)
```

<a name="job-batches"></a>
## Processar um lote de jobs

Divida um arquivo de 300 contatos em três trabalhos de 100 linhas. `queue.NewBatch` permite que os workers processem essas partes em paralelo e acompanhem o avanço do conjunto. Guarde o `BatchID` retornado pelo envio para exibir o progresso na tela da importação.

```go
func Start(r *web.Request) *web.Response {
	id, err := r.PathInt("import")
	if err != nil {
		return web.Fail(err)
	}
	importID := int64(id)

	batchID, err := queue.NewBatch(
		jobs.ImportCsv{ImportID: importID, From: 1, To: 100},
		jobs.ImportCsv{ImportID: importID, From: 101, To: 200},
		jobs.ImportCsv{ImportID: importID, From: 201, To: 300},
	).
		Name("Import CSV").
		Then(jobs.ImportFinished{ImportID: importID}).
		Catch(jobs.ImportFinished{ImportID: importID}).
		Dispatch(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.Redirect(fmt.Sprintf("/imports/%d/batches/%s", importID, batchID))
}
```

<a name="batch-callbacks"></a>
### Reações ao andamento do lote

`Then` executa quando todos os trabalhos têm sucesso. `Catch` reage à primeira falha definitiva. `Finally` acompanha a conclusão do processamento, inclusive dos itens que falharam ou foram pulados. Cada callback recebe os contadores do momento em que é chamado. Registre os tipos dos callbacks em `jobs.All`.

```go
type ImportFinished struct {
	ImportID int64
}

func (c ImportFinished) Then(ctx context.Context, batch *queue.Batch) error {
	_, err := db.Table("imports").Where("id", "=", c.ImportID).Update(ctx, db.Values{"completed": true})

	return err
}

func (c ImportFinished) Catch(ctx context.Context, batch *queue.Batch, err error) error {
	_, updateErr := db.Table("imports").Where("id", "=", c.ImportID).Update(ctx, db.Values{"failure": err.Error()})

	return updateErr
}
```

<a name="chains-and-batches"></a>
### Combinar cadeias e lotes

Cada podcast pode ter uma sequência de processamento e envio de avisos. Coloque essas sequências em um lote para permitir que episódios diferentes avancem em paralelo. Também é possível inserir um lote em uma cadeia, fazendo a próxima etapa esperar pelo processamento do grupo.

```go
_, err := queue.NewBatch(
	queue.NewChain(jobs.ReleasePodcast{PodcastID: 1}, jobs.SendReleaseNotification{PodcastID: 1}),
	queue.NewChain(jobs.ReleasePodcast{PodcastID: 2}, jobs.SendReleaseNotification{PodcastID: 2}),
).Then(jobs.ReleaseFinished{}).Dispatch(r)
```

```go
_, err := queue.NewChain(
	jobs.FlushPodcastCache{},
	queue.NewBatch(jobs.ReleasePodcast{PodcastID: 1}, jobs.ReleasePodcast{PodcastID: 2}),
	queue.NewBatch(jobs.SendReleaseNotification{PodcastID: 1}, jobs.SendReleaseNotification{PodcastID: 2}),
).Dispatch(r)
```

<a name="adding-jobs-and-cancelling-batches"></a>
### Aumentar ou cancelar um lote

Em uma importação grande, o primeiro job pode dividir o arquivo e acrescentar os demais trabalhos ao próprio lote. A conclusão passa a considerar essas tarefas adicionais. Para interromper a sequência, use `CancelBatch` na tentativa ou `queue.CancelBatch` com o identificador. Não conte com a execução de tarefas ainda pendentes depois do cancelamento.

```go
func (j SplitImport) Handle(ctx context.Context) error {
	var total int64
	if err := db.Table("imports").Where("id", "=", j.ImportID).Value(ctx, "total_rows", &total); err != nil {
		return err
	}

	attempt := queue.AttemptOf(ctx)
	for from := int64(1); from <= total; from += 100 {
		attempt.AddToBatch(ImportCsv{ImportID: j.ImportID, From: from, To: from + 99})
	}

	return nil
}
```

<a name="inspecting-batches"></a>
### Consultar o progresso

Busque o lote com `queue.FindBatch` e trate o caso em que ele não existe. A estrutura aceita JSON e expõe os totais e os estados de conclusão e cancelamento. Use `Progress` para obter uma porcentagem entre zero e cem. A barra de progresso deve distinguir a conclusão com falhas do sucesso total.

```go
func Show(r *web.Request) *web.Response {
	batch, ok, err := queue.FindBatch(r, queue.BatchID(r.PathValue("batch")))
	switch {
	case err != nil:
		return web.Fail(err)
	case !ok:
		return web.Abort(http.StatusNotFound)
	}

	return web.JSON(batch)
}
```

<a name="batch-failures"></a>
### Preservar resultados parciais

Por padrão, a primeira falha definitiva cancela o lote e os jobs ainda pendentes são pulados. Em uma planilha, talvez seja melhor importar as linhas válidas e tratar as demais depois. `AllowFailures` permite essa estratégia.

O primeiro erro ainda dispara `Catch`. `Then` depende do sucesso de todos, inclusive após novas tentativas. `queue:retry-batch` recupera as falhas de um lote que permitiu continuar. Um lote já cancelado não pode ser retomado dessa maneira.

```go
_, err := queue.NewBatch(
	jobs.ImportCsv{ImportID: importID, From: 1, To: 100},
	jobs.ImportCsv{ImportID: importID, From: 101, To: 200},
).
	AllowFailures().
	Catch(jobs.ImportFinished{ImportID: importID}).
	Dispatch(r)
```

```shell
go run . queue:retry-batch 01a1cd68-56b9-78a0-97cb-35ffb6a41b05
```

<a name="pruning-batches"></a>
### Limpeza do histórico de lotes

`queue:prune-batches` remove por padrão lotes concluídos há mais de 24 horas. Ajuste `--hours` ao tempo que sua tela precisa consultar esse progresso. As opções `--unfinished` e `--cancelled` tratam estados específicos. Antes de remover um lote incompleto, confirme que nenhuma etapa futura depende de seus callbacks.

```go
func Schedule(ctx context.Context, s *schedule.Schedule) {
	s.Command("queue:prune-batches --hours=48").Daily()
}
```

<a name="running-the-worker"></a>
## Iniciar o worker

Execute `go run . queue:work` e acompanhe o nome e o resultado dos jobs. O processo permanece ativo aguardando trabalho. Em desenvolvimento, confira os processos já iniciados por `npm run dev` antes de abrir outro worker para a mesma fila.

```shell
go run . queue:work
```

```text
◆ jobs.ProcessPodcast  412.4ms
▲ jobs.SendInvoice retrying  18.2ms
  the payment service timed out
```

<a name="worker-options"></a>
### Prioridade e concorrência

A ordem em `--queue=high,default` faz a fila comum esperar enquanto houver tarefas urgentes disponíveis. Monitore o tempo de espera das duas filas. `--concurrency` aumenta o número de execuções simultâneas. O padrão é uma. `--sleep` controla a pausa ociosa, inicialmente de três segundos.

Use `--max-jobs` e `--max-time` para limitar a vida do processo. `--stop-when-empty` é útil para esvaziar uma fila em um ambiente de teste e encerrar.

```shell
go run . queue:work reports
go run . queue:work --queue=high,default
```

<a name="running-workers-in-production"></a>
### Operar em produção

Utilize um gerenciador de processos para iniciar o worker e recuperá-lo se ele terminar. Ao receber SIGTERM, o worker para de buscar tarefas e aguarda os trabalhos ativos. O prazo de encerramento do gerenciador deve dar tempo para que esses jobs terminem. Dimensione a concorrência considerando banco, memória e limites dos serviços externos.

```ini
# /etc/systemd/system/app-worker.service
[Unit]
Description=Queue worker
After=network.target

[Service]
WorkingDirectory=/srv/app
ExecStart=/srv/app/app queue:work --concurrency=4
Restart=always
KillSignal=SIGTERM
TimeoutStopSec=150

[Install]
WantedBy=multi-user.target
```

<a name="restarting-workers"></a>
### Atualizar o código dos workers

Um worker mantém o código que carregou na partida. Depois de publicar uma versão, use `queue:restart` para solicitar o encerramento após as tarefas em andamento. O gerenciador inicia os processos com a nova versão. Esse pedido passa pelo cache, que precisa estar acessível a todos os workers.

```shell
go run . queue:restart
```

<a name="pausing-queues"></a>
### Pausar o consumo

Durante manutenção, use `queue:pause` para interromper a retirada de jobs em uma fila escolhida. Os que já começaram podem terminar. Use `queue:continue` para retomar. A opção `--all` amplia a operação a todas as filas. As pausas também usam o cache compartilhado.

```shell
go run . queue:pause database:emails
go run . queue:pause emails
```

```shell
go run . queue:continue database:emails
```

<a name="counting-jobs"></a>
### Quantos trabalhos ainda faltam?

`Sizes` distingue jobs disponíveis, atrasados e reservados. Um número alto de tarefas atrasadas pode refletir o agendamento normal. O crescimento contínuo de `Pending` merece investigação. Antes de exibir zero em um painel, confirme `ok`, pois alguns drivers não fornecem a contagem.

```go
sizes, ok, err := queue.From(ctx).Sizes(ctx, "database", "emails")
if err != nil {
	return err
}
if ok && sizes.Pending > 1000 {
	slog.WarnContext(ctx, "the emails queue is backing up", "pending", sizes.Pending, "running", sizes.Reserved)
}
```

<a name="failed-jobs"></a>
## Investigar trabalhos com falha

Comece com `queue:failed`. Analise o motivo e confirme se é seguro repetir a operação. `queue:retry` devolve o job à fila original com novas tentativas. Prefira começar por um identificador conhecido antes de considerar a repetição de todas as falhas.

`queue:forget` remove um registro de falha. `queue:flush` limpa o histórico e aceita um corte por horas. `queue:clear` tem outro efeito importante. Ele remove trabalhos que ainda aguardam execução. Confira sempre a fila e a conexão escolhidas.

```shell
go run . queue:failed
```

```shell
go run . queue:retry 01a1cd68-56b9-7d71-b378-e1ee2d238aa1
go run . queue:retry all
```

```shell
go run . queue:forget 01a1cd68-56b9-7d71-b378-e1ee2d238aa1
go run . queue:flush --hours=48
```

```shell
go run . queue:clear database --queue=emails
```

<a name="queue-events"></a>
### Observar tentativas e erros definitivos

`queue.JobProcessed` informa resultado e duração de cada execução. `queue.JobFailed` identifica uma falha definitiva. Os dois permitem relacionar identificador, nome, conexão, fila e número da tentativa. Em `JobFailed`, examine `Err` para distinguir prazo esgotado, modelo ausente, panic e limite de chamadas.

```go
func ReportFailedJob(ctx context.Context, e queue.JobFailed) error {
	slog.ErrorContext(ctx, "A job failed for good.", "job", e.Job.Name, "id", e.Job.ID, "error", e.Err)

	return nil
}
```

<a name="writing-a-driver"></a>
## Implementar outro driver

Implemente `queue.Driver` para inserir e reservar trabalhos. A reserva deve atender a `queue.Reserved`. O worker continua cuidando das tentativas e prazos. Adicione a nova conexão à configuração ou ao registro de um pacote. Use `queuetest.TestDriver` contra uma instância isolada do serviço para validar o comportamento esperado.

```go
func (p *Package) Register(app *laravel.Registrar) error {
	app.QueueConnection("beanstalkd", queue.Connection{
		Driver: beanstalkd.New(app.Env().String("BEANSTALKD_HOST", "127.0.0.1:11300")),
		Queue:  "default",
	})

	return nil
}
```

```go
func TestTheDriverKeepsTheContract(t *testing.T) {
	queuetest.TestDriver(t, beanstalkd.New("127.0.0.1:11300"))
}
```

<a name="testing"></a>
## Separar os testes

Uma pergunta é se o handler enviou o trabalho correto. Outra é se o job processa corretamente o arquivo. Teste cada uma isoladamente e reserve um cenário para o worker real. Por padrão, os testes usam a conexão síncrona. `laraveltest.Queue` permite escolher outra.

<a name="faking-the-queue"></a>
### Simular a fila

`queuetest.New` registra os disparos sem executar os trabalhos. Confira tipo, dados, conexão, fila e atraso. Teste também entradas inválidas que não devem criar jobs. Com `Only` ou `Except`, escolha quais tipos serão simulados e deixe os demais seguirem o fluxo normal.

```go
package feature_test

import (
	"net/url"
	"testing"

	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/queuetest"

	"app/jobs"
	"app/models"
	"app/tests"
)

func TestUploadingAPodcastQueuesItForProcessing(t *testing.T) {
	client := tests.New(t)
	queued := queuetest.New(client)

	client.Post("/podcasts", url.Values{"title": {"Episode 1"}}).AssertRedirect("/podcasts")

	podcast, err := model.Query[models.Podcast]().Where("title", "=", "Episode 1").First(client.Context())
	if err != nil {
		t.Fatal(err)
	}

	queued.AssertPushedTimes[jobs.ProcessPodcast](1)
	queued.AssertPushed(func(job queuetest.Job[jobs.ProcessPodcast]) bool {
		return job.Job.PodcastID == podcast.ID
	})
}
```

<a name="testing-a-job"></a>
### Verificar uma tentativa

Execute `client.Attempt` com o job e confira se a tentativa terminou, foi adiada, removida ou falhou. Quando a lógica depender do número da execução, use `queuetest.Number`. Uma tentativa isolada não percorre a política inteira de repetição nem chama automaticamente o método `Failed`.

```go
func TestUploadingPodcastsAreReleased(t *testing.T) {
	client := tests.New(t)
	podcast := models.Podcast{Title: "Episode 1"}
	if err := model.Create(client.Context(), &podcast); err != nil {
		t.Fatal(err)
	}

	client.Attempt(jobs.ProcessPodcast{PodcastID: podcast.ID}).
		AssertReleasedAfter(30 * time.Second)
}
```

```go
client := tests.New(t)
services.From(client.Context()).Billing = fakeBilling

client.Attempt(jobs.ChargeInvoice{InvoiceID: 42}).AssertSucceeded()
```

<a name="testing-chains-and-batches"></a>
### Testar a composição de tarefas

`AssertChained` verifica os tipos da cadeia na ordem esperada. `AssertBatched` permite conferir o agrupamento. Inspecione os dados das tarefas e os callbacks quando a ordem das ações for importante. Em uma tentativa configurada com `queuetest.InBatch`, verifique se o job acrescentou etapas ou solicitou cancelamento.

```go
queued.AssertChained[jobs.ProcessPodcast](jobs.OptimizePodcast{}, jobs.ReleasePodcast{})
```

```go
queued.AssertBatched(func(batch queue.Batched) bool {
	return batch.Name == "Import CSV" && len(batch.Jobs) == 3
})
```

<a name="testing-the-worker"></a>
### Testar o fluxo completo

Aplique as migrações em um banco exclusivo para testes e use `laraveltest.Queue` para apontar para a conexão de banco. Dispare o job e confirme que ele ficou pendente. Execute então o worker até esvaziar a fila e confira o efeito persistido no registro do podcast.

```go
func TestImportedPodcastsAreProcessed(t *testing.T) {
	client := tests.New(t, laraveltest.Queue("database"))

	if _, err := queue.Dispatch(client.Context(), jobs.ProcessPodcast{PodcastID: 42}); err != nil {
		t.Fatal(err)
	}

	client.Command("queue:work --stop-when-empty").AssertSuccessful()
	client.AssertDatabaseCount("jobs", 0)
}
```
