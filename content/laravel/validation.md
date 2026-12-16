<a name="introduction"></a>
## Antes de confiar no formulário

A página pode impedir alguém de clicar em Enviar com um título vazio, mas a API também aceita chamadas feitas por outros programas. É o servidor que precisa conferir os dados antes de gravar. A validação descreve quais campos são aceitos, seus tipos e as condições que devem atender.

<a name="validation-quickstart"></a>
## Um cadastro de posts

Comece pelo fluxo mais simples. Uma rota GET abre o formulário e uma rota POST recebe o que a pessoa digitou. Localize o handler de gravação e repare em qual momento o texto poderia chegar ao banco. É antes dessa operação que vamos validar.

```go
package routes

import (
	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/routing"

	"app/handlers/posts"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/posts/create", posts.Create).Name("posts.create")
	route.Post("/posts", posts.Store).Name("posts.store")
}
```

<a name="defining-the-input"></a>
### Como definir a entrada

Use uma struct para descrever apenas os campos permitidos. A tag `json` faz a ponte entre o nome enviado e o campo Go. O método `Rules` declara as condições e `r.Validate` converte os valores e verifica as regras. Se a idade chegar como `abc`, a conversão para inteiro precisa falhar. O handler pode encaminhar o erro com `web.Fail`.

```go
package posts

import (
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"

	"app/store"
)

type StorePost struct {
	Title  string `json:"title"`
	Body   string `json:"body"`
	Status string `json:"status"`
}

func (StorePost) Rules() validation.Rules {
	return validation.Rules{
		"title":  {rule.Required, rule.Max(255)},
		"body":   {rule.Required, rule.Min(10)},
		"status": {rule.Required, rule.In("draft", "published")},
	}
}

func Store(r *web.Request) *web.Response {
	var form StorePost
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	post, err := store.CreatePost(r, form.Title, form.Body, form.Status)
	if err != nil {
		return web.Fail(err)
	}

	return web.RedirectRoute("posts.show", "post", post.ID)
}
```

<a name="optional-fields"></a>
### Campos opcionais

O título precisa de `rule.Required`. Já o resumo pode ficar em branco. O middleware `ConvertEmptyStrings` transforma uma string vazia em `nil`. Um ponteiro em `Excerpt` permite representar a ausência do valor. Teste tanto um campo omitido quanto um campo com conteúdo inválido.

```go
type StorePost struct {
	Title   string  `json:"title"`
	Excerpt *string `json:"excerpt"`
}

func (StorePost) Rules() validation.Rules {
	return validation.Rules{
		"title":   {rule.Required, rule.Max(255)},
		"excerpt": {rule.Max(500)},
	}
}
```

<a name="fields-a-request-may-leave-out"></a>
### Omitir é diferente de apagar

Em um PATCH, a pessoa pode querer mudar só o nome e manter a biografia. Com `validation.Sometimes[T]`, examine `Present` antes de olhar `Value`. Um campo omitido não deve mudar. Um campo enviado com `null` pode significar “apague este conteúdo”. Combine com `Required` para rejeitar um nome em branco quando ele for enviado.

```go
package profile

import (
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"
)

type EditProfile struct {
	Name validation.Sometimes[string]  `json:"name"`
	Bio  validation.Sometimes[*string] `json:"bio"`
}

func (EditProfile) Rules() validation.Rules {
	return validation.Rules{
		"name": {rule.Required, rule.Max(255)},
		"bio":  {rule.Max(1000)},
	}
}

func Update(r *web.Request) *web.Response {
	var form EditProfile
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	changes := map[string]any{}
	if name, ok := form.Name.Get(); ok {
		changes["name"] = name
	}
	if bio, ok := form.Bio.Get(); ok {
		changes["bio"] = bio
	}

	// Save the changes...

	return web.Back()
}
```

<a name="bail"></a>
### Quando parar na primeira falha

`rule.Bail` interrompe os testes daquele campo no primeiro erro. Pense em um nome de usuário que está vazio. Vale avisar que falta preencher antes de gastar uma consulta procurando se o nome já existe.

```go
"username": {rule.Bail, rule.Required, rule.Min(3), rule.AlphaDash},
```

<a name="validation-responses"></a>
### Como o erro chega à pessoa

