<a name="introduction"></a>
## Antes e depois do handler

Imagine que só assinantes podem baixar um relatório. Seria fácil esquecer a verificação em um dos downloads. Um middleware resolve isso ao envolver o handler. Ele recebe o pedido, decide se o trabalho pode continuar e, na volta, ainda pode modificar a resposta.

<a name="defining-middleware"></a>
## Como definir um middleware

Implemente o método `Handle`. O parâmetro `next` representa a próxima etapa. Para liberar o pedido, devolva `next(r)`. Para interromper, devolva uma resposta imediatamente. No exemplo de assinatura, a pessoa precisa estar identificada antes da consulta. Se a verificação falhar, repasse o erro com `web.Fail`. Para uma regra pequena, também existe `web.MiddlewareFunc`.

```go
package billing

import (
	"github.com/laravel/go-framework/web"

	"app/models"
	"app/store"
)

// Subscribed sends users without an active subscription to the pricing page.
type Subscribed struct{}

func (Subscribed) Handle(r *web.Request, next web.Next) *web.Response {
	user := r.User[models.User]()

	subscribed, err := store.HasSubscription(r, user.ID)
	if err != nil {
		return web.Fail(err)
	}
	if !subscribed {
		return web.Redirect("/pricing")
	}

	return next(r)
}
```

```go
func noIndex(r *web.Request, next web.Next) *web.Response {
	return next(r).WithHeader("X-Robots-Tag", "noindex")
}

route.Middleware(web.MiddlewareFunc(noIndex)).Get("/preview", preview.Show)
```

<a name="middleware-with-settings"></a>
### Opções que mudam por rota

Uma parte do site pode exigir o plano básico e outra o plano profissional. Guarde a opção em um campo da struct do middleware e informe-a ao cadastrar a rota. Se a pessoa estiver autenticada mas não tiver o plano exigido, a resposta pode ser 403.

```go
package billing

import (
	"net/http"

	"github.com/laravel/go-framework/web"

	"app/models"
	"app/store"
)

// Plan forbids users whose plan isn't Name.
type Plan struct {
	Name string
}

func (m Plan) Handle(r *web.Request, next web.Next) *web.Response {
	user := r.User[models.User]()

	plan, err := store.PlanOf(r, user.ID)
	if err != nil {
		return web.Fail(err)
	}
	if plan != m.Name {
		return web.Abort(http.StatusForbidden)
	}

	return next(r)
}
```

```go
import "github.com/laravel/go-framework/auth"

route.Middleware(auth.Authenticate{}, billing.Plan{Name: "team"}).Get("/team/members", members.Index)
```

<a name="middleware-and-responses"></a>
### Como modificar a resposta

Guarde o retorno de `next(r)`, acrescente um header como `Server-Timing` e devolva o resultado. O middleware recebe uma resposta mesmo quando o handler devolve um 404 ou ocorre um erro 500. Para medir também a transferência de um arquivo, registre o fim em `r.OnFinish`.

```go
package metrics

import (
	"fmt"
	"time"

	"github.com/laravel/go-framework/web"
)

// Timing reports how long the application took in the Server-Timing header.
type Timing struct{}

func (Timing) Handle(r *web.Request, next web.Next) *web.Response {
	start := time.Now()

	res := next(r)
	res.Header.Set("Server-Timing", fmt.Sprintf("app;dur=%d", time.Since(start).Milliseconds()))

	return res
}
```

<a name="registering-middleware"></a>
## Onde registrar cada regra

Antes de escolher um lugar, liste as rotas que realmente precisam da regra. Uma verificação de assinatura interessa a parte das páginas. Um identificador comum a toda requisição é um caso diferente.

<a name="global-middleware"></a>
### Regras globais

Em `bootstrap/app.go`, configure a função `Middleware`. `Append` acrescenta ao fim da sequência global e `Prepend` ao início. Nessa etapa o roteador ainda pode não ter escolhido o handler e a sessão do grupo web ainda não foi iniciada.

