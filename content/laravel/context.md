<a name="introduction"></a>
## Passe o contexto junto com o trabalho

Um handler pede um livro ao banco e depois consulta outro serviço. Se a pessoa fechar a página, talvez já não faça sentido continuar esperando. Um `context.Context` permite comunicar esse cancelamento às operações envolvidas. No Laravel Go, a própria requisição implementa essa interface. Por isso o exemplo passa `r` diretamente à consulta.

```go
package users

import (
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(user)
}
```

<a name="what-the-context-carries"></a>
## O que acompanha uma operação

O contexto indica a qual aplicação o trabalho pertence, quando deve parar e quais informações precisam acompanhar a operação inteira. Os dados específicos do pedido continuam na requisição. Essa diferença orienta o que sua função deve receber.

<a name="the-application"></a>
### Como acessar a aplicação

`config.From(ctx)` lê as opções e `services.From(ctx)` obtém os serviços. Consultas executadas com o contexto de uma transação usam aquela transação. A autenticação recupera o usuário durante a requisição. Filas, cache, e-mail e o registro de erros também encontram a aplicação por esse caminho. No exemplo, o mesmo cálculo de caminho de uma fatura serve para um handler e para um job.

```go
package invoices

import (
	"context"

	"github.com/laravel/go-framework/config"
)

func Path(ctx context.Context, number string) string {
	return config.From(ctx).App.StoragePath("app", "invoices", number+".pdf")
}
```

<a name="the-context-of-each-entry-point"></a>
### Quem fornece o contexto?

No handler e no middleware, use `r`. O listener recebe o contexto de quem disparou o evento. Um worker cria um contexto por tentativa do job. Comandos, agendador e seeders fornecem o contexto da execução. Hooks de models usam o da gravação. Nos testes, use `client.Context()`.

Um job não herda automaticamente uma sessão autenticada. Quando a identidade importa, passe os dados necessários. Um contexto vazio, como `context.Background()`, não contém a aplicação e pode provocar panic nas funções do framework.

<a name="the-requests-id"></a>
### Como seguir uma requisição nos logs

`web.RequestID(ctx)` identifica uma visita específica. Use as funções com contexto do `slog` para associar as mensagens à mesma operação. Para trabalhar com um filtro enviado pela pessoa, leia-o no handler e passe o valor como argumento. O ID é compartilhado pela operação toda, o filtro pertence à consulta que precisa dele.

```go
slog.InfoContext(ctx, "Order placed.", "order", order.ID)
```

<a name="values-for-log-lines-and-jobs"></a>
### Dados comuns aos logs e aos jobs

Imagine um aplicativo que atende várias empresas. `log.With` cria outro contexto com o identificador da empresa. Passe esse novo contexto adiante. Repetir a mesma chave substitui seu valor. As mensagens de log, os erros reportados e os jobs disparados com ele podem ser relacionados à mesma empresa.

```go
package tenants

import (
	"strings"

	"github.com/laravel/go-framework/log"
	"github.com/laravel/go-framework/web"
)

// Identify adds the tenant that the request's subdomain names to its log lines.
func Identify(r *web.Request, next web.Next) *web.Response {
	// acme.example.com is the acme tenant...
	tenant, _, _ := strings.Cut(r.Host, ".")

	return next(r.WithContext(log.With(r, "tenant", tenant)))
}
```

```go
if tenant, ok := log.Value(ctx, "tenant"); ok {
	slog.InfoContext(ctx, "Tenant found.", "slug", tenant.String())
}
```

<a name="hidden-values"></a>
### Valores que não devem aparecer nos logs

`log.WithHidden` permite levar ao job um valor que não deve sair nas linhas de log. Os valores chegam como JSON. Ao chamar `log.Hidden`, use o tipo compatível, como `int64` para um identificador. `log.WithoutHidden` remove a chave. Ocultar do log não equivale a criptografar o dado.

```go
ctx = log.WithHidden(ctx, "impersonator", admin.ID)

impersonator, ok := log.Hidden[int64](ctx, "impersonator")
```

<a name="adding-values-of-your-own"></a>
### Suas próprias chaves

