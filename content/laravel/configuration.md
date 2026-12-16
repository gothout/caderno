<a name="introduction"></a>
## Por que separar configuração e código?

Você quer testar e-mails sem mandar uma mensagem de verdade para seu cliente. Em casa, a aplicação pode gravar as mensagens num log. No servidor, pode usar um serviço de envio. A lógica do pedido é igual nos dois casos. O que muda é a configuração.

O Laravel reúne esses valores em uma estrutura Go chamada `config.Config`. Ao escrever `cfg.App.Debug`, você lê um campo com tipo definido. Um erro no nome do campo aparece na compilação.

<a name="environment-configuration"></a>
## O arquivo `.env` e as variáveis de ambiente

Na raiz do projeto, `go run . key:generate` usa `.env.example` como modelo para o seu `.env`. Mantenha o modelo atualizado com exemplos e deixe as credenciais reais apenas no ambiente de execução. Se uma variável estiver tanto no processo quanto no arquivo, vale a do processo. Ao iniciar um comando, o Laravel disponibiliza as demais às bibliotecas que usam `os.Getenv`.

Valores com espaços ficam entre aspas duplas. A expressão `${NAME}` referencia outra variável. Para manter um cifrão literal numa senha, use aspas simples. Opções booleanas aceitam `true`, `1`, `on` e `yes` para ativar, ou `false`, `0`, `off` e `no` para desativar. Um campo vazio ou `null` preserva o padrão. Um valor inválido impede a inicialização. Leia a lista de erros inteira para corrigir tudo de uma vez.

```ini
APP_NAME=Laravel
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000

DATABASE_URL=postgres://postgres@127.0.0.1/laravel
```

```ini
APP_NAME="My Application"
MAIL_FROM_NAME="${APP_NAME} Support"
DATABASE_URL='postgres://app:s3cr$t@127.0.0.1/app'
```

```text
config: APP_DEBUG is set to "maybe", which isn't true or false
config: SERVER_PORT is set to "http", which isn't a port from 1 to 65535
```

<a name="determining-the-current-environment"></a>
### Como identificar o ambiente

Em desenvolvimento, defina `APP_ENV=local`. Nos servidores, use `production`. Essa informação afeta os avisos de confirmação das migrações e permite limitar tarefas agendadas a ambientes específicos. No exemplo, só quem roda a aplicação localmente pode abrir uma prévia do e-mail. Nos demais ambientes, a rota devolve 404.

```go
package emails

import (
	"net/http"

	"github.com/laravel/go-framework/config"
	"github.com/laravel/go-framework/web"
)

func Preview(r *web.Request) *web.Response {
	if config.From(r).App.Env != config.Local {
		return web.Abort(http.StatusNotFound)
	}

	return web.HTML("<h1>Welcome aboard</h1>")
}
```

<a name="accessing-configuration-values"></a>
## Como ler uma configuração

Quando uma requisição já chegou, `config.From(r)` recupera as opções pelo contexto. Um job ou comando usa o próprio `ctx`. Durante o registro de rotas e middlewares, ainda não há requisição, então o framework passa `cfg` diretamente. Depois da inicialização, trate esses valores como somente leitura. Uma mudança no handler também afetaria outras pessoas usando o servidor.

```go
name := config.From(r).App.Name
lifetime := config.From(r).Session.Lifetime
```

<a name="the-built-in-settings"></a>
## Quais opções já existem

`APP_NAME` dá nome à aplicação e `APP_URL` indica o endereço público. `APP_KEY` protege os dados criptografados. A aplicação parte de `production` com debug desligado. O servidor escuta em `127.0.0.1`, porta `8000`, e espera até 20 segundos ao encerrar. Ajuste `SERVER_HOST`, `SERVER_PORT` e `SERVER_SHUTDOWN_TIMEOUT` quando necessário.

`DATABASE_URL` seleciona o banco. A sessão usa `SESSION_DRIVER=cookie` e expira após 120 minutos sem atividade, conforme `SESSION_LIFETIME`. `CACHE_STORE` começa em `memory` e `FILESYSTEM_DISK` em `local`. A conexão `QUEUE_CONNECTION` usa o banco quando há URL configurada ou executa em modo `sync`. `REDIS_URL` parte de `redis://127.0.0.1:6379` e `REDIS_DB` de zero.

`LOG_LEVEL` começa em `info`. `LOG_FORMAT` pode ser `text` ou `json`. `LOG_CHANNEL` envia a saída a `stderr` por padrão e aceita `stdout`, `daily` ou vários canais separados por vírgula. `OTEL_EXPORTER_OTLP_ENDPOINT` define o destino dos traces. `INERTIA_SSR` liga a renderização no servidor. Para e-mails, revise `MAIL_MAILER`, que começa em `log`, e `MAIL_FROM_ADDRESS`, cujo valor inicial é `hello@example.com`.

