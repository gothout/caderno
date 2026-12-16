<a name="introduction"></a>
## O que se repete a cada acesso?

Pense em duas pessoas abrindo o mesmo site. A aplicação já conhece as rotas quando a primeira chega. Cada visitante recebe uma requisição própria, com seu caminho, seus dados e seu prazo. Entender essa separação ajuda a evitar que informações de uma pessoa apareçam na tela de outra.

<a name="starting-up"></a>
## Inicialização do processo

Quando o processo começa, `main.go` entrega as opções de `bootstrap/app.go` a `laravel.Run`. Primeiro o framework constrói uma aplicação. Em seguida descobre qual comando executar.

<a name="building-the-application"></a>
### Como a aplicação é montada

`laravel.New` localiza o diretório do projeto, lê o ambiente e o `.env` e registra os pacotes. A função `Configure` pode ajustar os valores. Em seguida vêm banco, cache, sessões, filas, e-mail e armazenamento. A conexão ao banco ou ao Redis pode esperar até a primeira consulta.

O framework monta a sequência de middlewares e registra as rotas, verificando conflitos. Por último, `services.New` cria os serviços da aplicação. Se duas rotas disputarem a mesma requisição, o erro aparece antes de alguém acessar a página. O resultado é um `http.Handler` que chega ao código por meio do contexto. Testes podem criar instâncias independentes.

<a name="running-a-command"></a>
### Servidor, comando ou worker?

Ao executar `go run .`, o comando padrão é `serve`. Ele aguarda pedidos no endereço e na porta configurados. `migrate` e `route:list` fazem uma tarefa e encerram. Já `queue:work` e `schedule:work` continuam em execução. O Laravel também configura o logger padrão do pacote `slog` e disponibiliza as variáveis do arquivo de ambiente para outras bibliotecas.

<a name="commands-of-your-own"></a>
### Comandos próprios

Para limpar rascunhos antigos, crie um comando. O gerador registra o comando em `commands.All` e você pode executá-lo pelo nome. A tarefa tem acesso à mesma configuração e ao banco da aplicação. Se o processo receber um sinal de encerramento, o contexto do comando é cancelado.

```shell
go run . make:command posts:prune
go run . posts:prune
```

<a name="handling-a-request"></a>
## O caminho da requisição

Uma pessoa pede `GET /livros/42`. Antes de chamar a função que lê o livro, o Laravel precisa identificar o pedido e escolher a rota. Depois do handler, ele ainda precisa salvar a sessão e enviar os bytes da resposta.

<a name="the-kernel"></a>
### O que o kernel prepara

O kernel é o núcleo que liga o servidor HTTP do Go ao framework. Ele envolve `*http.Request` em `web.Request`, associa a aplicação ao contexto e define um ID para acompanhar a operação. Também identifica o IP e o protocolo, considera os headers de proxies confiáveis, remove a barra final do caminho e limita o tamanho do corpo. A rota de health check é atendida aqui, antes dos middlewares.

<a name="global-middleware-and-routing"></a>
### Middleware global e roteador

Um middleware é uma função que pode atuar antes ou depois de outra. Antes de escolher a rota, `SpoofMethods` reconhece o método que um formulário quer simular e `HandleCORS` pode atender uma consulta prévia do navegador. O roteador compara caminho e método. Caminho conhecido com método incorreto resulta em 405. Se nenhuma rota corresponder, ele procura um arquivo em `public`, depois uma rota alternativa e, na ausência das duas, devolve 404.

<a name="the-route"></a>
### Da rota ao handler

Ao escolher a rota, começa a contagem do timeout. O grupo web trata cookies, sessão e CSRF. O projeto inicial também adiciona autenticação de sessão e Inertia. O grupo de API começa vazio. Depois do grupo, rodam os middlewares específicos. O framework confere o corpo da requisição antes de chamar o handler. Se o conteúdo for inválido ou grande demais, o handler pode nem executar.

<a name="sending-the-response"></a>
### Como a resposta volta

O handler devolve um valor. Até um erro ou panic pode ser convertido em resposta para os middlewares de saída. Eles ainda conseguem alterar o status, os headers e os cookies. Quando a resposta começa a sair, a sessão já foi salva. Depois o kernel executa as funções de `r.OnFinish` e registra o status e a duração nos logs.

<a name="shutting-down"></a>
## Encerramento sem interromper o visitante

Ao receber `SIGTERM` ou Ctrl+C, o servidor fecha a entrada para novas conexões e encerra streams de eventos, permitindo reconexão. Por padrão, espera até 20 segundos pelo que já começou, incluindo trabalho em segundo plano. Os ticks, tarefas periódicas, deixam de iniciar e os marcados com `RunOnShutdown` têm uma última execução. Se o prazo acabar, as requisições pendentes são canceladas e recebem 503. Um segundo Ctrl+C encerra imediatamente.

```ini
SERVER_SHUTDOWN_TIMEOUT=30
```
