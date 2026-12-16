<a name="introduction"></a>
## Instantes, datas e durações

Um lembrete pode ter uma data de entrega e um prazo de trinta minutos. Em Go, `time.Time` representa o instante e `time.Duration` expressa uma duração. O pacote `date` acrescenta operações de calendário e um relógio que os testes conseguem controlar.

```go
import "github.com/laravel/go-framework/date"

expiresAt := date.Now(r).AddDate(0, 0, 7)

shown := expiresAt.Format("January 2, 2006")  // October 12, 2026
expired := date.IsPast(r, expiresAt)          // false
posted := date.ForHumans(r, post.CreatedAt)   // 3 minutes ago
```

<a name="the-current-time"></a>
## Ler o horário atual

`date.Now` consulta o relógio associado ao contexto. No handler, passe a requisição. Em um job, passe o contexto recebido. Assim a data dos seus cálculos acompanha o mesmo relógio usado pelo cache, sessões e testes.

```go
now := date.Now(r)

now.Year()    // 2026
now.Month()   // October
now.Weekday() // Monday
```

Para a meia-noite do servidor, use `date.Today`. Para o início do dia de outra pessoa, escolha `date.TodayIn` com a localização dela.

```go
today := date.Today(r)
todayInChicago := date.TodayIn(r, chicago)
```

