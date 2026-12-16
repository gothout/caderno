<a name="introduction"></a>
## Alertas no Slack

Imagine um deploy concluído. Parte da equipe acompanha o resultado pelo Slack. A notificação pode reunir nome do projeto, versão e um botão para abrir o relatório. O `Block Kit` organiza texto, imagens e controles em blocos. Um botão também pode disparar uma ação processada pelo servidor.

```go
// notifications/deployed.go
package notifications

import (
	"github.com/laravel/go-framework/notification"
	"github.com/laravel/go-framework/slack"

	"app/models"
)

type Deployed struct {
	Site   string
	Commit string
	URL    string
}

func (n Deployed) Messages(team *models.Team) (notification.Messages, error) {
	return notification.Messages{
		Channels: []any{slack.Message{
			Text: slack.Markdownf("%s was deployed", n.Site),
			Blocks: []slack.Block{
				slack.Header{Text: "Deployment finished"},
				slack.Section{Text: slack.Markdownf("Deployed `%s` to *%s*.", n.Commit, n.Site)},
				slack.Actions{Elements: []slack.Element{
					slack.Button{Label: "View deployment", URL: n.URL, Style: slack.Primary},
				}},
			},
		}},
	}, nil
}
```

[Notificações](notifications.md) · [docs.slack.dev](https://docs.slack.dev/block-kit) · [Preparar o aplicativo](#setting-up-a-slack-app) · [Definir o destino](#routing-notifications)

<a name="setting-up-a-slack-app"></a>
## Preparar o aplicativo

Crie um app no painel do Slack e selecione o workspace de teste. Em OAuth & Permissions, adicione `chat:write` aos escopos do bot. Instale a aplicação e configure o token de bot em `SLACK_BOT_TOKEN` no ambiente privado. Convide o bot para o canal com `/invite @YourApp`. Para interações, a assinatura também precisará de `SLACK_SIGNING_SECRET`. Separe as credenciais de cada ambiente.

[api.slack.com](https://api.slack.com/apps) · [Receber interações](#receiving-interactions) · [Distribuir o app](#distributing-your-app)

<a name="routing-notifications"></a>
## Definir o destino

`SlackRoute` indica a conversa que deve receber a mensagem. Um ID de canal continua válido quando o canal muda de nome. Um ID de usuário pode representar uma conversa direta. Outra opção é um webhook configurado para aquele destino.

```go
// models/team.go
func (t Team) SlackRoute() slack.Route {
	return slack.Route{Channel: t.SlackChannelID}
}
```

[docs.slack.dev](https://docs.slack.dev/messaging/sending-messages-using-incoming-webhooks)

<a name="writing-messages"></a>
## Construir a mensagem

O método `Messages` da notificação inclui um `slack.Message`. Escreva uma frase curta que resuma o acontecimento mesmo fora dos blocos. Essa informação ajuda quem lê a prévia ou usa uma tecnologia assistiva.

```go
message := slack.Message{Text: "Invoice #42 was paid by Taylor"}
```

<a name="text-and-escaping"></a>
### Texto e marcação

Slack interpreta alguns caracteres como instruções de formatação e menções. Um nome ou comentário enviado pelo usuário deve entrar como texto escapado. Reserve o tipo `slack.Markdown` para conteúdo cuja marcação foi definida pela aplicação.

| Função | Resultado |
| --- | --- |
| `slack.Escape(text)` | Texto com os caracteres especiais protegidos |
| `slack.Markdownf("*%s* paid", name)` | Formatação com argumentos escapados, exceto conteúdo declarado como `slack.Markdown` |
| `slack.Mention(userID)` | Menção explícita ao usuário escolhido |
| `slack.Link(url, label)` | Link com rótulo protegido |
| `slack.Date(t)` | Data no fuso de quem lê |

O exemplo combina um formato conhecido com dados dinâmicos.

```go
text := slack.Markdownf(
	"%s deployed %s at %s",
	slack.Mention("U0123ABCDEF"),
	slack.Link("https://forge.test", "forge.test"),
	slack.Date(date.Now(ctx)),
)
```

<a name="blocks"></a>
### Blocos da mensagem

Planeje a leitura de cima para baixo. Primeiro diga o que mudou, depois os dados principais e por último as ações. Um botão com `URL` leva a outro endereço. Com `Action` ele solicita uma ação ao servidor. Inclua uma confirmação para operações difíceis de desfazer.

| Bloco | Conteúdo |
| --- | --- |
| `slack.Header` | Título de destaque em texto simples |
| `slack.Section` | Texto formatado, até dez campos em duas colunas e um acessório |
| `slack.Divider` | Separador |
| `slack.Image` | Imagem com título opcional |
| `slack.Actions` | Linha de botões ou menus |
| `slack.Context` | Informações secundárias em texto e imagens |
| `slack.JSONBlock` | Bloco em JSON para recursos sem tipo próprio no pacote |

```go
message := slack.Message{
	Text: "Invoice #42 was paid",
	Blocks: []slack.Block{
		slack.Header{Text: "Invoice paid"},
		slack.Section{
			Text:      "Taylor paid invoice *#42*.",
			Fields:    []slack.Field{{Label: "Amount", Value: "$1,200"}, {Label: "Plan", Value: "Pro"}},
			Accessory: slack.Image{URL: "https://example.com/avatars/taylor.png", AltText: "Taylor"},
		},
		slack.Divider{},
		slack.Image{URL: "https://example.com/charts/revenue.png", AltText: "Revenue this month"},
		slack.Actions{Elements: []slack.Element{
			slack.Button{Label: "View invoice", URL: "https://example.com/invoices/42", Style: slack.Primary},
			slack.Button{Label: "Billing", URL: "https://example.com/billing"},
		}},
		slack.Context{Elements: []slack.ContextElement{slack.Markdown("Sent by Example")}},
	},
}
```

[Implementar uma action](#writing-actions)

<a name="message-options"></a>
### Opções da mensagem

`Thread` responde a uma conversa existente e `ReplyBroadcast` também mostra a resposta no canal. Controle as prévias de mídia e links separadamente. Personalizar nome e ícone pode exigir o escopo `chat:write.customize`.

```go
message := slack.Message{
	Text:             "Deploy finished.",
	Thread:           "1700000000.000100",
	HideLinkPreviews: true,
	Username:         "Deploy bot",
	IconEmoji:        ":rocket:",
}
```

<a name="slacks-limits"></a>
### Limites de conteúdo

A validação verifica limites como cinquenta blocos por mensagem, três mil caracteres no texto de uma seção e setenta e cinco no rótulo de botão. O erro identifica o bloco problemático.

```text
slack: the message can't be sent: block 3 (section): text has 3,214 characters; Slack allows 3,000
```

Um canal ausente ou um bot sem acesso exige corrigir a rota ou associação. Limites temporários de chamadas e indisponibilidade podem admitir nova tentativa na fila.

[Notificações](notifications.md#queueing-notifications)

<a name="buttons-and-menus"></a>
## Botões e menus

Um clique contém uma intenção e alguns dados. O aplicativo ainda precisa identificar quem clicou, confirmar se a ação é permitida e verificar se o registro continua no estado esperado. Pense em duas pessoas tentando resolver o mesmo incidente.

<a name="receiving-interactions"></a>
### Receber interações

Em `routes/api.go`, registre o endpoint que recebe os eventos do Slack.

```go
route.Handle("POST /slack/interactions", slack.Interactions{})
```

Em Interactivity & Shortcuts, configure o endereço HTTPS completo, incluindo o prefixo `/api`. A integração usa HTTP e precisa de Socket Mode desativado. Configure o segredo de assinatura. Requisições inválidas recebem HTTP 401. O Slack espera uma resposta em três segundos, por isso o framework coloca a ação na fila. Execute um worker. No laboratório, a conexão síncrona só serve para ações rápidas.

[Filas](queues.md#running-the-worker)

<a name="writing-actions"></a>
### Implementar uma action

Uma `action` é um tipo com os dados da operação e o método `Handle`. O exemplo relaciona a identidade no Slack à conta local, verifica a permissão e consulta a situação atual do registro. A confirmação do botão por si só não concede permissão.

```go
// actions/refund.go
package actions

import (
	"context"
	"database/sql"
	"errors"

	"github.com/laravel/go-framework/date"
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/slack"

	"app/models"
)

type Refund struct {
	InvoiceID int64 `json:"invoice_id"`
}

func (a Refund) Handle(ctx context.Context, interaction *slack.Interaction) error {
	user, err := model.Query[models.User]().Where("slack_id", "=", interaction.UserID).First(ctx)
	if errors.Is(err, sql.ErrNoRows) {
		return interaction.Reply(ctx, slack.Message{Text: "Connect your Slack account to refund invoices."})
	}
	if err != nil {
		return err
	}
	if !user.IsAdmin {
		return interaction.Reply(ctx, slack.Message{Text: "Only admins can refund invoices."})
	}

	_, err = db.Table("invoices").
		Where("id", "=", a.InvoiceID).
		Update(ctx, db.Values{"refunded_at": date.Now(ctx)})
	if err != nil {
		return err
	}

	return interaction.Update(ctx, slack.Message{
		Text: slack.Markdownf("Invoice #%d refunded by %s", a.InvoiceID, slack.Mention(interaction.UserID)),
	})
}
```

```go
SlackActions: []slack.Action{actions.Refund{}},
```

Inclua a ação na configuração em `bootstrap/app.go` ou no registro de um pacote. A mensagem passa a indicar qual ação deve ser recuperada no clique.

```go
slack.Button{
	Label:   "Refund",
	Action:  actions.Refund{InvoiceID: 42},
	Style:   slack.Danger,
	Confirm: &slack.Confirm{Text: "Refund $1,200?"},
}
```

```go
func (IssueRefund) ActionName() string { return "app/actions.Refund" }
```

[Desenvolvimento de pacotes](packages.md)

<a name="menus"></a>
### Menus

Cada opção de `slack.Select` pode carregar uma instância da mesma action com valores diferentes. No exemplo, a escolha define o nível de prioridade. Coloque o menu na linha de ações ou como acessório de uma seção.

| Elemento | Apresentação | Dado recebido |
| --- | --- | --- |
| `slack.Select` | Até cem opções | Ação da opção escolhida |
| `slack.Overflow` | Menu compacto com até cinco escolhas | Ação da opção escolhida |
| `slack.UsersSelect` | Usuários do workspace | `interaction.SelectedUser` |
| `slack.ConversationsSelect` | Canais e conversas | `interaction.SelectedConversation` |

```go
priority := slack.Select{Placeholder: "Set priority", Options: []slack.Option{
	{Label: "Low", Action: actions.SetPriority{IncidentID: 7, Level: "low"}},
	{Label: "High", Action: actions.SetPriority{IncidentID: 7, Level: "high"}},
}}
```

<a name="replying-to-the-user"></a>
### Responder ao clique

A interação contém o endereço de resposta e informações como usuário, equipe, canal e identificador temporal da mensagem. Decida se o retorno interessa a quem clicou ou se o estado deve mudar para todos os participantes.

| Método | Efeito |
| --- | --- |
| `Reply(ctx, message)` | Mostra a resposta somente para quem clicou |
| `Update(ctx, message)` | Substitui a mensagem que continha o controle |
| `Delete(ctx)` | Remove a mensagem original |

<a name="posting-to-your-users-workspaces"></a>
## Vários workspaces

Um aplicativo usado por várias empresas precisa identificar a instalação de cada cliente. Um token global é adequado apenas ao ambiente que o instalou. Registre separadamente a autorização de cada organização e seu destino de avisos.

<a name="distributing-your-app"></a>
### Distribuir o app

Configure um endereço de retorno HTTPS em OAuth & Permissions. Solicite apenas os escopos necessários. `incoming-webhook` permite escolher um canal durante o consentimento. A distribuição pública permite que outros workspaces instalem o app. Guarde `SLACK_CLIENT_ID` e `SLACK_CLIENT_SECRET` na configuração privada.

<a name="adding-the-app-to-a-workspace"></a>
### Instalar em um workspace

O primeiro handler inicia a autorização com `slack.AuthorizeURL`. Guarde um valor de `state` na sessão, associado à tentativa e à equipe escolhida. No callback, confira esse valor e trate cancelamentos antes de usar o código.

```go
// models/team.go
type Team struct {
	ID             int64                    `json:"id"`
	Name           string                   `json:"name"`
	SlackChannelID string                   `json:"slack_channel_id"`
	SlackBotToken  *crypt.Encrypted[string] `json:"-"`
	CreatedAt      time.Time                `json:"created_at"`
	UpdatedAt      time.Time                `json:"updated_at"`
}
```

```go
// handlers/slackapp/slackapp.go
package slackapp

import (
	"crypto/rand"
	"net/http"

	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/slack"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Connect(r *web.Request) *web.Response {
	state := rand.Text()

	r.Session().Put("slack.state", state)

	return web.Redirect(slack.AuthorizeURL(r, state, "chat:write", "incoming-webhook"))
}

func Callback(r *web.Request) *web.Response {
	state, _ := r.Session().Pull("slack.state").(string)
	if state == "" || state != r.Query("state") {
		return web.Abort(http.StatusForbidden)
	}

	code := r.Query("code")
	if code == "" {
		return web.Abort(http.StatusBadRequest)
	}

	installation, err := slack.Install(r, code)
	if err != nil {
		return web.Fail(err)
	}

	team, err := model.Find[models.Team](r, r.User[models.User]().TeamID)
	if err != nil {
		return web.Fail(err)
	}

	err = model.Update(r, &team, db.Values{
		"slack_channel_id": installation.Webhook.ChannelID,
		"slack_bot_token":  installation.BotToken,
	})
	if err != nil {
		return web.Fail(err)
	}

	return web.Redirect("/settings/notifications")
}
```

`slack.Install` troca o código por informações da instalação. Associe o resultado à equipe correta e proteja as credenciais persistidas. O identificador e o nome do workspace ajudam a confirmar onde o app foi instalado.

```go
// routes/web.go
route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
	route.Get("/slack/connect", slackapp.Connect)
	route.Get("/slack/callback", slackapp.Callback)
})
```

```html
<a href="/slack/connect">Add to Slack</a>
```

[Sessão](session.md) · [Criptografia](encryption.md#encrypting-model-columns)

<a name="routing-to-an-installation"></a>
### Escolher a instalação ao enviar

Em `SlackRoute`, devolva o canal e o token daquela organização. Um token específico tem precedência sobre `SLACK_BOT_TOKEN`. Confirme que o bot pertence ao canal e que as permissões permitem publicar naquele destino.

```go
// models/team.go
func (t Team) SlackRoute() slack.Route {
	if t.SlackBotToken == nil {
		return slack.Route{}
	}

	return slack.Route{Channel: t.SlackChannelID, Token: t.SlackBotToken.Value}
}
```

<a name="testing"></a>
## Testes com Slack simulado

`slacktest.New` captura as mensagens sem acessar o Slack. Inspecione o destino e use `AssertSentTimes` para detectar duplicações. Para um caso sem permissão, confira que nada foi enviado.

```go
package feature_test

import (
	"strings"
	"testing"

	"github.com/laravel/go-framework/slack"
	"github.com/laravel/go-framework/slacktest"

	"app/tests"
)

func TestDeployingNotifiesTheTeam(t *testing.T) {
	client := tests.New(t)
	posts := slacktest.New(client)

	// Create the team with its Slack channel...

	client.Post("/teams/1/deployments", nil).AssertOK()

	posts.AssertSent(func(post slack.Post) bool {
		return post.Route.Channel == "C0123ABCDEF" && strings.Contains(string(post.Message.Text), "was deployed")
	})
}
```

```go
func TestOnlyAdminsCanRefundInvoices(t *testing.T) {
	client := tests.New(t)
	posts := slacktest.New(client)

	// Create a user who isn't an admin, with the Slack ID U0123ABCDEF...

	interaction := &slack.Interaction{UserID: "U0123ABCDEF", ChannelID: "C0123ABCDEF", MessageTS: "1700000000.000100"}
	if err := (actions.Refund{InvoiceID: 42}).Handle(client.Context(), interaction); err != nil {
		t.Fatal(err)
	}

	posts.AssertSent(func(post slack.Post) bool {
		return post.Response == slack.Replied && post.Message.Text == "Only admins can refund invoices."
	})
}
```

Simule também as interações e verifique se a resposta foi privada, se atualizou a mensagem ou se a removeu.

```go
func TestAddingTheAppStoresTheTeamsChannel(t *testing.T) {
	client := tests.New(t)
	httpclienttest.New(client).Respond("slack.com/api/oauth.v2.access", httpclienttest.JSON(map[string]any{
		"ok":               true,
		"access_token":     "xoxb-test",
		"incoming_webhook": map[string]any{"channel_id": "C0123ABCDEF"},
	}))

	// Create a team and a user in it...

	client.ActingAs(&user).
		WithSession(map[string]any{"slack.state": "test-state"}).
		Get("/slack/callback?state=test-state&code=test-code").
		AssertRedirect("/settings/notifications")
}
```

[Limites de conteúdo](#slacks-limits) · [Responder ao clique](#replying-to-the-user) · [Implementar uma action](#writing-actions) · [Notificações](notifications.md#testing) · [Cliente HTTP](http-client.md#testing) · [Sessão](session.md#testing)