Na web, o framework pode voltar ao formulário com os erros e os valores enviados na sessão. Para clientes que recebem JSON, o status 422 acompanha uma mensagem e os erros organizados por campo. O mesmo conjunto de regras atende os dois casos.

```json
{
    "message": "The title field is required. (and 1 more error)",
    "errors": {
        "title": ["The title field is required."],
        "author.name": ["The author.name field is required."]
    }
}
```

<a name="errors-and-old-input"></a>
## Como reaproveitar a entrada anterior

Uma pessoa preenche doze campos e erra só um. Na página seguinte, `old` recupera o conteúdo anterior e `error` ajuda a mostrar a correção no lugar certo. No Go, procure `r.Session().Errors("")` e `OldInput("title")`. Evite devolver dados sensíveis à página.

```html
<!-- resources/views/posts/create.html -->

<form method="POST" action="{{route "posts.store"}}">
    {{csrfField}}

    <label for="title">Title</label>
    <input id="title" name="title" value="{{old "title"}}">

    {{with error "title"}}<p class="error">{{.}}</p>{{end}}

    <button>Publish</button>
</form>
```

```go
func Create(r *web.Request) *web.Response {
	return web.View("posts.create", nil)
}
```

<a name="pages-with-several-forms"></a>
### Vários formulários na mesma tela

Login e cadastro podem ter um campo chamado e-mail. Com `r.ValidateIn` você dá um nome ao conjunto de erros. Ao exibir as mensagens, escolha o mesmo grupo. Isso impede que um erro do cadastro apareça sob o login.

```go
var form Login
if err := r.ValidateIn("login", &form); err != nil {
	return web.Fail(err)
}
```

```html
{{with error "email" "login"}}<p class="error">{{.}}</p>{{end}}
```

<a name="rules-from-the-request"></a>
## Regras que dependem da requisição

Algumas condições dependem da conta autenticada, da rota ou do recurso editado. Consulte esses dados em `Rules` quando precisar definir limites ou montar uma regra como `Unique` com o registro certo.

```go
package monitors

import (
	"github.com/laravel/go-framework/feature"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"

	"app/features"
	"app/models"
)

type StoreMonitor struct {
	Kind   string `json:"kind"`
	Target string `json:"target"`
}

func (form StoreMonitor) Rules(r *web.Request) (validation.Rules, error) {
	user := r.User[models.User]()
	pings, err := feature.For(user).Active(r, features.PingMonitors)
	if err != nil {
		return nil, err
	}

	kinds := []string{"http"}
	if pings {
		kinds = append(kinds, "ping")
	}

	target := rule.Regex(`^[A-Za-z0-9.-]+$`)
	if form.Kind == "http" {
		target = rule.URL
	}

	return validation.Rules{
		"kind":   {rule.Required, rule.In(kinds...)},
		"target": {rule.Required, target},
	}, nil
}

func Store(r *web.Request) *web.Response {
	var form StoreMonitor
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	// Create the monitor...

	return web.Back()
}
```

```go
package teams

import (
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"

	"app/models"
)

type UpdateTeam struct {
	Name string `json:"name"`
	team models.Team
}

func (form UpdateTeam) Rules() validation.Rules {
	limit := 50
	if form.team.Premium {
		limit = 255
	}

	return validation.Rules{
		"name": {rule.Required, rule.Max(limit)},
	}
}

func Update(r *web.Request) *web.Response {
	team, err := model.FromRoute[models.Team](r, "team")
	if err != nil {
		return web.Fail(err)
	}

	form := UpdateTeam{team: team}
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	// Rename the team...

	return web.Back()
}
```

<a name="authorizing-the-request"></a>
### A pessoa tem permissão?

Uma entrada pode ter o formato correto e ainda vir de alguém sem permissão. Implemente `Authorize` para conferir a ação antes da validação. A ausência de autenticação pode gerar 401. Quando a identidade é conhecida e a ação é proibida, o status apropriado é 403.

```go
package teams

import (
	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"

	"app/models"
)

type RenameTeam struct {
	Name string `json:"name"`
}

func (RenameTeam) Authorize(r *web.Request) error {
	team, err := model.FromRoute[models.Team](r, "team")
	if err != nil {
		return err
	}

	user := r.User[models.User]()
	if user == nil || user.ID != team.OwnerID {
		return auth.Deny("Only the team's owner can rename it.")
	}

	return nil
}

func (RenameTeam) Rules() validation.Rules {
	return validation.Rules{"name": {rule.Required, rule.Max(255)}}
}
```

