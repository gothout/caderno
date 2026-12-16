<a name="introduction"></a>
## Liberar uma novidade por etapas

Imagine uma nova página de cobrança. Primeiro a equipe interna usa, depois alguns clientes e, por fim, todo mundo. Uma feature flag é uma regra que decide quem recebe o recurso ou qual variante aparece. A decisão pode permanecer estável entre visitas, sem publicar uma versão do programa a cada mudança.

<a name="configuration"></a>
## Guardar as decisões

`FEATURE_STORE` escolhe o armazenamento. Com banco configurado, `database` permite que os servidores compartilhem escolhas persistentes. `DB_FEATURE_CONNECTION` seleciona uma conexão registrada e `DB_FEATURE_TABLE` altera o nome da tabela. Sem banco ou durante os testes, a aplicação pode usar memória local. Os dados em memória desaparecem ao encerrar o processo.

<a name="the-features-table"></a>
### Preparar a tabela

Execute as migrações iniciais para criar `features`. Projetos antigos podem precisar adicionar a migração e registrá-la na lista. Preserve a restrição de unicidade entre nome e escopo. Ela impede que decisões concorrentes para a mesma pessoa produzam duas variantes armazenadas.

```shell
go run . migrate
```

```go
// database/migrations/0001_01_01_000001_create_features_table.go
package migrations

import (
	"context"

	"github.com/laravel/go-framework/schema"
)

func createFeaturesTable(ctx context.Context) error {
	return schema.Create(ctx, "features", func(table *schema.Blueprint) {
		table.ID()
		table.String("name")
		table.String("scope")
		table.Text("value")
		table.Timestamps()
		table.Unique("name", "scope")
	})
}
```

<a name="defining-features"></a>
## Declarar uma regra

Chame `feature.Define` com um nome estável e uma função que receba o contexto e o alvo da decisão, como um usuário. A função determina o valor inicial daquele alvo. Se devolver erro, a decisão não é persistida e poderá ser calculada novamente na próxima verificação.

```go
// features/features.go
package features

import (
	"context"

	"github.com/laravel/go-framework/feature"
	"github.com/laravel/go-framework/lottery"

	"app/models"
)

var NewAPI = feature.Define("new_api", func(ctx context.Context, user *models.User) (bool, error) {
	return user.IsStaff || lottery.Odds(1, 100).Draw(ctx), nil
})
```

<a name="listing-your-features"></a>
### Registrar as definições

Liste as novidades em `Options.Features`. A lista permite detectar nomes repetidos, compartilhar valores com as páginas e preservar decisões existentes durante a limpeza. Um pacote pode registrar seus próprios recursos com `app.Features`.

```go
// features/features.go
var All = []feature.Definition{NewAPI, PurchaseButton, BillingV2}
```

```go
// bootstrap/app.go
return laravel.Options{
	// ...
	Features: features.All,
}
```

<a name="names"></a>
### Escolher nomes estáveis

O nome identifica os registros persistidos. Você pode reorganizar o código e mudar o nome da variável Go mantendo o identificador original. Trocar o identificador faz a aplicação procurar outra decisão. Prefira nomes claros, pois eles também podem aparecer na administração.

<a name="features-with-dependencies"></a>
### Consultar outros serviços

A função de decisão pode acessar `services.From(ctx)`. O exemplo consulta o plano de cobrança para decidir se a nova área de faturas fica disponível. Pense em como atualizar o valor armazenado quando a pessoa mudar de plano.

```go
// features/features.go
package features

import (
	"context"

	"github.com/laravel/go-framework/feature"

	"app/models"
	"app/services"
)

var NewInvoices = feature.Define("new_invoices", func(ctx context.Context, user *models.User) (bool, error) {
	plan, err := services.From(ctx).Billing.Plan(ctx, user.ID)
	if err != nil {
		return false, err
	}

	return plan == "business", nil
})
```

<a name="rich-values"></a>
## Variantes além de ligado e desligado