<a name="changing-laravels-configuration"></a>
## Como personalizar o framework

Imagine um banco para a loja e outro para relatórios. Uma única URL já não resolve. A função `Configure` permite cadastrar outra conexão e também outros discos de armazenamento. O exemplo lê `REPORTING_DATABASE_URL` e configura o disco de documentos. Se houver erro, a inicialização para. Nos testes, a função também roda, respeitando o banco e o ambiente de teste.

```go
package bootstrap

import (
	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/config"
)

func Options() laravel.Options {
	return laravel.Options{
		Configure: configure,
		// ...
	}
}

func configure(cfg *config.Config, env *config.Env) {
	cfg.Database.Connections = map[string]config.Connection{
		"reporting": {URL: env.String("REPORTING_DATABASE_URL", "")},
	}
	cfg.Filesystems.Disks["documents"] = config.LocalDisk{Root: "storage/app/documents"}
}
```

<a name="your-own-settings"></a>
## Configurações dos seus serviços

Se sua loja cobra pelo Stripe, leia as configurações em `services.New`, onde o cliente de cobrança é criado. `String`, `Int` e `Bool` aceitam valores padrão. `List` transforma os itens separados por vírgulas em uma lista. Um segredo deve ter um padrão vazio. Valide a chave ao usar a cobrança, para que a falta dela não impeça um comando sem relação com pagamentos de funcionar.

No exemplo, `app/billing` representa o pacote escrito pela equipe da loja. O handler obtém o serviço com `services.From(r)`. Um comando usa `services.From(ctx)`.

```go
package services

import (
	"context"

	laravel "github.com/laravel/go-framework"
	"github.com/laravel/go-framework/config"

	"app/billing"
)

type Services struct {
	Billing *billing.Client
}

func New(env *config.Env, app *laravel.App) Services {
	return Services{
		Billing: billing.NewClient(
			env.String("STRIPE_KEY", ""),
			env.String("BILLING_CURRENCY", "usd"),
		),
	}
}

func From(ctx context.Context) *Services {
	return laravel.ServicesOf[*Services](ctx)
}
```

```go
timeout := config.Value(env, "BILLING_TIMEOUT", 10*time.Second, time.ParseDuration)
```

```go
package invoices

import (
	"github.com/laravel/go-framework/web"

	"app/services"
)

func Index(r *web.Request) *web.Response {
	invoices, err := services.From(r).Billing.Invoices(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(invoices)
}
```

<a name="debug-mode"></a>
## Quando usar o modo de depuração

`APP_DEBUG=true` ajuda a investigar um erro local. Ele pode mostrar o tipo de erro, a mensagem e até a sequência de funções que levou a um panic. Em produção, mantenha `APP_DEBUG=false` para que esses detalhes não cheguem aos visitantes.

<a name="the-base-path"></a>
## Como o Laravel localiza os arquivos

Os métodos `StoragePath` e `PublicPath` montam caminhos a partir da pasta da aplicação. `web.File` e `web.Download` também resolvem caminhos relativos a partir dessa base. Se o gerenciador de processos iniciar o binário em outra pasta, aponte `APP_BASE_PATH` para aquela que contém `public` e `storage`. Isso não muda o local de leitura do `.env`. Ele continua junto de `go.mod` em desenvolvimento ou na pasta de inicialização do binário em produção.

```go
invoice := config.From(ctx).App.StoragePath("app", "invoices", "1234.pdf")
logo := config.From(ctx).App.PublicPath("images", "logo.svg")
```

```ini
APP_BASE_PATH=/var/www/app
```

<a name="configuration-in-tests"></a>
## Configuração isolada nos testes

Com `laraveltest.New`, o teste ignora o `.env` da sua máquina. Ele ganha sua própria chave e uma sessão em memória. Para verificar se a página usa o nome correto, comece com `laraveltest.Config`, altere apenas o nome e confira o texto devolvido. Assim o resultado independe de quem rodou o teste.

```go
package feature_test

import (
	"testing"

	"github.com/laravel/go-framework/laraveltest"

	"app/bootstrap"
)

func TestTheWelcomePageShowsTheApplicationName(t *testing.T) {
	options := bootstrap.Options()
	options.Config = laraveltest.Config()
	options.Config.App.Name = "Bookings"

	client := laraveltest.New(t, options)

	client.Get("/").AssertOK().AssertProp("name", "Bookings")
}
```
