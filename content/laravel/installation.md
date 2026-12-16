<a name="meet-laravel"></a>
## Conheça o Laravel

O Laravel para Go é um framework para desenvolver aplicações web completas. Ele inclui rotas, middleware, sessões, ferramentas de banco de dados, filas e recursos de teste. Assim você pode se concentrar no que a sua aplicação faz.

A base é o pacote `net/http` do Go. Sua aplicação implementa `http.Handler` e cada requisição incorpora o tipo padrão `*http.Request`. A requisição também implementa `context.Context` e leva a aplicação a cada função que a recebe. Para usar handlers e middlewares de outras bibliotecas Go, o Laravel oferece [dois adaptadores](middleware.md#standard-middleware).

<a name="creating-an-application"></a>
## Crie uma aplicação

Antes de criar sua primeira aplicação Laravel, instale Go 1.27 ou posterior, Node.js 22.18 ou posterior e PostgreSQL. Baixe a linguagem no [site do Go](https://go.dev/dl/) e a versão LTS do Node.js no [site do Node.js](https://nodejs.org/en/download).

O ponto de partida é o repositório [`laravel/go`](https://github.com/laravel/go/tree/main). A aplicação já vem com [Inertia](inertia.md), React, TypeScript, Tailwind e [Vite Plus](https://viteplus.dev/). Ela inclui uma página de boas-vindas, uma rota de API, alguns testes e migrações para criar as tabelas de usuários, recursos controlados por flags e tarefas em fila.

> [!NOTE]
> Esta edição acompanha a branch `main`. Para seguir os exemplos, crie uma pasta vazia e clone [`go-framework`](https://github.com/laravel/go-framework/tree/main) e [`go`](https://github.com/laravel/go/tree/main) lado a lado. Selecione a branch `main` nos dois repositórios. A diretiva `replace` em `go.mod` faz a aplicação procurar o framework na pasta vizinha. Você encontra os [comandos para preparar as pastas](../vue/api-go.md#prepare-o-backend) na prática de integração com Vue. Para começar um projeto com a versão publicada, consulte a [instalação da linha 0.x](https://laravel.com/go/docs/installation).

No diretório da aplicação, gere uma chave de criptografia.

```shell
go run . key:generate
```

O comando `key:generate` cria o arquivo `.env` a partir de `.env.example` e define a variável `APP_KEY`. Essa chave criptografa cookies e sessões. Mantenha-a em segredo. Para trocá-la, consulte o [guia de rotação de chaves](encryption.md#rotating-your-encryption-key).

O `.env` guarda as configurações que variam entre sua máquina e os servidores, como o endereço do banco e as chaves de API. Como contém segredos, mantenha-o fora do controle de versão. O [guia de configuração](configuration.md) explica o arquivo `.env` e os parâmetros que o Laravel lê.

> [!NOTE]
> O módulo Go da aplicação se chama `app`, independentemente do nome do projeto. Por isso as importações começam com `app/`. Para renomeá-lo, atualize a linha `module` no `go.mod` e todas as importações com o prefixo `app/`.

<a name="databases-and-migrations"></a>
### Banco de dados e migrações

Configure o banco antes de iniciar a aplicação. É nele que ficam os usuários, as tarefas em fila e outros dados. O padrão é um banco PostgreSQL local chamado `laravel`. O arquivo `.env` contém o endereço do banco.

```ini
DATABASE_URL=postgres://postgres@127.0.0.1/laravel
```

Ajuste a URL de acordo com seu servidor PostgreSQL. Depois execute as [migrações](migrations.md) para criar as tabelas `users`, `features` e `jobs`.

```shell
go run . migrate
```

Se o banco `laravel` ainda não existir, `migrate` oferece a opção de criá-lo. Para usar MySQL, MariaDB ou SQLite, consulte a [configuração do banco de dados](database.md#configuration).

<a name="running-the-application"></a>
### Execute a aplicação

Instale as dependências do front-end com o npm. Depois, use `npm run dev` para iniciar os processos de desenvolvimento.

```shell
npm install
npm run dev
```

Abra `http://127.0.0.1:8000` no navegador para ver a página inicial. O comando `npm run dev` executa quatro processos em paralelo. Ele inicia o servidor da aplicação, um [worker da fila](queues.md#running-the-worker), o [agendador](scheduling.md#running-the-scheduler-locally) e o Vite. Ao alterar um arquivo `.go` ou o `.env`, os três primeiros reiniciam. Com o Vite em execução, as edições em `resources/js` aparecem imediatamente no navegador. Salvar uma [view](views.md#reloading-and-deploying-views) recarrega a página.

Se precisar apenas do servidor, por exemplo, para trabalhar na API, execute `go run .`. Sem o Vite, as páginas usam os arquivos gerados pelo último `npm run build`. Quando você omite o nome do comando, `go run .` executa `serve`. Para mudar o endereço ou a porta, escreva o nome do comando e passe `--host` ou `--port`.

```shell
go run . serve --port 8080
```

Execute `go run . list` para descobrir outros comandos, como `route:list`, que [lista as rotas](routing.md#listing-your-routes), e `make:migration`. Os testes usam o executor do próprio Go, descrito no [guia de testes](testing.md).

```shell
go test ./...
```

<a name="running-in-production"></a>
## Execute em produção

Para experimentar a configuração de produção, pare o processo `npm run dev`. Compile os arquivos do front-end e gere o binário da aplicação. Execute as migrações com esse binário antes de iniciar o servidor.

```shell
npm run build
go build -o app .
./app migrate --force
./app
```

O binário incorpora o código e as [views](views.md). O arquivo `.env` e os diretórios `public` e `storage` ficam ao lado dele no disco. O comando `npm run build` grava os arquivos compilados em `public/build`.

Para usar [renderização no servidor](inertia.md#server-side-rendering) com Inertia, defina `INERTIA_SSR=true` e compile com `npm run build:ssr`. Depois execute `node bootstrap/ssr/app.js` junto com a aplicação.

O [guia de implantação](deployment.md) mostra como compilar, configurar e executar o programa no servidor, com os workers das filas e o agendador.

> [!WARNING]
> Antes de publicar, confira se `APP_ENV` está definido como `production` e `APP_DEBUG` como `false`. Com a depuração ativa, a página de erro pode revelar a mensagem e a pilha de chamadas de um pânico a qualquer visitante.

<a name="health-checks"></a>
### Verificações de disponibilidade

Balanceadores de carga e monitores de disponibilidade precisam verificar se a aplicação está funcionando. Após a inicialização, a rota `/up` responde com o código `200`. Você pode mudar o caminho em `bootstrap/app.go`.

```go
Routes: laravel.Routes{
	Web:      routes.Web,
	API:      routes.API,
	Channels: routes.Channels,
	Health:   "/up",
},
```

Aponte o balanceador ou o serviço de monitoramento para esse endereço. O guia de rotas traz detalhes sobre a [rota de verificação](routing.md#the-health-route).

<a name="deploying-to-laravel-cloud"></a>
## Publique no Laravel Cloud

Para colocar uma aplicação Laravel Go no ar, a equipe do Laravel recomenda o [Laravel Cloud](https://laravel.com/cloud). É uma plataforma gerenciada pela própria equipe. Ela publica o aplicativo quando você envia alterações pelo Git e oferece os seguintes recursos.

- [Escalonamento automático](https://laravel.com/cloud/docs/compute#autoscaling) de acordo com o tráfego e [redução a zero](https://laravel.com/cloud/docs/compute#scale-to-zero) durante períodos ociosos, para cobrar conforme o uso.
- [Ambientes de prévia](https://laravel.com/cloud/docs/preview-environments) para cada pull request.
- Bancos [MySQL](https://laravel.com/cloud/docs/resources/databases/laravel-mysql) e [Postgres](https://laravel.com/cloud/docs/resources/databases/postgres) e caches [Valkey](https://laravel.com/cloud/docs/resources/caches/valkey) gerenciados.
- [Filas gerenciadas](https://laravel.com/cloud/docs/queues) com quantidade de workers ajustada ao volume de tarefas pendentes.
- [Armazenamento de objetos](https://laravel.com/cloud/docs/resources/object-storage) para os arquivos da aplicação.
- [Servidores WebSocket](https://laravel.com/cloud/docs/resources/websockets) gerenciados.

A aplicação escuta no endereço e na porta fornecidos pela plataforma e confia nos proxies do Cloud automaticamente. Consulte os comandos de compilação e implantação na seção [Laravel Cloud](deployment.md#deploying-to-laravel-cloud) e veja como [começar a usar o serviço](https://laravel.com/cloud).

<a name="next-steps"></a>
## Próximos passos

Com a aplicação funcionando, estude [configuração](configuration.md), [estrutura de diretórios](structure.md), [ciclo de vida da requisição](lifecycle.md) e [contexto](context.md). Juntos, esses capítulos mostram como as peças se encaixam.

Depois pratique com [rotas](routing.md), [validação](validation.md), [banco de dados](database.md), [modelos](models.md), [Inertia](inertia.md) e [testes](testing.md). Esses guias acompanham o trabalho de receber e conferir dados, armazená-los e testar o resultado.