Um teste pode comparar três cores de botão. Retorne a cor escolhida em um tipo que o Go consiga codificar em JSON. O valor zero do tipo, como texto vazio ou ponteiro nulo, representa o recurso inativo. Escolha as variantes sem confundi-las com esse valor.

```go
// features/features.go
type ButtonColor string

const (
	BlueSapphire ButtonColor = "blue-sapphire"
	SeafoamGreen ButtonColor = "seafoam-green"
	TartOrange   ButtonColor = "tart-orange"
)

var PurchaseButton = feature.Define("purchase-button", func(ctx context.Context, user *models.User) (ButtonColor, error) {
	colors := []ButtonColor{BlueSapphire, SeafoamGreen, TartOrange}

	return colors[user.ID%3], nil
})
```

<a name="checking-features"></a>
## Como consultar uma decisão

O escopo identifica para quem a escolha vale. Passe uma pessoa ou equipe a `feature.For`. Use `Active` quando só importa a disponibilidade e `Value` quando a interface precisa do valor escolhido. Ambas as consultas recebem o contexto da operação.

<a name="users"></a>
### Uma decisão por usuário

Implemente `FeatureScope` no modelo de usuário e construa a chave com `feature.KeyOf`. No handler, use a pessoa autenticada como escopo. O Laravel reaproveita a decisão durante a mesma requisição. Um comando ou uma tentativa de job também tem sua própria memória de leituras.

```go
// models/user.go
func (u *User) FeatureScope() string {
	return feature.KeyOf("User", u.ID)
}
```

```go
package servers

import (
	"github.com/laravel/go-framework/feature"
	"github.com/laravel/go-framework/web"

	"app/features"
	"app/handlers/servers/v1"
	"app/handlers/servers/v2"
	"app/models"
)

func Index(r *web.Request) *web.Response {
	user := r.User[models.User]()
	active, err := feature.For(user).Active(r, features.NewAPI)
	if err != nil {
		return web.Fail(err)
	}
	if active {
		return v2.Index(r)
	}

	return v1.Index(r)
}
```

```go
color, err := feature.For(user).Value(r, features.PurchaseButton)
if err != nil {
	return web.Fail(err)
}

if color == "" {
	// Don't show the button...
}
```

<a name="teams-and-other-scopes"></a>
### Uma decisão para a equipe inteira

Quando colegas precisam enxergar a mesma tela de cobrança, use a equipe como escopo. Dê ao tipo uma identificação estável e associe-a ao identificador do grupo. O tipo genérico ajuda a evitar que uma regra definida para equipes seja consultada por engano com um usuário.

```go
// models/team.go
func (t *Team) FeatureScope() string {
	return feature.KeyOf("Team", t.ID)
}
```

```go
var BillingV2 = feature.Define("billing_v2", func(ctx context.Context, team *models.Team) (bool, error) {
	return team.Seats >= 50 || lottery.Odds(1, 100).Draw(ctx), nil
})
```

```go
active, err := feature.For(team).Active(r, features.BillingV2)
if err != nil {
	return web.Fail(err)
}
if active {
	return web.Redirect("/billing/v2")
}
```

<a name="guests"></a>
### Visitantes sem conta

Em uma visita anônima, o usuário vale `nil`. A regra normalmente fica inativa sem executar a função de decisão. Com `ForGuests`, ela passa a receber o usuário nulo. Trate esse caso antes de acessar campos. Todos os visitantes anônimos compartilham a mesma decisão armazenada.

```go
var HolidayBanner = feature.Define("holiday_banner", func(ctx context.Context, user *models.User) (bool, error) {
	return user == nil || !user.IsStaff, nil
}).ForGuests()
```

<a name="application-wide-features"></a>
### Uma decisão para a aplicação toda

Para um aviso de manutenção, declare o escopo `feature.Global`. A decisão vale para todas as pessoas. Leia e altere o valor pelas funções do próprio pacote, sem escolher um usuário. Essa abordagem evita criar uma entrada repetida para cada conta.

