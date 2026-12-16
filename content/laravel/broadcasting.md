<a name="introduction"></a>
## Como uma mudança chega a outra aba?

Você acompanha a entrega de um pedido. No depósito, alguém registra a saída da encomenda. Para atualizar sua tela no mesmo instante, o servidor pode emitir um evento. O Reverb mantém uma conexão WebSocket com o navegador e encaminha a mensagem a quem acompanha aquele canal. No navegador, o Echo cuida da inscrição e entrega os dados ao componente.

<a name="configuration"></a>
## Escolher a conexão

No arquivo `.env`, `BROADCAST_CONNECTION=log` permite conferir nomes, canais e dados antes de ligar o Reverb. Sem uma conexão definida, `discard` descarta a mensagem em silêncio. Nenhum desses modos assina inscrições privadas, por isso a autorização retorna 403.

Para a entrega real, execute o Reverb e configure as mesmas credenciais em ambos os lados. Guarde `REVERB_APP_SECRET` no servidor. O navegador precisa apenas da chave pública da aplicação. O driver também aceita servidores compatíveis com o protocolo Pusher. Registre outras conexões em `cfg.Broadcasting.Connections`.

Com fila no banco, mantenha um worker em execução, inclusive durante o desenvolvimento. Sem banco, a conexão síncrona faz a publicação na hora. Use `BROADCAST_QUEUE_CONNECTION` e `BROADCAST_QUEUE` para separar as notificações dos outros trabalhos.

```ini
BROADCAST_CONNECTION=reverb
REVERB_APP_ID=my-app
REVERB_APP_KEY=my-key
REVERB_APP_SECRET=my-secret
REVERB_HOST=localhost
REVERB_PORT=8080
REVERB_SCHEME=http
```

```go
// bootstrap/app.go
func configure(cfg *config.Config, env *config.Env) {
	cfg.Broadcasting.Connections["pusher"] = config.BroadcastConnection{
		Driver: "reverb",
		AppID:  env.String("PUSHER_APP_ID", ""),
		Key:    env.String("PUSHER_APP_KEY", ""),
		Secret: env.String("PUSHER_APP_SECRET", ""),
		URL:    "https://api-mt1.pusher.com",
	}
}
```

<a name="broadcasting-events"></a>
## Criar um evento

Em uma estrutura Go, implemente `BroadcastOn` para indicar os canais de destino. No exemplo, o evento `OrderShipped` carrega o número de rastreio e identifica o pedido. O handler acessa o emissor com `broadcast.From`. Um job pode usar o contexto que recebeu.

```go
package events

import (
	"fmt"

	"github.com/laravel/go-framework/broadcast"
)

type OrderShipped struct {
	OrderID        int64  `json:"order_id"`
	TrackingNumber string `json:"tracking_number"`
	InternalNote   string `json:"-"`
}

func (e OrderShipped) BroadcastOn() []broadcast.Channel {
	return []broadcast.Channel{broadcast.Private(fmt.Sprintf("orders.%d", e.OrderID))}
}
```

```go
package orders

import (
	"github.com/laravel/go-framework/broadcast"
	"github.com/laravel/go-framework/web"

	"app/events"
)

func Ship(r *web.Request) *web.Response {
	// Ship the order...

	err := broadcast.From(r).Event(r, events.OrderShipped{
		OrderID:        42,
		TrackingNumber: "TRACK-123",
		InternalNote:   "Packed by warehouse B",
	})
	if err != nil {
		return web.Fail(err)
	}

	return web.NoContent()
}
```

<a name="channels"></a>
### Canais públicos, privados e de presença

Um canal público atende a qualquer visitante. Um canal privado exige autorização. Um canal de presença também revela aos participantes quem está conectado. Crie o canal com `Public`, `Private` ou `Presence`, informando o nome sem prefixo. Um evento pode atingir vários canais. Uma lista vazia impede a publicação.

```go
func (e OrderShipped) BroadcastOn() []broadcast.Channel {
	return []broadcast.Channel{
		broadcast.Private(fmt.Sprintf("orders.%d", e.OrderID)),
		broadcast.Public("shipping"),
	}
}
```

<a name="the-payload"></a>
### Quais campos vão para o navegador?

Por padrão, o JSON do evento determina os campos enviados. Use as tags de JSON para renomear os campos ou excluir dados internos. `BroadcastWith` permite construir um objeto próprio para a interface. Revise a mensagem pensando na pessoa com menos permissões no canal, pois todos recebem o mesmo conteúdo.

```go
func (e OrderShipped) BroadcastWith() any {
	return map[string]any{"id": e.OrderID, "tracking": e.TrackingNumber}
}
```

<a name="names-conditions-and-connections"></a>
### Nome, condição e destino

