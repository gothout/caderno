<a name="introduction"></a>
## O que significa fazer um deploy?

Quando você fecha o terminal na sua máquina, o servidor local para. Um deploy precisa resolver justamente essa diferença. O site deve continuar no ar mesmo sem você por perto. Para isso, prepare uma versão do programa, configure o ambiente e escolha como manter os processos ativos.

<a name="building-for-production"></a>
## Como gerar a versão de produção

Compile o front-end primeiro. Depois, `go build` gera um executável com o código Go, as migrations, os seeders e as views. Confira se o sistema operacional e a arquitetura do servidor coincidem com os da sua máquina. Se o destino for Linux em um processador x86 de 64 bits, o segundo comando mostra como selecionar o alvo. Com Inertia e renderização no servidor, use `npm run build:ssr` e `INERTIA_SSR=true`.

```shell
npm run build
go build -o app .
```

```shell
GOOS=linux GOARCH=amd64 go build -o app .
```

<a name="what-goes-on-the-server"></a>
## O que copiar para o servidor

Ao lado do binário deixe `public/` com os assets compilados e `storage/` com permissão de escrita para arquivos e logs. Inclua `bootstrap/ssr/` quando usar SSR. Inicie a aplicação nessa pasta ou configure `APP_BASE_PATH`. Em hospedagens que apagam o disco a cada deploy, guarde os uploads em armazenamento persistente compartilhado, como um serviço compatível com S3.

<a name="environment-configuration"></a>
## Variáveis de produção

O Laravel dá preferência às variáveis definidas no servidor quando o mesmo nome aparece no arquivo `.env`. Use outra chave em produção. Em infraestrutura própria, `./app key:generate --show` permite gerar uma chave. Guarde-a em local seguro. Mantenha `APP_DEBUG=false` para evitar que detalhes internos apareçam nas páginas de erro. Os dados de conexão abaixo são ilustrativos.

```ini
APP_ENV=production
APP_DEBUG=false
APP_KEY=base64:...
APP_URL=https://example.com
DATABASE_URL=postgres://app:secret@db.internal/example
```

<a name="running-the-server"></a>
## Como manter o processo ativo

Sem argumentos, `./app` inicia o servidor em `127.0.0.1:8000`, acessível apenas pela própria máquina. Em um container, pode ser necessário escutar em todas as interfaces. Nesse caso, limite as conexões externas na rede. Use um gerenciador como systemd para iniciar e reiniciar o processo.

Ao receber `SIGTERM`, o servidor deixa de aceitar conexões novas e aguarda até 20 segundos pelas requisições atuais. Configure `SERVER_SHUTDOWN_TIMEOUT` com uma pequena margem abaixo do limite do gerenciador de processos.

```shell
./app
```

```ini
SERVER_HOST=0.0.0.0
SERVER_PORT=8000
```

<a name="behind-a-load-balancer"></a>
### Quando há um balanceador na frente

O balanceador distribui os acessos e frequentemente cuida do HTTPS. Cadastre apenas os endereços dos proxies confiáveis em `bootstrap/app.go`. Assim `r.IP()` pode indicar o IP do visitante e o framework gera links com o protocolo correto. A rede abaixo é um exemplo, ajuste-a à infraestrutura real.

```go
// bootstrap/app.go
Middleware: func(m *laravel.Middleware, cfg *config.Config) {
	m.Proxies = []string{"10.0.0.0/8"}
},
```

<a name="health-checks"></a>
### Health check

