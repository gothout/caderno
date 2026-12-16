<a name="introduction"></a>
## Por que limitar a frequência de uma ação?

Se alguém solicitar dezenas de relatórios ao mesmo tempo, as outras pessoas podem precisar esperar por processamento. Um limite de frequência reserva uma quantidade de operações em determinado intervalo. Proteja uma rota inteira com `middleware.Throttle` ou uma ação específica com o pacote `rate`.

<a name="cache-configuration"></a>
### Onde ficam os contadores?

O Laravel usa o cache da aplicação. Cada processo com `memory` mantém uma contagem independente. Quando houver vários servidores, escolha um armazenamento compartilhado, como `database` ou `redis`. Com `discard`, nenhuma tentativa permanece registrada e os limites perdem efeito.

<a name="defining-limits"></a>
## O limite se recupera aos poucos

`rate.Limit` combina quantidade e duração. Use as funções de minuto, hora ou dia ou defina outro intervalo com `rate.Per`. Em `PerMinute(60)`, um cliente que consome a capacidade de uma só vez recupera aproximadamente uma tentativa a cada segundo. A capacidade não volta inteira em uma virada de relógio.

```go
import (
	"time"

	"github.com/laravel/go-framework/rate"
)

rate.PerSecond(10)
rate.PerMinute(60)
rate.PerHour(1000)
rate.PerDay(10000)
rate.Per(100, 5*time.Minute)
```

<a name="throttling-routes"></a>
## Aplicar a uma rota ou grupo

Associe `middleware.Throttle` à rota que recebe as mensagens. Para incluir toda a API, acrescente o middleware ao grupo correspondente em `bootstrap/app.go`. Rotas com o mesmo limite compartilham a contagem do cliente por padrão. Dê um nome próprio ao `Bucket` quando quiser separar uma operação.

Se vários grupos definirem limites, todos podem contar aquela visita. Use `Without` para retirar uma regra de grupo de uma rota específica, como uma verificação de saúde destinada ao monitoramento.

```go
package routes

import (
	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/middleware"
	"github.com/laravel/go-framework/rate"
	"github.com/laravel/go-framework/routing"

	"app/handlers/messages"
)

func API(route *routing.Router, cfg *config.Config) {
	route.Post("/messages", messages.Store).Middleware(middleware.Throttle{Limit: rate.PerMinute(60)})
}
```

```go
Middleware: func(m *laravel.Middleware, cfg *config.Config) {
	m.API.Append(middleware.Throttle{Limit: rate.PerMinute(60)})
},
```

```go
route.Post("/uploads", uploads.Store).Middleware(middleware.Throttle{Limit: rate.PerMinute(60), Bucket: "uploads"})
```

```go
route.Get("/status", status.Show).Without(middleware.Throttle{})
```

<a name="who-a-throttle-counts"></a>
### Quem está consumindo a cota?

O usuário autenticado compartilha a cota entre dispositivos. Para visitantes anônimos, o endereço IP distingue os clientes. Configure os proxies confiáveis se houver um balanceador na frente da aplicação. Caso contrário, visitantes diferentes podem parecer a mesma pessoa.

Quando a autenticação ocorrer por um middleware próprio, como em uma API de tokens, coloque o controle de frequência depois de `auth.Via`. Assim ele encontrará o usuário correto.

```go
route.Middleware(auth.Via(apitokens.User), middleware.Throttle{Limit: rate.PerMinute(60)}).
	Get("/me", users.Me)
```

<a name="several-limits"></a>
### Combinar intervalos

Uma exportação pode admitir dez pedidos em um minuto e cem no dia. Declare o segundo limite em `And`. A requisição só chega ao handler se ainda houver capacidade em todos os intervalos. Teste o caso em que o minuto já se recuperou, mas o limite diário continua atingido.

```go
route.Prefix("/exports").
	Middleware(middleware.Throttle{Limit: rate.PerMinute(10), And: []rate.Limit{rate.PerDay(100)}}).
	Group(func(route *routing.Router) {
		// ...
	})
```

<a name="one-limit-for-every-client"></a>
### Uma cota para o serviço inteiro

Ative `Global` quando a capacidade disponível for compartilhada por todos, como uma quantidade máxima de cadastros por minuto. Defina também um bucket próprio. Isso impede que outra rota com a mesma quantidade e duração consuma a cota destinada ao cadastro.

```go
route.Post("/signups", signups.Store).
	Middleware(middleware.Throttle{Limit: rate.PerMinute(1000), Bucket: "signups", Global: true})
```

<a name="choosing-a-limit-for-each-request"></a>
### Limites por plano

Se o plano do cliente determinar a cota, carregue o plano em um middleware, construa o `Throttle` daquela requisição e chame `Handle`. O exemplo adapta a função com `web.MiddlewareFunc` para registrá-la na rota. Use os dados da conta já identificada pelo servidor.

```go
package apikeys

import (
	"github.com/laravel/go-framework/middleware"
	"github.com/laravel/go-framework/rate"
	"github.com/laravel/go-framework/web"

	"app/store"
)

func Throttle(r *web.Request, next web.Next) *web.Response {
	key, err := store.FindAPIKey(r, r.BearerToken())
	if err != nil {
		return middleware.Throttle{Limit: rate.PerMinute(10)}.Handle(r, next)
	}

	throttle := middleware.Throttle{
		Limit:  rate.PerMinute(key.RequestsPerMinute),
		Bucket: "api-key:" + key.ID,
		Global: true,
	}

	return throttle.Handle(r, next)
}
```

```go
route.Middleware(web.MiddlewareFunc(apikeys.Throttle)).Group(func(route *routing.Router) {
	route.Get("/projects", projects.Index)
	route.Post("/projects", projects.Store)
})
```

<a name="responses"></a>
### Interpretar a resposta

