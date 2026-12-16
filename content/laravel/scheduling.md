<a name="introduction"></a>
## Trabalho que começa pelo relógio

Uma equipe pode precisar de um resumo toda sexta-feira e de uma limpeza toda madrugada. O agendador permite descrever as duas tarefas junto do código da aplicação. No servidor, uma única entrada de cron chama o agendador a cada minuto para descobrir quais tarefas chegaram ao horário.

<a name="defining-schedules"></a>
## Definir a agenda

No projeto inicial, `commands/schedule.go` contém a função `Schedule`, registrada por `Options.Schedule`. A função recebe o contexto da aplicação e pode consultar a configuração. Use `Call` para cadastrar uma função pequena. Dê um nome claro à tarefa para reconhecê-la na listagem e nos registros de erro.

```go
package commands

import (
	"context"

	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/schedule"
)

func Schedule(ctx context.Context, s *schedule.Schedule) {
	s.Call("prune-recent-users", func(ctx context.Context) error {
		_, err := db.Table("recent_users").Delete(ctx)

		return err
	}).Daily()
}
```

<a name="scheduling-commands-and-programs"></a>
### Comandos do projeto e programas externos

`Command` executa um comando da aplicação em outro processo. Escreva a parte da linha que viria depois de `go run .`. `Exec` inicia um programa externo com argumentos separados. Quando a tarefa depender da expansão de caminhos ou de um encadeamento de programas, use `Shell` com uma expressão controlada pela aplicação. Caminhos relativos partem da raiz do projeto.

```go
s.Command("emails:send Taylor --force").DailyAt("08:00")
```

```go
s.Command("backup:run --disk", config.From(ctx).Filesystems.Default).Daily()
s.Exec("node", "scripts/report.js").Hourly()
```

```go
s.Shell("node scripts/report.js | gzip > storage/report.gz").Daily()
```

<a name="scheduling-queued-jobs"></a>
### Agendar um job

Um relatório demorado pode manter o processo do agendador ocupado e ser interrompido durante uma publicação. Use `Job` para colocar o trabalho na fila quando chegar o horário. Registre o tipo em `jobs.All` e mantenha um worker disponível para executar a tarefa.

```go
s.Job(jobs.SendWeeklyDigest{}).WeeklyOn(time.Monday, "08:00")
```

<a name="running-the-scheduler"></a>
## Executar no servidor

Configure o cron para chamar `schedule:run` a cada minuto usando o binário publicado. O comando inicia as tarefas daquele minuto e aguarda o término. Tarefas do mesmo horário podem executar em paralelo. O agendador não recupera automaticamente minutos perdidos enquanto o servidor esteve desligado. Planeje uma conferência para rotinas críticas.

```cron
* * * * * cd /path/to/your-app && ./app schedule:run >> /dev/null 2>&1
```

<a name="running-the-scheduler-locally"></a>
### Executar na máquina de desenvolvimento

`schedule:work` mantém o agendador ativo no terminal e mostra a saída. O projeto inicial já o inicia com `npm run dev` e reinicia os processos quando o código muda. Confira se já há uma instância ativa antes de abrir outro terminal para a mesma rotina.

```shell
go run . schedule:work
```

<a name="listing-tasks"></a>
### Consultar horários

Execute `schedule:list` para ver as tarefas e os próximos horários. Com `-v`, confira a linha completa de cada comando. A opção `--json` facilita uma verificação automatizada. Revise essa lista depois de alterar uma frequência ou um fuso horário.

```shell
go run . schedule:list
```

<a name="frequencies-and-constraints"></a>
## Escolher a frequência

Sem outra indicação, uma tarefa roda a cada minuto. Use `EveryFiveMinutes` para intervalos curtos, `HourlyAt` para um minuto específico da hora, `DailyAt` para um horário diário e `WeeklyOn` para escolher o dia da semana. `MonthlyOn` e `LastDayOfMonth` atendem a fechamentos mensais. Há também opções trimestrais e anuais.

Restrinja os dias com `Weekdays`, `Weekends` ou `Days`. Ajuste a hora com `At`. Para calendários próprios, `Cron` aceita uma expressão de cinco campos. Traduza a regra para uma frase simples e confira o próximo horário na listagem.

```go
s.Command("reports:generate").Weekly().Mondays().At("13:00")
```

<a name="additional-constraints"></a>
### Restringir o horário e o ambiente