O balanceador precisa saber se o processo está pronto para receber tráfego. Configure uma verificação em `/up` e espere o status 200. Esse teste básico indica que o servidor iniciou. Para trocar o caminho, consulte a [rota de disponibilidade](routing.md#the-health-route).

<a name="limiting-connections"></a>
### Quantas conexões aceitar

O limite inicial é de 8.192 conexões TCP simultâneas, incluindo conexões ociosas mantidas abertas e streams de eventos. Ao atingir o limite, novas conexões aguardam uma vaga. Um container com pouca memória pode precisar de um limite menor. Meça o consumo ao ajustar `SERVER_MAX_CONNECTIONS`. O valor zero remove o limite.

```ini
SERVER_MAX_CONNECTIONS=2048
```

<a name="running-migrations"></a>
## Quando rodar as migrations

Antes de liberar o novo código, execute as mudanças no banco uma única vez por deploy. Dez servidores usando o mesmo banco precisam de apenas uma execução. Em produção o comando pede confirmação. Use `--force` no processo automatizado depois de revisar a mudança.

```shell
./app migrate --force
```

<a name="maintenance-mode"></a>
## Modo de manutenção

Uma alteração grande numa tabela pode exigir uma pausa nas gravações. `down` cria `storage/framework/down`, e as instâncias que compartilham essa pasta passam a responder com 503 sem executar o handler. A verificação de disponibilidade continua acessível. Use `up` para liberar o tráfego. Para orientar uma nova tentativa, `--retry` define o header `Retry-After` e `--refresh` sugere uma recarga no navegador.

```shell
./app down
```

```shell
./app up
```

```shell
./app down --retry=60 --refresh=15
```

<a name="bypassing-maintenance-mode"></a>
### Como conferir a versão em manutenção

Para testar a versão antes de abrir o site, use `--with-secret` para gerar um caminho privado. A visita ao endereço configura um cookie de acesso por 12 horas. O exemplo mostra a alternativa de informar um segredo próprio. Nunca reutilize o valor de exemplo. Se um webhook precisar continuar recebendo eventos, libere só aquele caminho em `Except`.

```shell
./app down --secret="1630542a-246b-4b66-afa1-dd72a4c43515"
```

```go
Middleware: func(m *laravel.Middleware, cfg *config.Config) {
	m.Replace(middleware.PreventRequestsDuringMaintenance{Except: []string{"webhooks/*"}})
},
```

<a name="the-maintenance-page"></a>
### Uma página de manutenção própria

O parâmetro `--render` prepara a view quando você executa `down`. Ela continua funcionando mesmo se o banco estiver indisponível. A view recebe o intervalo em `.RetryAfter`. Com `--redirect`, coloque o destino na lista de exceções para que ele continue acessível. `--status` altera o código da resposta. Tarefas agendadas podem consultar `laravel.IsDownForMaintenance(ctx)` antes de começar.

```shell
./app down --render=maintenance --retry=60
```

```shell
./app down --redirect=/status
```

<a name="queue-workers-and-the-scheduler"></a>
## Workers e agendador

O servidor HTTP responde aos visitantes. O worker consome a fila. Ao substituir o binário, use `./app queue:restart` para os workers concluírem o job atual e saírem. O gerenciador de processos deve iniciá-los de novo. Para tarefas agendadas, rode `schedule:run` uma vez por minuto pelo cron.

```shell
./app queue:work
```

```cron
* * * * * cd /path/to/app && ./app schedule:run >> /dev/null 2>&1
```

<a name="deploying-to-laravel-cloud"></a>
## Como funciona no Laravel Cloud

O [Laravel Cloud](https://laravel.com/cloud) gerencia o endereço, a porta, os proxies e uma chave por ambiente. Há recursos para prévias de pull requests, ajuste da quantidade de servidores, bancos, cache, filas, arquivos, WebSocket, HTTPS, logs e métricas. WebSocket é uma conexão que permite enviar mensagens nos dois sentidos, mesmo sem um novo clique.

Separe comandos de build dos de deploy, como no exemplo. Para filas gerenciadas, use `QUEUE_CONNECTION=cloud`. Habilite o Scheduler no cluster da aplicação. Em várias instâncias, marque tarefas únicas com `OnOneRunner` e configure um cache compartilhado.

```shell
# Build commands
npm ci && npm run build
go build -o app .

# Deploy commands
./app migrate --force
```
