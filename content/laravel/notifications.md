<a name="introduction"></a>
## Um acontecimento, vários avisos

Quando uma fatura é paga, o cliente pode querer um e-mail, e a equipe, um aviso no Slack. Uma `notification` descreve o acontecimento e monta uma mensagem para cada canal escolhido. Se a tarefa for apenas gerar um recibo detalhado com anexos, um mailable pode resolver sozinho.

[Mensagens de texto](#sms-messages) · [Avisos no Slack](#slack-messages) · [Adicionar um canal](#channels-of-your-own) · [E-mail](mail.md) · [SMS](sms.md)

<a name="writing-notifications"></a>
## Definir a notificação

Crie um tipo no pacote de notificações e guarde nele os dados necessários, como a fatura. O método `Messages` recebe o contexto e o destinatário. Ele decide quais mensagens montar para aquela pessoa ou equipe.

```go
// notifications/invoice_paid.go
package notifications

import (
	"fmt"

	"github.com/laravel/go-framework/mail"
	"github.com/laravel/go-framework/notification"

	"app/models"
)

type InvoicePaid struct {
	Invoice models.Invoice
}

func (n InvoicePaid) Messages(user *models.User) (notification.Messages, error) {
	return notification.Messages{
		Mail: mail.Message{
			Subject: fmt.Sprintf("Invoice #%d is paid", n.Invoice.ID),
			Text:    fmt.Sprintf("Hi %s, thanks for paying invoice #%d.", user.Name, n.Invoice.ID),
		},
	}, nil
}
```

[Introdução aos modelos](models.md) · [Avisos no Slack](#slack-messages)

<a name="mail-messages"></a>
### E-mail na notificação

O campo `Mail` aceita uma mensagem ou um mailable. Use o tipo do destinatário para personalizar o texto e evite enviar informações internas.

```go
// mails/invoice_paid.go
package mails

import (
	"fmt"

	"github.com/laravel/go-framework/mail"
)

type InvoicePaidEmail struct {
	Name      string
	InvoiceID int64
}

func (m InvoicePaidEmail) Build() mail.Message {
	return mail.Message{
		Subject: fmt.Sprintf("Invoice #%d is paid", m.InvoiceID),
		View:    "mails.invoice-paid",
		Data:    m,
	}
}
```

No template, confira se os nomes dos campos, como `.Name`, correspondem aos dados entregues pelo método.

```go
return notification.Messages{
	Mail: mails.InvoicePaidEmail{Name: user.Name, InvoiceID: n.Invoice.ID},
}, nil
```

[E-mail](mail.md#writing-mailables) · [O que é um notifiable](#notifiables)

<a name="sms-messages"></a>
### Mensagens de texto

Inclua um `sms.Text` nos `Channels`. O método `SMSNumber` informa qual telefone receberá a mensagem. Guarde no model o número em formato compatível com o remetente.

```go
func (n InvoicePaid) Messages(user *models.User) (notification.Messages, error) {
	return notification.Messages{
		Mail:     mail.Message{Subject: fmt.Sprintf("Invoice #%d is paid", n.Invoice.ID)},
		Channels: []any{sms.Text{Body: fmt.Sprintf("Invoice #%d is paid.", n.Invoice.ID)}},
	}, nil
}
```

`Body` é o texto. Se a aplicação tiver vários remetentes, o campo `Sender` escolhe a configuração, e `From` pode indicar a origem específica.

```go
// models/user.go
func (u User) SMSNumber() string {
	return u.Phone
}
```

```go
Channels: []any{sms.Text{Body: body, Sender: "alerts"}},
```

[SMS](sms.md#configuration)

<a name="slack-messages"></a>
### Avisos no Slack

Adicione um `slack.Message` aos canais. O método `SlackRoute` da equipe define o destino. Mantenha o conteúdo adequado ao público do canal. Um aviso interno pode trazer um link para o painel que exija autenticação.

```go
type TeamInvoicePaid struct {
	Invoice models.Invoice
}

func (n TeamInvoicePaid) Messages(team *models.Team) (notification.Messages, error) {
	return notification.Messages{
		Channels: []any{slack.Message{Text: slack.Markdownf("Invoice #%d was paid", n.Invoice.ID)}},
	}, nil
}
```

[Slack](slack.md)

<a name="choosing-channels"></a>
### Escolher os canais por pessoa

As preferências do cadastro podem entrar na decisão dentro de `Messages`. Se alguém desmarcou avisos por SMS, deixe esse canal fora do resultado para a pessoa, mantendo os canais aplicáveis.

```go
func (n InvoicePaid) Messages(user *models.User) (notification.Messages, error) {
	messages := notification.Messages{
		Mail: mail.Message{Subject: fmt.Sprintf("Invoice #%d is paid", n.Invoice.ID)},
	}
	if user.SMSAlerts && n.Invoice.Total >= 10_000 {
		text := sms.Text{Body: fmt.Sprintf("Invoice #%d is paid.", n.Invoice.ID)}
		messages.Channels = append(messages.Channels, text)
	}

	return messages, nil
}
```

<a name="notifiables"></a>
## O que é um notifiable

É o tipo que sabe informar como pode ser contatado. Um usuário pode fornecer `MailAddress` e `SMSNumber`, enquanto uma equipe fornece `SlackRoute`. Confira se cada objeto passado ao envio fornece o destino necessário para os canais selecionados.

```go
// models/user.go
func (u User) MailAddress() mail.Address {
	return mail.Address{Name: u.Name, Email: u.Email}
}
```

[E-mail](mail.md#recipients) · [Mensagens de texto](#sms-messages) · [Avisos no Slack](#slack-messages) · [Adicionar um canal](#channels-of-your-own)

<a name="sending-notifications"></a>
## Entrega imediata

`notification.Send` recebe o contexto, a notificação e os destinatários. O framework prepara as mensagens antes da primeira entrega, para que um erro no template interrompa o processo cedo.

```go
// handlers/invoices/pay.go
package invoices

import (
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/notification"
	"github.com/laravel/go-framework/web"

	"app/models"
	"app/notifications"
)

func Pay(r *web.Request) *web.Response {
	invoice, err := model.FromRoute[models.Invoice](r, "invoice")
	if err != nil {
		return web.Fail(err)
	}
	customer, err := model.Find[models.User](r, invoice.UserID)
	if err != nil {
		return web.Fail(err)
	}

	// Charge the invoice...

	if err := notification.Send(r, notifications.InvoicePaid{Invoice: invoice}, &customer); err != nil {
		return web.Fail(err)
	}

	return web.Redirect("/invoices")
}
```

Uma falha durante o contato com os provedores pode deixar uma entrega parcial. Se o e-mail já saiu e o SMS falhou, reenviar tudo pode duplicar o primeiro aviso.

[Console](console.md) · [Notificações na fila](#queueing-notifications)

<a name="queueing-notifications"></a>
### Notificações na fila

`notification.Queue` monta as mensagens e cria um job por canal e destinatário. Se o serviço de chat estiver indisponível, o e-mail pode seguir e apenas o envio afetado será repetido. Nesta versão há até três tentativas, com intervalos de dez segundos e depois um minuto.

```go
if err := notification.Queue(r, notifications.InvoicePaid{Invoice: invoice}, &customer); err != nil {
	return web.Fail(err)
}
```

Cada canal pode ter seu destino de fila. `notification.OnQueue` e `OnConnection` permitem escolher outro para a operação.

```go
err := notification.OnQueue("notifications").
	Delay(5*time.Minute).
	Queue(r, notifications.InvoicePaid{Invoice: invoice}, &customer)
```

[Filas](queues.md#running-the-worker) · [E-mail](mail.md#queueing-mail) · [Adicionar um canal](#channels-of-your-own) · [Fila própria para o canal](#queueing-your-channels-messages)

<a name="sending-after-the-commit"></a>
### Aguardar o commit

Passe o contexto da transação a `Queue` para que o trabalho seja criado somente quando a mudança no banco for confirmada. Se a operação for desfeita, o aviso pendente será descartado. Para `Send`, use `db.AfterCommit`.

```go
err = db.Transaction(r, func(ctx context.Context) error {
	_, err := db.Table("invoices").Where("id", "=", invoice.ID).Update(ctx, db.Values{"paid": true})
	if err != nil {
		return err
	}

	return db.AfterCommit(ctx, func(ctx context.Context) error {
		return notification.Send(ctx, notifications.InvoicePaid{Invoice: invoice}, &customer)
	})
})
```

[Introdução ao banco de dados](database.md#transactions) · [Tratamento de erros](errors.md#reporting-and-carrying-on)

<a name="sending-in-the-background"></a>
### Trabalho em background

Uma função em segundo plano pode continuar depois que a resposta HTTP voltar ao navegador. É útil quando não há worker. Considere a possibilidade de perda se o processo encerrar inesperadamente. Uma fila persistente oferece uma estratégia de repetição.

```go
r.Background(func(ctx context.Context) error {
	return notification.Send(ctx, notifications.InvoicePaid{Invoice: invoice}, &customer)
})
```

[O contexto](context.md#background-work) · [Notificações na fila](#queueing-notifications)

<a name="on-demand-notifications"></a>
### Notificações sob demanda

Nem todo endereço pertence a um model. Um canal de operações pode ser fornecido diretamente em `notification.Routes`. O tipo recebido em `Messages` deve corresponder a esse destino.

```go
ops := notification.Routes{"mail": mail.Address{Name: "Operations", Email: "ops@example.com"}}

err := notification.Send(ctx, notifications.ImportFinished{Rows: count}, ops)
```

```go
type ImportFinished struct {
	Rows int
}

func (n ImportFinished) Messages(ops notification.Routes) (notification.Messages, error) {
	return notification.Messages{
		Mail: mail.Message{Subject: fmt.Sprintf("Imported %d rows", n.Rows)},
	}, nil
}
```

Use as chaves de roteamento do canal apropriado, como `mail`, `sms` ou `slack`, e confira o formato esperado por cada um.

```go
notification.Routes{
	"mail":  mail.Address{Email: "ops@example.com"},
	"sms":   "+15555550123",
	"slack": slack.Route{Channel: "C0123ABCDEF"},
}
```

[Console](console.md)

<a name="channels-of-your-own"></a>
## Adicionar um canal

Para notificar um serviço próprio ou outro aplicativo de mensagens, defina a representação da mensagem, o endereço de destino e a operação de entrega. Assim o restante da aplicação continua trabalhando com a mesma notificação.

<a name="writing-a-channel"></a>
### Implementar o canal

`notification.NewChannel` reúne o nome, a regra de roteamento e a função de envio. No exemplo, um webhook é o endereço HTTP que recebe a mensagem. O método `Validate` pode rejeitar conteúdo inconsistente antes da entrega.

```go
// notifications/discord/discord.go
package discord

import (
	"context"
	"errors"

	"github.com/laravel/go-framework/httpclient"
	"github.com/laravel/go-framework/notification"
)

// Notifiable receives Discord notifications at a webhook URL.
type Notifiable interface {
	DiscordWebhookURL() string
}

type Message struct {
	Content string `json:"content"`
}

func (m Message) Validate() error {
	if len([]rune(m.Content)) > 2000 {
		return errors.New("a Discord message holds at most 2,000 characters")
	}

	return nil
}

var Channel = notification.NewChannel("discord", Notifiable.DiscordWebhookURL, send)

func send(ctx context.Context, webhookURL string, message Message) error {
	_, err := httpclient.JSON(message).EnsureSuccessful().Post(ctx, webhookURL)

	return err
}
```

Registre o canal nas opções de inicialização. Em um job, rota e mensagem precisam ser serializáveis em JSON. Uma falha permanente pode implementar `Permanent` para evitar novas tentativas sem chance de sucesso.

```go
NotificationChannels: []notification.Channel{discord.Channel},
```

[Cliente HTTP](http-client.md) · [Notificações na fila](#queueing-notifications)

<a name="queueing-your-channels-messages"></a>
#### Fila própria para o canal

`OnQueue` pode direcionar as mensagens a um worker específico e `OnConnection` escolhe a conexão. Uma fila definida explicitamente na notificação de saída tem precedência sobre a configuração normal do canal.

```go
NotificationChannels: []notification.Channel{discord.Channel.OnQueue("discord")},
```

[Notificações na fila](#queueing-notifications)

<a name="sending-through-your-channel"></a>
### Usar o canal criado

Inclua o tipo de mensagem em `Channels` e forneça ao destinatário a função que devolve a rota correspondente. Para uma equipe, o destino pode vir do próprio cadastro. Trate URLs de webhook como configurações privadas.

```go
func (n InvoicePaid) Messages(user *models.User) (notification.Messages, error) {
	return notification.Messages{
		Mail:     mail.Message{Subject: fmt.Sprintf("Invoice #%d is paid", n.Invoice.ID)},
		Channels: []any{discord.Message{Content: fmt.Sprintf("Invoice #%d is paid.", n.Invoice.ID)}},
	}, nil
}
```

```go
// models/user.go
func (u User) DiscordWebhookURL() string {
	if u.DiscordWebhook == nil {
		return ""
	}

	return *u.DiscordWebhook
}
```

<a name="channels-in-packages"></a>
### Registrar canais em pacotes

Um pacote compartilhado pode incluir o canal durante `Register`. Aplicações que instalam o pacote passam a usar a mesma integração sem repetir o código que transforma e envia as mensagens.

```go
func (p *Package) Register(app *laravel.Registrar) error {
	app.NotificationChannels(discord.Channel)

	return nil
}
```

[Desenvolvimento de pacotes](packages.md)

<a name="testing"></a>
## Testar destinatários e conteúdo

`notificationtest.New` registra notificações sem contatar provedores. Verifique o tipo, o destinatário e os canais preenchidos. Um canal opcional ausente deve permanecer vazio quando a preferência estiver desativada.

| Método | Condição |
| --- | --- |
| `AssertSent[T]()` | Pelo menos um aviso desse tipo |
| `AssertSentTo[T](notifiable)` | Aviso desse tipo destinado à pessoa indicada |
| `AssertSentToWhere(notifiable, match)` | Aviso ao destinatário que atende ao predicado |
| `AssertNotSentTo[T](notifiable)` | Ausência desse aviso para o destinatário |
| `AssertSentWhere(match)` | Alguma notificação atende ao predicado |
| `AssertSentTimes[T](count)` | Número exato de destinatários do tipo de aviso |
| `AssertNotSent[T]()` | Nenhuma notificação desse tipo |
| `AssertNothingSent()` | Nenhuma notificação |

O fake também captura agendamentos. Examine `Queued` para distinguir envio direto e fila. Um rollback não deve deixar um registro de notificação agendada.

```go
package feature_test

import (
	"testing"

	"github.com/laravel/go-framework/notificationtest"

	"app/models"
	"app/notifications"
	"app/tests"
)

func TestPayingAnInvoiceNotifiesTheCustomer(t *testing.T) {
	client := tests.New(t)
	sent := notificationtest.New(client)
	customer := &models.User{Name: "Taylor", Email: "taylor@laravel.com"}

	// Create the customer and their invoice...

	client.Post("/invoices/1/pay", nil).AssertRedirect("/invoices")

	sent.AssertSentTo[notifications.InvoicePaid](customer)
	sent.AssertSentToWhere(customer, func(paid notificationtest.Sent[notifications.InvoicePaid]) bool {
		return paid.Mail.Subject == "Invoice #1 is paid"
	})
}
```

```go
sent.AssertSentToWhere(customer, func(paid notificationtest.Sent[notifications.InvoicePaid]) bool {
	text, ok := notificationtest.Message[sms.Text](paid)

	return ok && text.Body == "Invoice #1 is paid."
})
```

```go
sent.AssertSentToWhere(customer, func(paid notificationtest.Sent[notifications.InvoicePaid]) bool {
	return paid.Queued
})
```

[Mensagens de texto](#sms-messages) · [Notificações na fila](#queueing-notifications)