```go
func (StoreComment) Authorize(r *web.Request) error {
	return auth.Authenticated(r)
}
```

<a name="adding-errors-after-validation"></a>
### Erros descobertos mais tarde

Um carrinho pode passar nas regras de formato e só depois revelar que não há estoque suficiente. `web.Invalid` permite devolver um problema ligado ao campo `items.0.quantity`, para a interface marcar exatamente a primeira quantidade.

```go
package bookings

import (
	"time"

	"github.com/laravel/go-framework/date"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"
)

type StoreBooking struct {
	StartsOn string `json:"starts_on"`
}

func (StoreBooking) Rules() validation.Rules {
	return validation.Rules{
		"starts_on": {rule.Required, rule.DateFormat(time.DateOnly)},
	}
}

func Store(r *web.Request) *web.Response {
	var form StoreBooking
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	startsOn, _ := time.ParseInLocation(time.DateOnly, form.StartsOn, time.Local)
	if startsOn.Before(date.Today(r)) {
		return web.Invalid("starts_on", "The arrival date can't be in the past.")
	}

	// Store the booking...

	return web.RedirectRoute("bookings.index")
}
```

```go
return web.Fail(&web.InputError{
	Bag: "booking",
	Fields: validation.Errors{
		{Field: "starts_on", Messages: []string{"The arrival date can't be in the past."}},
		{Field: "guests", Messages: []string{"Only 4 guests fit in this room."}},
	},
})
```

<a name="responding-to-invalid-input-yourself"></a>
### Quando personalizar a resposta

Na maioria das rotas, `web.Fail` resolve. Se precisar mandar a pessoa a outra etapa do carrinho, identifique um `*web.InputError` e trate só esse caso. Uma falha do banco durante uma consulta de unicidade exige outro tratamento.

```go
var form ApplyCoupon
err := r.Validate(&form)

if invalid, ok := errors.AsType[*web.InputError](err); ok {
	r.Session().FlashErrors(invalid.Bag, invalid.Fields)

	return web.Redirect("/cart").WithInput(r.All())
}
if err != nil {
	return web.Fail(err)
}
```

<a name="lenient-input"></a>
## Filtros tolerantes a erros

Em uma listagem, o filtro `assignee=abc` pode ser ignorado se o responsável precisar ser um número. `r.ValidateLenient` permite manter os filtros válidos. Prefira validação rigorosa em uma operação que altera dados, como atualizar o valor de uma compra.

```go
package issues

import (
	"github.com/laravel/go-framework/inertia"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"
)

type IssueFilters struct {
	Priority string                       `json:"priority"`
	Assignee int64                        `json:"assignee"`
	Search   validation.Sometimes[string] `json:"q,omitzero"`
	Labels   []int64                      `json:"labels"`
}

func (IssueFilters) Rules() validation.Rules {
	return validation.Rules{
		"priority": {rule.In("low", "high")},
		"q":        {rule.Max(100)},
	}
}

func Index(r *web.Request) *web.Response {
	var filters IssueFilters
	if err := r.ValidateLenient(&filters); err != nil {
		return web.Fail(err)
	}

	// Query the issues that match the filters...

	return inertia.Render("Issues/Index", inertia.Props{"filters": filters})
}
```

<a name="rules"></a>
## Como escolher as regras

O pacote `validation/rule` reúne regras combináveis. Comece por presença, defina o formato ou o intervalo e deixe para depois as verificações que dependem do banco. Leia a declaração de cada campo como uma frase sobre o que é permitido.

```go
"title": {rule.Required, rule.Max(255)},
```

<a name="presence-and-acceptance"></a>
### Presença e aceite

`Required` exige preenchimento e aceita zero e falso. `Filled` só exige conteúdo se a chave existir. `Present` exige a chave, `Missing` exige ausência até de um valor nulo e `Prohibited` admite ausência ou vazio. `Accepted` reconhece escolhas como `yes`, `on`, `1` e `true`. `Declined` reconhece `no`, `off`, `0` e `false`.

<a name="text-and-choices"></a>
### Textos e escolhas