`Between` limita a execução a uma faixa e `UnlessBetween` exclui essa faixa. Os extremos são incluídos e a janela pode atravessar a meia-noite. Com `Environments`, escolha onde a tarefa deve rodar segundo `APP_ENV`.

Use `When` para exigir uma condição e `Skip` para indicar quando pular a execução. Por exemplo, uma empresa pode evitar o envio de um relatório no feriado. Um erro na verificação sinaliza falha da tarefa.

```go
s.Command("emails:send").Hourly().Between("08:00", "17:00")
```

```go
s.Command("emails:send").Daily().Environments("staging", "production")
```

```go
s.Command("emails:send").Daily().Skip(func(ctx context.Context) (bool, error) {
	_, month, day := date.Now(ctx).Date()

	return month == time.December && day == 25, nil
})
```

<a name="timezones"></a>
### Atenção ao fuso horário

O agendador usa UTC quando você não define outro fuso. Se o requisito for enviar às oito da manhã no horário de São Paulo, configure `America/Sao_Paulo` com `Timezone`. Em regiões com horário de verão, certos horários locais podem desaparecer ou se repetir. Para operações que exigem uma única execução, teste essas transições.

```go
s.Command("reports:send").Timezone("America/Chicago").DailyAt("08:00")
```

<a name="preventing-overlap"></a>
## Evitar duas execuções sobrepostas

Uma importação que demora oito minutos pode continuar ativa quando chega a próxima chamada. `WithoutOverlapping` mantém uma trava no cache e pula a nova execução enquanto a anterior trabalha. Os processos precisam compartilhar o mesmo armazenamento. Configure `UseCache` se o cache padrão for apenas local.

A trava de recuperação dura 24 horas por padrão. Ajuste `WithoutOverlappingFor` para um período superior ao maior tempo esperado da tarefa. Use `schedule:clear-cache` com cautela depois de uma queda, pois ele também libera travas de tarefas ainda ativas.

```go
s.Command("emails:send").EveryMinute().WithoutOverlapping()
```

```go
func Schedule(ctx context.Context, s *schedule.Schedule) {
	s.UseCache(cache.Named(ctx, "database"))

	s.Command("emails:send").EveryMinute().WithoutOverlapping()
}
```

```go
s.Call("prune-recent-users", pruneRecentUsers).EveryMinute().WithoutOverlappingFor(10 * time.Minute)
```

```shell
go run . schedule:clear-cache
```

<a name="running-on-one-runner"></a>
## Escolher apenas um servidor

Com três servidores chamando o agendador, um relatório pode ser enviado três vezes. `OnOneRunner` faz os processos coordenarem a escolha de um executor naquele minuto. Use um nome distinto quando houver várias versões da mesma tarefa. Se a duração puder atravessar o próximo minuto, combine com `WithoutOverlapping`.

```go
s.Command("reports:generate").Fridays().At("17:00").OnOneRunner()
```

```go
s.Job(jobs.SendDigest{Plan: "pro"}).Name("pro-digest").Daily().OnOneRunner()
s.Job(jobs.SendDigest{Plan: "free"}).Name("free-digest").Daily().OnOneRunner()
```

<a name="running-tasks-in-order"></a>
## Respeitar a ordem de etapas

As tarefas são iniciadas na ordem declarada, mas podem terminar em outra ordem. Marque uma tarefa com `Sequential` para que as próximas aguardem seu término. A marcação não faz essa tarefa esperar pelas anteriores que já começaram. Se duas ações precisam sempre executar juntas, reúna-as na mesma função ou comando.

```go
s.Command("reports:generate").Hourly()
s.Command("accounts:reconcile").Hourly().Sequential()
s.Command("statements:send").Hourly()
```

<a name="sub-minute-tasks"></a>
## Executar várias vezes dentro de um minuto

Para uma frequência como `EveryTenSeconds`, o processo iniciado pelo cron permanece ativo durante o restante do minuto. Se a repetição anterior continuar em andamento, a próxima é pulada. Mantenha a rotina curta ou despache um job. Use `OnOneRunner` quando houver vários servidores.

Ao publicar código novo, um processo antigo pode continuar até o minuto terminar. SIGTERM interrompe o início de novas repetições e permite concluir as tarefas já iniciadas.

```go
s.Command("orders:sync").EveryTenSeconds()
```

<a name="task-output"></a>
## Guardar a saída