Os cabeçalhos `X-RateLimit-Limit` e `X-RateLimit-Remaining` mostram a capacidade e o saldo. Quando a cota termina, o Laravel devolve 429 e informa em `Retry-After` quantos segundos esperar. O handler não chega a executar. A interface pode usar esse prazo para explicar quando a pessoa conseguirá tentar de novo.

```text
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 42
```

```go
Errors: web.Errors{
	Render: func(r *web.Request, err error) *web.Response {
		tooMany, ok := errors.AsType[*rate.TooManyAttempts](err)
		if !ok || r.ExpectsJSON() {
			return nil
		}

		seconds := int(tooMany.RetryAfter.Round(time.Second) / time.Second)

		return web.View("errors.too-many-attempts", max(seconds, 1)).WithStatus(429)
	},
},
```

<a name="limiting-your-own-code"></a>
## Limitar uma operação dentro do handler

Uma página de comentários pode continuar disponível mesmo quando a cota de publicações acabou. Crie uma chave que combine a operação e o identificador do usuário. `rate.Attempt` registra a tentativa e devolve o saldo ou `rate.TooManyAttempts`.

`web.Fail` produz a resposta 429. Em um formulário, o método `On` do erro permite colocar a mensagem no campo e preservar o texto escrito. O marcador `:seconds` é substituído pela espera necessária em segundos.

```go
package comments

import (
	"errors"
	"fmt"

	"github.com/laravel/go-framework/rate"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Store(r *web.Request) *web.Response {
	user := r.User[models.User]()

	_, err := rate.Attempt(r, fmt.Sprintf("comments:%d", user.ID), rate.PerMinute(5))
	if tooMany, ok := errors.AsType[*rate.TooManyAttempts](err); ok {
		return web.Fail(tooMany.On("body", "You're commenting too often. Try again in :seconds seconds."))
	}
	if err != nil {
		return web.Fail(err)
	}

	// Store the comment...

	return web.Back()
}
```

```go
_, err := rate.Attempt(r, fmt.Sprintf("comments:%d", user.ID), rate.PerMinute(5), rate.PerDay(100))
```

<a name="counting-only-some-attempts"></a>
### Contar apenas certos resultados

Se uma ação bem-sucedida não deve consumir a cota de falhas, chame `rate.Check` antes de executar, `rate.Hit` quando ocorrer uma falha e `rate.Clear` depois do sucesso. O exemplo de autenticação associa a contagem ao endereço de e-mail e ao IP.

```go
package sessions

import (
	"errors"
	"strings"

	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/rate"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"
)

var failedLogins = rate.PerMinute(5)

type Login struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

func (Login) Rules() validation.Rules {
	return validation.Rules{
		"email":    {rule.Required, rule.Email},
		"password": {rule.Required},
	}
}

func Store(r *web.Request) *web.Response {
	var form Login
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	key := "login:" + strings.ToLower(form.Email) + "|" + r.IP()
	if _, err := rate.Check(r, key, failedLogins); err != nil {
		return web.Fail(err)
	}

	if err := auth.Attempt(r, form.Email, form.Password, false); err != nil {
		if _, failed := errors.AsType[*web.InputError](err); failed {
			if hitErr := rate.Hit(r, key, failedLogins); hitErr != nil {
				return web.Fail(hitErr)
			}
		}

		return web.Fail(err)
	}

	if err := rate.Clear(r, key, failedLogins); err != nil {
		return web.Fail(err)
	}

	return auth.RedirectIntended("/dashboard")
}
```

<a name="outside-a-request"></a>
### Controlar um serviço chamado pela fila

Um job que envia e-mails também precisa respeitar a capacidade do fornecedor. Compartilhe a mesma chave entre workers e trate o tempo de espera devolvido pelo limite. Configure `RetryFor` para que o adiamento tenha uma janela suficiente. Se vários tipos de job enviarem e-mails, reúna a verificação em um middleware comum.

```go
// jobs/send_newsletter.go
package jobs

import (
	"context"
	"errors"
	"time"

	"github.com/laravel/go-framework/queue"
	"github.com/laravel/go-framework/rate"
)

type SendNewsletter struct {
	UserID int64
}

func (SendNewsletter) JobOptions() queue.Options {
	return queue.Options{RetryFor: time.Hour}
}

func (j SendNewsletter) Handle(ctx context.Context) error {
	_, err := rate.Attempt(ctx, "newsletter", rate.PerSecond(14))
	if tooMany, ok := errors.AsType[*rate.TooManyAttempts](err); ok {
		return queue.Release(tooMany.RetryAfter)
	}
	if err != nil {
		return err
	}

	// Send the newsletter...

	return nil
}
```

<a name="testing"></a>
## Simular o esgotamento da cota

Cada teste começa com cache em memória vazio. Consuma o saldo, confirme a resposta de limite e avance o relógio para verificar a recuperação. Use `WithIP` para comparar visitantes distintos. Com `ActingAs`, confira que a mesma conta continua usando a cota mesmo que o endereço mude.

```go
package feature_test

import (
	"testing"
	"time"

	"app/tests"
)

func TestMessagesAreThrottled(t *testing.T) {
	client := tests.New(t)

	for range 60 {
		client.PostJSON("/api/messages", map[string]any{"body": "Hello"}).AssertOK()
	}

	client.PostJSON("/api/messages", map[string]any{"body": "Hello"}).
		AssertTooManyRequests().
		AssertHeader("X-RateLimit-Remaining", "0")

	client.Travel(2 * time.Minute)
	client.PostJSON("/api/messages", map[string]any{"body": "Hello"}).AssertOK()
}
```

```go
client.WithIP("203.0.113.7").PostJSON("/api/messages", map[string]any{"body": "Hello"}).AssertOK()
```