```go
var MaintenanceBanner = feature.Define("maintenance_banner", func(ctx context.Context, _ feature.Global) (bool, error) {
	return false, nil
})
```

```go
active, err := feature.Active(r, features.MaintenanceBanner)
```

<a name="middleware"></a>
### Proteger a rota

Adicione `middleware.EnsureFeatureIsActive` e a função que localiza o escopo na requisição. Uma pessoa sem o recurso recebe 400 por padrão. É possível fornecer uma resposta alternativa. Para exigir duas condições, registre as duas verificações. Em uma regra de equipe, obtenha a equipe correta antes de avaliar a disponibilidade.

```go
package routes

import (
	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/middleware"
	"github.com/laravel/go-framework/routing"
	"github.com/laravel/go-framework/web"

	"app/features"
	"app/handlers/servers"
	"app/models"
)

func API(route *routing.Router, cfg *config.Config) {
	route.Middleware(middleware.EnsureFeatureIsActive(features.NewAPI, loggedIn)).
		Get("/servers", servers.Index)
}

func loggedIn(r *web.Request) (*models.User, error) {
	return r.User[models.User](), nil
}
```

```go
route.Middleware(middleware.EnsureFeatureIsActive(features.NewAPI, loggedIn).Otherwise(func(r *web.Request) *web.Response {
	return web.Redirect("/upgrade")
})).Get("/servers", servers.Index)
```

<a name="sharing-features-with-pages"></a>
### Levar os valores até a interface

`All` reúne as decisões daquele tipo de escopo em um mapa pelos nomes das funcionalidades. Recursos inativos aparecem como falso. Compartilhe os valores usados na navegação pelo Inertia e confira a regra de novo na rota ou no handler. Esconder um link na página não bloqueia uma requisição direta.

```json
{ "new_api": true, "purchase-button": "seafoam-green", "holiday_banner": false }
```

```go
func share(r *web.Request) (inertia.Props, error) {
	user := r.User[models.User]()
	flags, err := feature.For(user).All(r)
	if err != nil {
		return nil, err
	}

	return inertia.Props{
		"name":      config.From(r).App.Name,
		"auth.user": user,
		"features":  flags,
	}, nil
}
```

<a name="eager-loading"></a>
### Carregar valores de vários registros

Em uma lista de equipes, conferir a funcionalidade dentro do laço pode provocar uma consulta por equipe. Chame `feature.Load` com a coleção antes de percorrê-la. Compare a quantidade de consultas no log durante a montagem da lista.

```go
if err := feature.Load(r, features.BillingV2, teams...); err != nil {
	return web.Fail(err)
}

for _, team := range teams {
	billing, err := feature.For(team).Active(r, features.BillingV2)

	// ...
}
```

<a name="before-hooks"></a>
## Suspender temporariamente uma regra

Se o novo checkout apresentar um problema, `Before` pode desativá-lo para clientes e mantê-lo disponível à equipe. A função roda antes da leitura armazenada. Ela pode fornecer uma resposta imediata ou permitir que a avaliação prossiga. Remover a suspensão recupera as escolhas anteriores.

```go
// features/features.go
var NewCheckout = feature.Define("new_checkout", func(ctx context.Context, user *models.User) (bool, error) {
	return lottery.Odds(1, 10).Draw(ctx), nil
}).Before(func(ctx context.Context, user *models.User) (bool, bool) {
	if os.Getenv("CHECKOUT_PAUSED") != "true" {
		return false, false
	}

	return user.IsStaff, true
})
```

<a name="updating-values"></a>
## Alterar a escolha de uma pessoa

Use `Activate` para uma regra booleana, `ActivateWith` para escolher uma variante e `Deactivate` para desligar o recurso. `Forget` remove a decisão e permite novo cálculo. Para um recurso global, use as operações equivalentes do pacote.

```go
flags := feature.For(user)

err := flags.Activate(r, features.NewAPI)
err = flags.ActivateWith(r, features.PurchaseButton, features.TartOrange)
err = flags.Deactivate(r, features.NewAPI)
err = flags.Forget(r, features.PurchaseButton)
```

