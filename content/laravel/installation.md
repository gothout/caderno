<a name="meet-laravel"></a>
## Conheça o Laravel

O Laravel para Go é um framework para desenvolver aplicações web completas. Ele inclui rotas, middleware, sessões, ferramentas de banco de dados, filas e recursos de teste. Assim você pode se concentrar no que a sua aplicação faz.

A base é o pacote `net/http` do Go. Sua aplicação implementa `http.Handler` e cada requisição incorpora o tipo padrão `*http.Request`. A requisição também implementa `context.Context` e leva a aplicação a cada função que a recebe. Para usar handlers e middlewares de outras bibliotecas Go, o Laravel oferece [dois adaptadores](middleware.md#standard-middleware).

<a name="creating-an-application"></a>
## Crie uma aplicação

Use Go 1.27 ou posterior, Node.js LTS e Git. Confirme as ferramentas no terminal com `go version`, `node --version` e `git --version`. Para instalar a Laravel CLI no seu sistema, siga a [instalação oficial](https://laravel.com/go/docs/installation#installing-the-laravel-cli). Abra outro terminal e confira se `laravel --version` mostra **Laravel CLI**. Se aparecer um instalador antigo do PHP, confira o caminho com `which -a laravel` no Linux ou macOS ou `Get-Command laravel -All` no PowerShell.

Em uma pasta de projetos, crie uma aplicação nova. A opção `--go` escolhe a linguagem. A CLI prepara o arquivo de ambiente, gera a chave e instala as dependências do front-end.

```shell
laravel new biblioteca --go
cd biblioteca
go list -m go.laravel.com
```

## Como os imports funcionam

A primeira linha do `go.mod` identifica o módulo da sua aplicação. No projeto inicial, ele se chama `app`. O framework é outra dependência. Procure `require go.laravel.com` e confira a versão. Os exemplos de integração do Caderno foram testados com a versão `v0.4.0`. A CLI pode instalar uma versão mais recente.

Em `routes/web.go`, `config` fornece a configuração, `routing` recebe o registro das rotas e `web` descreve as requisições e as respostas. Você encontra os três imports no [primeiro exemplo de rotas](routing.md#basic-routing). Para conferir se o Go consegue localizar esses pacotes, execute `go list go.laravel.com/config go.laravel.com/routing go.laravel.com/web` dentro do projeto.

A CLI já define `APP_KEY`. Mantenha a chave em segredo. Se estiver preparando uma cópia nova de um projeto que ainda não tem chave, use `go run . key:generate`. Trocar a chave de um ambiente em uso afeta os dados criptografados. Consulte o [guia de rotação de chaves](encryption.md#rotating-your-encryption-key).

O arquivo `.env` concentra configurações como o endereço do banco. Mantenha-o fora do Git. O esqueleto inclui [Inertia](inertia.md), React, TypeScript, Tailwind e [Vite Plus](https://viteplus.dev/). Você também pode [usar uma API com Vue](../vue/api-go.md#prepare-o-backend).

<a name="databases-and-migrations"></a>
### Banco de dados e migrações

Configure o banco antes de iniciar a aplicação. É nele que ficam os usuários, as tarefas em fila e outros dados. O padrão é um banco PostgreSQL local chamado `laravel`. O arquivo `.env` contém o endereço do banco.

```ini
DATABASE_URL=postgres://postgres@127.0.0.1/laravel
```

Ajuste a URL de acordo com seu servidor PostgreSQL. Depois execute as [migrações](migrations.md) para criar as tabelas `users`, `sessions` e as tabelas de fila.

```shell
go run . migrate
```

Se o banco `laravel` ainda não existir, `migrate` oferece a opção de criá-lo. Para usar MySQL, MariaDB ou SQLite, consulte a [configuração do banco de dados](database.md#configuration).

<a name="running-the-application"></a>
### Execute a aplicação

Na raiz do projeto, rode o ambiente de desenvolvimento.

```shell
laravel dev
```

Abra `http://127.0.0.1:8000`. O comando inicia o servidor, um [worker da fila](queues.md#running-the-worker) e o Vite Plus. Ao salvar mudanças no código Go, aguarde a recompilação. As alterações no front-end aparecem no navegador com o servidor de desenvolvimento ativo.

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

Para experimentar a configuração de produção, pare o processo `laravel dev`. Compile os arquivos do front-end e gere o binário da aplicação. Execute as migrações com esse binário antes de iniciar o servidor.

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