```go
package bootstrap

import (
	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/config"

	"app/security"
)

func Options() laravel.Options {
	return laravel.Options{
		// ...

		Middleware: func(m *laravel.Middleware, cfg *config.Config) {
			m.Global.Append(security.Headers{})
		},
	}
}
```

<a name="assigning-middleware-to-routes"></a>
### Regras específicas

Ao encadear `Middleware` no registro de uma rota, você deixa a exigência visível ao lado do caminho. Para repetir a mesma exigência em rotas relacionadas, use o roteador do grupo.

```go
import (
	"github.com/laravel/go-framework/auth"
	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/routing"

	"app/handlers/profile"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/profile", profile.Show).Middleware(auth.Authenticate{})
}
```

```go
account := route.Middleware(auth.Authenticate{})

account.Get("/profile", profile.Show)
account.Get("/invoices", invoices.Index)
```

<a name="middleware-groups"></a>
### Grupos web e API

O arquivo `routes/web.go` usa o grupo `web`. O arquivo `routes/api.go` usa `api`. Você pode ampliar cada grupo separadamente em `bootstrap/app.go`. Esse é um bom lugar para regras compartilhadas por todas as páginas, mas desnecessárias na API.

```go
Middleware: func(m *laravel.Middleware, cfg *config.Config) {
	m.Web.Append(locale.FromSession{})
	m.API.Append(apikeys.Required{})
},
```

```go
func subscribers() []web.Middleware {
	return []web.Middleware{auth.Authenticate{}, auth.EnsureEmailIsVerified{}, billing.Subscribed{}}
}

route.Prefix("/reports").Middleware(subscribers()...).Group(func(route *routing.Router) {
	// ...
})
```

<a name="excluding-middleware"></a>
### Como abrir uma exceção

`Without` remove o tipo indicado da sequência de rota ou grupo. A comparação é pelo tipo, portanto um valor diferente no campo do plano não cria outra categoria de middleware. Uma página para contratar assinatura, por exemplo, precisa continuar aberta para quem ainda não é assinante.

```go
account := route.Middleware(auth.Authenticate{}, billing.Subscribed{})

account.Get("/invoices", invoices.Index)
account.Get("/billing", subscriptions.Edit).Without(billing.Subscribed{})
```

<a name="ordering"></a>
### Por que a ordem importa

A entrada passa pela sequência global, pelo grupo e pelas regras da rota antes de chegar ao handler. Ao voltar, a resposta passa pelas funções na ordem inversa. `StartSession` deve vir antes de `auth.Session` porque o segundo consulta o que o primeiro acabou de carregar.

```shell
go run . route:list --middleware
```

<a name="laravels-default-middleware"></a>
## O que já vem configurado

O tratamento de proxies ocorre antes dos demais. A sequência global inclui `SecurityHeaders`, `TrustHosts`, `HandleCORS`, manutenção, adaptação dos métodos dos formulários, remoção de espaços de strings e conversão de entradas vazias em `nil`. Senhas merecem tratamento próprio e não são aparadas como texto comum.

No grupo web entram `EncryptCookies`, `StartSession` e `ValidateCSRFToken`. O projeto inicial adiciona a autenticação por sessão e a integração com Inertia. O grupo de API começa vazio.

<a name="customizing-the-defaults"></a>
### Ajustes nas regras padrão

Com `m.Replace`, troque uma configuração sem mudar a posição da regra. `m.Remove` retira o middleware. Antes de remover um tratamento para tudo, veja se `Except` permite preservar apenas o campo que você quer, como uma biografia em que os espaços têm significado.

```go
import (
	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/middleware"
)

Middleware: func(m *laravel.Middleware, cfg *config.Config) {
	m.Replace(middleware.ValidateCSRFToken{Except: []string{"webhooks/*"}})
	m.Replace(middleware.TrimStrings{Except: []string{"profile.bio"}})

	m.Remove(middleware.ConvertEmptyStrings{})
},
```