Sem personalização, o cliente recebe o nome do tipo Go. `BroadcastAs` muda o nome anunciado. `BroadcastWhen` permite cancelar uma emissão sem interesse para o público. `BroadcastVia` escolhe outra conexão configurada. Para escutar nomes com pontos no Echo, comece o nome informado ao cliente com um ponto adicional.

<a name="dispatching-broadcast-events"></a>
### Notificar também os listeners da aplicação

Ao registrar o envio de um pedido, você pode querer atualizar o navegador e disparar um e-mail. Use `event.Dispatch` para acionar os listeners do próprio sistema e a transmissão. Verifique o erro devolvido, que pode reunir falhas dos listeners e da publicação.

```go
err := event.Dispatch(r, events.OrderShipped{OrderID: 42, TrackingNumber: "TRACK-123"})
```

<a name="authorizing-subscriptions"></a>
## Quem pode entrar em um canal?

O Echo pede autorização em `POST /broadcasting/auth`. Essa rota usa a sessão do grupo web. Registre a função de `routes/channels.go` em `Routes.Channels` e declare o padrão do canal sem prefixos. Cada parâmetro representa uma parte do nome separada por pontos. Leia o identificador com `r.PathValue` e compare o dono do registro ao usuário autenticado.

Remova o canal de demonstração. Um callback que sempre retorna verdadeiro também deixa um visitante anônimo entrar. A ausência de uma regra correspondente impede a inscrição. Um pedido inexistente também aparece ao navegador como acesso negado. Consulte o log para distinguir uma recusa da falta de uma regra ou de uma conexão capaz de assinar a resposta.

```go
Routes: laravel.Routes{
	Web:      routes.Web,
	API:      routes.API,
	Channels: routes.Channels,
	Health:   "/up",
},
```

```go
package routes

import (
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/routing"
	"github.com/laravel/go-framework/web"

	"app/models"
)

func Channels(channel *routing.Channels) {
	channel.Private("orders.{order}", func(r *web.Request) (bool, error) {
		user := r.User[models.User]()
		if user == nil {
			return false, nil
		}

		order, err := model.FromRoute[models.Order](r, "order")
		if err != nil {
			return false, err
		}

		return order.UserID == user.ID, nil
	})
}
```

<a name="presence-channels"></a>
### Presença em tempo real

Em um documento colaborativo, o canal de presença permite mostrar quem está lendo junto. O callback confere se a pessoa pertence à equipe e devolve um `broadcast.Member` autorizado ou `nil` para recusá-la. Inclua apenas os dados que os demais participantes podem ver. Para assinar com outra conexão, configure `channel.Via`.

```go
channel.Presence("teams.{team}", func(r *web.Request) (*broadcast.Member, error) {
	user := r.User[models.User]()
	if user == nil || strconv.FormatInt(user.TeamID, 10) != r.PathValue("team") {
		return nil, nil
	}

	return &broadcast.Member{
		ID:   strconv.FormatInt(user.ID, 10),
		Info: map[string]any{"id": user.ID, "name": user.Name},
	}, nil
})
```

<a name="receiving-broadcasts"></a>
## O lado do navegador

O Echo abre a inscrição, escuta os eventos e chama a função que atualiza a interface. Os exemplos usam os hooks do React, presente no projeto inicial. Ao adaptar para Vue, mantenha os mesmos nomes de canais e o contrato dos dados.

<a name="installing-echo"></a>
### Instalar e configurar o Echo

O Reverb usa o protocolo Pusher, por isso a instalação inclui `pusher-js`. Forneça ao Vite o endereço público do servidor e a chave de aplicação. Em `resources/js/app.tsx`, configure o Echo antes de montar a primeira página. A opção `namespace: false` evita o prefixo que o cliente usaria para eventos de outro ambiente. Reinicie o servidor de desenvolvimento ou refaça o build após mudar as variáveis.

```shell
npm install @laravel/echo-react laravel-echo pusher-js
```

```ini
VITE_REVERB_APP_KEY="${REVERB_APP_KEY}"
VITE_REVERB_HOST="${REVERB_HOST}"
VITE_REVERB_PORT="${REVERB_PORT}"
VITE_REVERB_SCHEME="${REVERB_SCHEME}"
```

```js
import { configureEcho } from '@laravel/echo-react';

configureEcho({
    broadcaster: 'reverb',
    namespace: false,
});
```

<a name="listening-for-events"></a>
### Escutar um evento privado

Informe a `useEcho` o nome do canal, o evento e a função que recebe o conteúdo. O hook pede autorização e sai do canal quando o componente desaparece. Compare o tipo declarado para os dados com o JSON recebido. Para um evento chamado `order.shipped`, use `.order.shipped` no cliente para preservar os pontos.

