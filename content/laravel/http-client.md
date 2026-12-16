<a name="introduction"></a>
## Como conversar com uma API externa

Ao abrir um perfil, sua aplicação pode buscar informações em outro serviço. O pacote `httpclient` permite enviar a requisição, estabelecer um prazo e interpretar a resposta. Passe a requisição recebida pelo handler ou o contexto de um job. Isso mantém as opções da aplicação e permite substituir chamadas reais durante os testes.

<a name="making-requests"></a>
## Enviar uma requisição

Escolha `Get`, `Post`, `Put`, `Patch`, `Delete` ou `Head` de acordo com a operação. Para outro verbo, use `Send` com método e endereço. A chamada comum aguarda a leitura do corpo. Diferencie a falha de conexão de uma resposta HTTP válida que informa um problema, como um perfil inexistente.

```go
package profiles

import (
	"github.com/laravel/go-framework/httpclient"
	"github.com/laravel/go-framework/web"
)

func Show(r *web.Request) *web.Response {
	res, err := httpclient.Get(r, "https://api.github.com/users/taylorotwell")
	if err != nil {
		return web.Fail(err)
	}

	return web.Text(res.Text())
}
```

<a name="responses"></a>
### Ler a resposta

Inspecione `Status`, `Header`, `Body` e o endereço final. `Successful` reconhece a faixa 2xx. `Redirect` identifica 3xx. `ClientError` e `ServerError` distinguem erros do pedido e do serviço. `Failed` reúne as duas categorias de erro.

Leia texto com `Text` ou decodifique os dados com `JSON`, fornecendo um ponteiro. Declare tags de JSON nos campos da estrutura. A versão do decodificador usada pelo Laravel exige correspondência exata dos nomes.

```go
type GitHubUser struct {
	Login string `json:"login"`
	Name  string `json:"name"`
}

var user GitHubUser
if err := res.JSON(&user); err != nil {
	return web.Fail(err)
}
```

<a name="request-data"></a>
### Enviar dados

A opção `JSON` codifica o corpo da requisição. `Query` acrescenta parâmetros ao endereço, inclusive quando a URL já contém uma consulta. `Form` envia campos de formulário. Para dados em outro formato, configure `Body` ou `BodyFile`. Um caminho relativo de arquivo parte da pasta da aplicação.

```go
res, err := httpclient.JSON(map[string]string{"name": "Steve", "role": "Network Administrator"}).
	Post(r, "https://example.com/users")
```

```go
res, err := httpclient.Query(url.Values{"name": {"Taylor"}, "page": {"2"}}).
	Get(r, "https://example.com/users")
```

```go
res, err := httpclient.Form(url.Values{"name": {"Sara"}, "role": {"Privacy Consultant"}}).Post(r, "https://example.com/users")

res, err = httpclient.Body([]byte("Remember the milk."), "text/plain").Put(r, "https://example.com/notes/1")

res, err = httpclient.BodyFile("storage/app/backup.zip", "application/zip").Put(r, "https://example.com/backups/latest")
```

<a name="attaching-files"></a>
### Anexar arquivos

`Attach` associa o nome de um campo a um anexo multipart. O formulário pode carregar campos de texto ao lado dos arquivos. Escolha entre um arquivo em disco e bytes já disponíveis em memória. Se necessário, informe o nome e o tipo de conteúdo esperados pelo serviço.

Para encaminhar uma foto recém-enviada, aproveite o anexo do upload durante a própria requisição. Se o envio precisar ficar na fila, salve antes uma cópia persistente. Os arquivos temporários são removidos ao terminar a requisição.

```go
res, err := httpclient.Attach("report", httpclient.AttachFile("storage/app/reports/q3.pdf")).
	Form(url.Values{"quarter": {"Q3"}}).
	Post(r, "https://example.com/reports")
```

```go
httpclient.AttachFile("storage/app/exports/1234.tmp").As("export.csv").WithMime("text/csv")
```