<a name="trusting-proxies"></a>
### Proxies confiáveis

Um proxy recebe o pedido do visitante e o repassa ao servidor. Quando ele termina a conexão HTTPS, a aplicação usa os headers encaminhados para identificar o protocolo e o IP de origem. Cadastre somente proxies sob seu controle. Do contrário, um cliente poderia declarar o próprio IP em `X-Forwarded-For`.

```go
Middleware: func(m *laravel.Middleware, cfg *config.Config) {
	m.Proxies = []string{"10.0.0.0/8"}
},
```

<a name="trusting-hosts"></a>
### Quais hosts a aplicação atende

Em produção, o padrão considera o domínio de `APP_URL` e seus subdomínios. Hosts indevidos podem receber 400. Isso evita gerar links absolutos para outro site a partir de um header Host forjado. Ao substituir a lista, inclua também o domínio principal. `*.example.com` cobre subdomínios, mas não cobre `example.com` sozinho. Nos ambientes local e de teste a checagem é dispensada.

```go
Middleware: func(m *laravel.Middleware, cfg *config.Config) {
	m.Replace(middleware.TrustHosts{
		Hosts: []string{"example.com", "*.example.com", "example.org"},
	})
},
```

<a name="security-headers"></a>
### Headers de segurança

`X-Frame-Options: SAMEORIGIN` limita quem pode incorporar a página em um frame. `X-Content-Type-Options: nosniff` orienta o navegador a respeitar o tipo de conteúdo declarado. Essas proteções também alcançam páginas de erro e arquivos públicos. Se uma página realmente precisar de outra política, limite a alteração ao caso necessário.

```go
Middleware: func(m *laravel.Middleware, cfg *config.Config) {
	m.Remove(middleware.SecurityHeaders{})
	m.Web.Prepend(middleware.SecurityHeaders{})
},
```

```go
route.Get("/widget", widget.Show).Without(middleware.SecurityHeaders{})
```

<a name="rate-limiting"></a>
## Limites de uso

Com `Throttle`, você controla quantas chamadas uma rota aceita num intervalo. Um formulário que envia e-mails é um bom candidato. Ao ultrapassar a cota, o cliente recebe `429 Too Many Requests` e deve aguardar. Veja os critérios em [rate limiting](rate-limiting.md).

```go
import (
	"github.com/laravel/go-framework/middleware"
	"github.com/laravel/go-framework/rate"
)

route.Post("/messages", messages.Store).Middleware(middleware.Throttle{Limit: rate.PerMinute(60)})
```

<a name="cache-headers"></a>
## Cache da resposta HTTP

Os campos de `CacheHeaders` orientam o navegador e os proxies sobre reutilização. Uma lista pública de planos pode ser compartilhada. Uma tela com dados pessoais deve ficar privada ou usar `NoStore`. `MaxAge` indica o tempo de validade. Um `ETag` identifica uma versão do conteúdo e pode permitir uma resposta 304 sem reenviar o corpo.

```go
import (
	"time"

	"github.com/laravel/go-framework/middleware"
)

route.Get("/plans", plans.Index).Middleware(middleware.CacheHeaders{
	Public: true,
	MaxAge: time.Hour,
	ETag:   true,
})
```

<a name="standard-middleware"></a>
## Middleware de bibliotecas Go

Muitas bibliotecas recebem um `http.Handler` e devolvem outro. Use `web.WrapMiddleware` para adaptar essa função à sequência do Laravel. Ao reutilizar uma biblioteca, confira quem escreve os headers para evitar duas regras disputando o mesmo resultado.

```go
import (
	"github.com/unrolled/secure"

	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/web"
)

Middleware: func(m *laravel.Middleware, cfg *config.Config) {
	headers := secure.New(secure.Options{
		FrameDeny:          true,
		ContentTypeNosniff: true,
	})

	m.Global.Append(web.WrapMiddleware(headers.Handler))
},
```
