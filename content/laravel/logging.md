<a name="introduction"></a>
## Para que servem os logs?

Uma pessoa diz que o pedido não foi confirmado ontem à noite. Um bom log permite encontrar a tentativa, identificar a operação que falhou e saber como o servidor respondeu. No Laravel Go, você escreve os registros com o pacote padrão `log/slog`.

<a name="configuration"></a>
## Três decisões de configuração

`LOG_LEVEL` define a partir de qual gravidade registrar. `LOG_FORMAT` define a representação. `LOG_CHANNEL` escolhe o destino. Comece pelos padrões e ajuste o que precisa mudar no ambiente em que o processo roda.

```ini
LOG_CHANNEL=stderr,daily
LOG_LEVEL=info
LOG_DAILY_LEVEL=warning
```

<a name="log-levels"></a>
### Níveis de log

`debug` ajuda a acompanhar detalhes do desenvolvimento, inclusive consultas. `info` registra acontecimentos como uma compra concluída. `warning` indica um problema contornado pela aplicação. `error` sinaliza uma falha que exige investigação. O nível inicial `info` inclui os níveis mais graves e deixa o debug de fora.

<a name="formats"></a>
### Texto ou JSON?

O formato `text` organiza atributos em pares de chave e valor, fáceis de ler no terminal. `json` facilita o processamento por uma ferramenta que filtra os registros por campo. Escolha de acordo com quem vai ler a saída.

```text
time=2026-11-10T03:53:15.478Z level=INFO msg="GET /api/version 200" status=200 duration_ms=0.309 request_id=ab42b08da41e7b2ddd21a1bf552b06d7
```

```json
{"time":"2026-11-10T03:53:15.478Z","level":"INFO","msg":"GET /api/version 200","status":200,"duration_ms":0.309,"request_id":"ab42b08da41e7b2ddd21a1bf552b06d7"}
```

<a name="channels"></a>
### Canais de saída

O padrão é `stderr`, frequentemente coletado pelo gerenciador de processos. Você também pode usar `stdout` ou `daily`. Esse último grava um arquivo por dia em `storage/logs`. A retenção inicial é de 14 dias. `LOG_DAILY_DAYS=0` conserva todos os arquivos. Acompanhe o uso do disco ao escolher a retenção.

<a name="channel-levels-and-formats"></a>
### Uma configuração por canal

Em desenvolvimento, talvez você queira detalhes no terminal, mas só erros no arquivo diário. Configure vários destinos em `LOG_CHANNEL` e personalize cada um com variáveis como `LOG_DAILY_LEVEL` e `LOG_DAILY_FORMAT`. Sem ajuste próprio, o canal herda a configuração geral.

```ini
LOG_CHANNEL=stderr,daily
LOG_LEVEL=debug
LOG_DAILY_LEVEL=error
LOG_DAILY_FORMAT=json
```

<a name="writing-log-messages"></a>
## Como escrever uma mensagem

Use `slog.DebugContext`, `InfoContext`, `WarnContext` ou `ErrorContext`, conforme o caso. Em uma requisição passe `r` e em uma tarefa passe `ctx`. Uma frase curta deve indicar a ação. Os identificadores entram como campos.

```go
package orders

import (
	"log/slog"

	"github.com/laravel/go-framework/web"

	"app/store"
)

func Store(r *web.Request) *web.Response {
	order, err := store.PlaceOrder(r, r.Int("product"))
	if err != nil {
		return web.Fail(err)
	}

	slog.InfoContext(r, "Order placed.", "order", order.ID, "total", order.Total)

	return web.Created(order)
}
```

<a name="structured-fields"></a>
### Campos estruturados

Em vez de juntar tudo numa frase, coloque o número do pedido em um campo pesquisável. Assim uma consulta pode recuperar todos os registros daquela compra independentemente do texto. `slog.Group` permite reunir atributos da mesma entidade.

```go
// Every order makes a different message, so the messages can't be grouped.
slog.InfoContext(r, fmt.Sprintf("Order %d placed for %s.", order.ID, order.Email))

// One message, with the details in fields.
slog.InfoContext(r, "Order placed.", "order", order.ID, "email", order.Email)
```

```go
slog.InfoContext(r, "Order placed.",
	"order", order.ID,
	slog.Group("customer", "id", order.UserID, "email", order.Email),
)
```

<a name="adding-context"></a>
### Dados que acompanham várias mensagens

`slog.With` cria um logger com atributos comuns. Já `log.With` cria um contexto com valores que acompanham chamadas e jobs. Reaproveite o contexto devolvido. Dados privados não devem aparecer no log. Se um job precisa de um valor que não será registrado, conheça `log.WithHidden`.

```go
logger := slog.With("order", order.ID, "customer", order.UserID)

logger.InfoContext(ctx, "Payment authorized.")
logger.InfoContext(ctx, "Receipt sent.")
```

```go
return next(r.WithContext(log.With(r, "tenant", tenant)))
```

```text
level=INFO msg="Order placed." order=1042 request_id=ab42b08da41e7b2ddd21a1bf552b06d7 tenant=acme
```

<a name="request-ids"></a>
## ID da requisição

O campo `request_id` liga os registros da mesma visita. Use `r.ID()` no handler ou `web.RequestID(ctx)` em outra função. As versões de `slog` que recebem um contexto conseguem carregar o identificador. Assim várias visitas simultâneas continuam distinguíveis.