```go
type PhotoForm struct {
	Photo *web.Upload `json:"photo"`
}

func Store(r *web.Request) *web.Response {
	var form PhotoForm
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	_, err := httpclient.EnsureSuccessful().Attach("photo", form.Photo.Attachment()).Post(r, "https://storage.example.com/photos")
	if err != nil {
		return web.Fail(err)
	}

	return web.Back()
}
```

<a name="headers"></a>
### Cabeçalhos

`Header` define um cabeçalho e `Headers` aplica vários. Um valor novo substitui a definição anterior de mesmo nome. Use `AcceptJSON` para informar ao serviço que espera uma resposta em JSON. Em operações que aceitam repetição controlada, preserve a mesma chave de idempotência entre as tentativas.

```go
res, err := httpclient.Headers(map[string]string{"X-Tenant": "acme", "X-Locale": "en"}).
	Header("Idempotency-Key", "user-1234").
	JSON(map[string]string{"name": "Taylor"}).
	Post(r, "https://example.com/users")
```

```go
res, err := httpclient.AcceptJSON().Get(r, "https://example.com/users")

res, err = httpclient.Accept("text/csv").Get(r, "https://example.com/reports/monthly")
```

<a name="authentication"></a>
### Autenticar uma integração

Leia o token da configuração durante a criação dos serviços e recupere-o no handler por `services.From(r)`. A opção `Token` monta o cabeçalho de autorização. Se a API utilizar autenticação básica, configure `BasicAuth`. Deixe credenciais reais fora do repositório e dos exemplos de teste.

```go
// services/services.go
type Services struct {
	GitHubToken string
}

func New(env *config.Env, app *laravel.App) Services {
	return Services{GitHubToken: env.String("GITHUB_TOKEN", "")}
}
```

```go
package profiles

import (
	"github.com/laravel/go-framework/httpclient"
	"github.com/laravel/go-framework/web"

	"app/services"
)

func Show(r *web.Request) *web.Response {
	res, err := httpclient.Token(services.From(r).GitHubToken).Get(r, "https://api.github.com/user")
	if err != nil {
		return web.Fail(err)
	}

	return web.Text(res.Text())
}
```

```go
res, err := httpclient.BasicAuth("taylor@laravel.com", "secret").Get(r, "https://example.com/user")
```

<a name="base-urls-and-reusable-clients"></a>
### Preparar um cliente reutilizável

Crie uma configuração comum com `BaseURL`, o formato de resposta e os cabeçalhos recorrentes. Cada opção gera um novo cliente sem alterar o anterior. Assim, você pode compartilhar a configuração entre operações e definir parâmetros particulares em uma chamada. Teste como os caminhos relativos se combinam com a base escolhida.

```go
// services/services.go
type Services struct {
	GitHub *httpclient.Client
}

func New(env *config.Env, app *laravel.App) Services {
	return Services{
		GitHub: httpclient.BaseURL("https://api.github.com").
			Token(env.String("GITHUB_TOKEN", "")).
			AcceptJSON().
			EnsureSuccessful(),
	}
}
```

```go
func Dashboard(r *web.Request) *web.Response {
	github := services.From(r).GitHub

	user, err := github.Get(r, "/user")
	if err != nil {
		return web.Fail(err)
	}

	repos, err := github.Query(url.Values{"per_page": {"100"}}).Get(r, "/user/repos")
	if err != nil {
		return web.Fail(err)
	}

	// ...
}
```

<a name="url-parameters"></a>
### Parâmetros de caminho

Use marcadores como `{name}` e passe os valores a `URLParameters`. Assim, um identificador fornecido por outra pessoa é tratado como parte do caminho e recebe a codificação apropriada. A expansão especial `{+name}` permite preservar partes estruturais de um endereço. Reserve-a para bases confiáveis da integração.

```go
res, err := httpclient.URLParameters("owner", "laravel", "repo", "framework").
	Get(r, "https://api.github.com/repos/{owner}/{repo}")
```

<a name="timeouts"></a>
### Limitar a espera

Os prazos iniciais são de 30 segundos para a resposta inteira e 10 para estabelecer a conexão. Ajuste `Timeout` e `ConnectTimeout` ao tempo que a tela pode esperar. Um `httpclient.ConnectionError` pode indicar vencimento do prazo. A operação também observa o cancelamento do contexto.

