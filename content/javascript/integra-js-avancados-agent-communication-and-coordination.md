**Agentes** é o termo formal usado pelo JavaScript para descrever executores autônomos de código JavaScript. A maior parte do código que você escreve roda em uma única *thread*, mas é possível criar mais threads com APIs específicas da plataforma, como os [web workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API).

Este guia explica conceitos gerais da ciência da computação ligados à coordenação entre threads e mostra como o JavaScript os implementa. Também apresenta as APIs que permitem a comunicação entre threads, [`postMessage()`](https://developer.mozilla.org/en-US/docs/Web/API/Worker/postMessage), [`SharedArrayBuffer`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer) e [`Atomics`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics).

Antes de começar, recomendamos entender os [typed arrays](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Typed_arrays). Depois desta leitura, você pode se aprofundar nos detalhes técnicos na referência sobre o [modelo de execução](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model).

> [!NOTE]
> Neste artigo, usaremos “thread” e “agente” como termos equivalentes. Um agente é uma abstração do motor JavaScript, enquanto uma thread é um detalhe de implementação. Um agente pode ou não rodar em uma thread separada do sistema operacional. A rigor, deveríamos falar sempre em “agentes”, pois o JavaScript só permite interagir com agentes. Mas, ao discutir conceitos gerais da ciência da computação, como *locks*, é muito mais natural falar em “threads”.
>
> Aliás, este guia não tem relação com [agentes de inteligência artificial](https://en.wikipedia.org/wiki/AI_agent).

<a name="communication_between_two_agents"></a>
## Comunicação entre dois agentes

A especificação da linguagem JavaScript não fornece APIs para criar agentes, obter uma referência a outro agente ou trocar dados entre eles. Embora o conceito de *workers* exista tanto na web quanto no Node.js, as APIs são bem diferentes. Neste guia usaremos [web workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API).

<a name="creating_agents"></a>
### Como criar agentes

Um agente pai cria um agente filho e mantém uma referência a ele usando o construtor [`Worker()`](https://developer.mozilla.org/en-US/docs/Web/API/Worker/Worker).

```js
// -- main.js --
const worker = new Worker("./worker.js", { type: "module" });
```

<!-- fala: No arquivo principal, criamos um worker que executa o arquivo worker ponto jê ésse como módulo. A constante worker guarda a referência ao agente filho. -->

O agente pai pode ser uma janela ou outro worker. Para executar o exemplo no navegador, por exemplo, você pode fazer referência a `main.js` em um arquivo HTML.

```html
<script src="main.js" type="module"></script>
```

<!-- fala: A tag de script carrega o arquivo main ponto jê ésse. O atributo de tipo indica ao navegador que ele deve tratá-lo como módulo. -->

<a name="communication_via_messages"></a>
### Comunicação por mensagens

Dois agentes se comunicam por *mensagens*, enviadas por *canais de mensagens*. Por padrão, o agente pai (aqui, `main.js`) e o agente filho (aqui, `worker.js`) já têm um canal de mensagens que encaminha os dados às portas padrão de cada um.

- `main.js` envia mensagens por [`worker.postMessage()`](https://developer.mozilla.org/en-US/docs/Web/API/Worker/postMessage) e as recebe pelo evento [`message`](https://developer.mozilla.org/en-US/docs/Web/API/Worker/message_event) no objeto `worker`.
- `worker.js` envia mensagens por [`self.postMessage()`](https://developer.mozilla.org/en-US/docs/Web/API/DedicatedWorkerGlobalScope/postMessage) e as recebe pelo evento [`message`](https://developer.mozilla.org/en-US/docs/Web/API/DedicatedWorkerGlobalScope/message_event) em `self`.

Isso, porém, limita a comunicação a quem criou o agente e ao agente criado. Para permitir que dois agentes quaisquer conversem, use um [`MessageChannel`](https://developer.mozilla.org/en-US/docs/Web/API/MessageChannel) dedicado. Passe um dos objetos [`MessagePort`](https://developer.mozilla.org/en-US/docs/Web/API/MessagePort) desse canal ao worker pelo canal padrão e, a partir daí, use exclusivamente essa porta.

```js
// -- main.js --
const worker = new Worker("./worker.js", { type: "module" });
const { port1, port2 } = new MessageChannel();

// We'll explain the [port2] parameter soon
worker.postMessage({ hereIsYourPort: port2 }, [port2]);

// Mark the port as ready for receiving messages
port1.start();
```

<!-- fala: No arquivo principal, criamos o worker e um canal com duas portas. Enviamos a segunda porta ao worker pelo canal padrão. Daqui a pouco vamos entender por que ela também aparece na lista entre colchetes. Por fim, chamamos start na primeira porta para indicar que está pronta para receber mensagens. -->

```js
// -- worker.js --
// Use top-level await (only available inside modules) so code following it
// only evaluates when the port is received
const port = await new Promise((resolve, reject) => {
  self.addEventListener(
    "message",
    (e) => {
      const port = e.data.hereIsYourPort;
      if (!(port instanceof MessagePort)) {
        reject(new Error("I'm expecting a dedicated port"));
        return;
      }
      resolve(port);
    },
    { once: true },
  );
});

// Mark the port as ready for receiving messages
port.start();
```

<!-- fala: No worker, usamos await no nível superior do módulo. Assim, o código seguinte só roda quando a porta chega. Uma promise escuta a primeira mensagem uma única vez e verifica se o valor recebido é uma instância de MessagePort. Se não for, rejeita a promise com um erro que pede uma porta dedicada. Caso contrário, resolve a promise com a porta. Por fim, start prepara essa porta para receber mensagens. -->

> [!NOTE]
> Em todos os exemplos seguintes, vamos supor que essas linhas estejam no início de `main.js` e `worker.js`. Para evitar repetição, não as mostraremos de novo.

Agora, cada agente pode chamar [`postMessage()`](https://developer.mozilla.org/en-US/docs/Web/API/MessagePort/postMessage) e escutar eventos [`message`](https://developer.mozilla.org/en-US/docs/Web/API/MessagePort/message_event) no objeto `MessagePort`.

Os canais de mensagens também permitem conectar agentes que não têm relação de pai e filho, como dois workers criados pela mesma thread.

```js
const { port1, port2 } = new MessageChannel();
const worker1 = new Worker("./worker1.js", { type: "module" });
const worker2 = new Worker("./worker2.js", { type: "module" });

worker1.postMessage({ hereIsYourPort: port1 }, [port1]);
worker2.postMessage({ hereIsYourPort: port2 }, [port2]);
```

<!-- fala: Criamos um canal e dois workers, cada um com o próprio módulo. A primeira porta vai para o primeiro worker e a segunda para o segundo. Assim os dois ficam em pontas opostas do mesmo canal. -->

Como exemplo prático, vamos implementar um jogo de adivinhação. O arquivo `main.js` define um número secreto e `worker.js` tenta adivinhá-lo. A cada rodada, `main.js` informa se o palpite está correto, baixo demais ou alto demais, e o worker ajusta o próximo palpite. Veja como `main.js` recebe as tentativas do worker com [`MessageEvent.data`](https://developer.mozilla.org/en-US/docs/Web/API/MessageEvent/data) e responde usando `port1.postMessage()`.

```js
// -- main.js --
const secretNumber = 63;

port1.addEventListener("message", (e) => {
  const workerGuess = e.data;
  console.log("Worker guessed:", workerGuess);
  if (workerGuess < secretNumber) {
    port1.postMessage("Too low");
  } else if (workerGuess > secretNumber) {
    port1.postMessage("Too high");
  } else {
    port1.postMessage("Correct");
    console.log("Worker successfully guessed the secret number!");
  }
});
```

<!-- fala: O número secreto é sessenta e três. A primeira porta escuta as mensagens e o arquivo principal registra cada palpite no console. Se o valor for menor, avisa que está baixo demais. Se for maior, avisa que está alto demais. Se acertar, confirma o acerto e anuncia o sucesso no console. -->

Veja como o worker envia palpites a `main.js` e os ajusta a partir da resposta.

```js
// -- worker.js --
let low = 0;
let high = 100;
let lastGuess = Math.floor((low + high) / 2);

// First guess submitted immediately after initialization
port.postMessage(lastGuess);
port.addEventListener("message", (e) => {
  const feedback = e.data;
  if (feedback === "Correct") {
    console.log("Yay");
    return;
  }
  if (feedback === "Too low") {
    low = lastGuess + 1;
  } else if (feedback === "Too high") {
    high = lastGuess - 1;
  }
  if (low > high) {
    throw new Error(
      "Sorry, the feedback from main.js is inconsistent and I suspect main is cheating",
    );
  }
  lastGuess = Math.floor((low + high) / 2);
  port.postMessage(lastGuess);
});

port.start();
```

<!-- fala: O worker começa com o intervalo de zero a cem e envia o ponto médio, cinquenta. Ao receber a confirmação de acerto, comemora e para. Se o palpite foi baixo, o novo mínimo fica uma unidade acima dele. Se foi alto, o máximo fica uma unidade abaixo. Caso o mínimo ultrapasse o máximo, o worker lança um erro por respostas contraditórias e brinca que o arquivo principal deve estar trapaceando. A cada rodada válida, calcula o novo ponto médio arredondado para baixo e envia outro palpite. -->

Se você executar o exemplo em um navegador, verá a saída do worker e da thread principal no mesmo console das ferramentas de desenvolvimento. O resultado será este.

```plain
Worker guessed: 50                              main.js
Worker guessed: 75                              main.js
Worker guessed: 62                              main.js
Worker guessed: 68                              main.js
Worker guessed: 65                              main.js
Worker guessed: 63                              main.js
Worker successfully guessed the secret number!  main.js
Yay                                             worker.js
```

<!-- fala: O primeiro palpite é cinquenta. Depois vêm setenta e cinco, sessenta e dois, sessenta e oito, sessenta e cinco e finalmente sessenta e três. O arquivo principal anuncia que o worker acertou o número secreto. A última mensagem, de comemoração, vem do próprio worker. -->

<a name="sending_messages_by_copying_or_transferring"></a>
### Como enviar mensagens por cópia ou transferência

Você pode passar vários tipos de valores JavaScript a `postMessage`. No jogo, passamos números para os palpites, strings para as respostas e objetos para o `MessagePort`. Por padrão, cada agente tem seu próprio [espaço de memória](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model#agent_execution_model). Por isso, quando um objeto é enviado de um *heap* para outro, o heap de destino recebe uma cópia. A cópia segue o [algoritmo de clonagem estruturada](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm), que aceita apenas um conjunto definido de tipos de dados. Tentar copiar um objeto incompatível lança uma [`DOMException`](https://developer.mozilla.org/en-US/docs/Web/API/DOMException).

![Dois agentes, uma página HTML e um worker, têm um heap com um objeto cada. Uma seta com o rótulo postMessage() vai do objeto no heap da página ao objeto no heap do worker.](./biblioteca/javascript/message-copy-diagram.png)

A cópia permite que remetente e destinatário manipulem o objeto de forma independente, sem afetar um ao outro. A desvantagem é que o objeto é reconstruído no escopo do destinatário. Isso tem duas consequências.

- O objeto não mantém o vínculo com o criador original, por isso um [`MessagePort`](https://developer.mozilla.org/en-US/docs/Web/API/MessagePort) não funcionaria dessa maneira. Se você consultar a lista de [objetos serializáveis](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm#supported_types), verá que `MessagePort` não está nela.
- Passam a existir duas cópias dos mesmos dados, o que aumenta o uso de memória.

Uma forma de resolver esses problemas é enviar objetos por *transferência* em vez de copiá-los. Para construir o objeto no contexto de destino (*realm*), a transferência usa um algoritmo um pouco diferente e marca o objeto no contexto de origem como *desvinculado* (*detached*). O objeto de origem ainda existe, mas o recurso que ele transferiu passa a ficar disponível por meio do novo objeto no contexto de destino.

![Uma página HTML e um worker têm um heap cada. O objeto original no heap da página aparece em cinza, com borda tracejada e indicação de que foi desvinculado. Uma seta de transferência aponta para um objeto verde no heap do worker.](./biblioteca/javascript/message-transfer-diagram.png)

Para transferir um objeto, continue passando esse objeto, ou outros objetos que o contenham, a `postMessage()`. O segundo parâmetro de `postMessage()` recebe uma lista dos objetos da mensagem que devem ser transferidos em vez de copiados. Isso explica a linha a seguir do jogo de adivinhação.

```js
worker.postMessage({ hereIsYourPort: port2 }, [port2]);
```

<!-- fala: No primeiro argumento, a mensagem leva a segunda porta em uma propriedade. No segundo argumento, uma lista indica que essa porta deve ser transferida para o worker. -->

O objeto inteiro `{ hereIsYourPort: port2 }` é copiado como de costume e pode ser usado por ambos os agentes. Como o remetente não o atribui a uma variável, a cópia desse lado é descartada logo em seguida. O novo objeto no worker assume o recurso `port2`, enquanto a instância de origem é marcada como desvinculada. Os efeitos da desvinculação dependem do tipo de objeto. Em geral, as operações lançam um erro ou não fazem nada. No caso de um `MessagePort`, o objeto original perde a conexão com a outra porta.

Além de `MessagePort`, outro objeto transferível muito usado é o [`ArrayBuffer`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer), que aceita tanto cópia quanto transferência. Ao copiar um `ArrayBuffer`, origem e destino ficam com cópias independentes. Alterações de um lado não afetam o outro. Ao transferir um `ArrayBuffer`, o original é marcado como *desvinculado*. Um buffer desvinculado continua existindo como objeto, mas deixa de dar acesso à memória subjacente. Isso tem os efeitos abaixo.

- [`byteLength`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer/byteLength) passa a valer `0` tanto no buffer quanto nas visões de typed arrays associadas a ele.
- Métodos como [`resize()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer/resize) e [`slice()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer/slice) lançam um [`TypeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError) quando chamados. Os métodos das visões de typed arrays associadas também lançam um `TypeError`.

Você pode verificar se um `ArrayBuffer` está desvinculado pela propriedade [`detached`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer/detached).

Em JavaScript puro, também é possível transferir a posse da memória de um `ArrayBuffer` para outro com os métodos [`transfer()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer/transfer) e [`transferToFixedLength()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer/transferToFixedLength).

```js
const buffer1 = new ArrayBuffer(1024);
console.log(buffer1.detached); // false
console.log(buffer1.byteLength); // 1024

const buffer2 = buffer1.transfer();
console.log(buffer1.detached); // true
console.log(buffer1.byteLength); // 0
console.log(buffer2.byteLength); // 1024
```

<!-- fala: O primeiro buffer começa vinculado e tem mil e vinte e quatro bytes. Depois da chamada a transfer, a propriedade detached do primeiro passa a ser verdadeira e seu tamanho cai para zero. O segundo buffer fica com os mil e vinte e quatro bytes. -->

<a name="sharing_memory_with_sharedarraybuffer"></a>
## Compartilhamento de memória com SharedArrayBuffer

Além de cópia e transferência, há uma terceira forma de passar dados, o *compartilhamento*. Nela, cada lado mantém um objeto que compartilha a memória subjacente com o outro lado. O compartilhamento de memória está disponível apenas para o objeto [`SharedArrayBuffer`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer). Remetente e destinatário continuam tendo instâncias distintas de `SharedArrayBuffer`, mas elas apontam para a mesma região de memória. Assim, as alterações de um lado ficam visíveis do outro.

![Uma página HTML e um worker têm, cada um, um heap com um objeto SharedArrayBuffer. Uma seta tracejada de duas pontas indica o compartilhamento entre os objetos, que apontam para a mesma região de memória.](./biblioteca/javascript/message-sharing-diagram.png)

<a name="enabling_shared_memory"></a>
### Como ativar a memória compartilhada

O compartilhamento de memória em si não é necessariamente arriscado. No entanto, ele permite implementar um relógio de alta precisão, algo que não detalharemos aqui e que, como se descobriu, viabilizava ataques [Spectre](<https://en.wikipedia.org/wiki/Spectre_(security_vulnerability)>). Em resposta, os navegadores passaram a restringir o acesso à memória compartilhada a sites com [isolamento entre origens (*cross-origin isolation*)](https://developer.mozilla.org/en-US/docs/Web/API/Window/crossOriginIsolated).

> [!NOTE]
> Se você está usando o Node.js neste tutorial e adaptou os exemplos anteriores às APIs específicas do Node, pode pular esta seção. A memória compartilhada já vem disponível por padrão.

Se estiver usando um servidor HTTP local para testar os exemplos, você precisará configurar o isolamento entre origens no site. Uma forma de fazer isso é enviar os cabeçalhos a seguir.

```http
Cross-Origin-Embedder-Policy: require-corp
Cross-Origin-Opener-Policy: same-origin
```

<!-- fala: São dois cabeçalhos de resposta HTTP. A política de incorporação entre origens recebe o valor require corp. A política de abertura de janelas entre origens recebe o valor same origin. -->

Depois disso, faça as verificações abaixo para confirmar que a memória compartilhada está habilitada.

```js
console.log(window.crossOriginIsolated); // true
console.log("SharedArrayBuffer" in window); // true
```

<!-- fala: A primeira consulta verifica se a janela tem isolamento entre origens. A segunda confirma se o construtor SharedArrayBuffer está disponível na janela. As duas devem devolver verdadeiro. -->

Agora você pode compartilhar memória, mas apenas dentro de um [grupo de agentes (*agent cluster*)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model#agent_clusters_and_memory_sharing). Não é possível compartilhá-la com agentes de fora do grupo, mesmo que exista um canal de mensagens entre eles. Uma janela e seu worker dedicado pertencem ao mesmo grupo. Portanto, nossos exemplos vão funcionar.

<a name="using_a_shared_buffer"></a>
### Como usar um buffer compartilhado

A interface de `SharedArrayBuffer` (SAB) é quase idêntica à de `ArrayBuffer`. Construir um `SharedArrayBuffer` aloca a quantidade de bytes especificada.

```js
const sab = new SharedArrayBuffer(1024);
```

<!-- fala: O construtor reserva uma região de memória compartilhada de mil e vinte e quatro bytes. -->

Para ler e escrever o conteúdo da memória, crie uma [visão (*view*)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Typed_arrays#views), como um [`Int8Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Int8Array).

```js
const int8 = new Int8Array(sab);
int8[0] = 63;
```

<!-- fala: Criamos uma visão de inteiros de oito bits com sinal sobre o buffer compartilhado. No índice zero, gravamos o número sessenta e três. -->

Você pode criar uma [fatia (*slice*)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer/slice) do SAB. A operação aloca outra região de memória compartilhada e copia o conteúdo.

```js
const sab2 = sab.slice();
// Entire sab is copied
const int82 = new Int8Array(sab2);
console.log(int82[0]); // 63
```

<!-- fala: Chamamos slice sem limites, então todo o buffer é copiado. Ao criar uma nova visão sobre a cópia, encontramos sessenta e três no primeiro elemento. -->

Além do próprio comportamento de compartilhamento de memória, existem algumas diferenças entre `SharedArrayBuffer` e `ArrayBuffer`.

- Um SAB redimensionável só pode *crescer*. Um buffer comum redimensionável pode crescer ou encolher.
- SABs não podem ser transferidos nem desvinculados.

Para criar um SAB que possa crescer, passe a opção `maxByteLength` com o limite máximo de tamanho. Depois, use [`grow()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer/grow).

```js
const sabResizable = new SharedArrayBuffer(1024, { maxByteLength: 2048 });
console.log(sabResizable.byteLength); // 1024

sabResizable.grow(2000);
console.log(sabResizable.byteLength); // 2000
```

<!-- fala: O buffer começa com mil e vinte e quatro bytes e pode chegar a dois mil e quarenta e oito. Chamamos grow com dois mil e a nova leitura confirma que o tamanho passou a dois mil bytes. -->

<a name="posting_sharedarraybuffers"></a>
### Como enviar SharedArrayBuffers

Quando os requisitos de segurança são atendidos, objetos `SharedArrayBuffer` passados a `postMessage()` são sempre compartilhados. Não é preciso fornecer opções adicionais. Os dois lados podem alterar a mesma região de memória e observar as alterações um do outro. Você também pode passar diretamente uma visão de um `SharedArrayBuffer`. Tanto a visão quanto o objeto `buffer` são copiados, mas a região de memória subjacente continua compartilhada.

Nos próximos exemplos, vamos compartilhar um buffer entre `main.js` e `worker.js` junto com a porta de mensagens. Em `main.js`, localize esta linha.

```js
worker.postMessage({ hereIsYourPort: port2 }, [port2]);
```

<!-- fala: É a chamada anterior que envia ao worker apenas a segunda porta e indica que ela deve ser transferida. -->

Substitua-a pelo trecho abaixo.

```js
const sab = new SharedArrayBuffer(1024);
worker.postMessage({ hereIsYourPort: port2, andHereIsOurSAB: sab }, [port2]);
```

<!-- fala: Primeiro criamos um buffer compartilhado de mil e vinte e quatro bytes. Depois enviamos a porta e o buffer na mesma mensagem. Só a porta entra na lista de transferência. O buffer será compartilhado automaticamente. -->

Em `worker.js`, substitua o código inicial de recebimento pelo seguinte.

```js
const { port, sab } = await new Promise((resolve, reject) => {
  self.addEventListener(
    "message",
    (e) => {
      const port = e.data.hereIsYourPort;
      if (!(port instanceof MessagePort)) {
        reject(new Error("I'm expecting a dedicated port"));
        return;
      }
      const sab = e.data.andHereIsOurSAB;
      if (!(sab instanceof SharedArrayBuffer)) {
        reject(new Error("I'm expecting a shared array buffer"));
        return;
      }
      resolve({ port, sab });
    },
    { once: true },
  );
});
```

<!-- fala: A promise espera a primeira mensagem e confere duas coisas. O primeiro objeto precisa ser uma porta de mensagens e o segundo precisa ser um buffer compartilhado. Se faltar algum deles, a promise é rejeitada com um erro específico. Se os dois forem válidos, ela entrega um objeto com a porta e o buffer, que são separados em duas constantes. -->

Para verificar se a configuração funciona, experimente coordenar uma troca simples de escrita e leitura por meio de uma mensagem. O worker atualiza o `SharedArrayBuffer` imediatamente e envia uma mensagem para a thread principal. A thread principal recebe a mensagem e lê o novo valor. Mais adiante, falaremos de formas mais eficientes de comunicação.

```js
// -- main.js --
const int8 = new Int8Array(sab);

port1.addEventListener("message", (e) => {
  console.log(int8[0]); // 63
});
```

<!-- fala: O arquivo principal cria uma visão de inteiros de oito bits e instala um listener na primeira porta. Quando chega uma mensagem, ele lê o primeiro elemento da memória compartilhada e mostra sessenta e três. -->

```js
// -- worker.js --
const int8 = new Int8Array(sab);
int8[0] = 63;
port.postMessage("I've modified the memory. Please check");
```

<!-- fala: O worker cria sua própria visão sobre a mesma memória, escreve sessenta e três no índice zero e manda uma mensagem avisando que a memória mudou. O número em si já está no buffer. -->

<a name="accessing_shared_memory_with_atomics"></a>
## Acesso à memória compartilhada com Atomics

No exemplo anterior, usamos uma mensagem para impor a seguinte ordem.

1. O worker escreve na memória.
2. O worker envia a mensagem.
3. O agente principal recebe a mensagem e executa o listener do evento.
4. O agente principal lê a memória.

O problema de coordenar por eventos é que os eventos são assíncronos. O intervalo entre as etapas 2 e 3 depende do *event loop* do navegador. Nesse caso, daria até para trocar os próprios valores por mensagem e dispensar a memória compartilhada. A vantagem da memória compartilhada está justamente em poder se comunicar de forma síncrona na maioria das situações, sem ceder a vez a outras tarefas assíncronas na fila.

Em um único agente, a semântica de [execução até o fim (*run-to-completion*)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model#run-to-completion) garante uma ordem previsível dos efeitos de várias tarefas síncronas.

```js
const promise = Promise.resolve();
let i = 0;
promise.then(() => {
  i += 1;
  console.log(i);
});
promise.then(() => {
  i += 1;
  console.log(i);
});
```

<!-- fala: Criamos uma promise já resolvida, um contador iniciado em zero e dois callbacks registrados com then. Cada callback incrementa o contador e imprime o valor. O primeiro mostra um e o segundo mostra dois. -->

Nesse caso, a ordem completa será sempre `i += 1; console.log(i); i += 1; console.log(i);`. Nunca será `i += 1; i += 1; console.log(i); console.log(i);`.

Essa garantia não existe quando as tarefas síncronas pertencem a agentes diferentes. No exemplo abaixo, o worker envia uma mensagem `started` ao agente principal e começa imediatamente a incrementar um inteiro compartilhado dentro de um laço. Ao receber a mensagem, o agente principal executa o mesmo laço ao mesmo tempo. Quando o worker termina, envia uma mensagem `finished` e o agente principal exibe o valor final.

```js
// -- main.js --
const i = new Int32Array(sab, 0, 1);

port1.addEventListener("message", ({ data }) => {
  if (data === "started") {
    for (let n = 0; n < 10_000_000; n++) {
      i[0] += 1;
    }
  } else if (data === "finished") {
    console.log(i[0]); // Usually less than 20000000
  }
});
```

<!-- fala: O código principal cria uma visão de um único inteiro de trinta e dois bits no início do buffer. Ao receber a mensagem de início, soma um à mesma posição dez milhões de vezes. Quando chega a mensagem de término, imprime o resultado, que normalmente fica abaixo de vinte milhões. -->

```js
// -- worker.js --
const i = new Int32Array(sab, 0, 1);

port.postMessage("started");
for (let n = 0; n < 10_000_000; n++) {
  i[0] += 1;
}
port.postMessage("finished");
```

<!-- fala: O worker cria uma visão sobre o mesmo inteiro, envia o aviso de início, faz mais dez milhões de incrementos e avisa que terminou. -->

Como as mensagens de uma porta são entregues em ordem, o manipulador de `finished` só roda depois que o próprio laço do agente principal termina. Portanto, ambos os agentes já acabaram de contar no momento da impressão. Mesmo assim, o valor exibido provavelmente é menor que `20000000` e varia entre execuções. Isso acontece porque `i[0] += 1` envolve várias etapas. Primeiro, lê `i[0]`. Depois soma 1 e grava o resultado de volta. Há pelo menos duas ordens possíveis. A primeira preserva os dois incrementos.

1. `main.js` lê `i[0]` e obtém `currentI`.
2. `main.js` grava `i[0] = currentI + 1`.
3. `worker.js` lê `i[0]` e obtém `currentI + 1`.
4. `worker.js` grava `i[0] = currentI + 2`.

A segunda ordem perde um incremento.

1. `main.js` lê `i[0]` e obtém `currentI`.
2. `worker.js` lê `i[0]` e também obtém `currentI`.
3. `main.js` grava `i[0] = currentI + 1`.
4. `worker.js` grava `i[0] = currentI + 1`.

Para resolver o problema, precisamos de um mecanismo que assegure uma ordem de execução entre agentes. Assim, uma instrução em `worker.js` só poderá rodar depois que uma instrução em `main.js` terminar e seu efeito ficar visível, e vice-versa. Os métodos do namespace [`Atomics`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics) oferecem esse recurso.

<a name="reading_and_writing"></a>
### Leitura e escrita

As operações mais básicas de `Atomics` são [`Atomics.load()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/load) e [`Atomics.store()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/store), que leem e escrevem, respectivamente, em determinado índice. Elas funcionam com qualquer array de inteiros com ou sem sinal, exceto `Uint8ClampedArray`.

O problema da sintaxe de leitura e escrita por índice é que não há garantia de que outros agentes possam observar imediatamente o efeito de uma escrita. Considere estas operações por índice.

```js
// -- main.js --
const a = new Int32Array(sab);
a[0] = 63;
console.log("Main:", a[1]);
```

<!-- fala: O agente principal grava sessenta e três na primeira posição do array e mostra o conteúdo da segunda. -->

```js
// -- worker.js --
const a = new Int32Array(sab);
a[1] = 15;
console.log("Worker:", a[0]);
```

<!-- fala: O worker faz o caminho complementar. Escreve quinze na segunda posição e mostra o conteúdo da primeira. -->

Em teoria, independentemente da ordem em que essas operações se combinem, desde que cada agente execute seu código na ordem escrita, pelo menos uma das saídas deve ser diferente de `0`. Experimente listar todas as ordens possíveis das quatro instruções, com as restrições de que `a[0] = 63` venha antes de `console.log(a[1])` e `a[1] = 15` venha antes de `console.log(a[0])`. Na prática, porém, as duas saídas podem mostrar zero. Isso pode ocorrer na seguinte ordem.

1. `main.js` lê `a[1]` e obtém `0`.
2. `worker.js` lê `a[0]` e obtém `0`.
3. `main.js` grava `a[0] = 63`.
4. `worker.js` grava `a[1] = 15`.
5. `main.js` e `worker.js` executam `console.log` com os valores de `a[1]` e `a[0]`, respectivamente, que já tinham sido lidos.

Observe como as expressões que leem `a[1]` e `a[0]`, embora estejam no final do código-fonte, foram reordenadas para rodar antes das instruções `a[0] = 63` e `a[1] = 15`. Tanto o compilador JavaScript quanto a CPU podem reordenar instruções para otimizar operações consecutivas de memória. Dentro de cada agente isolado, essa ordem preserva perfeitamente as garantias esperadas de uma execução sequencial. Por exemplo, `main.js` nunca lê de volta o valor que gravou com `a[0] = 63`. Para esse agente, não há problema em fazer a escrita depois da leitura de `a[1]`. Mas, com vários agentes, isso causa problemas.

Com `Atomics.load()` e `Atomics.store()`, você informa explicitamente ao compilador e à CPU que essa reordenação não é permitida. A ordem de leitura e escrita da memória precisa ser compatível com a ordem de execução do código JavaScript.

```js
// -- main.js --
const a = new Int32Array(sab);
Atomics.store(a, 0, 63);
console.log("Main:", Atomics.load(a, 1));
```

<!-- fala: No agente principal, store grava sessenta e três no índice zero. Em seguida, load lê o índice um para mostrar o valor no console. -->

```js
// -- worker.js --
const a = new Int32Array(sab);
Atomics.store(a, 1, 15);
console.log("Worker:", Atomics.load(a, 0));
```

<!-- fala: No worker, store grava quinze no índice um e só então load lê o índice zero. -->

Aqui, você ainda pode ver `0` em uma das saídas. Isso pode acontecer, por exemplo, se o `load` do agente principal vier antes do `store` do worker. Mas há a garantia de que as duas saídas nunca serão `0` ao mesmo tempo.

> [!NOTE]
> Se quiser ir além e garantir que os dois novos valores sejam observados, faça os dois agentes [esperarem](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Agent_communication_and_coordination#waiting_and_notifying) antes da chamada a `Atomics.load()` que lê o resultado. Uma possibilidade é usar um laço como `while (Atomics.load(a, 1) === 0);`.

Além disso, operações atômicas de leitura e escrita estabelecem uma ordem parcial para outras leituras e escritas *não atômicas*. Mais precisamente, se o agente A executa `Atomics.store()` e o agente B lê esse mesmo valor com `Atomics.load()`, todas as escritas não atômicas que A executou antes da escrita atômica também precisam ficar visíveis para todas as leituras não atômicas que B executar depois da leitura atômica. Na prática, isso cria um “ponto de sincronização” entre duas threads, de forma semelhante a um evento `message`. Veja um exemplo.

```js
// -- main.js --
a[0] = 63;
// Set a "Ready" flag in a[1]; assume initially it's not 1.
Atomics.store(a, 1, 1);
```

<!-- fala: O arquivo principal grava sessenta e três normalmente no índice zero. Depois usa uma escrita atômica para colocar um no índice um. Esse segundo índice funciona como uma flag de que o dado está pronto e começa com um valor diferente de um. -->

```js
// -- worker.js --
// Spin until a[1] receives the "Ready" flag
while (Atomics.load(a, 1) !== 1);
console.log(a[0]); // 63
```

<!-- fala: O worker consulta a flag de forma atômica, repetidamente, até encontrar um. Só então lê o índice zero com a sintaxe comum e encontra sessenta e três. -->

> [!NOTE]
> Se houvesse um único agente, o código de `worker.js` certamente teria um erro. O valor de `a[1]` não poderia mudar dentro do laço se o próprio laço nunca o atualizasse. Muitos laços infinitos síncronos só fazem sentido quando há memória compartilhada.
>
> Na seção [espera e notificação](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Agent_communication_and_coordination#waiting_and_notifying), veremos como dar um pouco mais de desempenho a esse código e deixá-lo com menos cara de erro.

A única ordem possível é a seguinte.

1. `main.js` grava `a[0] = 63`. O worker continua no laço `while` porque `a[1]` ainda não tem o valor esperado.
2. `main.js` grava `1` em `a[1]`.
3. `worker.js` lê o novo valor de `a[1]` e sai do laço `while`.
4. `worker.js` lê `a[0]` e obtém `63`.

Com o par de operações `store` e `load`, estabelecemos uma ordem da etapa 1 à 4. Assim, `worker.js` consegue observar o novo valor de `a[0]` escrito por `main.js`, mesmo sem usar operações atômicas para acessar essa posição.

<a name="atomic_updates"></a>
### Atualizações atômicas

O próximo conjunto de operações substitui diretamente vários operadores de [atribuição composta](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators#assignment_operators). Como já mostramos, o operador `+=` não é atômico. Outras instruções podem rodar entre a leitura e a escrita e fazer com que o valor gravado no final seja diferente do esperado. Para resolver isso, podemos substituir o operador por [`Atomics.add()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/add).

```js
// -- main.js --
const i = new Int32Array(sab, 0, 1);

port1.addEventListener("message", ({ data }) => {
  if (data === "started") {
    for (let n = 0; n < 10_000_000; n++) {
      Atomics.add(i, 0, 1);
    }
  } else if (data === "finished") {
    console.log(i[0]); // Guaranteed 20000000
  }
});
```

<!-- fala: Retomamos a contagem de dez milhões de incrementos no agente principal. Desta vez, cada incremento usa Atomics add na primeira posição do array. Ao chegar a mensagem de término, a contagem total dos dois agentes será de vinte milhões. -->

```js
// -- worker.js --
const i = new Int32Array(sab, 0, 1);

port.postMessage("started");
for (let n = 0; n < 10_000_000; n++) {
  Atomics.add(i, 0, 1);
}
port.postMessage("finished");
```

<!-- fala: O worker mantém as mensagens de início e fim e também faz dez milhões de incrementos com Atomics add, protegendo cada operação de soma. -->

A única diferença em relação ao exemplo anterior de *data race*, ou disputa no acesso aos dados, foi substituir as duas instruções `i[0] += 1` por `Atomics.add(i, 0, 1)`. Agora, além da mesma garantia de “consistência sequencial” de `load` e `store`, temos a garantia de que cada sequência de leitura, modificação e escrita é atômica. Os dois blocos atômicos podem vir em qualquer ordem, mas suas etapas internas nunca se intercalam.

1. Primeiro bloco atômico.
   1. `main.js` lê `i[0]` e obtém `currentI`.
   2. `main.js` grava `i[0] = currentI + 1`.
2. Segundo bloco atômico.
   1. `worker.js` lê `i[0]` e obtém `currentI + 1`.
   2. `worker.js` grava `i[0] = currentI + 2`.

Alguns outros operadores de atribuição composta também têm métodos correspondentes em `Atomics`.

| Operador | Método |
| --- | --- |
| [`+=`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Addition_assignment) | [`Atomics.add()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/add) |
| [`-=`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Subtraction_assignment) | [`Atomics.sub()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/sub) |
| [`&=`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_AND_assignment) | [`Atomics.and()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/and) |
| [`\|=`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_OR_assignment) | [`Atomics.or()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/or) |
| [`^=`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_XOR_assignment) | [`Atomics.xor()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/xor) |

Se a operação desejada não corresponder a nenhum dos métodos acima, ainda é possível usar o método de uso geral [`Atomics.compareExchange()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/compareExchange). Ele substitui a sequência abaixo.

```js
const oldValue = array[index];
if (oldValue === expectedValue) {
  array[index] = newValue;
}
return oldValue;
```

<!-- fala: Primeiro lemos o valor antigo no índice escolhido. Se ele for estritamente igual ao valor esperado, gravamos o novo. Em qualquer caso, devolvemos o valor antigo. -->

Por exemplo, para tornar atômica uma operação como `array[index] *= multiplier`, faça o seguinte.

```js
function atomicMultiply(array, index, multiplier) {
  let oldValue = Atomics.load(array, index);

  while (true) {
    const observed = Atomics.compareExchange(
      array,
      index,
      oldValue,
      oldValue * multiplier,
    );

    if (observed === oldValue) {
      return oldValue;
    }

    oldValue = observed;
  }
}
```

<!-- fala: A função começa com uma leitura atômica. A cada tentativa, compareExchange compara o valor atual ao que acabamos de ler e só grava o produto se ambos coincidirem. Se a troca funcionar, a função devolve o valor anterior. Se alguém tiver alterado o dado, ela usa o valor observado como nova base e tenta de novo. -->

A função fica em um laço de tentativas. Em cada volta, tenta gravar `oldValue * multiplier` com a condição de que, no momento do bloco atômico, o valor naquele índice ainda seja `oldValue`. Se ele mudou, a função tenta novamente com o novo `oldValue`.

Também existe um método de troca incondicional, [`Atomics.exchange()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/exchange). Ele substitui a sequência a seguir.

```js
const oldValue = array[index];
array[index] = newValue;
return oldValue;
```

<!-- fala: Lemos o valor antigo, gravamos o novo no mesmo índice sem testar uma condição e devolvemos o valor que estava ali. -->

Use esse método quando quiser reinicializar uma região de memória e obter o valor que ela tinha no instante da reinicialização. Um exemplo de uso é um relógio.

```js
// -- worker.js --
while (true) {
  Atomics.add(a, 0, 1);
}
```

<!-- fala: O worker executa um laço contínuo. Em cada volta, acrescenta um de forma atômica ao contador na primeira posição. -->

```js
// -- main.js --
const ticksSinceLastCheck = Atomics.exchange(a, 0, 0);
// ticksSinceLastCheck records how many times the worker has spun.
```

<!-- fala: O agente principal troca o valor do contador por zero e, na mesma operação, recebe a contagem anterior. Assim ele sabe quantas voltas o worker deu desde a última consulta. -->

Se você separar essa operação em um `load` e um `store`, o worker poderá executar outro `add` nesse intervalo. Esse incremento se perderá silenciosamente.

<a name="waiting_and_notifying"></a>
## Espera e notificação

Nos exemplos anteriores, sempre que um agente precisa esperar que outro conclua uma operação, usamos um laço infinito como `while (Atomics.load(a, 1) !== 1);`. Essa técnica se chama [espera ativa (*busy waiting*)](https://en.wikipedia.org/wiki/Busy_waiting). Na prática, ela impede a thread inteira de executar outras tarefas até que outra thread grave o valor esperado. Você pode melhorar um pouco a eficiência chamando [`Atomics.pause()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/pause) dentro do laço `while`. O método pode sinalizar à CPU que ela deve reservar menos recursos, já que a thread está apenas esperando, sem fazer cálculos. Isso não solicita que a CPU seja cedida imediatamente a outras threads.

```js
// -- worker.js --
while (Atomics.load(a, 1) !== 1) {
  Atomics.pause();
}
```

<!-- fala: Enquanto a flag for diferente de um, o worker continua conferindo o valor. Agora cada volta inclui uma chamada a Atomics pause. -->

Outra opção é usar um sistema explícito de notificações e manter o código síncrono. Os métodos [`Atomics.wait()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/wait) e [`Atomics.notify()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/notify) permitem fazer isso. A thread que espera não precisa ficar consultando o valor. A thread que escreve a avisa quando termina a escrita.

> [!NOTE]
> Diferentemente dos métodos apresentados até aqui, `wait()`, `waitAsync()` e `notify()` só funcionam com visões `Int32Array` e `BigInt64Array`.

Aqui, a thread de `worker.js` fica suspensa se `a[1] === 0`.

```js
// -- worker.js --
Atomics.wait(a, 1, 0);
console.log(a[0]);
```

<!-- fala: A chamada a wait verifica o índice um. Se ele ainda contiver zero, o worker espera. Quando pode continuar, exibe o valor do índice zero. -->

A thread continua suspensa até que outra thread, no nosso caso `main.js`, envie uma notificação.

```js
// -- main.js --
a[0] = 63;
Atomics.store(a, 1, 1);
Atomics.notify(a, 1);
```

<!-- fala: O agente principal grava sessenta e três no primeiro elemento. Depois sinaliza que o dado está pronto, gravando um atomicamente na segunda posição, e notifica quem estiver esperando nessa posição. -->

Alguns detalhes importantes merecem atenção.

- `Atomics.wait()` também bloqueia a thread, impedindo que ela execute outras tarefas. Na web, a thread principal não pode ser bloqueada. Chamar `Atomics.wait()` nela lança um erro.
- `Atomics.wait()` retorna quando recebe uma notificação, independentemente de `a[1]` ter mudado de fato.
- Tirando a verificação do valor inicial, a escolha do índice de memória usado por `store` e `wait` é arbitrária. Para essas operações, o significado do valor é irrelevante. O índice identifica a lista de agentes em espera. A verificação inicial da flag garante que, se o worker chamar `wait` depois que `notify` já tiver sido chamado, ele siga imediatamente em vez de dormir para sempre. Por isso, defina `a[1]` como `1`, que aqui significa “pronto”, somente no instante imediatamente anterior à chamada de `notify`.

Você também pode especificar um `timeout`, ou tempo limite, depois do qual a thread retoma a execução mesmo sem ter recebido uma notificação.

```js
// -- worker.js --
const result = Atomics.wait(a, 1, 0, 100); // Wait about 100ms
if (result === "timed-out") {
  // Decide what to do here: wait again? Throw an error?
  // Change to an asynchronous wait instead?
} else {
  // result can be either "not-equal" - i.e., a[1] is already "Ready"
  // without waiting or "ok" - i.e., some other thread notified it
  console.log(a[0]);
}
```

<!-- fala: O worker espera por cerca de cem milissegundos. Se o tempo se esgotar, cabe ao programa escolher entre esperar de novo, lançar um erro ou passar para a espera assíncrona. Há outros dois resultados. Not equal indica que o valor já estava pronto, dispensando a espera. Ok significa que outra thread enviou uma notificação. Nos dois casos, o exemplo exibe o primeiro elemento. -->

O método [`Atomics.waitAsync()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/waitAsync) oferece a mesma funcionalidade de `wait()`, mas permite aguardar por meio de uma promise. Assim, outras tarefas assíncronas podem prosseguir durante a espera.

```js
// -- main.js --
const result = Atomics.waitAsync(a, 1, 0, 100); // Wait about 100ms
if (!result.async) {
  // Already ready
  // (Note: because timeout is not 0, result.value is always "not-equal")
  console.log(a[0]);
} else {
  const resultValue = await result.value;
  if (resultValue === "ok") {
    console.log(a[0]);
  } else {
    // resultValue is "timed-out" here; decide what to do
  }
}
```

<!-- fala: Na thread principal, a espera tem limite de cem milissegundos. Se o resultado for imediato, o dado já está pronto. Como o limite é diferente de zero, o valor imediato será not equal. Se a resposta for assíncrona, aguardamos a promise. Com ok, exibimos o dado. Se o tempo se esgotou, decidimos como tratar a situação. -->

Avalie com cuidado os efeitos de cada um desses três mecanismos de espera.

- A espera ativa bloqueia a thread sem ceder a CPU. Quando termina, a CPU pode continuar imediatamente, sem [troca de contexto](https://en.wikipedia.org/wiki/Context_switch). Durante o laço, porém, esse núcleo fica ocupado e não pode assumir outros trabalhos, embora o sistema operacional possa escalonar outra thread se a atual já tiver usado a CPU por tempo demais. É o mecanismo mais rápido quando se espera uma pausa muito curta, menor até que o tempo necessário para duas trocas de contexto.
- O método síncrono `Atomics.wait()` bloqueia a thread, mas cede a CPU. O núcleo pode executar outras threads e talvez precise trocar de contexto quando a primeira voltar. É a opção mais eficiente quando a espera deve durar mais que duas trocas de contexto, convém deixar outras threads usarem a CPU durante esse tempo e você prefere manter o código síncrono.
- O método assíncrono `Atomics.waitAsync()` segue a semântica normal das promises. O código que depende da conclusão volta como outra tarefa do agente, mas o restante do código na mesma thread continua rodando. É útil quando essa thread tem outras tarefas igualmente importantes que precisam avançar nesse intervalo. É o caso da thread principal, que precisa renderizar a página e responder às interações de quem a usa.

<a name="useful_shared_memory_patterns"></a>
## Padrões úteis para memória compartilhada

Vamos examinar algumas técnicas e conceitos comuns para garantir o desempenho e a correção de programas com várias threads.

Um protocolo de memória compartilhada precisa responder a estas perguntas.

- Quem pode acessar cada parte da memória?
- Quais operações precisam acontecer juntas, sem que operações de outras threads se intercalem?
- Como um agente sabe que os dados estão prontos para leitura ou que já pode sobrescrevê-los com segurança?
- Quanto trabalho o protocolo exige quando um agente atua sozinho? O que acontece quando muitos agentes disputam o acesso?

<a name="locks_and_mutexes"></a>
### Locks e mutexes

Um [_lock_](<https://en.wikipedia.org/wiki/Lock_(computer_science)>), também chamado de *mutex* (de *mutual exclusion*, “exclusão mútua”), é um mecanismo que garante que, enquanto uma thread tiver acesso a determinado recurso, nenhuma outra poderá acessar esse mesmo recurso. Cada thread adquire o lock antes de acessar os dados protegidos e o libera depois. O código entre a aquisição e a liberação é chamado de *seção crítica*.

> [!NOTE]
> O termo [_futex_](https://en.wikipedia.org/wiki/Futex) vem de *fast user-space mutex*, ou “mutex rápido em espaço de usuário”. Apesar do nome, um futex é um mecanismo de espera que permite implementar um mutex. No JavaScript, os futexes são o único mecanismo nativo de espera desse tipo, oferecido por `Atomics.wait()` ou `Atomics.waitAsync()` em conjunto com `Atomics.notify()`. Nossos exemplos de mutex usam esse mecanismo como base.

Um mutex é apenas um protocolo. Ele não impede fisicamente que outra thread acesse a memória. Enquanto o protocolo for respeitado, as seções críticas de threads diferentes nunca se sobreporão. Assim, é possível proteger uma sequência inteira de operações sem tornar cada leitura e escrita individualmente atômica.

Por exemplo, crie um buffer com espaço para um lock e um valor. Em nosso protocolo, cada agente participante cria uma visão `Int32Array` em que o primeiro elemento representa o lock (`1` significa livre e `0` significa ocupado) e o segundo contém o dado protegido.

```js
const sab = new SharedArrayBuffer(8);
const shared = new Int32Array(sab);
shared[0] = 1;
```

<!-- fala: O buffer compartilhado tem oito bytes, o suficiente para dois inteiros de trinta e dois bits. Criamos a visão e colocamos um na primeira posição, indicando que o lock começa livre. -->

Veja como um agente participante pode implementar o protocolo. Quando chama `lock()` para tentar adquirir o lock, acontece o seguinte.

- O agente chama `Atomics.compareExchange()` para tentar gravar `0` (ocupado) no primeiro elemento, mas somente se o valor atual for `1` (livre).
- Se a operação falhar, ou seja, se o valor já for `0` porque outro agente detém o lock, `Atomics.wait()` suspende quem fez a chamada, desde que o lock ainda contenha `0`. É possível que ele tenha sido liberado entre `compareExchange()` e `wait()`.
- O agente suspenso só acorda quando o agente que detém o lock chama `unlock()`. Essa função repõe `1` no elemento que representa o lock e usa `Atomics.notify()` para despertar o primeiro agente da fila de espera.
- Depois de acordar, o agente tenta adquirir o lock novamente. Ainda pode falhar se um recém-chegado o pegar primeiro. Isso pode acontecer, por exemplo, se o agente que acabou de liberar o lock chamar `lock()` de novo imediatamente. Nesse caso, o laço `while` faz o agente voltar a dormir.
- O laço só termina quando a aquisição dá certo.

```js
function lock() {
  while (Atomics.compareExchange(shared, 0, 1, 0) !== 1) {
    Atomics.wait(shared, 0, 0);
  }
}

function unlock() {
  Atomics.store(shared, 0, 1);
  Atomics.notify(shared, 0, 1);
}
```

<!-- fala: A função lock repete a tentativa de trocar um por zero e, quando falha, espera se o lock continuar ocupado. A função unlock grava um para liberar o recurso e notifica uma única thread em espera. -->

Veja como usar o par `lock()` e `unlock()`. Coloque a seção crítica em um bloco [`try...finally`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch) e chame `unlock()` no `finally`. Assim, o lock será liberado mesmo se a seção crítica lançar uma exceção.

```js
lock();
try {
  shared[1] *= 2;
  shared[1] += 1;
} finally {
  unlock();
}
```

<!-- fala: Primeiro adquirimos o lock. Dentro do bloco try, dobramos o valor protegido e depois somamos um. A liberação fica no bloco finally para acontecer mesmo em caso de erro. -->

Embora a seção crítica use leitura e escrita comuns por índice, os demais agentes que seguem o protocolo nunca observam valores desatualizados. As operações atômicas de `lock()` e `unlock()` estabelecem uma ordem sequencialmente consistente.

Um único mutex para todos os dados compartilhados é um ponto de partida simples, mas faz todo o trabalho protegido acontecer em série. Se os agentes puderem atuar em regiões independentes, dar um lock a cada região ou atribuir a escrita de cada região a um único agente pode permitir mais concorrência.

Há várias maneiras de melhorar esse mutex simples.

- **E se um agente chamar `unlock()` por engano sem ter adquirido o lock?** Podemos substituir a flag booleana por um ID exclusivo para cada agente. Assim, `unlock()` só prossegue se o ID registrado no lock coincidir com o ID do agente.
- **E se um agente chamar `lock()` por engano quando já detém o lock?** Isso se chama *reentrada*. O agente ficaria esperando por si mesmo indefinidamente, e todos os outros que aguardam o lock também ficariam sem ele para sempre. Podemos fazer com que `lock()` só espere quando o ID do proprietário registrado for diferente do ID atual.

> [!NOTE]
> A reentrada é comum em chamadas de função aninhadas. Por exemplo, uma seção crítica pode chamar outra função que também tenta criar uma seção crítica usando o mesmo lock. Se o lock não for reentrante, ou seja, se não implementar esse mecanismo, cada agente precisa garantir que nunca entre novamente na seção crítica antes de sair dela.

- **E se o agente que entrou de novo chamar `unlock()`?** O lock seria liberado antes da hora, embora ainda houvesse outra chamada a `lock()` que dependesse dele. Precisamos de um contador que aumente a cada `lock()` e diminua a cada `unlock()`. Só liberamos de fato o lock quando o contador chega a zero.
- **E se um agente em espera sempre perder para um recém-chegado e nunca conseguir o lock?** Precisamos de um mecanismo de escalonamento que impeça os recém-chegados de furar a fila.

<a name="spinlocks"></a>
### Spinlocks

No exemplo anterior, o agente que espera pelo lock adormece e precisa de uma notificação do outro agente por meio de `unlock()`. Isso é eficiente quando há muita disputa. O agente pode demorar para obter o lock e é melhor ceder a CPU a outros processos que não dependem dele. Quando há pouca disputa, porém, tirar a thread da CPU e escaloná-la de novo tem um custo adicional em comparação com simplesmente ocupar a CPU durante a espera.

Um *spinlock* mantém os agentes em espera ativa em vez de suspendê-los. Para transformar o mutex anterior em um spinlock, substitua as funções pelas seguintes.

```js
function lock() {
  while (Atomics.compareExchange(shared, 0, 1, 0) !== 1) {
    Atomics.pause();
  }
}

function unlock() {
  Atomics.store(shared, 0, 1);
}
```

<!-- fala: A aquisição continua tentando trocar um por zero, mas, a cada falha, chama pause em vez de dormir. Para liberar, basta escrever um. Como ninguém está suspenso esperando uma notificação, podemos dispensar notify. -->

Aqui, `Atomics.pause()` é apenas uma sugestão de desempenho para a CPU. Você pode removê-lo sem mudar a funcionalidade.

> [!WARNING]
> Evite usar spinlocks na thread principal, pois isso vai travar a página inteira. Em geral, a menos que sejam projetados com muito cuidado, os spinlocks podem não oferecer desempenho melhor que uma espera comum.

Às vezes, na hora de escrever o código, você não tem como saber se haverá muita ou pouca disputa. O mesmo programa pode rodar com apenas dois concorrentes, situação em que a espera ativa é mais eficiente, ou com mil concorrentes, quando será preciso usar a espera comum. Nesse caso, você pode combinar as duas técnicas. Primeiro, faça algumas tentativas em espera ativa, digamos dez voltas do laço. Se ainda não conseguiu o lock, chame `Atomics.wait()`. Veja um exemplo na página de [`Atomics.pause()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/pause).

<a name="semaphores"></a>
### Semáforos

Um mutex só permite que um agente acesse o recurso por vez. Um [*semáforo*](<https://en.wikipedia.org/wiki/Semaphore_(programming)>) generaliza esse mecanismo para permitir até uma quantidade especificada de agentes simultâneos.

Para implementar isso, a memória compartilhada mantém uma contagem de *permissões* disponíveis. Adquirir uma permissão diminui a contagem. Devolver uma permissão aumenta a contagem. Se não houver permissões disponíveis, o agente espera.

```js
const sab = new SharedArrayBuffer(4);
const permits = new Int32Array(sab);
permits[0] = 3;
```

<!-- fala: Criamos um buffer de quatro bytes e uma visão de inteiros de trinta e dois bits. Seu único elemento começa em três, o número de permissões disponíveis. -->

Cada worker cria sua própria visão desse buffer e usa as funções a seguir.

```js
const permits = new Int32Array(sab);

function acquire() {
  while (true) {
    const available = Atomics.load(permits, 0);
    if (available === 0) {
      Atomics.wait(permits, 0, 0);
    } else if (
      Atomics.compareExchange(permits, 0, available, available - 1) ===
      available
    ) {
      return;
    }
  }
}

function release() {
  Atomics.add(permits, 0, 1);
  Atomics.notify(permits, 0, 1);
}

acquire();
try {
  // Perform a task that requires one permit.
} finally {
  release();
}
```

<!-- fala: Para adquirir uma permissão, o worker lê a contagem. Se ela estiver em zero, ele espera. Caso contrário, tenta reduzir a contagem em um de forma atômica, mas só se ninguém tiver alterado o número desde a leitura. Em caso de sucesso, pode executar a tarefa. A função de liberação devolve uma permissão e acorda um dos agentes em espera. O bloco finally garante a devolução mesmo se a tarefa falhar. -->

Observe que, se definirmos o número máximo de permissões como `1`, chegaremos a praticamente o mesmo código do exemplo de mutex. De fato, nosso mutex simples é um *semáforo binário*, com no máximo uma permissão.

Um semáforo com várias permissões, chamado de *semáforo de contagem*, ainda enfrenta problemas quando agentes simultâneos tentam acessar o mesmo recurso. O objetivo de um semáforo é regular o acesso a um conjunto limitado de recursos, por exemplo quando só há quatro buffers disponíveis. Para evitar que dois agentes usem o mesmo recurso ao mesmo tempo, ainda é preciso um mecanismo separado que distribua esses recursos entre eles.

<a name="avoiding_deadlocks"></a>
### Como evitar deadlocks

Um *deadlock* ocorre quando agentes esperam uns pelos outros em um ciclo e, com isso, nenhum consegue avançar. Veja um exemplo.

1. O agente A adquire o lock X.
2. O agente B adquire o lock Y.
3. O agente A espera para adquirir Y e continua segurando X.
4. O agente B espera para adquirir X e continua segurando Y.

```js
// -- a.js --
lockX.lock();
try {
  lockY.lock(); // Waiting for lockY.unlock() in b.js...
  try {
    // Work requiring both locks
  } finally {
    lockY.unlock();
  }
} finally {
  lockX.unlock();
}
```

<!-- fala: No primeiro arquivo, o agente adquire o lock xis e, antes de liberá-lo, tenta adquirir o lock ípsilon. O trabalho que exige os dois locks e os dois blocos de liberação ficam depois dessa segunda aquisição. -->

```js
// -- b.js --
lockY.lock();
try {
  lockX.lock(); // Waiting for lockX.unlock() in a.js...
  try {
    // Work requiring both locks
  } finally {
    lockX.unlock();
  }
} finally {
  lockY.unlock();
}
```

<!-- fala: O segundo arquivo faz a aquisição na ordem inversa. Já com ípsilon nas mãos, o agente espera por xis. Se os dois agentes tiverem adquirido o primeiro lock, cada um agora aguarda uma liberação que depende do outro. -->

Nenhum dos dois agentes consegue chegar ao código que libera seu lock.

Esperar por um lock é apenas uma forma de entrar em deadlock. Dois agentes também podem ficar esperando uma mensagem um do outro, por exemplo.

Evitar deadlocks exige muita disciplina em cada agente. Quando uma operação precisa de vários locks, por exemplo, o protocolo deve especificar a ordem de aquisição. Cada agente precisa garantir que os locks acabem sendo liberados, especialmente diante de erros, com o uso de `try...finally`. Como fazer compiladores ou verificadores estáticos exigirem o cumprimento desses protocolos ainda é um tema ativo de pesquisa.

<a name="lock-free_algorithms"></a>
### Algoritmos lock-free

Quando implementados corretamente, locks são poderosos e convenientes, mas também têm um custo considerável, especialmente quando não há disputa. A cada seção crítica, mesmo que ela contenha só uma leitura ou escrita, o mutex anterior acrescenta o custo de uma chamada a `Atomics.compareExchange()`, uma a `Atomics.store()` e, exceto no caso de spinlocks, uma a `Atomics.notify()`.

Na verdade, até algo simples como `Atomics.load(uint16, 0)` pode precisar de um lock interno. Pense no seguinte. Um elemento de `Uint16Array` ocupa dois bytes. Se uma CPU extremamente simples só permitisse ler a memória byte a byte, a operação teria a forma abaixo, supondo a ordem de bytes *little-endian*.

```js
const firstByte = uint8[0]; // uint8 is the same memory span viewed as Uint8Array
const secondByte = uint8[1];

const value = firstByte + (secondByte << 8);
```

<!-- fala: A visão de oito bits cobre a mesma região de memória. Lemos o primeiro byte e depois o segundo. Para reconstruir o inteiro de dezesseis bits, deslocamos o segundo byte oito posições para a esquerda e somamos o primeiro. -->

Se outro agente gravar um novo valor de dois bytes entre a primeira e a segunda instrução, a leitura final pode combinar um byte do valor antigo e outro do novo. O resultado deixa de corresponder a um valor coerente de `uint16`. Isso se chama *torn read*, uma leitura fragmentada. Leituras e escritas atômicas do mesmo elemento nunca sofrem esse problema, pois o motor aplica um lock aos bytes envolvidos ou usa instruções nativas da CPU que fornecem a atomicidade necessária. O lock envolve duas etapas adicionais, aquisição e liberação, e pode ser bem mais lento que uma implementação *lock-free*, sem locks. A escolha depende do sistema operacional, da arquitetura da CPU, do motor JavaScript e de outros fatores, além do tamanho da operação em bytes. Para saber se o ambiente atual implementa as operações atômicas de determinado tamanho sem locks, use [`Atomics.isLockFree()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/isLockFree).

```js
Atomics.isLockFree(4); // true: required for 4-byte atomic operations
Atomics.isLockFree(7); // false: not a supported atomic element size
```

<!-- fala: Para operações de quatro bytes, a consulta devolve verdadeiro, pois a implementação sem locks é obrigatória nesse tamanho. Para sete bytes, devolve falso, porque esse tamanho de elemento atômico não é compatível. -->

Nem todas as operações estão livres de fragmentação (*tear-free*). Leituras e escritas nos tipos `Int16`, `Uint16`, `Int32` e `Uint32` nunca se fragmentam, seja com `Atomics` ou com acesso por índice. Para outros tipos, o acesso por índice pode sofrer fragmentação. Use `Atomics` para evitá-la ou, para tipos sem suporte, como os de ponto flutuante, implemente seu próprio lock. O método `Atomics.isLockFree` informa se a garantia contra fragmentação vem de um lock ou de uma instrução nativa.

Você também pode evitar locks no próprio código. Lembre-se da multiplicação atômica que vimos anteriormente.

```js
function atomicMultiply(array, index, multiplier) {
  let oldValue = Atomics.load(array, index);

  while (true) {
    const observed = Atomics.compareExchange(
      array,
      index,
      oldValue,
      oldValue * multiplier,
    );

    if (observed === oldValue) {
      return oldValue;
    }

    oldValue = observed;
  }
}
```

<!-- fala: Voltamos à função que lê um valor, calcula o produto e tenta gravá-lo com compareExchange. Se o valor observado ainda for o que lemos, a gravação acontece e a função devolve o valor antigo. Se outro agente tiver chegado antes, usamos o novo valor observado e repetimos a tentativa. -->

Aqui não há um lock explícito. O agente não impõe uma seção crítica. Ele simplesmente repete a sequência de leitura e escrita até que nenhum concorrente interfira no intervalo. Isso deixa o caso sem disputa o mais rápido possível, mas pode exigir muitas tentativas quando a disputa é grande.

<a name="producerconsumer_handoff"></a>
### Passagem de controle entre produtor e consumidor

É comum duas threads precisarem acessar a mesma memória quando uma atua como *produtora* e a outra como *consumidora*. Com um lock comum, os dois agentes disputam o lock a cada rodada. Se os dados ainda não estiverem prontos, o agente volta a dormir e deixa o outro adquirir o lock. Por exemplo, o produtor pode descobrir que o consumidor ainda não leu o valor anterior, ou o consumidor pode descobrir que o produtor ainda não escreveu o novo valor. Você ainda precisaria de uma flag separada para acompanhar se os dados estão prontos. Isso é ineficiente. O padrão de passagem de controle, ou *handoff*, permite que os dois agentes se alternem, reunindo o lock e a flag de prontidão em um único protocolo.

Mais uma vez, começamos com uma região de memória compartilhada de dois elementos. O primeiro é uma flag de estado, em que `0` significa vazio e `1` significa cheio. O segundo guarda um valor.

```js
const sab = new SharedArrayBuffer(8);
const shared = new Int32Array(sab);
```

<!-- fala: Reservamos oito bytes compartilhados e criamos uma visão com dois inteiros de trinta e dois bits. O primeiro começa em zero, indicando que o espaço para o valor está vazio. -->

O produtor espera enquanto a posição do valor estiver “cheia”, ou seja, enquanto o consumidor ainda não tiver feito a leitura. Quando estiver “vazia”, ele escreve o novo valor e notifica o consumidor.

```js
// -- producer.js --
function produce(value) {
  while (Atomics.load(shared, 0) !== 0) {
    Atomics.wait(shared, 0, 1);
  }

  shared[1] = value;
  Atomics.store(shared, 0, 1);
  Atomics.notify(shared, 0, 1);
}

produce(63);
produce(64);
```

<!-- fala: A função de produção aguarda o estado vazio. Então grava o valor no segundo elemento, marca o estado como cheio e notifica um agente. Chamamos a função primeiro com sessenta e três e depois com sessenta e quatro. O segundo valor só pode entrar depois que o consumidor retirar o primeiro. -->

O consumidor, por sua vez, espera enquanto a posição estiver “vazia” e lê o novo valor assim que ela ficar “cheia”.

```js
// -- consumer.js --
function consume() {
  while (Atomics.load(shared, 0) !== 1) {
    Atomics.wait(shared, 0, 0);
  }

  const value = shared[1];
  Atomics.store(shared, 0, 0);
  Atomics.notify(shared, 0, 1);
  return value;
}

console.log(consume()); // 63
console.log(consume()); // 64
```

<!-- fala: A função de consumo espera pelo estado cheio, guarda o valor lido em uma constante e sinaliza que a posição voltou a ficar vazia. Depois notifica o produtor e devolve o valor. As duas chamadas mostram sessenta e três e sessenta e quatro, nessa ordem. -->

Esse protocolo depende de haver exatamente um produtor e um consumidor. Com vários produtores, dois agentes poderiam ver a posição vazia ao mesmo tempo e sobrescrever os dados um do outro. Ainda seria preciso usar um mutex entre os produtores. O mesmo vale para os consumidores. Mesmo assim, há uma melhora em relação a um lock único compartilhado por todos os produtores e consumidores. O controle alterna entre os *grupos* de produtores e consumidores sem disputa entre os grupos.

<a name="number-guessing_game_using_shared_memory"></a>
## Jogo de adivinhação com memória compartilhada

Para fechar o guia, vamos reimplementar o [jogo de adivinhação](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Agent_communication_and_coordination#communication_via_messages) com esse padrão de passagem de controle. Os dois agentes se alternam nos papéis de produtor e consumidor. O worker produz um palpite, a thread principal o consome e produz uma resposta. Eles compartilham dois inteiros.

- `shared[0]` indica de quem é a vez. O valor `0` dá a vez ao worker e `1` à thread principal.
- `shared[1]` contém o palpite ou a resposta, conforme a vez. Na resposta, `-1` significa “baixo demais”, `1` significa “alto demais” e `0` significa “correto”.

```js
// -- main.js --
const worker = new Worker("./worker.js", { type: "module" });
const sab = new SharedArrayBuffer(8);
const shared = new Int32Array(sab);
const secretNumber = 63;

// The turn flag is initially 0, so the worker takes the first turn
worker.postMessage(sab);

// Wait until the worker has started. The browser may not start the
// worker until the main thread returns to the event loop.
await new Promise((resolve) => {
  worker.addEventListener("message", resolve, { once: true });
});

while (true) {
  // Wait until the worker finishes its turn
  while (Atomics.load(shared, 0) !== 1) {
    // We use busy waiting here because we expect the worker to come
    // back very quickly and the main thread can't use Atomics.wait().
    // In more complex scenarios, you probably want to use Atomics.waitAsync()
    // to avoid blocking the main thread.
    Atomics.pause();
  }

  const workerGuess = shared[1];
  console.log("Worker guessed:", workerGuess);
  const feedback =
    workerGuess < secretNumber ? -1 : workerGuess > secretNumber ? 1 : 0;

  shared[1] = feedback;
  Atomics.store(shared, 0, 0);
  Atomics.notify(shared, 0, 1);

  if (feedback === 0) {
    console.log("Worker successfully guessed the secret number!");
    break;
  }
}
```

<!-- fala: O arquivo principal cria o worker e um buffer com dois inteiros. O número secreto continua sendo sessenta e três. A flag começa em zero, dando a primeira vez ao worker. Enviamos o buffer e aguardamos uma mensagem de inicialização, pois o navegador talvez só inicie o worker quando a thread principal voltar ao event loop. No laço, a thread principal espera a vez consultando a flag com uma pausa curta. Ela não pode usar a espera síncrona de Atomics. Em cenários mais complexos, a versão assíncrona evita bloquear a página. Ao receber a vez, a thread lê o palpite, registra o número e grava menos um se ele foi baixo, um se foi alto ou zero se acertou. Devolve a vez ao worker, envia uma notificação e, em caso de acerto, anuncia o resultado e encerra o laço. -->

```js
// -- worker.js --
const sab = await new Promise((resolve) => {
  self.addEventListener("message", (e) => resolve(e.data), { once: true });
});
const shared = new Int32Array(sab);
let low = 0;
let high = 100;

// Tell the main thread that the worker has started
self.postMessage("ready");

while (true) {
  const lastGuess = Math.floor((low + high) / 2);
  // Worker initiates the handoff here by making a guess
  shared[1] = lastGuess;
  Atomics.store(shared, 0, 1);
  Atomics.notify(shared, 0, 1);

  // Wait until the main agent writes the feedback
  while (Atomics.load(shared, 0) !== 0) {
    Atomics.wait(shared, 0, 1);
  }

  const feedback = shared[1];
  if (feedback === 0) {
    console.log("Yay");
    break;
  }
  if (feedback === -1) {
    low = lastGuess + 1;
  } else if (feedback === 1) {
    high = lastGuess - 1;
  }
  if (low > high) {
    throw new Error(
      "Sorry, the feedback from main.js is inconsistent and I suspect main is cheating",
    );
  }
}
```

<!-- fala: O worker recebe o buffer pela primeira mensagem e cria a mesma visão de dois inteiros. Define o intervalo de zero a cem e avisa que está pronto. Em cada rodada, calcula o ponto médio arredondado para baixo, grava esse palpite e passa a vez para a thread principal. Depois espera a resposta. Zero confirma o acerto e encerra o jogo. Menos um faz o limite inferior subir para uma unidade acima do palpite. Um faz o limite superior descer para uma unidade abaixo dele. Se os limites se cruzarem, o worker lança um erro porque as respostas são contraditórias. -->

Essa implementação oferece a mesma funcionalidade. Observe que os dois laços são síncronos. Isso tende a ser bem mais eficiente do que ficar enviando mensagens de um lado para o outro.

<a name="see_also"></a>
## Veja também

- [Modelo de execução do JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model)
- [API Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)
- [`SharedArrayBuffer`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer)
- [`Atomics`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics)
- [`Worker.postMessage()`](https://developer.mozilla.org/en-US/docs/Web/API/Worker/postMessage)