`In` aceita valores de uma lista e `NotIn` exclui opções. `Confirmed` compara o campo com o de sufixo `_confirmation`. `Same` e `Different` comparam dois campos. Use `Alpha`, `AlphaNum`, `AlphaDash` ou `ASCII` para limitar os caracteres. `Lowercase` e `Uppercase` verificam a caixa. `StartsWith`, `EndsWith` e as variantes negativas lidam com prefixos e sufixos. Para um PIN, use `Digits`, `DigitsBetween`, `MinDigits` ou `MaxDigits`.

<a name="sizes-and-numbers"></a>
### Tamanhos e números

`Min`, `Max`, `Between` e `Size` podem medir o valor de um número, o tamanho de um texto, uma lista ou um arquivo. Para comparar campos, use `GT`, `GTE`, `LT` e `LTE`. `Decimal` e `DecimalBetween` controlam as casas decimais. `MultipleOf` verifica múltiplos. `Numeric`, `Integer` e `Boolean` validam o tipo esperado.

Em coleções use `List` para índices consecutivos, `Distinct` para impedir repetição e `Contains` ou `DoesntContain` para conferir elementos. `AllowedKeys` limita as chaves de um objeto.

```go
type UpdatePreferences struct {
	Preferences map[string]string `json:"preferences"`
}

func (UpdatePreferences) Rules() validation.Rules {
	return validation.Rules{
		"preferences": {
			rule.Required,
			rule.AllowedKeys("theme", "locale"),
			rule.RequiredKeys("theme"),
		},
	}
}
```

```go
type StoreProduct struct {
	Price    numeric.Decimal `json:"price"`
	Quantity int             `json:"quantity"`
}

func (StoreProduct) Rules() validation.Rules {
	return validation.Rules{
		"price":    {rule.Required, rule.Decimal(2), rule.Min(0)},
		"quantity": {rule.Required, rule.MultipleOf(12)},
	}
}
```

<a name="dates-and-times"></a>
### Datas e horários

`Date` reconhece uma data como `2026-02-28`. `DateTime` permite informar o instante com horário. Se o formulário usa dia, mês e ano, escreva o layout Go `02/01/2006` em `DateFormat`. Para o fuso, use `Timezone`. Com `Before` e `After` confira a relação entre início e fim.

```go
type StoreBooking struct {
	StartsOn string `json:"starts_on"`
	EndsOn   string `json:"ends_on"`
}

func (StoreBooking) Rules() validation.Rules {
	return validation.Rules{
		"starts_on": {rule.Required, rule.Date, rule.TodayOrAfter},
		"ends_on":   {rule.Required, rule.Date, rule.AfterOrEqual("starts_on")},
	}
}
```

<a name="formats"></a>
### Formatos prontos

Para e-mail e links use `Email` e `URL`. Restrinja protocolos com `URLSchemes`. Há regras para UUID, ULID, IP, IPv4, IPv6, endereço MAC, cor hexadecimal, JSON e Base64. Quando o formato for próprio, `Regex` exige um padrão e `NotRegex` o proíbe.

<a name="files"></a>
### Uploads

`File` verifica o envio e `Image` reconhece formatos de imagem como JPEG, PNG e WebP. `Mimes` e `MIMETypes` consideram o conteúdo. `Extensions` olha o nome. Um arquivo chamado `foto.png` pode conter outra coisa. Valide os bytes e limite o tamanho. `Max(2048)` admite até 2.048 quilobytes.

```go
type UpdateAvatar struct {
	Avatar *web.Upload `json:"avatar"`
}

func (UpdateAvatar) Rules() validation.Rules {
	return validation.Rules{
		"avatar": {rule.Required, rule.Image, rule.Max(2048)},
	}
}
```

<a name="database-records"></a>
### Registros existentes ou únicos

`Exists` confirma que uma categoria existe. `Unique` ajuda a avisar quando um e-mail já está em uso. Padronize o valor antes de comparar e mantenha a restrição única no banco para resolver cadastros simultâneos.

```go
type StoreMember struct {
	Email  string  `json:"email"`
	TeamID int64   `json:"team_id"`
	TagIDs []int64 `json:"tag_ids"`
}

func (StoreMember) Rules() validation.Rules {
	return validation.Rules{
		"email":     {rule.Required, rule.Email, rule.Unique("users", "email")},
		"team_id":   {rule.Required, rule.Exists("teams", "id")},
		"tag_ids":   {rule.Max(20)},
		"tag_ids.*": {rule.Exists("tags", "id")},
	}
}
```