```go
res, err := httpclient.Timeout(3*time.Second).Get(r, "https://example.com")
```

<a name="retries"></a>
### Tentar novamente sem duplicar ações

`Retry` recebe o total de tentativas e as esperas. Com várias durações, o cliente percorre a lista e repete a última quando necessário. `RetryWhen` permite limitar as tentativas a falhas transitórias. Antes de repetir uma gravação, confira se o serviço aceita uma chave de idempotência ou outro mecanismo que impeça duplicação.

Para 429 e 503, `RetryAfter` interpreta segundos ou data no cabeçalho `Retry-After`. Uma espera maior que o prazo disponível encerra as tentativas. Cada tentativa pode ter um prazo próprio. Use `TotalTimeout` para limitar a soma das chamadas e das pausas. Um job pode retomar o trabalho depois se a espera for longa.

```go
res, err := httpclient.JSON(map[string]string{"event": "order.shipped"}).
	Retry(3, 100*time.Millisecond).
	Post(r, "https://example.com/webhooks")

res, err = httpclient.Retry(5, 100*time.Millisecond, 200*time.Millisecond, 400*time.Millisecond, 800*time.Millisecond).
	Get(r, "https://example.com")
```

```go
type ReserveStock struct {
	SKU      string `json:"sku"`
	Quantity int    `json:"quantity"`
}

func (j ReserveStock) Handle(ctx context.Context) error {
	_, err := httpclient.JSON(j).Retry(3, time.Second).TotalTimeout(10*time.Second).
		Post(ctx, "https://warehouse.example.com/reservations")
	if status, ok := errors.AsType[*httpclient.StatusError](err); ok {
		if wait, ok := status.Response.RetryAfter(ctx); ok {
			return queue.Release(wait)
		}
	}

	return err
}
```

```go
res, err := httpclient.Timeout(2*time.Second).
	Retry(5, 200*time.Millisecond, 400*time.Millisecond, 800*time.Millisecond).
	TotalTimeout(5*time.Second).
	Get(r, "https://api.github.com/users/taylorotwell")
```

```go
res, err := httpclient.Retry(3, 100*time.Millisecond).
	RetryWhen(func(err error, attempt int) bool {
		_, unreachable := errors.AsType[*httpclient.ConnectionError](err)

		return unreachable
	}).
	Get(r, "https://example.com")
```

<a name="error-handling"></a>
### Distinguir os erros

Com `EnsureSuccessful`, uma resposta fora da faixa 2xx produz `httpclient.StatusError`. Também é possível conferir a resposta depois de recebê-la. Falhas ao alcançar o serviço geram `ConnectionError`. Um corpo incompatível com a estrutura solicitada produz `DecodeError`.

Use `errors.As` para escolher o tratamento. Um cliente pode receber uma explicação de indisponibilidade enquanto o sistema registra os detalhes técnicos necessários ao diagnóstico.

```go
res, err := httpclient.EnsureSuccessful().Get(r, "https://api.github.com/users/taylorotwell")
```

```go
res, err := httpclient.EnsureSuccessful().Get(r, "https://api.github.com/users/taylorotwell")

var failed *httpclient.ConnectionError
var status *httpclient.StatusError
switch {
case errors.As(err, &failed) && failed.Timeout():
	// ...
case errors.As(err, &status) && status.Response.Status == http.StatusNotFound:
	// ...
case err != nil:
	return web.Fail(err)
}
```

```text
httpclient: the request to https://api.example.com/users returned 404 Not Found: {"message":"Not found"}
```

<a name="concurrent-requests"></a>
## Consultas independentes

A descrição de um repositório e a versão mais recente podem ser consultadas ao mesmo tempo. O cliente aceita uso concorrente. Guarde cada resultado separadamente e espere todos antes de montar a resposta. Em uma lista grande, limite a concorrência para respeitar a capacidade do serviço externo.

