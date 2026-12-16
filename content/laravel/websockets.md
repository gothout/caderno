<a name="introduction"></a>
## Acompanhe um pedido em tempo real

Uma pessoa abre a página do pedido enquanto o centro de distribuição registra o envio. O handler publica o evento `OrderShipped`. O servidor local Reverb recebe essa publicação e entrega a mudança ao navegador conectado pelo Laravel Echo. Você pode testar o circuito na própria máquina.

No Laravel Go v0.4.0, o servidor iniciado por `reverb:start` atende ao desenvolvimento local. Para entender a criação dos eventos e a assinatura pelo frontend, leia também o [guia de broadcasting](https://laravel.com/go/docs/broadcasting).

<a name="the-pusher-protocol"></a>
### Como o protocolo Pusher organiza os canais

O WebSocket mantém a conexão. Sobre ele, o protocolo Pusher define a organização das mensagens e dos canais. Clientes compatíveis, como Laravel Echo e `pusher-js`, já sabem conversar com Reverb. Escolha o tipo de canal de acordo com quem pode ouvir a mensagem.

Um canal público atende a avisos abertos. Em `private-*`, a aplicação confere se o usuário pode acompanhar o recurso. Uma função em `routes/channels.go` devolve verdadeiro ou falso. Em `presence-*`, a autorização devolve um `*broadcast.Member`. O novo assinante recebe a lista de participantes e os demais são avisados sobre entradas e saídas. No Echo, `useEchoPresence` permite acompanhar a presença.

Canais `cache-*`, `private-cache-*` e `presence-cache-*` repetem o último evento publicado para um novo assinante. Já eventos `client-*` permitem enviar sinais breves, como uma indicação de digitação, diretamente aos outros participantes por meio de `whisper` em canais privados ou de presença.

O Echo solicita autorização em `POST /broadcasting/auth` na aplicação. Laravel assina a autorização com `REVERB_APP_SECRET` e Reverb a verifica sem consultar diretamente as sessões e o banco do projeto. A aplicação usa o mesmo segredo ao assinar as requisições HTTP de publicação.

<a name="configuration"></a>
## Configuração do ambiente

O arquivo `.env` reúne o endereço do servidor e as opções da aplicação. Comece pelas credenciais, mantenha os demais padrões se forem adequados e só depois adapte portas, caminhos ou limites. Ao alterar valores, reinicie os processos que os leram durante a inicialização.

<a name="application-credentials"></a>
### Credenciais da aplicação

Defina o identificador, a chave pública da aplicação e o segredo. Os exemplos são valores ilustrativos.

```ini
REVERB_APP_ID=my-app-id
REVERB_APP_KEY=my-app-key
REVERB_APP_SECRET=my-app-secret
```

O comando `reverb:start` e a conexão de broadcasting `reverb` leem as mesmas três variáveis. O comando falha se o conjunto estiver incompleto. Mantenha `REVERB_APP_SECRET` exclusivamente no servidor. O navegador recebe apenas a chave pelo nome `VITE_REVERB_APP_KEY`. Ative `BROADCAST_CONNECTION=reverb` e confira a [instalação do Echo](https://laravel.com/go/docs/broadcasting#installing-echo).

<a name="server-address"></a>
### Endereço de escuta e endereço de acesso

Por padrão o processo escuta em `0.0.0.0:8080`, em todas as interfaces. Para trabalhar apenas na própria máquina, você pode limitar o host de escuta a `127.0.0.1`. Se a porta estiver ocupada, escolha outra livre.

`REVERB_SERVER_HOST` e `REVERB_SERVER_PORT` definem onde o processo abre o servidor. `REVERB_HOST` e `REVERB_PORT` indicam por onde os clientes chegam. O exemplo mostra a diferença.

```ini
REVERB_SERVER_HOST=0.0.0.0
REVERB_SERVER_PORT=8080

REVERB_HOST=localhost
REVERB_PORT=8080
```

Em um celular, `localhost` representa o próprio celular. Para testes em uma rede local controlada, escolha um endereço da máquina de desenvolvimento que o aparelho consiga alcançar e limite a exposição do servidor.

Um proxy que encaminha um subcaminho ou uma integração que publica mensagens maiores pode precisar das opções abaixo.

| Variável | Padrão | Uso |
| --- | --- | --- |
| `REVERB_SERVER_PATH` | Vazio | Acrescenta um prefixo às rotas de Reverb quando um proxy encaminha um caminho como `/reverb`. |
| `REVERB_MAX_REQUEST_SIZE` | `10000` | Limita em bytes o corpo das requisições à API HTTP. Acima do valor, o servidor responde com 413. |

<a name="tls"></a>
### Conexões locais com TLS

Uma página servida por HTTPS precisa usar uma conexão WebSocket segura. Configure Reverb para atender `wss://` e receber publicações por HTTPS. O certificado deve cobrir o hostname usado nos clientes e ser aceito pelo sistema que executa o broadcaster.

Em um ambiente local, a documentação usa [mkcert](https://github.com/FiloSottile/mkcert) para criar uma autoridade local de desenvolvimento e emitir um certificado para localhost. A instalação altera a confiança local da máquina. Use somente em um ambiente de desenvolvimento que você administra.

```shell
mkcert -install
mkcert localhost
```

Os arquivos do exemplo ficam na raiz do projeto. Indique o certificado PEM, a chave separada quando houver e o hostname correspondente. Proteja a chave privada e não a inclua no repositório.

```ini
REVERB_SERVER_TLS_CERT=localhost.pem
REVERB_SERVER_TLS_KEY=localhost-key.pem

REVERB_HOST=localhost
REVERB_SCHEME=https
```

Com `REVERB_SCHEME=https`, Echo usa WSS e o backend publica por HTTPS. Quando configurado com certificado, o servidor aceita apenas TLS naquela porta. Os caminhos relativos partem da base da aplicação. O arquivo PEM pode incluir intermediários depois do certificado do servidor. Sem `REVERB_SERVER_TLS_KEY`, o processo procura a chave no próprio arquivo do certificado e informa um erro se ela estiver ausente.

<a name="allowed-origins"></a>
### Origens permitidas

O padrão `*` aceita qualquer origem. Para reproduzir uma configuração mais restrita, forneça os hostnames separados por vírgula em `REVERB_APP_ALLOWED_ORIGINS`.

```ini
REVERB_APP_ALLOWED_ORIGINS=localhost,*.myapp.test
```

A comparação usa o hostname do cabeçalho `Origin`. Omita esquema e porta. O padrão `*.myapp.test` inclui `app.myapp.test`, mas exige a parte anterior ao ponto. O domínio base `myapp.test` precisa de entrada própria. Uma origem ausente também não satisfaz essa lista. A autorização de canais privados continua necessária.

<a name="connection-timeouts-and-limits"></a>
### Tempo de espera e limites de conexão

Em uma aba inativa, o servidor pode passar algum tempo sem receber mensagens. Os pings verificam se a conexão persiste. Cada lado tem seu intervalo. Os limites de mensagem e canais ajudam a reproduzir os casos em que a interface precisa tratar uma assinatura ou envio recusado.

| Variável | Padrão | Uso |
| --- | --- | --- |
| `REVERB_APP_PING_INTERVAL` | `60` | Tempo de silêncio em segundos antes de o servidor enviar um ping. Se o silêncio durar mais um intervalo, a conexão é encerrada. |
| `REVERB_APP_ACTIVITY_TIMEOUT` | `30` | Segundos que o navegador espera sem receber dados antes de enviar seu próprio ping. |
| `REVERB_APP_MAX_MESSAGE_SIZE` | `10000` | Tamanho máximo, em bytes, de uma mensagem WebSocket enviada pelo navegador. |
| `REVERB_APP_MAX_CONNECTIONS` | Sem limite | Quantidade máxima de conexões simultâneas da aplicação. |
| `REVERB_APP_MAX_CHANNELS_PER_CONNECTION` | `1000` | Quantidade máxima de canais que uma mesma conexão do navegador pode assinar. |

Ao diagnosticar uma desconexão periódica, compare esses tempos com o timeout de um proxy intermediário.

<a name="client-events"></a>
### Eventos enviados pelos clientes

Quando um navegador chama `whisper`, Reverb encaminha o evento `client-*` aos outros participantes. `REVERB_APP_ACCEPT_CLIENT_EVENTS_FROM` determina quem pode emitir esse tipo de mensagem.

`members` é o padrão. Exige uma inscrição no canal e, em canais de presença, associa o `user_id` conhecido pelo servidor ao remetente. `all` admite qualquer conexão aberta, inclusive sem a assinatura correspondente. `none` recusa esses eventos e devolve um erro.

Para testar a interface sem eventos de cliente, aplique a configuração abaixo.

```ini
REVERB_APP_ACCEPT_CLIENT_EVENTS_FROM=none
```

Use esses sinais para interações transitórias. Uma mudança de pedido que precisa ser autorizada, gravada e auditada deve passar pela aplicação.

<a name="rate-limiting"></a>
### Limitar a frequência de envio

O limite de mensagens por conexão começa desativado. Para testar como a interface reage a uma sequência rápida de envios, configure uma janela e uma quantidade máxima.

```ini
REVERB_APP_RATE_LIMITING_ENABLED=true
REVERB_APP_RATE_LIMIT_MAX_ATTEMPTS=60
REVERB_APP_RATE_LIMIT_DECAY_SECONDS=60
REVERB_APP_RATE_LIMIT_TERMINATE=false
```

A primeira mensagem abre a janela. Os padrões são sessenta mensagens e sessenta segundos. Ao ultrapassar a cota, o servidor informa o erro e mantém a conexão. `REVERB_APP_RATE_LIMIT_TERMINATE=true` encerra a conexão nesse caso. Verifique se o cliente evita repetir imediatamente a mesma sequência ao reconectar.

<a name="serving-multiple-applications"></a>
### Mais de uma aplicação local

Uma loja e um painel administrativo podem compartilhar o processo de Reverb sem usar as mesmas credenciais. O `.env` configura a aplicação principal. Quando a função `Configure` em `bootstrap/app.go` é chamada, `cfg.Reverb` já contém essa entrada.

Para cada aplicação adicional, construa um `config.ReverbApp` com `config.NewReverbApp`, personalize suas opções e acrescente o resultado a `cfg.Reverb.Apps`.

```go
// bootstrap/app.go
package bootstrap

import (
	laravel "go.laravel.com"
	"go.laravel.com/config"
)

func Options() laravel.Options {
	return laravel.Options{
		Configure: configure,
		// ...
	}
}

func configure(cfg *config.Config, env *config.Env) {
	admin := config.NewReverbApp(
		env.Require("ADMIN_REVERB_APP_ID"),
		env.Require("ADMIN_REVERB_APP_KEY"),
		env.Require("ADMIN_REVERB_APP_SECRET"),
	)
	admin.AllowedOrigins = []string{"admin.myapp.test"}
	admin.ClientEvents = config.ClientEventsFromNone

	cfg.Reverb.Apps = append(cfg.Reverb.Apps, admin)
}
```

Confira se cada frontend usa a chave da aplicação correspondente e se o backend que publica naquele canal usa o mesmo conjunto de credenciais.

<a name="running-the-server"></a>
## Iniciar e encerrar o processo

Depois de preencher o ambiente, abra um terminal dedicado e inicie o servidor.

```shell
laravel reverb:start
```

A linha inicial mostra a URL disponível. Para encerrar, pressione Ctrl+C e espere o fechamento das conexões. Se quiser alterar o endereço apenas nessa execução, informe host e porta na linha de comando.

```shell
laravel reverb:start --host=127.0.0.1 --port=9000
```

O argumento `--path` também permite testar um prefixo de proxy sem modificar o arquivo `.env`.

```shell
laravel reverb:start --path=/reverb
```

Em outro terminal mantenha `laravel dev` em execução para iniciar o servidor web, o Vite e o worker. A entrega de eventos de broadcasting passa pela fila por padrão. Uma conexão ativa no navegador, sozinha, não indica que o job já foi processado.

<a name="debugging"></a>
### Observar conexões e eventos

Para investigar um evento ausente, acompanhe a atividade em tempo real durante a reprodução do problema.

```shell
laravel reverb:start --debug
```

Veja primeiro a abertura da conexão, depois a assinatura e por fim a publicação com a quantidade de destinatários. O modo de depuração também registra cancelamentos de inscrição, whispers, desconexões e erros de protocolo. Se a publicação aparece sem destinatários, compare o nome do canal no cliente e no backend.

<a name="middleware"></a>
### Middleware no servidor do Reverb

O processo possui servidor HTTP próprio. O middleware global da aplicação e os grupos `web` e `api` não são executados ali automaticamente. Registre verificações específicas em `m.Reverb` no arquivo `bootstrap/app.go`. O tipo de middleware é compatível com `m.Global`.

O exemplo supõe que o proxy reverso anexa um cabeçalho reservado. A validação acontece antes de aceitar a requisição.

```go
import (
	"net/http"
	"os"

	"go.laravel.com/web"
)

func ensureProxied(r *web.Request, next web.Next) *web.Response {
	secret := os.Getenv("PROXY_SECRET")

	if secret == "" || r.Header.Get("X-Proxy-Secret") != secret {
		return web.Abort(http.StatusForbidden)
	}

	return next(r)
}
```

Registre a função no callback `Middleware` do bootstrap.

```go
Middleware: func(m *laravel.Middleware, cfg *config.Config) {
	// ...
	m.Reverb.Append(web.MiddlewareFunc(ensureProxied))
},
```

O middleware atende a abertura do WebSocket em `/app/{key}`, a API de publicação em `/apps` e a verificação de saúde em `/up`. Se esta última exigir outra política, trate `r.URL.Path` explicitamente. A verificação ocorre na abertura da conexão, sem repetição a cada mensagem.

Responder antes de chamar `next` encerra a requisição como HTTP comum. `web.Abort(403)` devolve o status e corpo vazio. A configuração e os serviços permanecem acessíveis por `config.From(r)` e pelos helpers da aplicação, mas não há sessão ou usuário autenticado do grupo web. Falhas de servidor e panics seguem para o mecanismo de relatório.

<a name="production"></a>
## Da máquina local para produção

O servidor de desenvolvimento mantém as conexões e o estado dos canais na memória de um processo. Várias instâncias independentes não compartilham esse estado.

O fluxo de produção descrito pelo Laravel usa o Reverb gerenciado no [Laravel Cloud](https://laravel.com/cloud), que assume TLS e escalabilidade. Configure `REVERB_APP_ID`, `REVERB_APP_KEY`, `REVERB_APP_SECRET`, `REVERB_HOST`, `REVERB_PORT` e `REVERB_SCHEME` para o cluster de produção. Atualize as opções públicas consumidas pelo frontend. Com o serviço gerenciado, sua aplicação publica eventos sem executar `reverb:start` no servidor de produção.