```js
import { useEcho } from '@laravel/echo-react';

export function OrderStatus({ order }) {
    useEcho(`orders.${order.id}`, 'OrderShipped', (event) => {
        console.log(event.tracking_number);
    });

    // ...
}
```

```js
useEcho(`orders.${order.id}`, ['OrderShipped', 'OrderCancelled'], (event) => {
    console.log(event.order_id);
});
```

```ts
type OrderShippedPayload = {
    order_id: number;
    tracking_number: string;
};

useEcho<OrderShippedPayload>(`orders.${order.id}`, 'OrderShipped', (event) => {
    console.log(event.tracking_number);
});
```

```js
const { stopListening, listen, leaveChannel } = useEcho(`orders.${order.id}`, 'OrderShipped', (event) => {
    console.log(event.tracking_number);
});

// Stop listening without leaving the channel...
stopListening();

// Start listening again...
listen();

// Leave the channel...
leaveChannel();
```

<a name="public-and-presence-channels"></a>
### Acompanhar atividade e participantes

`useEchoPublic` atende a uma lista de anúncios públicos. Use `useEchoPresence` quando precisar da lista de pessoas no canal. O callback `here` recebe os membros presentes na entrada. `joining` e `leaving` permitem atualizar a lista sem consultar o servidor a cada mudança.

```js
import { useEchoPublic } from '@laravel/echo-react';

useEchoPublic('deploys', 'DeployFinished', (event) => {
    console.log(event.environment);
});
```

```js
import { useEffect, useState } from 'react';
import { useEchoPresence } from '@laravel/echo-react';

export function TeamMembers({ team }) {
    const [members, setMembers] = useState([]);
    const { channel } = useEchoPresence(`teams.${team.id}`);

    useEffect(() => {
        channel()
            ?.here((members) => setMembers(members))
            .joining((member) => setMembers((members) => [...members, member]))
            .leaving((member) => setMembers((members) => members.filter((other) => other.id !== member.id)));
    }, [channel]);

    return members.map((member) => <span key={member.id}>{member.name}</span>);
}
```

<a name="client-events"></a>
### Aviso de digitação

Em canais privados e de presença, `whisper` envia uma mensagem passageira a outros clientes pelo Reverb. `listenForWhisper` recebe o aviso. É adequado para indicar que alguém está digitando. A gravação da mensagem definitiva continua passando pelo servidor da aplicação.

```js
import { useEffect } from 'react';
import { useEchoPresence } from '@laravel/echo-react';

export function MessageBox({ team, user }) {
    const { channel } = useEchoPresence(`teams.${team.id}`);

    useEffect(() => {
        channel()?.listenForWhisper('typing', (event) => {
            console.log(`${event.name} is typing...`);
        });
    }, [channel]);

    const typing = () => channel()?.whisper('typing', { name: user.name });

    return <textarea onChange={typing} />;
}
```

<a name="connection-status"></a>
### Estado da conexão

Leia `useConnectionStatus` e mostre quando o navegador ainda está conectando, quando perdeu a conexão ou quando tenta restabelecê-la. Se a conexão falhar, avise que os dados da tela podem estar desatualizados. Teste desligando e religando a rede.

```js
import { useConnectionStatus } from '@laravel/echo-react';

export function ConnectionIndicator() {
    const status = useConnectionStatus();

    return <div>Connection: {status}</div>;
}
```

<a name="only-to-others"></a>
## Excluir a aba que fez a alteração

A tela que acabou de confirmar o envio já sabe o novo estado. Use `broadcast.ToOthers` e envie `X-Socket-ID` na requisição para evitar que a mesma aba trate a mudança duas vezes. Obtenha o identificador pelo Echo ou por `useSocketId`. Se já conhecer o socket, use `broadcast.ExceptSocket`.

```go
import "github.com/laravel/go-framework/broadcast"

err := broadcast.From(r).Event(broadcast.ToOthers(r), events.OrderShipped{OrderID: 42})
```

```js
import { router } from '@inertiajs/react';
import { useSocketId } from '@laravel/echo-react';

export function ShipButton({ order }) {
    const socketId = useSocketId();

    const ship = () => router.post(`/orders/${order.id}/ship`, {}, { headers: { 'X-Socket-ID': socketId } });

    return <button onClick={ship}>Ship</button>;
}
```

<a name="one-off-broadcasts"></a>
## Publicar uma mensagem avulsa

Para mostrar o avanço de uma exportação, `broadcast.Send` recebe o canal, o nome do evento e um objeto que pode virar JSON. Escute `.export.progress` com o ponto inicial. É possível escolher a conexão com `Via`, excluir a aba de origem ou usar `SendNow` para publicar imediatamente.

```go
err := broadcast.Send(r, broadcast.Private("exports.42"), "export.progress", map[string]any{"percent": 75})
```