```go
var repo, release *httpclient.Response
var repoErr, releaseErr error
var requests sync.WaitGroup
requests.Go(func() {
	repo, repoErr = httpclient.Get(r, "https://api.github.com/repos/laravel/framework")
})
requests.Go(func() {
	release, releaseErr = httpclient.Get(r, "https://api.github.com/repos/laravel/framework/releases/latest")
})
requests.Wait()

if err := errors.Join(repoErr, releaseErr); err != nil {
	return web.Fail(err)
}
```

```go
orgs := []string{"laravel", "golang", "kubernetes"}
responses := make([]*httpclient.Response, len(orgs))
errs := make([]error, len(orgs))
slots := make(chan struct{}, 5)

var requests sync.WaitGroup
for i, org := range orgs {
	requests.Go(func() {
		slots <- struct{}{}
		defer func() { <-slots }()
		responses[i], errs[i] = httpclient.URLParameters("org", org).Get(r, "https://api.github.com/orgs/{org}")
	})
}
requests.Wait()
```

<a name="streaming-responses"></a>
## Receber o conteúdo por partes

`Stream` devolve uma resposta de `net/http` ao receber os cabeçalhos. Consuma e feche o corpo. O prazo limita cada espera pelo próximo trecho. Isso permite acompanhar uma exportação demorada enquanto ela continua entregando dados.

Com `web.Proxy`, a aplicação repassa a resposta ao visitante sem reunir o corpo inteiro em memória. O Laravel omite cabeçalhos da conexão e `Set-Cookie` do serviço remoto. Você pode ajustar o nome do download antes de enviar.

```go
res, err := httpclient.EnsureSuccessful().Stream(r, http.MethodGet, "https://example.com/exports/orders.csv")
if err != nil {
	return web.Fail(err)
}
defer res.Body.Close()

if err := storage.Use("local").WriteStream(r, "exports/orders.csv", res.Body); err != nil {
	return web.Fail(err)
}
```

```go
func Invoice(r *web.Request) *web.Response {
	res, err := httpclient.Token(services.From(r).BillingKey).
		EnsureSuccessful().
		Stream(r, http.MethodGet, "https://billing.example.com/invoices/"+r.PathValue("invoice")+".pdf")
	if err != nil {
		return web.Fail(err)
	}

	return web.Proxy(res).WithHeader("Content-Disposition", `attachment; filename="invoice.pdf"`)
}
```

<a name="server-sent-events"></a>
### Eventos enviados pelo servidor

Algumas APIs entregam uma resposta como sequência de eventos SSE. `httpclient.Events` reúne os pedaços até formar cada evento. Consulte `Data` ou use `JSON` para interpretá-lo. Ao testar, interrompa a conexão no meio de uma resposta para verificar se o handler libera os recursos e trata o erro.

```go
func Chat(r *web.Request) *web.Response {
	res, err := httpclient.Token(services.From(r).OpenAIKey).
		JSON(map[string]any{
			"model":    "gpt-4o-mini",
			"stream":   true,
			"messages": []map[string]string{{"role": "user", "content": "Write a haiku about Go."}},
		}).
		EnsureSuccessful().
		Stream(r, http.MethodPost, "https://api.openai.com/v1/chat/completions")
	if err != nil {
		return web.Fail(err)
	}
	defer res.Body.Close()

	var reply strings.Builder
	for event, err := range httpclient.Events(res.Body) {
		if err != nil {
			return web.Fail(err)
		}
		if event.Data == "[DONE]" {
			break
		}
		var delta struct {
			Choices []struct {
				Delta struct {
					Content string `json:"content"`
				} `json:"delta"`
			} `json:"choices"`
		}
		if err := event.JSON(&delta); err == nil && len(delta.Choices) > 0 {
			reply.WriteString(delta.Choices[0].Delta.Content)
		}
	}

	return web.Text(reply.String())
}
```

<a name="configuring-the-client"></a>
## Padrões da aplicação

Configure `HTTP` em `laravel.Options` para ajustar os limites e o comportamento comum do cliente. O padrão admite até dez redirecionamentos. Mantenha integrações construídas sobre o cliente da aplicação para que os mesmos ajustes e simulações alcancem todas as chamadas.

```go
HTTP: func(client *httpclient.Client) *httpclient.Client {
	return client.Timeout(10 * time.Second).UserAgent("Acme/1.0")
},
```