A saída de um programa agendado é descartada por padrão. `SendOutputTo` substitui o arquivo de destino e `AppendOutputTo` acrescenta o texto ao final. Confira espaço disponível e rotação dos arquivos ao guardar registros recorrentes. Para uma função executada diretamente, escreva no log da aplicação.

```go
s.Command("emails:send").Daily().SendOutputTo("storage/logs/emails.log")
```

<a name="task-hooks"></a>
## Antes e depois de uma execução

Use `Before` para preparar a operação e `After` para observar o resultado. `OnSuccess` e `OnFailure` permitem reagir a resultados específicos. Examine em `schedule.Result` a duração, o erro, o código de saída e a saída capturada. Os callbacks executam na ordem de registro e uma falha em um deles não impede os seguintes.

```go
s.Command("emails:send").Daily().
	OnSuccess(func(ctx context.Context, result schedule.Result) error {
		slog.InfoContext(ctx, "Sent the emails.", "duration", result.Duration)

		return nil
	}).
	OnFailure(func(ctx context.Context, result schedule.Result) error {
		return notification.Send(ctx, notifications.TaskFailed{Task: result.Task.Name}, admin)
	})
```

<a name="events"></a>
## Acompanhar toda a agenda

Para observar todas as tarefas em um único ponto, registre listeners para `TaskStarting`, `TaskFinished`, `TaskSkipped` e `TaskFailed`. Ao investigar um relatório ausente, diferencie o caso em que uma condição pulou o envio de uma falha real durante o processamento.

```go
func ReportFailedTask(ctx context.Context, e schedule.TaskFailed) error {
	slog.ErrorContext(ctx, "A scheduled task failed.", "task", e.Result.Task.Name, "error", e.Result.Err)

	return nil
}
```

<a name="scheduling-from-packages"></a>
## Agendas de pacotes

Um pacote pode cadastrar suas próprias rotinas durante `Register` usando `app.Schedule`. As tarefas dele entram antes das rotinas da aplicação. Use nomes que identifiquem claramente a origem de cada tarefa no resultado de `schedule:list`.

```go
func (Package) Register(app *laravel.Registrar) error {
	app.Commands(&GenerateReport{})
	app.Schedule(func(ctx context.Context, s *schedule.Schedule) {
		s.Command("reports:generate").DailyAt("06:00")
	})

	return nil
}
```

<a name="ticks"></a>
## Ticks em cada servidor

Um contador temporário mantido em memória precisa ser gravado por cada processo que o mantém. Declare um tick em `Options.Ticks` com nome único, intervalo e função. A contagem do próximo intervalo começa quando a execução anterior termina. `Immediately` executa na partida, `Jitter` varia o intervalo para distribuir a carga e `RunOnShutdown` permite uma última gravação ao encerrar.

Ticks rodam dentro de `serve`. Um pacote pode registrá-los com `app.Ticks`. Em um teste, chame `client.Tick` explicitamente. Para uma tarefa única em toda a infraestrutura, use uma entrada no agendador.

```go
Ticks: []laravel.Tick{
	{Name: "flush-view-counts", Every: 10 * time.Second, Run: counts.Flush, RunOnShutdown: true},
},
```

```go
func TestFlushingSavesViewCounts(t *testing.T) {
	client := tests.New(t)

	if err := client.Tick("flush-view-counts"); err != nil {
		t.Fatal(err)
	}

	// Assert on what the tick saved...
}
```

<a name="testing"></a>
## Testar o calendário

Primeiro verifique a função, o comando ou o job isoladamente. Depois posicione o relógio de teste no momento esperado e execute `schedule:run`. Compare o minuto anterior e o minuto programado. Para repetições de poucos segundos, um relógio controlado em `testing/synctest` permite verificar vários instantes sem esperar pelo tempo real.

```go
package feature_test

import (
	"testing"
	"time"

	"github.com/laravel/go-framework/db"

	"app/tests"
)

func TestRecentUsersArePrunedAtMidnight(t *testing.T) {
	client := tests.New(t)

	if err := db.Table("recent_users").Insert(client.Context(), db.Values{"name": "Taylor"}); err != nil {
		t.Fatal(err)
	}

	client.TravelTo(time.Date(2026, 11, 19, 0, 0, 0, 0, time.UTC))
	client.Command("schedule:run").AssertSuccessful()

	client.AssertDatabaseCount("recent_users", 0)
}
```