<a name="ignoring-a-row"></a>
#### Como desconsiderar o próprio cadastro

Ao editar o perfil sem trocar o e-mail, a regra de unicidade pode encontrar a própria pessoa. Com `Ignore`, desconsidere a chave do registro autorizado. Use a identidade que o servidor conferiu ao decidir qual linha ignorar.

```go
package profile

import (
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"

	"app/models"
)

type UpdateProfile struct {
	Email string `json:"email"`
}

func (UpdateProfile) Rules(r *web.Request) (validation.Rules, error) {
	user := r.User[models.User]()

	return validation.Rules{
		"email": {rule.Required, rule.Email, rule.Unique("users", "email").Ignore(user.ID)},
	}, nil
}

func Update(r *web.Request) *web.Response {
	var form UpdateProfile
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	// Save the email address...

	return web.Back()
}
```

<a name="filtering-rows"></a>
#### Como filtrar a consulta

`Where` restringe as linhas consideradas em `Unique` e `Exists`. Se a loja tem várias filiais, por exemplo, confira a categoria dentro da filial correta.

```go
"category_id": {
	rule.Required,
	rule.Exists("categories", "id").Where(func(q *db.Query) *db.Query {
		return q.WhereNull("archived_at")
	}),
},
```

```go
package invitations

import (
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"
)

type StoreInvitation struct {
	Email string `json:"email"`
}

func (StoreInvitation) Rules(r *web.Request) (validation.Rules, error) {
	team, err := r.PathInt("team")
	if err != nil {
		return nil, err
	}

	return validation.Rules{
		"email": {rule.Required, rule.Email, rule.Unique("members", "email").Where(func(q *db.Query) *db.Query {
			return q.Where("team_id", "=", team)
		})},
	}, nil
}

// POST /teams/{team}/invitations
func Store(r *web.Request) *web.Response {
	var form StoreInvitation
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	// Send the invitation...

	return web.Back().With("status", "Invitation sent.")
}
```

<a name="current-password"></a>
### Confirmação da senha atual

Antes de alterar e-mail ou senha, `auth.CurrentPassword` confere se a senha informada corresponde à pessoa autenticada. Esse é um controle diferente da confirmação da nova senha digitada duas vezes.

```go
type UpdatePassword struct {
	CurrentPassword string `json:"current_password"`
	Password        string `json:"password"`
}

func (UpdatePassword) Rules() validation.Rules {
	return validation.Rules{
		"current_password": {rule.Required, auth.CurrentPassword},
		"password":         {rule.Required, rule.Min(8), rule.Max(72), rule.Confirmed},
	}
}
```

<a name="conditional-rules"></a>
## Condições entre campos

Para entrega em casa, exija o endereço com `RequiredIf`. `RequiredUnless` inverte a condição. `RequiredWith` e `RequiredWithAll` dependem do preenchimento de um ou de todos os campos relacionados. As variantes `Without` e `WithoutAll` observam o que ficou vazio. Para exigir ou proibir um campo segundo uma caixa marcada, procure `RequiredIfAccepted` ou `ProhibitedIfAccepted` e as respectivas versões `Declined`. `Prohibits` ajuda quando dois campos se excluem.

```go
"address": {rule.RequiredIf("delivery", "ship")},
```

<a name="nested-objects-and-lists"></a>
## Objetos e listas dentro do formulário

O caminho `items.*.quantity` aplica a regra a cada item. Se só a terceira quantidade falhar, o erro usa `items.2.quantity`, porque a contagem começa em zero. Uma regra de preço pode comparar o custo do mesmo item usando o asterisco nos dois caminhos.

```go
type StoreOrder struct {
	Email   string      `json:"email"`
	Address Address     `json:"address"`
	Items   []OrderItem `json:"items"`
}

type Address struct {
	Street  string `json:"street"`
	Country string `json:"country"`
}

type OrderItem struct {
	SKU      string `json:"sku"`
	Quantity int    `json:"quantity"`
}

func (StoreOrder) Rules() validation.Rules {
	return validation.Rules{
		"email":            {rule.Required, rule.Email},
		"address.street":   {rule.Required},
		"address.country":  {rule.Required, rule.Size(2)},
		"items":            {rule.Required, rule.Min(1)},
		"items.*.sku":      {rule.Required, rule.Distinct},
		"items.*.quantity": {rule.Required, rule.Between(1, 99)},
	}
}
```