<a name="every-scope-at-once"></a>
### Alterações em massa

`ForEveryone` modifica decisões já existentes. Pessoas que nunca passaram pela avaliação ainda dependem da função inicial. Ao liberar um recurso para todas, ajuste também essa função. Se quiser que a próxima visita refaça a avaliação, use `Forget` para remover os valores atuais.

```go
err := feature.ForEveryone().Activate(r, features.NewAPI)

err = feature.ForEveryone().ActivateWith(r, features.PurchaseButton, features.SeafoamGreen)
```

<a name="purging-features"></a>
### Limpeza de funcionalidades antigas

Quando uma regra sai do código, seus dados podem continuar no banco. Use `feature:purge` com os nomes revisados. Sem filtro, a limpeza pode apagar todas as decisões. Para preservar as funcionalidades listadas no projeto, confira `Options.Features` antes de utilizar `--except-defined`.

```shell
go run . feature:purge new_api purchase-button
```

```shell
go run . feature:purge --except-defined
```

<a name="features-by-name"></a>
## Uma tela administrativa por nome

Quando o nome chega em uma requisição, procure a definição com `Find` e trate o caso desconhecido. `ValueOf` consulta a escolha e `Set` recebe a atualização. Valide o tipo enviado. Uma cor inválida ou um formato inesperado deve gerar uma resposta compreensível. `feature.Defined` lista as definições registradas.

```go
package admin

import (
	"net/http"

	"github.com/laravel/go-framework/feature"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func UpdateFeature(r *web.Request) *web.Response {
	var input struct {
		Name  string `json:"name"`
		Value any    `json:"value"`
	}
	if err := r.Bind(&input); err != nil {
		return web.Fail(err)
	}

	flag, ok := feature.Find(r, input.Name)
	if !ok {
		return web.Abort(http.StatusNotFound)
	}

	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	if err := feature.For(&user).Set(r, flag, input.Value); err != nil {
		return web.Fail(err)
	}

	return web.NoContent()
}
```

<a name="feature-stores-of-your-own"></a>
## Armazenamento personalizado

Implemente `feature.Store` para usar um serviço externo. Guarde os bytes de JSON sem reformatação e garanta que `Add` aceite apenas a primeira gravação concorrente para a mesma chave. Registre a implementação em `FeatureStore`. Essa escolha tem prioridade sobre a variável de ambiente.

```go
type Store interface {
	Get(ctx context.Context, features, scopes []string) (map[feature.Pair][]byte, error)
	Add(ctx context.Context, feature, scope string, value []byte) ([]byte, error)
	Set(ctx context.Context, feature, scope string, value []byte) error
	UpdateAll(ctx context.Context, feature string, value []byte) error
	Forget(ctx context.Context, feature, scope string) error
	Purge(ctx context.Context, features ...string) error
	Names(ctx context.Context) ([]string, error)
}
```

```go
return laravel.Options{
	// ...

	Features:     features.All,
	FeatureStore: stores.NewRedisFeatureStore("127.0.0.1:6379"),
}
```

<a name="testing"></a>
## Testes previsíveis

O armazenamento em memória começa vazio em cada teste. Com `laraveltest.FakeFeature`, fixe a decisão para todos os escopos e verifique a tela esperada. Para conferir diferenças entre contas, atribua variantes específicas a cada usuário. Controle o resultado de sorteios para que o teste não dependa da sorte.

```go
package feature_test

import (
	"testing"

	"github.com/laravel/go-framework/laraveltest"

	"app/features"
	"app/tests"
)

func TestTheNewAPIListsServers(t *testing.T) {
	client := tests.New(t,
		laraveltest.FakeFeature(features.NewAPI, true),
		laraveltest.FakeFeature(features.PurchaseButton, features.TartOrange),
	)

	client.Get("/api/servers").AssertOK()
}
```

```go
feature.FakeUsing(client.Context(), features.NewAPI, func(user *models.User) bool {
	return user.ID == 1
})
```
