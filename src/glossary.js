// Cada verbete usa a grafia que o aluno encontra na documentação e no código.
export const terms = [
  [
    'API',
    'É o acordo entre dois programas sobre o que se pode pedir e o que vem de volta. Na nossa biblioteca, a interface pede um livro pelo número e espera receber o título em JSON.',
    'laravel/interface',
  ],
  [
    'async',
    'No JavaScript, uma função marcada com async sempre devolve uma Promise. Dentro dela, await permite esperar pelo resultado de uma operação sem travar o resto da página.',
    'javascript/assincrono',
  ],
  [
    'back-end',
    'Parte da aplicação que roda no servidor. É ali que o programa verifica se você pode editar um livro e grava a alteração no banco.',
    'laravel/arquitetura',
  ],
  [
    'binding',
    'Ligação entre um dado e uma parte da interface. No Vue, :disabled="salvando" desativa o botão enquanto a variável salvando estiver com o valor true.',
    'vue/template',
  ],
  [
    'broadcasting',
    'Envio de um evento do servidor para quem acompanha um canal. Quando um pedido sai para entrega, o sistema pode avisar todas as abas em que o cliente acompanha esse pedido.',
    'laravel/broadcasting',
  ],
  [
    'cache',
    'Uma cópia guardada para evitar repetir trabalho. Se a lista dos livros mais lidos muda a cada hora, dá para guardar o resultado da consulta por alguns minutos. Nesse intervalo ela pode ficar desatualizada.',
    'laravel/cache',
  ],
  [
    'callback',
    'Função que você entrega a outra função para que ela a chame. Ao cadastrar uma reação ao clique de um botão, você passa um callback.',
    'javascript/eventos',
  ],
  [
    'channel',
    'Em Go, é um canal por onde se enviam e recebem valores de um tipo definido. Uma goroutine pode calcular o preço de um pedido e enviar o total para outra pelo canal.',
    'go/tour-canais',
  ],
  [
    'CLI',
    'Interface de linha de comando. Ao digitar go test no terminal, você está usando a CLI do Go.',
    'go/compile-install',
  ],
  [
    'closure',
    'Função que mantém acesso a variáveis do lugar onde foi criada. É por isso que um contador feito dentro de outra função consegue lembrar quantas vezes foi chamado.',
    'javascript/funcoes',
  ],
  [
    'commit',
    'No banco, confirma as mudanças de uma transação. No Git, registra uma versão dos arquivos. O contexto indica qual dos dois sentidos vale.',
    'go/transacoes',
  ],
  [
    'composable',
    'Função do Vue que reúne uma lógica reutilizável com estado reativo. Por exemplo, useLivros pode expor a lista, se a busca está em andamento e uma função para refazê-la.',
    'vue/composables',
  ],
  [
    'context',
    'Em Go, o context leva informações sobre uma operação, como prazo e cancelamento. Um handler pode passá-lo à consulta para que ela pare se o cliente desistir.',
    'laravel/context',
  ],
  [
    'controller',
    'Nome comum no Laravel em PHP para uma classe que reúne ações HTTP. No Laravel Go você vai encontrar handlers. Procure na rota a função que recebe o pedido.',
    'laravel/handlers',
  ],
  [
    'cookie',
    'Pequeno dado que o navegador guarda e envia nos pedidos que atendem às regras dele. Pode carregar o identificador da sessão para o servidor reconhecer seu próximo acesso.',
    'laravel/cookies',
  ],
  [
    'deploy',
    'Processo de colocar uma versão da aplicação para rodar em um ambiente, como o servidor que atende o público. Inclui configurar a versão, iniciá-la e verificar se ela responde.',
    'laravel/deployment',
  ],
  [
    'DOM',
    'Representação da página em memória no navegador. Cada parágrafo e botão vira um objeto que o JavaScript pode consultar e alterar.',
    'javascript/documento',
  ],
  [
    'Echo',
    'Biblioteca que roda no navegador. Você diz ao Echo qual canal acompanhar e qual função chamar quando um evento chegar. O servidor que mantém a conexão pode ser o Reverb.',
    'laravel/broadcasting',
  ],
  [
    'endpoint',
    'Ponto de acesso de uma API. Para consultar o livro 42 usamos GET /api/livros/42. O método e o caminho juntos indicam a operação.',
    'laravel/routing',
  ],
  [
    'fetch',
    'Função do navegador que faz uma requisição e devolve uma Promise. Se o servidor responder com 404, ainda há uma resposta. Confira response.ok antes de usar os dados.',
    'javascript/requisicoes',
  ],
  [
    'framework',
    'Conjunto de ferramentas e convenções para montar uma aplicação. No Laravel Go, por exemplo, você define quais rotas existem e o framework chama a função da rota certa a cada pedido.',
    'laravel/arquitetura',
  ],
  [
    'front-end',
    'Parte da aplicação com que você interage no navegador. Na biblioteca, é onde ficam a caixa de busca, os cartões dos livros e o aviso de que a lista está carregando.',
    'html/primeira-pagina',
  ],
  [
    'goroutine',
    'Uma execução de função que pode avançar de forma concorrente com outras. A instrução go inicia essa execução. Se você precisa do resultado, combine também como vai recebê-lo.',
    'go/tour-canais',
  ],
  [
    'handler',
    'Função que atende uma requisição. Na consulta de um livro, ela recebe o número, busca os dados e decide se devolve o livro ou uma resposta 404.',
    'laravel/handlers',
  ],
  [
    'HTTP',
    'Protocolo usado pelo navegador e pelo servidor para trocar pedidos e respostas. Um pedido pode trazer o método GET e um caminho. A resposta traz um status, como 200, e pode incluir dados.',
    'laravel/requisicao',
  ],
  [
    'Inertia',
    'Liga as rotas do servidor a componentes de página, por exemplo em Vue. O servidor escolhe o componente e passa os dados que ele vai exibir.',
    'vue/inertia-vue',
  ],
  [
    'job',
    'Uma tarefa que pode ser executada em outro momento. Depois de confirmar um pedido, a aplicação pode colocar um job na fila para enviar o recibo por e-mail.',
    'laravel/queues',
  ],
  [
    'JSON',
    'Formato de texto para trocar dados. Um livro pode viajar do servidor até a tela como {"id":42,"titulo":"O jardim das ideias"}. O navegador pode transformar esse texto em um objeto.',
    'go/json',
  ],
  [
    'kernel',
    'No ciclo HTTP, é a parte do framework que conduz o pedido pelos middlewares e pelo roteamento até obter uma resposta. Em outros contextos, kernel também pode ser o núcleo do sistema operacional.',
    'laravel/lifecycle',
  ],
  [
    'layout',
    'Forma de distribuir o conteúdo na tela. As mesmas capas de livro podem ocupar três colunas no computador e uma no celular.',
    'css/grade',
  ],
  [
    'map',
    'Em Go, associa chaves a valores. Usar o código do livro como chave permite encontrar o título sem percorrer uma lista. Em JavaScript, o método map de um array cria outro array aplicando uma função a cada item.',
    'go/tour-mapas',
  ],
  [
    'middleware',
    'Etapa que envolve o atendimento de uma requisição. Pode verificar a sessão antes de deixar o pedido seguir e medir quanto tempo a resposta demorou na volta.',
    'laravel/middleware',
  ],
  [
    'migration',
    'Arquivo que descreve uma mudança na estrutura do banco. Adicionar uma coluna para guardar o autor do livro é uma mudança que a equipe pode aplicar em cada ambiente.',
    'laravel/migrations',
  ],
  [
    'mutex',
    'Trava usada para que só uma goroutine por vez execute um trecho que mexe em dados compartilhados. Todas as operações que precisam dessa proteção devem respeitar a mesma trava.',
    'go/tour-mutex',
  ],
  [
    'payload',
    'Os dados que uma mensagem transporta. No evento de saída para entrega, podem ser o identificador do pedido e o novo status.',
    'laravel/broadcasting',
  ],
  [
    'Promise',
    'Objeto do JavaScript que representa o resultado futuro de uma operação. A busca de livros pode terminar com uma lista ou falhar. A Promise permite lidar com os dois casos.',
    'javascript/assincrono',
  ],
  [
    'props',
    'Dados que um componente do Vue recebe do componente que o utiliza. Um cartão pode receber o título e a imagem da capa por props.',
    'vue/componentes',
  ],
  [
    'query',
    'Consulta. Em um banco, pode buscar os títulos de um autor. Em uma URL, query é a parte que vem depois do ponto de interrogação, como autor=Machado.',
    'laravel/queries',
  ],
  [
    'queue',
    'Fila de tarefas que aguardam execução. Quando a aplicação coloca o envio do recibo na fila, pode responder ao cliente enquanto um worker cuida da entrega.',
    'laravel/queues',
  ],
  [
    'request',
    'É o pedido que chega ao servidor. O método, o endereço, os cabeçalhos e um eventual corpo fazem parte dessa requisição.',
    'laravel/requests',
  ],
  [
    'response',
    'É a resposta que o servidor devolve. O status indica o resultado e o corpo pode trazer uma página, um arquivo ou dados em JSON.',
    'laravel/responses',
  ],
  [
    'Reverb',
    'Servidor de WebSocket do Laravel. Quando seu sistema avisa que um pedido saiu para entrega, o Reverb repassa o evento às conexões inscritas no canal. O Echo recebe a mensagem no navegador.',
    'laravel/broadcasting',
  ],
  [
    'rollback',
    'Em uma transação de banco, desfaz as alterações que ainda aguardavam confirmação. Em migrations, costuma significar reverter uma mudança de estrutura pelo procedimento previsto.',
    'go/transacoes',
  ],
  [
    'router',
    'Componente que procura a rota correspondente ao método e ao caminho de uma requisição. Ele identifica que o número 42 na URL é o valor do parâmetro livro.',
    'laravel/routing',
  ],
  [
    'slice',
    'Em Go, é uma forma de acessar parte de um array. O slice guarda uma referência aos elementos, um tamanho e uma capacidade. Dois slices podem compartilhar os mesmos dados.',
    'go/tour-slices',
  ],
  [
    'slot',
    'Espaço que um componente Vue deixa para quem o usa passar conteúdo. Uma janela de confirmação pode ter um slot para os botões da ação.',
    'vue/slots',
  ],
  [
    'struct',
    'Tipo do Go que reúne campos com nome e tipo. Uma struct Livro pode guardar o identificador como número e o título como texto.',
    'go/tour-ponteiros',
  ],
  [
    'template',
    'Molde que combina a estrutura da página com os dados. Em Vue, o mesmo template de cartão pode exibir cada livro da sua lista.',
    'vue/template',
  ],
  [
    'Vite',
    'Ferramenta que serve o front-end durante o desenvolvimento e prepara os arquivos que vão para produção. É ela que atualiza a página quando você mexe no componente durante a aula.',
    'laravel/vite',
  ],
  [
    'WebSocket',
    'Protocolo que mantém uma conexão aberta para os dois lados trocarem mensagens. Assim, o navegador pode receber o novo status do pedido sem ficar perguntando ao servidor se alguma coisa mudou.',
    'laravel/broadcasting',
  ],
  [
    'worker',
    'Processo que executa tarefas. No caso de uma fila, ele pega o próximo job, tenta realizá-lo e informa o resultado. Sem um worker ativo, a fila pode ficar cheia de tarefas à espera.',
    'laravel/queues',
  ],
]