```text
level=INFO msg="Order placed." order=1042 request_id=ab42b08da41e7b2ddd21a1bf552b06d7
level=ERROR msg="sending the receipt for order 1042: connection refused" method=POST path=/orders request_id=ab42b08da41e7b2ddd21a1bf552b06d7
level=INFO msg="POST /orders 500" status=500 duration_ms=48.2 request_id=ab42b08da41e7b2ddd21a1bf552b06d7
```

<a name="command-context"></a>
### Comandos e tarefas

Fora da web, acompanhe o comando, a tarefa agendada ou a tentativa do job. Um processo como `queue:work` pode ficar ativo por muito tempo. Filtre pelo trabalho individual antes de concluir que o worker inteiro falhou.

```text
level=INFO msg="Generating the monthly report." command=reports:generate
level=ERROR msg="the invoice couldn't be sent" attempt=3 job=app/jobs.SendInvoice job_id=019a7c41-6f0e-7b2a-9d1e-3c5b8f2a4e60 tenant=acme
```

<a name="errors-and-panics"></a>
## Erros e panic

Um erro entregue a `web.Fail` já passa pelo mecanismo de relatório. Registrá-lo manualmente antes de encaminhá-lo pode duplicar a ocorrência. Para uma falha da qual a página conseguiu se recuperar, use `r.Report` ou `laravel.Report`. Em um panic, a pilha de chamadas ajuda a localizar o ponto de interrupção.

<a name="the-request-log"></a>
## O registro de cada acesso

Ao concluir a requisição, o Laravel escreve uma linha de nível info com dados como método, caminho, status e duração. Um status 200 com duração alta também merece atenção. Ao elevar `LOG_LEVEL` para warning, essas linhas de rotina deixam de aparecer.

```text
level=INFO msg="GET /users/7 200" status=200 duration_ms=1.482 request_id=3f9c2a6e5b1d4c7f8a0e9d2b6c4f1a3e
```

```text
GET     /users/7  200  1.5ms
```

<a name="sending-logs-elsewhere"></a>
## Como encaminhar os registros

Quando os canais padrão não bastarem, configure `LogHandler` para integrar outro destino por meio de `slog.Handler`. Defina se o registro deve continuar chegando ao destino original. Um teste simples consiste em enviar um evento com um identificador conhecido e procurá-lo nos dois sistemas.

```go
package bootstrap

import (
	"log/slog"
	"os"

	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/web"
)

func Options() laravel.Options {
	handler := slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{Level: slog.LevelInfo})

	return laravel.Options{
		Logger: slog.New(web.LogHandler(handler)),

		// ...
	}
}
```

<a name="sentry"></a>
### Integração com Sentry

O exemplo conecta o Sentry ao tratamento de logs. Configure o destino em `SENTRY_DSN` e separe os atributos que ajudam no diagnóstico de qualquer dado privado. Para receber apenas as falhas reportadas pela aplicação, considere usar o hook `Errors.Report` em vez de encaminhar todas as linhas.

```shell
go get github.com/getsentry/sentry-go github.com/getsentry/sentry-go/slog
```

```go
package bootstrap

import (
	"context"
	"log/slog"
	"time"

	"github.com/getsentry/sentry-go"
	sentryslog "github.com/getsentry/sentry-go/slog"

	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/web"
)

func Options() laravel.Options {
	return laravel.Options{
		LogHandler: errorTracking,

		// ...
	}
}

// errorTracking starts Sentry, and sends the application's errors to it.
func errorTracking(next slog.Handler, env *config.Env) (slog.Handler, error) {
	transport := sentry.NewHTTPSyncTransport()
	transport.Timeout = 3 * time.Second

	err := sentry.Init(sentry.ClientOptions{
		Dsn:         env.String("SENTRY_DSN", ""),
		Environment: env.String("APP_ENV", "production"),
		Transport:   transport,
	})
	if err != nil {
		return nil, err
	}

	errors := sentryslog.Option{LogLevel: []slog.Level{slog.LevelError}}.NewSentryHandler(context.Background())

	return slog.NewMultiHandler(next, web.LogHandler(errors)), nil
}
```

```go
package bootstrap

import (
	"context"

	"github.com/getsentry/sentry-go"

	"github.com/laravel/go-framework/log"
	"github.com/laravel/go-framework/web"
)

func reportError(ctx context.Context, err error) {
	sentry.WithScope(func(scope *sentry.Scope) {
		if id := web.RequestID(ctx); id != "" {
			scope.SetTag("request_id", id)
		}
		for _, attr := range log.Attrs(ctx) {
			scope.SetTag(attr.Key, attr.Value.String())
		}

		sentry.CaptureException(err)
	})
}
```

<a name="testing"></a>
## Logs em testes

Uma aplicação criada por `laraveltest.New` mantém os registros associados ao teste. Veja a saída detalhada com `go test -v`. Ao usar testes paralelos, evite mudar o logger global de forma que uma execução interfira na outra.

```go
package feature_test

import (
	"bytes"
	"log/slog"
	"strings"
	"testing"

	"github.com/laravel/go-framework/web"

	"app/tests"
)

func TestPlacingAnOrderIsLogged(t *testing.T) {
	var logs bytes.Buffer

	previous := slog.Default()
	slog.SetDefault(slog.New(web.LogHandler(slog.NewTextHandler(&logs, nil))))
	t.Cleanup(func() { slog.SetDefault(previous) })

	tests.New(t).Post("/orders", nil).AssertCreated()

	if !strings.Contains(logs.String(), `msg="Order placed."`) {
		t.Errorf("the order wasn't logged:\n%s", logs.String())
	}
}
```
