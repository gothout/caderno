<a name="introduction"></a>
## Quando usar uma mensagem de texto

Um aviso curto de retirada ou um código com prazo curto pode ser útil mesmo longe do e-mail. O pacote `sms` separa a construção da mensagem da escolha do serviço de entrega. Nos exercícios, use dados fictícios e deixe o remetente configurado para simulação.

[telnyx.com](https://telnyx.com) · [Notificações](notifications.md#sms-messages)

<a name="configuration"></a>
## Configurar o remetente

As variáveis do ambiente alimentam `cfg.SMS`. O remetente `log` permite acompanhar a operação localmente. Confira se o nível de log inclui os registros necessários. Trate texto e telefones nos logs como informações privadas.

| Variável | Finalidade | Padrão |
| --- | --- | --- |
| `SMS_SENDER` | Remetente escolhido | `log` |
| `SMS_FROM` | Número, código curto ou identificação de origem | Sem valor |
| `SMS_QUEUE_CONNECTION`, `SMS_QUEUE` | Destino dos trabalhos de SMS e das notificações | Conexão e fila padrão |

<a name="telnyx"></a>
### Telnyx

Para uma integração autorizada com o provedor, o sender `telnyx` depende da chave de API e da origem de envio. Confira `SMS_FROM` e o identificador do perfil de mensagens. Mantenha chaves reais fora do código e do material de testes.

```ini
SMS_SENDER=telnyx
SMS_FROM=+15555550100
TELNYX_KEY=KEY0123
```

<a name="adding-senders"></a>
### Configurar outros senders

Um `sender` agrupa as opções de envio para uma finalidade. A aplicação pode manter contas ou perfis distintos para alertas e avisos comuns. Registre os nomes na função de configuração do bootstrap.

```go
// bootstrap/app.go
func configure(cfg *config.Config, env *config.Env) {
	cfg.SMS.Senders = map[string]config.Telnyx{
		"alerts": {
			Key:                env.String("TELNYX_ALERTS_KEY", ""),
			MessagingProfileID: "40017f8e-49bd-4f6a-a7a2-9c1b5d7a2f61",
			From:               "+15555550150",
		},
	}
}
```

Escolha o perfil com `sms.Use` ou pelo campo `Sender` da mensagem. Se a origem não vier na mensagem, confira a origem configurada para o remetente.

```go
err := sms.Use("alerts").To("+15555550123").Send(ctx, "The deploy finished.")
```

[Configuração](configuration.md#changing-laravels-configuration) · [Enviar uma mensagem](#sending-messages) · [Notificações](notifications.md#sms-messages)

<a name="sending-messages"></a>
## Enviar uma mensagem

`sms.To` indica o destinatário. `Send` recebe o contexto e o texto. Como a chamada espera o provedor, verifique o erro antes de informar sucesso. Em funções externas a HTTP, passe o contexto da tarefa.

```go
package orders

import (
	"fmt"

	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/sms"
	"github.com/laravel/go-framework/web"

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

	if customer.Phone != "" {
		if err := sms.To(customer.Phone).Send(r, fmt.Sprintf("Order #%d has shipped.", order.ID)); err != nil {
			return web.Fail(err)
		}
	}

	return web.Back()
}
```

O campo `From` permite escolher uma origem específica quando o provedor suporta essa possibilidade.

```go
err := sms.To("+15555550123").From("+15555550199").Send(r, "Your order shipped.")
```

[Introdução aos modelos](models.md) · [Console](console.md) · [Rastreamento](tracing.md)

<a name="phone-numbers"></a>
### Números de telefone

O formato E.164 começa com o sinal de mais e o código do país. `sms.Normalize` trata elementos de apresentação como espaços e parênteses. Um número local isolado pode não conter informação suficiente para descobrir o destino internacional.

```go
phone, err := sms.Normalize(r.String("phone"))
if err != nil {
	return web.Invalid("phone", "Enter your phone number with its country code, such as +1 555 555 0123.")
}
```

<a name="queueing-messages"></a>
### Fila de entrega

`Queue` transfere a entrega para um worker. É possível escolher conexão, fila e atraso inicial. O job fica protegido com a chave da aplicação e aguarda a confirmação da transação ativa.

```go
err := sms.To("+15555550123").
	Delay(5*time.Minute).
	OnQueue("sms").
	Queue(r, "Your order shipped.")
```

Para falhas temporárias, a versão estudada prevê três tentativas com pausas de dez segundos e depois um minuto. O Telnyx recebe uma chave de idempotência comum às tentativas para evitar duplicação. Falhas permanentes interrompem a sequência.

[Filas](queues.md#running-the-worker)

<a name="testing"></a>
## Testar sem usar telefones reais

`smstest.New` substitui a entrega por registros observáveis. Confira o número de origem, o destino e o texto. Quando houver fila, confira também o sender e o atraso.

| Método | Verificação ou retorno |
| --- | --- |
| `AssertSent(match)`, `AssertQueued(match)` | Envio ou agendamento que satisfaz o critério |
| `AssertSentTimes(count)`, `AssertQueuedTimes(count)` | Quantidade exata de envios ou agendamentos |
| `AssertNothingSent()` | Nenhum envio nem agendamento |
| `Sent()`, `Queued()` | Mensagens registradas na ordem de envio ou agendamento |

Em uma transação, o agendamento fica visível depois do commit. Para testar se uma notificação multicanal foi agendada, use o fake de notificações.

```go
package feature_test

import (
	"strings"
	"testing"

	"github.com/laravel/go-framework/sms"
	"github.com/laravel/go-framework/smstest"

	"app/tests"
)

func TestCustomersHearWhenTheirOrderShips(t *testing.T) {
	client := tests.New(t)
	texts := smstest.New(client)

	// Create the customer and their order...

	client.Post("/orders/1/ship", nil).AssertRedirect("/orders")

	texts.AssertSent(func(message sms.Message) bool {
		return message.To == "+15555550123" && strings.Contains(message.Text, "has shipped")
	})
}
```

```go
texts.AssertQueued(func(message sms.QueuedMessage) bool {
	return message.Queue == "sms" && message.Delay == 5*time.Minute
})
```

[Notificações](notifications.md#queueing-notifications)