Um middleware pode identificar a equipe pelo subdomínio. Guarde o resultado no contexto com uma chave privada do pacote e ofereça uma função para ler, como `teams.FromContext`. Isso evita colisões com outros pacotes. Se uma informação serve apenas a uma função, prefira um argumento explícito.

```go
package teams

import (
	"context"

	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

type contextKey struct{}

// Resolve loads the team that the request's subdomain names.
func Resolve(r *web.Request, next web.Next) *web.Response {
	team, err := model.Query[models.Team]().
		Where("slug", "=", r.PathValue("team")).
		First(r)
	if err != nil {
		return web.Fail(err)
	}

	ctx := context.WithValue(r.Context(), contextKey{}, team)

	return next(r.WithContext(ctx))
}

// FromContext returns the team the request is for.
func FromContext(ctx context.Context) (models.Team, bool) {
	team, ok := ctx.Value(contextKey{}).(models.Team)

	return team, ok
}
```

<a name="passing-the-context-on"></a>
## Como repassar o contexto

Escreva sua função com `ctx context.Context` como primeiro parâmetro. Passe-o a quem precisar esperar pelo banco ou por uma API. Receber um contexto torna a função reutilizável em um comando, um job ou um handler. Receber toda a requisição a prenderia ao HTTP.

<a name="when-a-request-ends"></a>
## Quando o trabalho deve parar?

O contexto termina se o visitante desconectar, o prazo da rota expirar, o servidor esgotar o tempo de desligamento ou a resposta já tiver sido enviada. Os dois casos de prazo podem resultar em 503. Cancelar o contexto é um sinal. Um loop de cálculo precisa consultar `ctx.Err()` por conta própria para interromper o trabalho.

```go
for _, row := range rows {
	if err := r.Err(); err != nil {
		return web.Fail(err)
	}

	total += score(row)
}
```

<a name="finding-out-why"></a>
### Como descobrir a causa

Na maioria das vezes, basta parar o trabalho. Se precisar diferenciar um prazo excedido de uma desconexão para investigar um relatório interrompido, consulte `context.Cause`. Compare o motivo com os erros esperados e registre apenas os dados úteis para o diagnóstico.

```go
import (
	"context"
	"errors"
	"log/slog"

	"github.com/laravel/go-framework/web"
)

if errors.Is(context.Cause(r), web.ErrShutdown) {
	slog.WarnContext(r, "The export stopped because the server shut down.")
}
```

<a name="running-work-after-the-response"></a>
## Limpeza depois do envio

Se você apagar um relatório temporário antes do fim do download, a transferência pode falhar. Registre a remoção em `r.OnFinish`. Nesse ponto a resposta já saiu e o contexto da requisição terminou. É o momento de limpar o recurso, sem tentar escrever outra resposta.

```go
package reports

import (
	"os"

	"github.com/laravel/go-framework/web"
)

func Download(r *web.Request) *web.Response {
	path, err := build(r, r.PathValue("report"))
	if err != nil {
		return web.Fail(err)
	}

	r.OnFinish(func() { os.Remove(path) })

	return web.Download(path, "report.pdf")
}
```

<a name="background-work"></a>
## Trabalho em segundo plano

`r.Background` inicia uma goroutine com um contexto que continua válido depois da resposta. Goroutine é uma tarefa que o Go pode executar de forma concorrente. O framework preserva a aplicação e o ID da requisição, além de registrar falhas ou panic. Quem só tem `ctx` pode usar `laravel.Background`. Nos testes, o framework aguarda o término desse trabalho.

Uma queda do processo pode interromper a tarefa sem nova tentativa. Se o trabalho precisa sobreviver a um deploy, como o envio de uma cobrança, use uma [fila](queues.md) e trate repetições com cuidado.

```go
package orders

import (
	"context"

	"github.com/laravel/go-framework/web"

	"app/store"
	"app/webhooks"
)

func Ship(r *web.Request) *web.Response {
	order, err := store.ShipOrder(r, r.PathValue("order"))
	if err != nil {
		return web.Fail(err)
	}

	r.Background(func(ctx context.Context) error {
		return webhooks.OrderShipped(ctx, order.ID)
	})

	return web.Back()
}
```

```go
laravel.Background(ctx, func(ctx context.Context) error {
	return webhooks.PostPublished(ctx, post.ID)
})
```