<a name="custom-messages-and-labels"></a>
## Mensagens que ajudam a corrigir

Em `Labels`, troque um nome interno como `last_name` por “sobrenome”. Use `Messages` para dizer qual ação resolve a falha. `:attribute` recebe o rótulo, `:min` e `:max` os limites, `:other` o outro campo e `:format` o formato esperado. Nas listas, `:index` começa em zero e `:position` em um. A posição costuma ser melhor para a pessoa que preencheu o formulário.

```go
func (StorePost) Labels() validation.Labels {
	return validation.Labels{"body": "post body"}
}

func (StorePost) Messages() validation.Messages {
	return validation.Messages{
		"title.required":  "Every post needs a title.",
		"tags.*.distinct": "Tag #:position is listed twice.",
	}
}
```

<a name="custom-rules"></a>
## Como escrever uma regra

Crie um tipo com `Validate(ctx context.Context, field validation.Field) error`. Devolva `nil` se estiver tudo certo ou use `field.Fail` para informar o problema corrigível. Um erro inesperado na consulta impede a decisão e pode resultar em 500. No exemplo, o cupom precisa existir e estar no prazo. Para regras pequenas, há também `rule.Func`.

```go
package rules

import (
	"context"

	"github.com/laravel/go-framework/date"
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/validation"
)

type ValidCoupon struct{}

func (ValidCoupon) Validate(ctx context.Context, field validation.Field) error {
	exists, err := db.Table("coupons").
		Where("code", "=", field.String()).
		Where("expires_at", ">", date.Now(ctx)).
		Exists(ctx)
	if err != nil {
		return err
	}
	if !exists {
		return field.Fail("The :attribute isn't a valid coupon.")
	}

	return nil
}
```

```go
"coupon": {rule.Required, rules.ValidCoupon{}},
```

```go
"username": {rule.Func(func(ctx context.Context, field validation.Field) error {
	if field.String() == "admin" {
		return field.Fail("The :attribute is reserved.")
	}

	return nil
})},
```

```go
return &validation.Failure{
	Rule:    "coupon",
	Message: "The :attribute must start with :prefix.",
	Replace: map[string]string{"prefix": "SAVE"},
}
```

<a name="validating-data-without-a-request"></a>
### Validação fora do HTTP

Ao importar uma planilha por um comando, use `validation.Validator` com o contexto do comando. Assim o importador também consegue rodar regras que consultam o banco. Trate erros de campo separadamente de falhas de execução para informar quais linhas a pessoa pode corrigir.

```go
package imports

import (
	"context"
	"reflect"

	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
)

type ImportedUser struct {
	Name  string `json:"name"`
	Email string `json:"email"`
}

func (ImportedUser) Rules() validation.Rules {
	return validation.Rules{
		"name":  {rule.Required, rule.Max(255)},
		"email": {rule.Required, rule.Email, rule.Unique("users", "email")},
	}
}

func checkRow(ctx context.Context, row []string) (validation.Errors, error) {
	validator := validation.Validator{Rules: ImportedUser{}.Rules()}

	return validator.Validate(ctx, validation.Input{
		Data: map[string]any{"name": row[0], "email": row[1]},
		Type: reflect.TypeFor[ImportedUser](),
	})
}
```

<a name="testing"></a>
## Como testar as regras

Envie dados inválidos deliberadamente. `AssertInvalid` confere o campo, `AssertInvalidMessage` confirma a mensagem e `AssertValid` verifica o caso bem-sucedido. Para formulários separados, use as variantes com `In`. Um teste que só confere 422 não descobre se o erro veio do campo errado.

```go
package feature_test

import (
	"net/url"
	"testing"

	"app/tests"
)

func TestPostsNeedATitle(t *testing.T) {
	client := tests.New(t)

	client.Post("/posts", url.Values{"body": {"A post about Go."}}).
		AssertInvalid("title").
		AssertInvalidMessage("title", "is required").
		AssertValid("body")

	client.PostJSON("/posts", map[string]any{"title": ""}).
		AssertStatus(422).
		AssertJSONPath("errors.title", []string{"The title field is required."})
}
```

```go
client.Post("/login", url.Values{"email": {""}}).
	AssertInvalidIn("login", "email")
```
