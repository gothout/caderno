<a name="introduction"></a>
## Amostragem de requisições

Você quer pedir uma avaliação no fim de algumas sessões de leitura sem interromper todo mundo. O pacote `lottery` permite sortear a decisão a cada execução. Uma chance em vinte representa uma probabilidade de cinco por cento. Em um grupo pequeno de visitas, a quantidade real pode variar bastante.

[Sessão](session.md#the-database-session-table)

<a name="drawing"></a>
## Realizar o sorteio

`lottery.Odds` recebe a quantidade de resultados favoráveis e o total possível. `Draw` usa o contexto da aplicação e devolve um booleano. O handler abaixo passa essa escolha para um componente do painel.

```go
package dashboard

import (
	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/lottery"
	"github.com/laravel/go-framework/web"
)

func Show(r *web.Request) *web.Response {
	return inertia.Render("Dashboard", inertia.Props{
		"survey": lottery.Odds(1, 20).Draw(r),
	})
}
```

Cada chamada é um sorteio novo. Se a pessoa deve manter a mesma escolha entre visitas, sorteie dentro de uma feature flag persistida por usuário.

[Feature flags](feature-flags.md#defining-features)

<a name="testing"></a>
## Testar os dois caminhos

Um teste de interface não deve falhar só porque o sorteio desta vez tomou outro caminho. Com `laraveltest.Lottery`, escolha o resultado desejado antes de fazer a requisição.

```go
package feature_test

import (
	"testing"

	"github.com/laravel/go-framework/laraveltest"
	"github.com/laravel/go-framework/lottery"

	"app/tests"
)

func TestTheDashboardAsksForFeedback(t *testing.T) {
	client := tests.New(t, laraveltest.Lottery(lottery.AlwaysWin))

	client.Get("/dashboard").AssertInertia("Dashboard").AssertProp("survey", true)
}
```

`AlwaysWin` força o caminho positivo e `AlwaysLose` o negativo. `Fix` permite uma sequência curta de resultados. Ela é consumida em ordem por toda a aplicação, inclusive por um eventual sorteio de limpeza de sessão no middleware. Para controlar apenas uma feature, use `laraveltest.FakeFeature`.

```go
// Every draw wins, whatever its odds...
laraveltest.Lottery(lottery.AlwaysWin)

// Every draw loses, whatever its odds...
laraveltest.Lottery(lottery.AlwaysLose)

// The next draw wins, then one loses, then draws are random again...
laraveltest.Lottery(lottery.Fix(true, false))
```

[Feature flags](feature-flags.md#testing)
