<a name="introduction"></a>
## Da aplicação à caixa de entrada

Quando um pedido é enviado, o sistema precisa avisar a pessoa certa. Um `mailable` descreve o conteúdo desse tipo de e-mail. O método `Build` monta a mensagem. O destinatário é indicado por `mail.To` e a entrega fica com o mailer selecionado. No exemplo, acompanhe onde o pedido entra e como o endereço é escolhido.

```go
err := mail.To(customer).Send(r, mails.OrderShipped{Order: order})
```

[Views](views.md)

<a name="configuration"></a>
## Configurar cada ambiente

Durante o estudo, mantenha a entrega em `log` e utilize endereços de exemplo. Ao configurar uma entrega real, revise remetente, logotipo e fila. O arquivo `.env` alimenta os campos de `cfg.Mail`.

| Variável | Finalidade | Valor inicial |
| --- | --- | --- |
| `MAIL_MAILER` | Escolhe o mailer | `log` |
| `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME` | Remetente quando a mensagem não indica outro | `hello@example.com` e nome definido em `APP_NAME` |
| `MAIL_LOGO_URL` | Imagem do cabeçalho | Sem imagem, usa o nome da aplicação |
| `MAIL_QUEUE_CONNECTION`, `MAIL_QUEUE` | Destino dos e-mails em fila | Conexão e fila padrão |

<a name="mailers"></a>
### Escolher um mailer

Um `mailer` reúne um nome e um modo de entrega. `MAIL_MAILER` escolhe o padrão. Para uma mensagem específica, selecione outro com `mail.Use`.

