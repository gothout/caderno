<a name="introduction"></a>
## Por que a sessão precisa de proteção?

Imagine que você já entrou no site da biblioteca. O navegador consegue enviar o cookie da sua sessão sem pedir a senha outra vez. CSRF é o risco de outra página induzir o navegador a enviar uma ação que você não escolheu, como trocar o e-mail do cadastro. Evite alterar dados com GET. A proteção do grupo web se concentra nos pedidos que podem mudar estado.

```html
<form action="https://your-application.com/user/email" method="POST">
	<input type="email" name="email" value="malicious-email@example.com">
</form>

<script>
	document.forms[0].submit();
</script>
```

<a name="how-laravel-protects-your-application"></a>
## Como o Laravel verifica o envio

`ValidateCSRFToken` verifica a informação de origem em `Sec-Fetch-Site`. Quando o navegador informa a mesma origem, o pedido pode seguir. Nos demais casos, precisa apresentar um token que corresponda à sessão. Se faltar ou estiver incorreto, a resposta é 419. Quando a sessão é renovada, o token muda. Uma página aberta há muito tempo pode precisar ser atualizada.

<a name="sending-the-token"></a>
## Como incluir o token

O token acompanha a sessão atual. Mesmo quando seu navegador fornece os dados de origem pelo HTTPS, prepare os formulários para os casos em que essa informação não vem. Um token fixo gravado no código não serviria para distinguir as sessões.

<a name="forms"></a>
### Formulários HTML

Em templates, use `csrfField` para gerar um campo oculto chamado `_token`. O helper usa o valor disponível em `r.Session().Token()`. Confira o HTML final e veja como o campo segue junto com os demais valores enviados.

```html
<form method="POST" action="/profile">
    {{csrfField}}

    <!-- Renders <input type="hidden" name="_token" value="..."> -->
</form>
```

<a name="javascript"></a>
### Chamadas JavaScript

O cookie `XSRF-TOKEN` permite que bibliotecas preparadas para esse fluxo enviem `X-XSRF-TOKEN`. Se estiver usando `fetch` diretamente, confira os headers. Outra opção é colocar o token na página com `csrfToken` e enviar `X-CSRF-TOKEN` na chamada. Observe como os nomes dos dois headers diferem.

```html
<meta name="csrf-token" content="{{csrfToken}}">
```

```js
fetch("/messages", {
	method: "POST",
	headers: {
		"Content-Type": "application/json",
		"X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]').content,
	},
	body: JSON.stringify({ body: "Hello!" }),
});
```

<a name="excluding-uris-from-protection"></a>
## Webhooks e exceções

Um serviço de pagamentos envia notificações sem abrir a página da sua aplicação. Prefira uma rota de API com verificação de autenticidade própria do provedor. Se precisar de uma exceção no grupo web, limite `Except` ou `Without` à rota necessária. Um padrão amplo pode afetar páginas vizinhas.

```go
import (
	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/middleware"
)

Middleware: func(m *laravel.Middleware, cfg *config.Config) {
	m.Replace(middleware.ValidateCSRFToken{Except: []string{"stripe/*", "webhooks/*"}})
},
```

```go
import "github.com/laravel/go-framework/middleware"

route.Post("/stripe/webhook", webhooks.Stripe).Without(middleware.ValidateCSRFToken{})
```

<a name="accepting-requests-from-subdomains"></a>
## Vários subdomínios

Uma interface em `dashboard.example.com` e um servidor em `example.com` podem pertencer ao mesmo site e ainda ter origens diferentes. `AllowSameSite` amplia o conjunto aceito. Use essa configuração só se todos os subdomínios envolvidos forem confiáveis e confira também as regras de cookies e CORS.

```go
Middleware: func(m *laravel.Middleware, cfg *config.Config) {
	m.Replace(middleware.ValidateCSRFToken{AllowSameSite: true})
},
```

<a name="testing"></a>
## Como testar

O cliente de testes simula uma visita da mesma origem. Para testar a proteção em si, varie a origem e verifique a resposta de uma operação sem token válido. No fluxo normal de cadastro, concentre o teste no resultado da operação.