<a name="inertia-live-props"></a>
## Dados em tempo real no Inertia

Uma propriedade configurada com `Live` pode pedir um novo valor ao receber o evento. Se muitas pessoas estiverem com a tela aberta, considere implementar `BroadcastProps`. O evento então carrega os novos valores pelos caminhos das propriedades. Reserve essa estratégia para dados comuns a todos os participantes.

```go
type OrderUpdated struct {
	OrderID int64  `json:"order_id"`
	Status  string `json:"status"`
}

func (e OrderUpdated) BroadcastOn() []broadcast.Channel {
	return []broadcast.Channel{broadcast.Private(fmt.Sprintf("orders.%d", e.OrderID))}
}

func (e OrderUpdated) BroadcastProps() any {
	return map[string]any{"order": map[string]any{"id": e.OrderID, "status": e.Status}}
}
```

<a name="when-broadcasts-publish"></a>
## Quando a transmissão acontece

`Event`, `Send` e `Dispatch` preparam os dados e criam um job. Em uma indisponibilidade do Reverb, há até três tentativas, com intervalos de um e cinco segundos. Separe um fluxo intenso em uma fila própria.

A escolha feita por `BroadcastQueue` no evento tem prioridade. Na ausência desse método, use `OnConnection` e `OnQueue` para uma chamada específica ou mantenha as opções do ambiente.

```go
func (OrderShipped) BroadcastQueue() (connection, queue string) {
	return "", "broadcasts"
}
```

<a name="publishing-at-once"></a>
### Publicar sem esperar a fila

Um lance em um leilão pode perder a utilidade se esperar um worker. Faça `BroadcastNow` devolver verdadeiro ou use `SendNow` em uma mensagem avulsa. A requisição espera a publicação terminar e recebe a falha diretamente. Essa modalidade não oferece nova tentativa automática.

```go
func (OrderShipped) BroadcastNow() bool {
	return true
}
```

<a name="database-transactions"></a>
### Entregar só depois de gravar

Use `event.Dispatch` com o contexto da transação. O evento será encaminhado após a confirmação da transação mais externa. Uma reversão descarta a mensagem. Se a publicação posterior falhar, a alteração já confirmada permanece no banco e o Laravel registra o erro.

Uma chamada `Send` enfileirada com o mesmo contexto também espera a confirmação. Para usar `SendNow` nessa situação, chame-a dentro de `db.AfterCommit`.

```go
err := db.Transaction(r, func(ctx context.Context) error {
	if _, err := db.Table("orders").Where("id", "=", 42).Update(ctx, db.Values{"status": "shipped"}); err != nil {
		return err
	}

	return event.Dispatch(broadcast.ToOthers(ctx), events.OrderShipped{OrderID: 42})
})
```

<a name="testing"></a>
## Testar sem um servidor WebSocket

`broadcasttest.New` instala uma conexão de teste que registra as mensagens. Verifique nome, canal, dados e quantidade. Ao inspecionar números em JSON, considere que a decodificação genérica pode produzir `float64`. Confira também se o evento deveria entrar na fila ou sair imediatamente.

Teste a autorização com a conta do dono e com outra pessoa. Uma fila simulada sozinha não executa os jobs. Quando precisar observar a transmissão nesse cenário, simule também a conexão de eventos.

```go
package feature_test

import (
	"testing"

	"github.com/laravel/go-framework/broadcast"
	"github.com/laravel/go-framework/broadcasttest"

	"app/events"
	"app/tests"
)

func TestShippingAnOrderBroadcastsIt(t *testing.T) {
	client := tests.New(t)
	broadcasts := broadcasttest.New(client)

	client.Post("/orders/42/ship", nil).AssertNoContent()

	broadcasts.AssertBroadcastedWhere[events.OrderShipped](func(b broadcasttest.Broadcast) bool {
		return b.Channels[0] == broadcast.Private("orders.42") &&
			b.Payload()["tracking_number"] == "TRACK-123" &&
			b.Payload()["InternalNote"] == nil
	})
}
```

```go
progress := broadcasts.Named("export.progress")
if len(progress) != 1 || progress[0].Payload()["percent"] != 75.0 {
	t.Errorf("the export's progress was broadcast as %v", progress)
}
```

```go
options := bootstrap.Options()
options.Config = laraveltest.Config()
options.Config.Broadcasting.Connection = "reverb"
reverb := options.Config.Broadcasting.Connections["reverb"]
reverb.AppID, reverb.Key, reverb.Secret = "app", "key", "secret"
options.Config.Broadcasting.Connections["reverb"] = reverb
client := laraveltest.New(t, options)

client.Post("/broadcasting/auth", url.Values{
	"socket_id":    {"123.456"},
	"channel_name": {"private-orders.42"},
}).AssertForbidden()
```