| Mailer | O que acontece |
| --- | --- |
| `log` | Registra a mensagem localmente |
| `resend` | Chama a [API do Resend](#resend) |
| `ses` | Usa o [Amazon SES](#amazon-ses) |
| `smtp` | Entrega a um [servidor SMTP](#smtp) |
| `failover` | Percorre os serviços de [contingência](#failing-over) até um aceitar a mensagem |

Em desenvolvimento, confira se o nível de log mostra os registros necessários. Uma entrada no log comprova a montagem da mensagem, sem entrega na caixa de entrada.

```go
err := mail.Use("ses").To(customer).Send(r, mails.OrderShipped{Order: order})
```

<a name="resend"></a>
### Resend

O transporte Resend usa uma chave de API guardada em `RESEND_KEY`. Escolha o mailer `resend` e confira o remetente autorizado no serviço. Os valores apresentados no exemplo são configurações de referência.

```ini
MAIL_MAILER=resend
RESEND_KEY=re_123
```

[resend.com](https://resend.com)

<a name="transport-options"></a>
#### Templates hospedados e tópicos

O provedor pode manter um template de e-mail e receber apenas identificador e variáveis. `mail/resend` fornece as opções específicas. Um tópico permite que o destinatário cancele uma categoria de comunicação. Confira a diferença entre fornecer um template remoto e montar o corpo localmente com `View` e `Text`.

```go
import (
	"github.com/laravel/go-framework/mail"
	"github.com/laravel/go-framework/mail/resend"
)

welcome := mail.Message{
	Subject: "Welcome to Acme",
	Options: []mail.TransportOption{
		resend.Template{ID: "welcome", Variables: map[string]any{"CTA_LINK": "https://acme.test/start"}},
	},
}

changelog := mail.Message{
	Subject: "What's new in October",
	View:    "mails.changelog",
	Data:    "October",
	Options: []mail.TransportOption{resend.Topic{ID: "product-updates"}},
}
```

<a name="amazon-ses"></a>
### Amazon SES

O mailer `ses` utiliza a região de `AWS_DEFAULT_REGION`. Configure as credenciais no ambiente ou por um perfil autorizado. O remetente precisa estar verificado na região utilizada. `SES_CONFIGURATION_SET` permite associar uma configuração adicional do serviço.

```ini
MAIL_MAILER=ses
AWS_DEFAULT_REGION=us-east-1
SES_CONFIGURATION_SET=transactional
```

[Armazenamento de arquivos](filesystem.md#aws-credentials)

<a name="smtp"></a>
### SMTP

SMTP é o protocolo usado para entregar uma mensagem a um servidor de e-mail. Durante o desenvolvimento, um serviço local como Mailpit pode capturar as mensagens para leitura no navegador. O exemplo usa a porta 1025. Para outro servidor, confira host, porta, credenciais e configuração TLS. O esquema `smtps` inicia a conexão protegida.

```ini
MAIL_MAILER=smtp
MAIL_HOST=127.0.0.1
MAIL_PORT=1025
```

[mailpit.axllent.org](https://mailpit.axllent.org)

<a name="failing-over"></a>
### Failover entre serviços

Se um provedor falhar, um mailer de `failover` tenta o próximo e registra o problema. A configuração padrão desta versão tenta Resend antes de SES.

```ini
MAIL_MAILER=failover
```

A função de configuração pode alterar a ordem dos serviços. Cada um precisa estar pronto para aceitar o remetente da aplicação. Se todos falharem, trate o erro devolvido.

```go
// bootstrap/app.go
func configure(cfg *config.Config, env *config.Env) {
	cfg.Mail.Failover = []string{"ses", "smtp"}
}
```

[Configuração](configuration.md#changing-laravels-configuration)

<a name="writing-mailables"></a>
## Escrever um mailable

Crie um tipo em `app/mails` para representar a mensagem e uma view para a apresentação. O exemplo recebe um pedido. `Build` escolhe o assunto e o nome do template e disponibiliza os dados em `Data`. Dessa forma o handler só precisa decidir quando enviar.

```go
// mails/order_shipped.go
package mails

import (
	"fmt"

	"github.com/laravel/go-framework/mail"

	"app/models"
)

type OrderShipped struct {
	Order models.Order
}

func (m OrderShipped) Build() mail.Message {
	return mail.Message{
		Subject: fmt.Sprintf("Order #%d has shipped", m.Order.ID),
		View:    "mails.order-shipped",
		Data:    m.Order,
	}
}
```

[Introdução aos modelos](models.md) · [Templates das mensagens](#mail-views) · [Filas de e-mail](#queueing-mail)

<a name="the-message"></a>
### Anatomia de mail.Message

`mail.Message` reúne o conteúdo, os cabeçalhos e as opções de entrega. Preencha apenas o que aquela mensagem exige. Confira a diferença entre o remetente, o endereço de resposta e os destinatários.

| Campo | Finalidade |
| --- | --- |
| `From` | Remetente específico da mensagem |
| `ReplyTo` | Endereços de resposta |
| `To`, `CC`, `BCC` | Acrescenta destinatários, cópias visíveis e cópias ocultas |
| `Subject` | Assunto |
| `View` | Template HTML usado também para gerar a versão textual |
| `Data` | Dados disponíveis nos templates |
| `TextView` | Template para a versão em texto |
| `HTML` | Corpo HTML produzido pela aplicação sem uma view |
| `Text` | Corpo em texto simples fornecido diretamente |
| `Attachments` | Arquivos enviados em [anexo](#attachments) |
| `Inline` | Imagens [incorporadas](#inline-images) por identificador |
| `Headers` | Cabeçalhos adicionais como `List-Unsubscribe` |
| `Tags` | Etiquetas do provedor para filtros e webhooks |
| `Options` | Configuração específica do transporte |

```go
err := mail.To(mail.Address{Email: "ops@example.com"}).Send(ctx, mail.Message{
	Subject: "Import finished",
	Text:    "The nightly import finished.",
})
```

<a name="mail-views"></a>
## Templates das mensagens

As views de e-mail ficam em `resources/views` e usam `html/template`. A chamada `mail::layout` fornece a moldura. O bloco `content` recebe o texto principal. O ponto representa os dados entregues por `Build`. Use URLs completas para links e imagens, pois quem abre a mensagem está fora do site.

```html
<!-- resources/views/mails/order-shipped.html -->

{{template "mail::layout" .}}

{{define "content"}}
<h1>Your order shipped</h1>
<p>Order #{{.ID}} is on its way.</p>
{{template "mail::panel" (render "eta" .)}}
{{template "mail::button" (dict "Label" "Track your order" "URL" (route "orders.show" "order" .ID))}}
{{end}}

{{define "eta"}}Arriving {{.ETA}}{{end}}
```

[Views](views.md)

<a name="mail-components"></a>
### Componentes de e-mail

Um recibo costuma combinar título, itens e um botão para acompanhar o pedido. Componentes reutilizáveis mantêm o mesmo desenho nas mensagens. `dict` reúne argumentos por nome e `render` produz o conteúdo definido em outro bloco.

| Componente | Conteúdo visual |
| --- | --- |
| `{{template "mail::button" (dict "Label" "Pay" "URL" .URL)}}` | Link em forma de botão. Ajuste `Secondary` ou `Align` para variar aparência e posição |
| `{{template "mail::panel" (render "eta" .)}}` | Quadro para destacar uma informação |
| `{{template "mail::table" (render "items" .)}}` | Estilos de tabela para um conjunto de dados |
| `{{template "mail::subcopy" (render "link" .)}}` | Texto auxiliar depois do conteúdo principal |
| `{{template "mail::header"}}` | Cabeçalho da mensagem |
| `{{template "mail::footer" "Acme Inc."}}` | Rodapé com a identificação da empresa |

```html
{{template "mail::table" (render "items" .)}}

{{define "items"}}
<table>
<tr><th>Item</th><th>Qty</th><th>Amount</th></tr>
{{range .Items}}<tr><td>{{.Name}}</td><td>{{.Qty}}</td><td>{{.Amount}}</td></tr>{{end}}
</table>
{{end}}
```

<a name="outlook"></a>
### Compatibilidade com Outlook

Algumas versões do Outlook para Windows usam um mecanismo próprio de renderização. Quando for necessário fornecer HTML condicional para elas, use o auxiliar `mso`. Comentários escritos diretamente no arquivo podem desaparecer no processamento por `html/template`.

```html
{{mso `<table width="560"><tr><td>`}}
<p>Only Outlook sees the table around this paragraph.</p>
{{mso `</td></tr></table>`}}
```

<a name="plain-text-versions"></a>
### Versão em texto simples

Alguns leitores de e-mail mostram somente texto. O framework pode gerar essa versão ou você pode fornecer um template `.txt`. O auxiliar `isText` permite adaptar trechos ao formato de saída.

```text
Acme: https://acme.test

Your order shipped
==================

Order #42 is on its way.

    Arriving Friday

Track your order: https://acme.test/orders/42

© Acme. All rights reserved.
```

Em `TextView`, indique a view textual correspondente. A renderização por `text/template` mantém caracteres como os de uma URL legíveis.

```html
{{if not isText}}<img src="https://acme.test/images/hero.png" alt="">{{end}}
```

Também é possível preencher `Text` diretamente para uma mensagem curta.

```text
Your order #{{.ID}} shipped, and arrives {{.ETA}}.

Track it at {{route "orders.show" "order" .ID}}
```

<a name="customizing-the-layout"></a>
### Personalizar o layout

Para alterar apenas um e-mail, redefina os blocos necessários, como `header`, `content`, `subcopy` ou `footer`. Os demais seguem o padrão.

```html
{{define "footer"}}{{template "mail::footer" (render "preferences" .)}}{{end}}

{{define "preferences"}}Acme Inc. · <a href="{{url "/settings/email"}}">Email preferences</a>{{end}}
```

Para uma alteração compartilhada, publique os componentes na pasta `resources/views/vendor/mail`. Edite as cópias da aplicação e confira as versões HTML e texto.

```shell
go run . vendor:publish mail button
```

```html
{{if isText}}
<p><a href="{{.URL}}">{{.Label}}</a></p>
{{else}}
<table class="action" align="center" cellpadding="0" cellspacing="0" role="presentation" style="margin: 8px auto 24px;">
<tr>
<td align="center" bgcolor="#e11d48" style="border-radius: 999px; background-color: #e11d48;">
<a href="{{.URL}}" target="_blank" rel="noopener" style="display: inline-block; padding: 14px 28px; border-radius: 999px; color: #ffffff; font-size: 15px; font-weight: 700; text-decoration: none;">{{.Label}} →</a>
</td>
</tr>
</table>
{{end}}
```

<a name="previewing-mail"></a>
### Visualizar antes de enviar

`mail.Render` monta um `*mail.Email` para inspeção. Em um ambiente local, crie uma prévia com dados fictícios e confira assunto, nomes, URLs e texto alternativo. Essa leitura ajuda a detectar um campo ausente antes de acionar um provedor.

```go
// handlers/mailpreview/mailpreview.go
package mailpreview

import (
	"github.com/laravel/go-framework/mail"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/mails"
	"app/models"
)

func OrderShipped(r *web.Request) *web.Response {
	order, err := model.FromRoute[models.Order](r, "order")
	if err != nil {
		return web.Fail(err)
	}

	email, err := mail.Render(r, mails.OrderShipped{Order: order})
	if err != nil {
		return web.Fail(err)
	}

	return web.HTML(email.HTML)
}
```

<a name="sending-mail"></a>
## Entregar uma mensagem

Indique o destinatário com `mail.To` e chame `Send` com o contexto e o mailable. Uma requisição pode ser usada como contexto. Em comandos ou jobs, use o contexto recebido pela função.

```go
package orders

import (
	"github.com/laravel/go-framework/mail"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"

	"app/mails"
	"app/models"
)

func Ship(r *web.Request) *web.Response {
	order, err := model.FromRoute[models.Order](r, "order")
	if err != nil {
		return web.Fail(err)
	}
	customer, err := model.Find[models.User](r, order.UserID)
	if err != nil {
		return web.Fail(err)
	}

	// Ship the order...

	if err := mail.To(customer).Send(r, mails.OrderShipped{Order: order}); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}
```

Para cópias adicionais, `CC` informa os endereços aos demais destinatários e `BCC` mantém as cópias ocultas. A própria mensagem também pode reunir seus destinatários.

```go
type InvoiceReceipt struct {
	User   models.User
	Number int
}

func (m InvoiceReceipt) Build() mail.Message {
	return mail.Message{
		To:      []mail.Address{m.User.MailAddress()},
		Subject: fmt.Sprintf("Receipt for invoice #%d", m.Number),
		View:    "mails.invoice-receipt",
		Data:    m,
	}
}
```

```go
err := mail.Send(r, mails.InvoiceReceipt{User: user, Number: 42})
```

[Como representar destinatários](#recipients) · [Filas de e-mail](#queueing-mail) · [Filas](queues.md) · [Console](console.md)

<a name="recipients"></a>
### Como representar destinatários

O método `MailAddress` permite fornecer um model diretamente nos métodos de endereçamento. Ele devolve um `mail.Address` com o nome e o endereço que serão usados.

```go
// models/user.go
func (u User) MailAddress() mail.Address {
	return mail.Address{Name: u.Name, Email: u.Email}
}
```

Um model próprio pode implementar o mesmo método. Teste também o caminho em que o cadastro não possui um endereço válido.

```go
mailer := mail.To(user).
	CC(mail.Address{Email: "sales@example.com"}).
	BCC(mail.Address{Email: "audit@example.com"})
```

<a name="queueing-mail"></a>
### Filas de e-mail

`Send` mantém a requisição esperando pela resposta do serviço. `Queue` registra um trabalho para um `worker`, o processo que consome a fila. A renderização ainda pode falhar antes do agendamento.

```go
if err := mail.To(customer).Queue(r, mails.OrderShipped{Order: order}); err != nil {
	return web.Fail(err)
}
```

O job referencia o local dos anexos. O arquivo precisa existir quando o worker chegar. `AttachData` carrega os próprios bytes e `AttachFS` não é aceito no job. Configure conexão e fila por ambiente ou por mensagem. Investigue falhas com `queue:failed`.

```go
err := mail.To(customer).
	OnQueue("mail").
	Delay(10*time.Minute).
	Queue(r, mails.OrderShipped{Order: order})
```

[Filas](queues.md#running-the-worker)

<a name="sending-in-the-background"></a>
### Envio em segundo plano

O trabalho em background pode começar sem atrasar a resposta ao navegador. Um encerramento normal espera sua conclusão. Se o processo cair, a mensagem pode se perder e uma falha não gera repetição automática. Para entregas importantes, prefira uma fila persistente.

```go
r.Background(func(ctx context.Context) error {
	return mail.To(customer).Send(ctx, mails.OrderShipped{Order: order})
})

return web.Back()
```

[O contexto](context.md#background-work)

<a name="sending-after-a-commit"></a>
### Esperar a confirmação do banco

Só envie o recibo depois que o pedido tiver sido confirmado. Uma chamada `Queue` com o contexto transacional já espera pelo commit. Ao usar `Send`, agende com `db.AfterCommit`. Um rollback descarta o envio pendente.

```go
err := db.Transaction(r, func(ctx context.Context) error {
	if err := model.Create(ctx, &order); err != nil {
		return err
	}

	return db.AfterCommit(ctx, func(ctx context.Context) error {
		return mail.To(customer).Send(ctx, mails.OrderPlaced{Order: order})
	})
})
```

[Introdução ao banco de dados](database.md#transactions) · [Tratamento de erros](errors.md#reporting-and-carrying-on)

<a name="attachments"></a>
## Anexos

Liste os arquivos em `Attachments`. `As` permite ajustar o nome e `WithMime` define o tipo. Nesta versão o conjunto dos anexos aceita até 25 MiB. Verifique também o limite do provedor.

| Função | Origem | Quando os bytes são lidos |
| --- | --- | --- |
| `AttachData(data, name)` | Dados fornecidos pela aplicação | Já estão na memória |
| `AttachFile(path)` | Arquivo local com caminho absoluto ou relativo à aplicação | No envio |
| `AttachDisk(disk, name)` | Arquivo em um [disco configurado](filesystem.md) | No envio |
| `AttachFS(fsys, name)` | Arquivo de um `fs.FS` | No envio |
| `AttachURL(url)` | Endereço HTTPS lido pelo Resend ou pelo transporte | No envio |

Para um upload temporário enviado depois, transfira o arquivo a um armazenamento que o worker consiga acessar.

```go
type InvoicePaid struct {
	Number int
	PDF    []byte
}

func (m InvoicePaid) Build() mail.Message {
	return mail.Message{
		Subject: fmt.Sprintf("Invoice #%d", m.Number),
		View:    "mails.invoice-paid",
		Data:    m.Number,
		Attachments: []mail.Attachment{
			mail.AttachData(m.PDF, fmt.Sprintf("Invoice-%d.pdf", m.Number)),
			mail.AttachFile("resources/terms.pdf"),
		},
	}
}
```

```go
mail.AttachDisk("s3", "contracts/8f3a.pdf").As("Contract.pdf")
```

[Requisições](requests.md)

<a name="inline-images"></a>
### Imagens dentro do conteúdo

Atribua à imagem um identificador no campo `Inline`. No HTML da mensagem, use o prefixo `cid:` seguido desse identificador. Assim o cliente de e-mail consegue relacionar a imagem ao ponto em que ela deve aparecer.

```go
mail.Message{
	Subject: "Welcome to Acme",
	View:    "mails.welcome",
	Inline:  map[string]mail.Attachment{"logo": mail.AttachFile("resources/images/logo.png")},
}
```

Inclua uma descrição alternativa que preserve o sentido mesmo se as imagens estiverem bloqueadas.

```html
<img src="cid:logo" alt="Acme">
```

<a name="tracing-and-logging"></a>
## Tracing e logs

Um `trace` permite acompanhar o tempo gasto em cada etapa. Os spans `mail.render` e `mail.send` separam montagem e entrega. Eles indicam transporte e quantidade de destinatários sem registrar corpo, assunto ou endereços. A linha de diagnóstico `Mail sent` inclui o identificador da mensagem.

[Rastreamento](tracing.md)

<a name="writing-a-transport"></a>
## Transporte personalizado

Se o provedor não estiver entre os disponíveis, implemente `Send(ctx, *mail.Email) error`. O transporte recebe a mensagem pronta e pode convertê-la em MIME com `email.MIME(ctx)`. Devolva erros do provedor para que a fila consiga tratar a falha.

```go
// mails/postmark.go
package mails

import (
	"context"
	"strings"

	"github.com/laravel/go-framework/httpclient"
	"github.com/laravel/go-framework/mail"
)

type Postmark struct {
	Token string
}

func (p Postmark) Send(ctx context.Context, email *mail.Email) error {
	var to []string
	for _, address := range email.To {
		to = append(to, address.String())
	}

	_, err := httpclient.Header("X-Postmark-Server-Token", p.Token).
		JSON(map[string]any{
			"From":     email.From.String(),
			"To":       strings.Join(to, ","),
			"Subject":  email.Subject,
			"HtmlBody": email.HTML,
			"TextBody": email.Text,
		}).
		EnsureSuccessful().
		Post(ctx, "https://api.postmarkapp.com/email")

	return err
}
```

Registre o transporte com um nome em `Mailers` ou no registro de um pacote. Ao repetir um nome existente, sua configuração pode substituir a padrão.

```go
// bootstrap/app.go
func Options() laravel.Options {
	env := config.ReadEnv(config.Root())

	return laravel.Options{
		Mailers: map[string]mail.Transport{
			"postmark": mails.Postmark{Token: env.String("POSTMARK_TOKEN", "")},
		},
		// ...
	}
}
```

```ini
MAIL_MAILER=postmark
```

Para opções específicas, implemente `TransportOption` e consulte o valor com `mail.Option`. Opções que passam pela fila precisam sobreviver à conversão para JSON.

```go
type MessageStream struct {
	ID string `json:"id"`
}

func (MessageStream) TransportOption() string { return "postmark.message_stream" }
```

```go
stream, ok, err := mail.Option[MessageStream](email)
if err != nil {
	return err
}
```

[Cliente HTTP](http-client.md) · [Desenvolvimento de pacotes](packages.md)

<a name="testing"></a>
## Testar sem disparos reais

`mailtest.New` instala um substituto que captura o que seria enviado. Confira o tipo do mailable, o destinatário e partes do conteúdo. Os auxiliares `HasTo`, `HasCC` e `HasBCC` permitem testar os endereços.

| Método | Verificação ou retorno |
| --- | --- |
| `AssertSent[T](match...)` | Envio do tipo indicado conforme o predicado opcional |
| `AssertSentTimes[T](count)` | Quantidade exata de envios |
| `AssertNotSent[T]()` | Nenhum envio ou agendamento desse tipo |
| `AssertQueued[T](match...)` | Agendamento do tipo indicado conforme o predicado opcional |
| `AssertQueuedTimes[T](count)` | Quantidade exata de itens na fila |
| `AssertNothingSent()` | Nenhuma mensagem enviada ou enfileirada |
| `Sent[T]()` | Mailables enviados e conteúdo renderizado na ordem original |
| `Queued[T]()` | Mailables enfileirados e os destinos de fila |
| `Emails()`, `QueuedEmails()` | Todas as mensagens de envio imediato ou agendado |

Quando a entrega passa pela fila, use as verificações de agendamento. Dentro de uma transação o registro aparece após o commit e desaparece com rollback.

```go
package feature_test

import (
	"strings"
	"testing"

	"github.com/laravel/go-framework/mail"
	"github.com/laravel/go-framework/mailtest"

	"app/mails"
	"app/tests"
)

func TestShippingAnOrderEmailsTheCustomer(t *testing.T) {
	client := tests.New(t)
	emails := mailtest.New(client)

	// Create the user and the order...

	client.Post("/orders/42/ship", nil).AssertRedirect("/orders/42")

	emails.AssertSent(func(m mails.OrderShipped, email *mail.Email) bool {
		return m.Order.ID == 42 && email.HasTo("taylor@laravel.com") && strings.Contains(email.HTML, "Track your order")
	})
}
```

```go
emails.AssertQueued(func(m mails.OrderShipped, email mail.QueuedEmail) bool {
	return m.Order.ID == 42 && email.HasTo("taylor@laravel.com") && email.Queue == "mail"
})
```

[Visualizar antes de enviar](#previewing-mail)
