<a name="introduction"></a>
## Onde a página perdeu tempo?

O log informa que o pedido levou dois segundos. Um trace ajuda a descobrir quanto desse tempo foi gasto no banco, no cache ou em outro serviço. Cada operação acompanhada é um span, com começo e fim. Vários spans relacionados mostram o caminho da mesma ação.

<a name="exporting-traces"></a>
## Como exportar traces

O Laravel envia dados pelo protocolo OTLP do OpenTelemetry. Dê um nome reconhecível ao serviço em `OTEL_SERVICE_NAME`. Com `OTEL_EXPORTER_OTLP_ENDPOINT`, o framework acrescenta `/v1/traces` ao endereço base. Para indicar a URL completa, use `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`. Os headers de autenticação ficam nas opções de exportação. `OTEL_SDK_DISABLED=true` interrompe o envio.

```ini
OTEL_SERVICE_NAME=storefront
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
```

```shell
docker run --rm -p 4318:4318 -p 16686:16686 jaegertracing/jaeger
```

<a name="sentry"></a>
### Destino Sentry

Copie do painel do projeto o endpoint OTLP e os headers da integração. Substitua os valores ilustrativos pelas configurações do ambiente e faça uma requisição de teste. Procure o trace pelo nome do serviço.

```ini
OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=https://o123456.ingest.us.sentry.io/api/7891011/integration/otlp/v1/traces
OTEL_EXPORTER_OTLP_TRACES_HEADERS="x-sentry-auth=sentry sentry_key=your-public-key"
```

<a name="sampling"></a>
### Sampling, a seleção de uma amostra

O padrão exporta todos os traces. Em um aplicativo movimentado, guardar tudo pode custar caro. O exemplo define uma amostragem de 10% para novas decisões e respeita a decisão recebida do serviço anterior. Em eventos raros, uma amostra pequena pode esconder o caso que você quer examinar.

```ini
OTEL_TRACES_SAMPLER=parentbased_traceidratio
OTEL_TRACES_SAMPLER_ARG=0.1
```

<a name="whats-traced"></a>
## Quais operações aparecem

Entre as operações acompanhadas estão rotas HTTP, comandos, workflows, consultas, cache e envio de mensagens. Um nome como `GET /users/{user}` agrupa acessos ao mesmo padrão sem criar uma categoria por usuário. Continue passando `r` ou `ctx` para que o framework saiba a qual operação associar cada chamada.

<a name="your-own-spans"></a>
## Como criar spans da sua aplicação

Uma etapa de negócio pode estar lenta mesmo com consultas rápidas. Use `tracing.Start` para marcar, por exemplo, o cálculo do preço final. Reutilize o contexto devolvido nas chamadas internas e finalize o span no fim da função. Atributos ajudam a comparar execuções. Marque falhas com o status apropriado.

```go
package digest

import (
	"context"

	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/tracing"
	"go.opentelemetry.io/otel/attribute"

	"app/models"
)

func PopularPosts(ctx context.Context, user models.User) ([]models.Post, error) {
	ctx, span := tracing.Start(ctx, "PopularPosts", attribute.Int64("user.id", user.ID))
	defer span.End()

	return model.Query[models.Post]().
		Where("user_id", "=", user.ID).
		Where("votes", ">", 100).
		OrderByDesc("votes").
		Limit(5).
		Get(ctx)
}
```

<a name="spans-in-long-running-commands"></a>
### Processos de longa duração

Um comando que monitora dados por horas não precisa criar um único span gigantesco. Inicie uma medição por ciclo de atualização. Assim você consegue comparar a consulta das nove horas com a das dez e identificar quando o comportamento mudou.

```go
package commands

import (
	"context"
	"time"

	"github.com/laravel/go-framework/console"
	"github.com/laravel/go-framework/tracing"
)

func (*WatchFeeds) LongRunning() bool { return true }

func (*WatchFeeds) Run(ctx context.Context, c *console.Console) error {
	ticker := time.NewTicker(5 * time.Minute)
	defer ticker.Stop()

	for {
		if err := refresh(ctx); err != nil {
			return err
		}

		select {
		case <-ctx.Done():
			return nil
		case <-ticker.C:
		}
	}
}

func refresh(ctx context.Context) error {
	ctx, span := tracing.Start(ctx, "feeds:refresh")
	defer span.End()

	return refreshFeeds(ctx)
}
```

<a name="traces-across-services"></a>
## Vários serviços na mesma requisição

O header `traceparent` permite a outro serviço continuar o trace iniciado pelo primeiro. Ao repassar o contexto na chamada HTTP, você pode ver a operação remota como parte do mesmo caminho. Isso ajuda a separar tempo de rede e tempo de execução em cada serviço.

<a name="exporting-another-way"></a>
## Um exportador próprio

Se o destino exigir outro exportador, configure um `TracerProvider` do SDK do OpenTelemetry em `main.go` e entregue-o ao framework. Como esse código roda antes de o Laravel ler o `.env`, passe as variáveis diretamente ao processo ou configure os recursos no próprio SDK. Manter a criação fora de `bootstrap/app.go` também evita exportações inesperadas nos testes.

```shell
go get go.opentelemetry.io/otel/sdk go.opentelemetry.io/otel/exporters/stdout/stdouttrace
```

```go
package main

import (
	"log"

	laravel "github.com/laravel/go-framework"
	"go.opentelemetry.io/otel/exporters/stdout/stdouttrace"
	sdktrace "go.opentelemetry.io/otel/sdk/trace"

	"app/bootstrap"
)

func main() {
	options := bootstrap.Options()

	exporter, err := stdouttrace.New(stdouttrace.WithPrettyPrint())
	if err != nil {
		log.Fatal(err)
	}
	options.TracerProvider = sdktrace.NewTracerProvider(sdktrace.WithBatcher(exporter))

	laravel.Run(options)
}
```