<a name="hooks"></a>
### Ações antes e depois do envio

`BeforeSending` pode inserir um identificador da equipe ou assinar a requisição. Se o callback devolver um erro, o envio falha. `AfterResponse` permite observar o resultado. Ao precisar ler o corpo para calcular uma assinatura, use `req.GetBody` para obter uma cópia sem consumir o conteúdo original.

```go
HTTP: func(client *httpclient.Client) *httpclient.Client {
	return client.
		BeforeSending(func(req *http.Request) error {
			if req.URL.Host == "api.example.com" {
				req.Header.Set("X-Tenant", "acme")
			}

			return nil
		}).
		AfterResponse(func(res *httpclient.Response) {
			slog.Debug("API response", "status", res.Status)
		})
},
```

<a name="transports-and-redirects"></a>
### Transporte e redirecionamentos

Defina `Transport` para uma integração que exija proxy, certificado próprio ou outro `http.RoundTripper`. `CheckRedirect` permite decidir se o cliente seguirá o próximo endereço. Reutilize o transporte para aproveitar as conexões existentes e manter os testes sob controle.

```go
transport := http.DefaultTransport.(*http.Transport).Clone()
transport.TLSClientConfig = &tls.Config{RootCAs: pool}

api := httpclient.Transport(transport).CheckRedirect(func(*http.Request, []*http.Request) error {
	return http.ErrUseLastResponse
})
```

<a name="logging"></a>
## Acompanhar as chamadas

Com `LOG_LEVEL=debug`, confira o método, o endereço, o status e a duração de cada chamada. Credenciais e parâmetros de consulta são omitidos desses endereços. Evite colocar segredos também nos segmentos do caminho. O cabeçalho `traceparent` permite relacionar chamadas entre serviços que participam do rastreamento.

<a name="testing"></a>
## Testar uma integração

Comece por três cenários com respostas conhecidas. Verifique um cadastro válido, um registro ausente e uma interrupção de rede. Para cada caso, confira também o que a aplicação tentou enviar.

<a name="faking-responses"></a>
### Criar respostas simuladas

`httpclienttest.New` instala um cliente simulado que registra os pedidos. Uma chamada sem regra recebe inicialmente um 200 vazio. Use `Respond` para configurar padrões, status, cabeçalhos e conteúdo. `FailedConnection` permite verificar o tratamento de uma conexão que não chegou a ser estabelecida.

Ao testar a repetição após 429 ou 503, controle o relógio da aplicação. Chamadas que contornam o cliente do Laravel não passam por essa simulação.

```go
package feature_test

import (
	"testing"

	"github.com/laravel/go-framework/httpclienttest"

	"app/tests"
)

func TestShowsAGitHubProfile(t *testing.T) {
	client := tests.New(t)
	github := httpclienttest.New(client)

	client.Get("/profile").AssertOK()

	github.AssertSentCount(1)
}
```

```go
github := httpclienttest.New(client).
	Respond("api.github.com/users/*", httpclienttest.JSON(map[string]string{"login": "taylorotwell", "name": "Taylor Otwell"})).
	Respond("api.stripe.com/*", httpclienttest.JSON(map[string]string{"error": "card_declined"}).WithStatus(402)).
	Respond("example.com/health", httpclienttest.Status(503)).
	Respond("*", httpclienttest.Text("Hello World"))
```

```go
github := httpclienttest.New(client).Respond("api.github.com/*", httpclienttest.FailedConnection())
```

```go
func TestStockGivesUpWhenTheWarehouseIsDownForADay(t *testing.T) {
	client := tests.New(t).FreezeSecond()
	warehouse := httpclienttest.New(client)
	tomorrow := date.Now(client.Context()).Add(24 * time.Hour).UTC().Format(http.TimeFormat)
	warehouse.Respond("warehouse.example.com/*", httpclienttest.Status(503).WithHeader("Retry-After", tomorrow))

	client.GetJSON("/api/stock/SKU-001").AssertStatus(500)

	warehouse.AssertSentCount(1)
}
```

<a name="response-sequences"></a>
### Sequências de respostas