[Testar sem esperar](#testing)

<a name="time-zones"></a>
### Fusos horários

Duas pessoas podem observar o mesmo instante em horas locais diferentes. Armazene os instantes em UTC e converta para o fuso desejado com `In` na apresentação. Para estudar no horário de São Paulo, por exemplo, carregue a localização `America/Sao_Paulo`. Confira o erro devolvido por `time.LoadLocation`.

```go
chicago, err := time.LoadLocation("America/Chicago")
if err != nil {
	return web.Fail(err)
}

local := post.CreatedAt.In(chicago)
```

[Validação](validation.md#dates-and-times)

<a name="formatting-dates"></a>
## Formatar uma data

O método `Format` usa uma data de referência como modelo. Em `02/01/2006`, 02 ocupa a posição do dia e 01 a do mês. Para enviar instantes entre sistemas, `time.RFC3339` inclui o horário e o deslocamento do fuso. Faça a conversão de localização antes de formatar.

```go
now := date.Now(r)

now.Format("January 2, 2006")    // October 5, 2026
now.Format("Jan 2, 15:04")       // Oct 5, 14:30
now.Format("Monday, 3:04 PM")    // Monday, 2:30 PM
now.Format(time.DateOnly)        // 2026-10-05
now.Format(time.RFC3339)         // 2026-10-05T14:30:00Z
```

[pkg.go.dev](https://pkg.go.dev/time#pkg-constants)

<a name="dates-in-views"></a>
### Datas nos templates

O auxiliar `date` aplica o formato. `forHumans` apresenta o intervalo relativo, como uma indicação de tempo decorrido. Se `PublishedAt` for um ponteiro, verifique se tem valor antes de exibir a data. Um post ainda em rascunho pode não ter data de publicação.

```html
<time datetime="{{date "2006-01-02T15:04:05Z07:00" .CreatedAt}}">{{date .CreatedAt}}</time>
{{date "Jan 2, 15:04" .CreatedAt}}
{{date "Jan 2, 15:04" "America/Chicago" .CreatedAt}}
{{forHumans .CreatedAt}}
```

[Templates](templates.md) · [Quanto tempo falta](#the-time-between-dates)

<a name="date-arithmetic"></a>
## Somar dias e meses

`Add` soma uma duração, como duas horas. Para avançar um dia de calendário, `AddDate` leva em conta a mudança de data no fuso. Um dia local pode ter mais ou menos de 24 horas.

```go
now := date.Now(r)

now.Add(2*time.Hour + 30*time.Minute)
now.Add(-15 * time.Minute)
now.AddDate(0, 0, 7)  // a week from now
now.AddDate(0, 0, -3) // three days ago
```

Para renovar uma assinatura do dia 31, `date.AddMonths` e `date.AddYears` respeitam o último dia do mês mais curto. Para ajustar precisão, `Truncate` corta a fração e `Round` escolhe a unidade mais próxima.

```go
renewsAt := date.AddMonths(subscription.StartedAt, 1)
anniversary := date.AddYears(user.CreatedAt, 1)
lastQuarter := date.AddMonths(date.Now(r), -3)
```

<a name="start-and-end-of-a-period"></a>
### Limites de um período

Para calcular o total de pedidos do mês, escolha primeiro o fuso do relatório. Em seguida, obtenha os limites do período nessa localização e use-os no filtro. O exemplo de fevereiro mostra por que é melhor consultar o calendário que assumir uma quantidade fixa de dias.

| Função | Resultado em 14 de fevereiro de 2024 às 15h04 |
| --- | --- |
| `date.StartOfDay(t)` | 14 de fevereiro às 00h00 |
| `date.EndOfDay(t)` | 14 de fevereiro às 23h59min59s e 999999999 nanossegundos |
| `date.StartOfWeek(t)` | Segunda, 12 de fevereiro à meia-noite |
| `date.FirstOfMonth(t)` | 1º de fevereiro à meia-noite |
| `date.LastOfMonth(t)` | Último instante de 29 de fevereiro |

```go
now := date.Now(r)

count, err := model.Query[models.Order]().
	Where("placed_at", ">=", date.StartOfDay(now)).
	Where("placed_at", "<=", date.EndOfDay(now)).
	Count(r)
```

<a name="comparing-dates"></a>
### Comparar datas

`IsPast` e `IsFuture` comparam um instante ao relógio do contexto. Para decidir se algo aconteceu hoje, converta ao fuso da pessoa antes de chamar `IsToday`, `IsYesterday` ou `IsTomorrow`.

```go
func Show(r *web.Request) *web.Response {
	user := r.User[models.User]()
	if date.IsPast(r, user.CreatedAt.AddDate(0, 0, 30)) {
		return web.Redirect("/billing")
	}

	return web.View("dashboard", user)
}
```

```go
placedToday := date.IsToday(r, order.PlacedAt.In(chicago))
```

Uma data de vencimento sem hora representa um dia do calendário. `date.ShiftTimezone` mantém os componentes de data e hora no outro fuso. Converter a meia-noite UTC com `In` poderia mostrar a véspera.

| Função | Pergunta respondida |
| --- | --- |
| `date.IsWeekend(t)`, `date.IsWeekday(t)` | O dia cai no fim de semana ou de segunda a sexta? |
| `date.IsSameDay(a, b)` | É o mesmo dia na localização da primeira data? |
| `date.IsBetween(t, start, end)` | O instante está dentro do intervalo, incluindo os limites? |

```go
due := date.ShiftTimezone(invoice.DueOn, chicago)

dueTomorrow := date.IsTomorrow(r, due)
daysLeft := date.DiffInDays(date.TodayIn(r, chicago), due)
```

<a name="the-time-between-dates"></a>
### Quanto tempo falta

`DiffInDays` e `DiffInMonths` medem unidades inteiras de calendário. Inverter a ordem dos instantes pode dar resultado negativo. Para horas e minutos transcorridos, subtraia com `Sub` e converta a duração.

```go
trialEndsAt := user.CreatedAt.AddDate(0, 0, 30)

daysLeft := date.DiffInDays(date.Now(r), trialEndsAt)
```

`ForHumans` escolhe uma unidade para apresentar uma data em relação ao instante atual. `DurationForHumans` recebe uma duração. Observe que as mensagens dos exemplos seguem o formato em inglês da biblioteca.

```go
date.ForHumans(r, post.CreatedAt)               // 3 minutes ago
date.ForHumans(r, date.Now(r).AddDate(0, 0, 15)) // in 2 weeks
date.ForHumans(r, date.AddMonths(date.Now(r), 3)) // in 3 months
```

```go
date.DurationForHumans(incident.ResolvedAt.Sub(incident.StartedAt)) // 4 minutes
```

<a name="lengths-of-time"></a>
## Representar um prazo

Uma configuração de cache pode pedir uma duração e o ambiente pode expressá-la em minutos. Em código Go, escreva a unidade, como `15 * time.Minute`. Na configuração externa, confira a unidade esperada por cada variável. Um número isolado em `time.Duration` é interpretado em nanossegundos.

```go
import (
	"time"

	"github.com/laravel/go-framework/cache"
	"github.com/laravel/go-framework/db"
)

count, err := db.Table("users").Count(r)
if err != nil {
	return web.Fail(err)
}

err = cache.Put(r, "users:count", count, 10*time.Minute)
```

```go
func configure(cfg *config.Config, env *config.Env) {
	cfg.Session.Lifetime = 2 * time.Hour
}
```

<a name="parsing-dates"></a>
## Interpretar texto recebido

`time.Parse` interpreta o texto pelo modelo de formato. Quando o texto não identifica o fuso, `ParseInLocation` permite informar a localização de origem. Confira o erro antes de calcular prazos.

```go
publishedAt, err := time.Parse(time.RFC3339, "2026-10-05T19:30:00Z")
dueOn, err := time.ParseInLocation(time.DateOnly, "2026-10-05", time.UTC)
meetingAt, err := time.ParseInLocation("01/02/2006 3:04 PM", "10/05/2026 2:30 PM", chicago)
```

Em formulários, valide conforme o contrato. `Date` verifica a data, `DateTime` o instante completo e `DateFormat` um formato escolhido pela aplicação.

```go
meeting := time.Date(2026, time.October, 5, 14, 30, 0, 0, chicago)
```

[Validação](validation.md#dates-and-times)

<a name="storing-dates"></a>
## Persistir horários

Um campo `time.Time` pode representar uma coluna de timestamp em UTC. Para uma publicação que ainda não aconteceu, use `*time.Time`. O valor `nil` representa uma coluna nula. Ao enviar JSON, indique o fuso para o cliente conseguir mostrar o horário local.

```go
type Post struct {
	ID          int64      `json:"id"`
	Title       string     `json:"title"`
	PublishedAt *time.Time `json:"published_at"`
	CreatedAt   time.Time  `json:"created_at"`
}

recent, err := model.Query[models.Post]().
	Where("created_at", ">", date.Now(r).AddDate(0, 0, -7)).
	Get(r)
```

[Construtor de esquemas](schema.md) · [Inertia com React, Vue ou Svelte](inertia.md) · [Introdução ao banco de dados](database.md#dates-times-and-decimals)

<a name="testing"></a>
## Testar sem esperar

Imagine um convite com validade de sete dias. Com `Travel`, avance o relógio da aplicação e faça outra requisição no mesmo teste. Confira a resposta antes e depois do limite. `TravelTo` escolhe um instante preciso e `TravelBack` devolve o relógio ao fluxo normal. Cada aplicação de teste tem seu próprio relógio.

```go
package feature_test

import (
	"testing"
	"time"

	"app/database/factories"
	"app/tests"
)

func TestTheDashboardRedirectsToBillingAfterTheTrial(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.Travel(31 * 24 * time.Hour)

	client.ActingAs(&user).Get("/dashboard").AssertRedirect("/billing")
}
```

[Comparar datas](#comparing-dates) · [Testes](testing.md#time-travel)