Use `NewSequence` para simular duas falhas seguidas de sucesso. Ao terminar a sequência, a próxima chamada recebe `httpclient.ErrNotFaked`. Defina `WhenEmpty` quando quiser que as chamadas seguintes recebam uma resposta padrão conhecida.

```go
github := httpclienttest.New(client).Respond("api.github.com/*", httpclienttest.NewSequence(
	httpclienttest.FailedConnection(),
	httpclienttest.Status(503),
	httpclienttest.JSON(map[string]string{"login": "taylorotwell"}),
))
```

```go
httpclienttest.NewSequence(httpclienttest.Text("Hello World")).WhenEmpty(httpclienttest.Status(404))
```

<a name="fake-callbacks"></a>
### Uma resposta que depende do pedido

`AnswerFunc` recebe a requisição simulada. Verifique, por exemplo, se o cabeçalho inclui o token fictício esperado e devolva sucesso somente nesse caso. Assim, o teste também detecta uma integração que esqueceu de enviar a autorização.

```go
api := httpclienttest.New(client).Respond("api.example.com/*", httpclienttest.AnswerFunc(func(req *httpclienttest.Request) httpclienttest.Answer {
	if req.HasHeader("Authorization", "Bearer secret") {
		return httpclienttest.Status(200)
	}

	return httpclienttest.Status(401)
}))
```

<a name="faking-streamed-responses"></a>
### Simular uma resposta em fluxo

Forneça um corpo no formato SSE para conferir a leitura de vários eventos. A simulação entrega os bytes de uma vez. Para investigar intervalos reais entre trechos, use um servidor local controlado pelo teste e autorize explicitamente seu endereço na simulação.

```go
client := tests.New(t)
httpclienttest.New(client).Respond("api.openai.com/*", httpclienttest.Text(
	"data: {\"choices\":[{\"delta\":{\"content\":\"Hel\"}}]}\n\n"+
		"data: {\"choices\":[{\"delta\":{\"content\":\"lo!\"}}]}\n\n"+
		"data: [DONE]\n\n",
).WithHeader("Content-Type", "text/event-stream"))

client.Get("/chat").AssertOK().AssertSee("Hello!")
```

<a name="inspecting-requests"></a>
### Conferir as requisições feitas

`AssertSent` passa quando pelo menos uma chamada atende à condição. Inspecione método, endereço, campos, JSON e anexos. Todas as tentativas entram no histórico. `Sent` permite olhar os pedidos e `Recorded` permite associá-los às respostas. Uma falha antes da resposta pode deixar esse campo nulo.

```go
github.AssertSent(func(req *httpclienttest.Request) bool {
	return req.Method == http.MethodPost &&
		req.URL == "https://example.com/users" &&
		req.HasHeader("X-Tenant", "acme") &&
		req.Data()["name"] == "Taylor"
})

github.AssertNotSent(func(req *httpclienttest.Request) bool { return strings.Contains(req.URL, "/posts") })
github.AssertSentCount(5)
github.AssertNothingSent()
```

```go
github.AssertSent(func(req *httpclienttest.Request) bool { return req.HasFile("report", "q3.pdf") })
```

```go
recorded := github.Recorded()
if recorded[0].Response.Status != 500 {
	t.Errorf("the first request got %d", recorded[0].Response.Status)
}
```

<a name="stray-requests"></a>
### Recusar chamadas inesperadas

Use `PreventStrayRequests` para descobrir um endereço que não corresponde a nenhuma simulação. O teste receberá `httpclient.ErrNotFaked` em vez do sucesso vazio. Quando houver um servidor local de teste, libere somente o padrão de endereço que ele utiliza.

```go
github := httpclienttest.New(client).
	Respond("api.github.com/*", httpclienttest.JSON(map[string]string{"login": "taylorotwell"})).
	PreventStrayRequests()
```

```go
server := httptest.NewServer(handler)
t.Cleanup(server.Close)

github := httpclienttest.New(client).
	Respond("api.github.com/*", httpclienttest.JSON(map[string]string{"login": "taylorotwell"})).
	AllowStrayRequests(server.URL + "/*")
```
