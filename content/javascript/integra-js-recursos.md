Este guia explica o *gerenciamento de recursos* em JavaScript. Vale distinguir esse assunto do [gerenciamento de memória](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management), um tema mais avançado de que o próprio JavaScript geralmente cuida de forma automática. Aqui vamos tratar dos recursos que o JavaScript *não libera automaticamente*. Às vezes, manter alguns objetos sem uso na memória é aceitável porque eles não interferem na lógica da aplicação. Já um vazamento de recursos costuma fazer algo parar de funcionar ou aumentar muito o consumo de memória. Saber administrar esses recursos é indispensável para escrever programas corretos, mesmo quando a sua preocupação inicial não é otimizar o desempenho.

> **Observação.** Embora os dois assuntos sejam diferentes, em último caso é possível recorrer ao sistema de gerenciamento de memória para cuidar de recursos. Imagine que um objeto JavaScript representa o único meio de acessar um recurso externo, um *handle*. Quando o garbage collector recolhe esse handle, já não há como acessar o recurso. Você poderia criar um [`FinalizationRegistry`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/FinalizationRegistry) para fazer a limpeza nesse momento. Só que nada garante que o finalizador será executado. Evite depender desse mecanismo para recursos críticos.

<a name="problem"></a>
## O problema

Para começar, vamos ver alguns exemplos de recursos que precisam de gerenciamento.

- **Handles de arquivo.** Um handle permite ler e gravar bytes em um arquivo. Ao terminar, chame [`fileHandle.close()`](https://nodejs.org/api/fs.html#filehandleclose). Sem isso o arquivo pode continuar aberto mesmo depois que o objeto JavaScript ficar inacessível. A documentação do Node.js no link acima faz o alerta a seguir.

> Se você deixar de fechar um `<FileHandle>` com `fileHandle.close()`, ele tentará fechar o descritor de arquivo automaticamente e emitir um aviso do processo para ajudar a evitar vazamentos de memória. Não dependa desse comportamento. A tentativa pode falhar e o arquivo pode ficar aberto. Feche sempre os objetos `<FileHandle>` de forma explícita. O Node.js pode mudar esse comportamento no futuro.

- **Conexões de rede.** Certas conexões, como [`WebSocket`](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket) e [`RTCPeerConnection`](https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection), precisam ser encerradas quando não há mais mensagens para transmitir. Caso contrário, continuam abertas e o tamanho dos pools de conexões costuma ser bem limitado.

- **Leitores de streams.** Se você não chamar [`ReadableStreamDefaultReader.releaseLock()`](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStreamDefaultReader/releaseLock), o stream continuará bloqueado e outro leitor não poderá consumi-lo.

Veja um exemplo concreto com um stream de leitura.

```js
const stream = new ReadableStream({
  start(controller) {
    controller.enqueue("a");
    controller.enqueue("b");
    controller.enqueue("c");
    controller.close();
  },
});

async function readUntil(stream, text) {
  const reader = stream.getReader();
  let chunk = await reader.read();

  while (!chunk.done && chunk.value !== text) {
    console.log(chunk);
    chunk = await reader.read();
  }
  // We forgot to release the lock here
}

readUntil(stream, "b").then(() => {
  const anotherReader = stream.getReader();
  // TypeError: ReadableStreamDefaultReader constructor can only
  // accept readable streams that are not yet locked to a reader
});
```

<!-- fala: A função de inicialização coloca as letras a, bê e cê na fila e fecha a entrada. A função assíncrona read Until pede um leitor e lê um bloco por vez, registrando os valores até encontrar a letra desejada ou chegar ao fim. A primeira chamada encontra bê. Ao tentar criar outro leitor, o código recebe um erro de tipo. O stream ainda está bloqueado pelo leitor anterior. -->

O stream fornece três blocos de dados. Lemos até encontrar a letra “b”. Quando `readUntil` termina, só parte do stream foi consumida. Deveria ser possível continuar a leitura com outro leitor. Mas esquecemos de liberar o bloqueio. Mesmo sem acesso a `reader`, o stream continua bloqueado e não conseguimos criar outro leitor.

A solução, neste caso, é simples. Basta chamar `reader.releaseLock()` no fim de `readUntil`. Ainda restam alguns problemas.

- **Falta de uniformidade.** A forma de liberar cada recurso varia. Há métodos como `close()`, `releaseLock()`, `disconnect()` e outros. Fica difícil aplicar um padrão geral.

- **Tratamento de erros.** E se a chamada a `reader.read()` falhar? A função `readUntil` terminaria sem chegar a `reader.releaseLock()`. Para corrigir isso, podemos usar [`try...finally`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch).

```js
async function readUntil(stream, text) {
  const reader = stream.getReader();
  try {
    let chunk = await reader.read();

    while (!chunk.done && chunk.value !== text) {
      console.log(chunk);
      chunk = await reader.read();
    }
  } finally {
    reader.releaseLock();
  }
}
```

<!-- fala: O leitor é obtido antes do try. A primeira leitura e as seguintes, dentro do laço, ficam protegidas nesse bloco. Mesmo que uma das leituras falhe, a passagem pelo finally chama release Lock e libera o stream. -->

O problema é que você precisa se lembrar de fazer isso toda vez que houver um recurso importante a liberar.

- **Escopo.** No exemplo acima, `reader` já foi encerrado quando a execução sai do `try...finally`. Mesmo assim, a variável continua acessível no escopo em que foi declarada. Você pode acabar usando o leitor por engano depois de encerrá-lo.

- **Vários recursos.** Se tivermos dois leitores, cada um ligado a um stream, precisaremos nos lembrar de liberar os dois. A tentativa a seguir parece bastante razoável.

```js
const reader1 = stream1.getReader();
const reader2 = stream2.getReader();
try {
  // do something with reader1 and reader2
} finally {
  reader1.releaseLock();
  reader2.releaseLock();
}
```

<!-- fala: Para cada stream, o código obtém um leitor diferente. O trabalho com os dois ocorre no try. O finally chama primeiro o método de liberação do leitor um e em seguida o do leitor dois. -->

Isso cria outras dificuldades no tratamento de erros. Se `stream2.getReader()` lançar uma exceção, `reader1` nunca será liberado. Se `reader1.releaseLock()` lançar um erro, `reader2` não será liberado. Na prática, cada par de aquisição e liberação de um recurso precisa do próprio `try...finally`.

```js
const reader1 = stream1.getReader();
try {
  const reader2 = stream2.getReader();
  try {
    // do something with reader1 and reader2
  } finally {
    reader2.releaseLock();
  }
} finally {
  reader1.releaseLock();
}
```

<!-- fala: O primeiro leitor ganha um try com finally próprio. Dentro desse try, o segundo leitor ganha outro. Na saída, o finally interno libera o segundo leitor e o externo libera o primeiro. Mesmo que a abertura do segundo falhe, o finally externo ainda consegue liberar o primeiro. -->

Veja como uma tarefa aparentemente simples, chamar `releaseLock`, logo leva a várias camadas de código repetitivo. É por isso que o JavaScript oferece suporte ao gerenciamento de recursos na própria linguagem.

<a name="the_using_and_await_using_declarations"></a>
## As declarações `using` e `await using`

A solução envolve dois tipos especiais de declaração de variável, [`using`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/using) e [`await using`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/await_using). Elas se parecem com `const`, com uma diferença. Se o recurso implementar o protocolo de descarte, *disposable*, ele é liberado automaticamente quando a variável sai do escopo. Assim fica o exemplo anterior com a nova sintaxe.

```js
{
  using reader1 = stream1.getReader();
  using reader2 = stream2.getReader();

  // do something with reader1 and reader2

  // Before we exit the block, reader1 and reader2 are automatically released
}
```

<!-- fala: Um par de chaves delimita o bloco. Cada linha começa com using e obtém um leitor para o respectivo stream. Ao sair desse bloco, os dois leitores são liberados automaticamente. -->

> **Observação.** Na data em que o texto original foi escrito, [`ReadableStreamDefaultReader`](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStreamDefaultReader) ainda não implementava o protocolo de descarte. O exemplo é hipotético.

Primeiro, repare nas chaves a mais em volta do código. Elas criam um [escopo de bloco](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/block) para as declarações `using`. Os recursos declarados com `using` são liberados automaticamente quando saem desse escopo. Aqui isso acontece sempre que saímos do bloco. Tanto pode ser porque todas as instruções foram executadas quanto porque surgiu um erro ou encontramos `return`, `break` ou `continue` em algum ponto.

Isso limita `using` aos escopos com um tempo de vida bem definido. Por exemplo, não dá para usá-lo no nível superior de um script. As variáveis nesse nível continuam no escopo de todos os scripts que a página executar depois. Na prática, se a página nunca for descarregada, o recurso nunca poderá ser liberado. Já no nível superior de um [módulo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules) você pode usar `using`, pois o escopo termina quando a execução do módulo acaba.

Agora sabemos *quando* `using` faz a limpeza. E *como* ela acontece? `using` exige que o recurso implemente o protocolo *disposable*. Um objeto pode ser descartado se tiver o método [`[Symbol.dispose]()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/dispose). A chamada a esse método, sem argumentos, faz a limpeza. No caso do leitor, a propriedade `[Symbol.dispose]` pode ser apenas outro nome para `releaseLock` ou uma função que chama esse método.

```js
// For demonstration
class MyReader {
  // A wrapper
  [Symbol.dispose]() {
    this.releaseLock();
  }
  releaseLock() {
    // Logic to release resources
  }
}

// OR, an alias
MyReader.prototype[Symbol.dispose] = MyReader.prototype.releaseLock;
```

<!-- fala: Na classe de demonstração My Reader, o método indicado por Symbol ponto dispose chama this ponto release Lock. A outra alternativa usa o protótipo para fazer as duas propriedades apontarem para a mesma função. -->

O protocolo permite que `using` descarte os recursos de uma maneira uniforme, sem precisar conhecer o tipo de cada um.

Cada escopo mantém uma lista dos recursos associados a ele, na ordem das declarações. Quando o escopo termina, os recursos são descartados na ordem inversa por meio de chamadas a seus métodos `[Symbol.dispose]()`. Como declaramos `reader1` antes de `reader2`, o primeiro descarte é o de `reader2` e depois vem o de `reader1`. Um erro ao tentar descartar um deles não impede que os demais sejam descartados. Essa ordem segue o padrão de `try...finally` e respeita possíveis dependências entre os recursos.

A declaração `await using` é muito parecida com `using`. A sintaxe avisa que haverá um `await` em algum momento. Essa espera acontece no descarte do recurso, mesmo que sua declaração já tenha terminado há algum tempo. O recurso precisa aceitar descarte assíncrono, ou *async disposable*, com o método [`[Symbol.asyncDispose]()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/asyncDispose). Ele é chamado sem argumentos e devolve uma Promise que se resolve quando a limpeza termina. É útil quando a limpeza é assíncrona, como em `fileHandle.close()`. Nesse caso, o próprio resultado do descarte só pode ser conhecido de forma assíncrona.

```js
{
  await using fileHandle = open("file.txt", "w");
  await fileHandle.write("Hello");

  // fileHandle.close() is called and awaited
}
```

<!-- fala: O bloco começa com await using e abre o arquivo file ponto tê xis tê para escrita. O programa aguarda a gravação de Hello. Na saída do bloco, chama o fechamento do arquivo e espera que ele termine. -->

Como `await using` envolve uma espera com `await`, só é permitido onde `await` também é. Isso inclui o interior de funções `async` e o nível superior dos módulos.

A limpeza acontece em sequência. Antes de chamar `[Symbol.asyncDispose]()` no recurso seguinte, o programa aguarda com `await` o valor de retorno de `[Symbol.asyncDispose]()` do recurso atual.

Alguns detalhes merecem atenção.

- O uso de `using` e `await using` é opcional. Se você declarar seu recurso com `let`, `const` ou `var`, não haverá descarte automático. O tratamento será o mesmo de qualquer valor que não ofereça descarte.

- O recurso precisa aceitar o descarte solicitado. Se o método exigido, `[Symbol.dispose]()` para o síncrono ou `[Symbol.asyncDispose]()` para o assíncrono, não estiver disponível, você poderá receber um `TypeError` já na linha da declaração. O recurso pode ser `null` ou `undefined`. Assim, você pode adquirir recursos dependendo de uma condição.

- Como em `const`, não dá para reatribuir uma variável declarada com `using` ou `await using`, embora você possa mudar as propriedades do objeto que ela guarda. O método `[Symbol.dispose]()` ou `[Symbol.asyncDispose]()` já fica salvo no momento da declaração. Alterá-lo depois não muda a limpeza.

- Há armadilhas em tratar o escopo e o tempo de vida do recurso como se fossem a mesma coisa. Veja os exemplos da [referência de `using`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/using#examples).

> **Nota do Caderno.** Há uma alternativa importante na [referência de `await using`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/await_using). Se `Symbol.asyncDispose` for `null` ou `undefined`, a linguagem tenta usar `Symbol.dispose`. Nesse caso, uma eventual Promise devolvida pelo método síncrono não é aguardada.

<a name="the_disposablestack_and_asyncdisposablestack_objects"></a>
## Os objetos `DisposableStack` e `AsyncDisposableStack`

As declarações `using` e `await using` são formas especiais de sintaxe. São práticas e escondem bastante da complexidade, mas às vezes é preciso fazer parte do trabalho manualmente.

Veja um caso comum. E se você quiser descartar o recurso ao final de um escopo *posterior* em vez de descartá-lo ao final do escopo *atual*? Considere o código abaixo.

```js
let reader;
if (someCondition) {
  reader = stream.getReader();
} else {
  reader = stream.getReader({ mode: "byob" });
}
```

<!-- fala: Declaramos reader com let. Se a condição for verdadeira, pedimos ao stream um leitor padrão. Se for falsa, pedimos um leitor no modo BYOB, em que quem faz a leitura fornece o próprio buffer. A mesma variável recebe o leitor escolhido. -->

Como vimos, `using` segue a regra de `const`. Você precisa inicializar a variável e depois não pode reatribuí-la. Uma tentativa de resolver isso seria a seguinte.

```js
if (someCondition) {
  using reader = stream.getReader();
} else {
  using reader = stream.getReader({ mode: "byob" });
}
```

<!-- fala: Cada ramo ganha sua própria declaração using. No if temos o leitor padrão. No else, o leitor que usa o buffer fornecido por quem faz a leitura. -->

Com isso, toda a lógica precisaria ficar dentro do `if` ou do `else`. O resultado seria muita duplicação. Queremos obter e registrar o recurso em um escopo e descartá-lo em outro. Para isso, podemos usar uma [`DisposableStack`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack). Esse objeto guarda uma coleção de recursos descartáveis e também pode, ele próprio, ser descartado.

```js
{
  using disposer = new DisposableStack();
  let reader;
  if (someCondition) {
    reader = disposer.use(stream.getReader());
  } else {
    reader = disposer.use(stream.getReader({ mode: "byob" }));
  }
  // Do something with reader
  // Before scope exit, disposer is disposed, which disposes reader
}
```

<!-- fala: No bloco de fora, using cria a pilha chamada disposer e let declara o leitor. Nos dois caminhos da condição, passamos o leitor escolhido para o método use da pilha. O método registra o recurso e devolve o leitor. Agora o código comum pode ficar depois da condição. Quando o bloco externo termina, o descarte da pilha libera o leitor. -->

Um recurso que ainda não implementa o protocolo de descarte será rejeitado por `using`. Nesse caso, você pode usar [`adopt()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack/adopt).

```js
{
  using disposer = new DisposableStack();
  // Suppose reader does not have the [Symbol.dispose]() method,
  // then it cannot be used with using.
  // However, we can manually pass a disposer function to disposer.adopt
  const reader = disposer.adopt(stream.getReader(), (reader) =>
    reader.releaseLock(),
  );
  // Do something with reader
  // Before scope exit, disposer is disposed, which disposes reader
}
```

<!-- fala: Neste exemplo o leitor não tem o método indicado por Symbol ponto dispose. Para registrá-lo, passamos a adopt tanto o leitor quanto uma função que recebe esse leitor e chama release Lock. A pilha devolve o recurso para uso e guarda a instrução de como liberá-lo ao sair do bloco. -->

Às vezes você precisa executar uma ação de limpeza sem associá-la a um recurso específico. Por exemplo, pode haver várias conexões de banco de dados abertas ao mesmo tempo e você quer registrar a mensagem “Todas as conexões com o banco de dados foram encerradas”. Para isso, use [`defer()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack/defer).

```js
{
  using disposer = new DisposableStack();
  disposer.defer(() => console.log("All database connections closed"));
  const connection1 = disposer.use(openConnection());
  const connection2 = disposer.use(openConnection());
  // Do something with connection1 and connection2
  // Before scope exit, disposer is disposed, which first disposes connection1
  // and connection2 and then logs the message
}
```

<!-- fala: A primeira ação registrada com defer é a mensagem de encerramento. Depois vêm duas conexões abertas e registradas com use. Na saída, a pilha faz o caminho inverso. Encerra a segunda conexão, depois a primeira e só então escreve a mensagem informando que todas foram fechadas. -->

Talvez você queira fazer um descarte *condicional*. Por exemplo, liberar os recursos já obtidos apenas se houver erro. Nesse caso, [`move()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack/move) permite conservar recursos que, de outra forma, seriam descartados.

```js
class MyResource {
  #resource1;
  #resource2;
  #disposables;
  constructor() {
    using disposer = new DisposableStack();
    this.#resource1 = disposer.use(getResource1());
    this.#resource2 = disposer.use(getResource2());
    // If we made it here, then there were no errors during construction and
    // we can safely move the disposables out of `disposer` and into `#disposables`.
    this.#disposables = disposer.move();
    // If construction failed, then `disposer` would be disposed before reaching
    // the line above, disposing `#resource1` and `#resource2`.
  }
  [Symbol.dispose]() {
    this.#disposables.dispose(); // Dispose `#resource2` and `#resource1`.
  }
}
```

<!-- fala: A classe My Resource tem dois recursos e uma pilha privada. No construtor, uma pilha local registra cada aquisição. Se a construção falhar, essa pilha limpa o que já conseguiu adquirir. Se tudo der certo, move transfere a responsabilidade para a pilha guardada na instância. O fim do construtor já não libera os recursos. Quando a instância for descartada, o método dispose da pilha privada libera o segundo recurso e depois o primeiro. -->

O objeto `AsyncDisposableStack` funciona como `DisposableStack`, mas aceita recursos com descarte assíncrono. O método `use()` espera um recurso com esse tipo de descarte, `adopt()` espera uma função de limpeza assíncrona e é possível registrar um callback assíncrono para ser executado na limpeza. A pilha oferece o método `[Symbol.asyncDispose]()`. Se tiver uma mistura de recursos síncronos e assíncronos, você também pode passar os síncronos a ela.

> **Nota do Caderno.** O guia em inglês menciona `dispose()` ao falar do callback assíncrono. Na [API de `AsyncDisposableStack`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AsyncDisposableStack), o registro do callback é feito com `defer()`. Para pedir o descarte explicitamente, use `disposeAsync()`.

A [referência de `DisposableStack`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack) contém mais exemplos e detalhes.

<a name="error_handling"></a>
## Tratamento de erros

Uma das aplicações mais importantes do gerenciamento de recursos é garantir que o descarte aconteça mesmo quando há um erro. Vamos estudar alguns casos mais complexos de tratamento de falhas.

Começamos pelo código abaixo. Graças a `using`, ele consegue cuidar da limpeza mesmo diante de erros.

```js
async function readUntil(stream, text) {
  // Use `using` instead of `await using` because `releaseLock` is synchronous
  using reader = stream.getReader();
  let chunk = await reader.read();

  while (!chunk.done && chunk.value !== text) {
    console.log(chunk.toUpperCase());
    chunk = await reader.read();
  }
}
```

<!-- fala: A função de leitura é assíncrona, mas o leitor é declarado com using, porque release Lock é síncrono. O programa aguarda a leitura e, enquanto não chega ao fim nem encontra o texto procurado, tenta converter o bloco para maiúsculas e solicita o próximo. -->

Imagine que `chunk` seja `null`. A avaliação de `!chunk.done` lançará um `TypeError` e a função terminará. Antes de sair da função, o método de descarte libera o bloqueio do stream. O guia descreve essa chamada como `stream[Symbol.dispose]()`.

```js
const stream = new ReadableStream({
  start(controller) {
    controller.enqueue("a");
    controller.enqueue(null);
    controller.enqueue("b");
    controller.enqueue("c");
    controller.close();
  },
});

readUntil(stream, "b")
  .catch((e) => console.error(e)) // TypeError: chunk.toUpperCase is not a function
  .then(() => {
    const anotherReader = stream.getReader();
    // Successfully creates another reader
  });
```

<!-- fala: O stream recebe a letra a, um valor nulo, bê e cê. O programa pede uma leitura até bê e trata a rejeição com catch. A mensagem de erro do trecho diz que chunk ponto to Upper Case não é uma função. Em seguida, o código tenta obter outro leitor para o mesmo stream. Com o protocolo de descarte implementado, essa criação tem sucesso. -->

> **Nota do Caderno.** No código mostrado, quem foi declarado com `using` é `reader`. É esse leitor que recebe a chamada de descarte. Além disso, `read()` normalmente entrega um objeto com `value` e `done`. Se o stream fornecer `null`, o valor nulo estará em `chunk.value`. O exemplo mantém a chamada a `chunk.toUpperCase()` da fonte e o erro que ela produz. Assim como no primeiro exemplo de `using`, o leitor precisa oferecer o protocolo de descarte.

Portanto, `using` não esconde erros. Os erros continuam sendo lançados, mas antes de propagá-los a linguagem fecha os recursos. E se a própria limpeza também lançar um erro? Veja um exemplo construído para provocar essa situação.

```js
class MyReader {
  [Symbol.dispose]() {
    throw new Error("Failed to release lock");
  }
}

function doSomething() {
  using reader = new MyReader();
  throw new Error("Failed to read");
}

try {
  doSomething();
} catch (e) {
  console.error(e); // SuppressedError: An error was suppressed during disposal
}
```

<!-- fala: O método de descarte da classe My Reader lança um erro ao tentar liberar o bloqueio. A função do Something cria o leitor com using e lança antes um erro de leitura. Ao sair da função, o descarte também falha. O bloco catch recebe um Suppressed Error e exibe a mensagem de que um erro foi suprimido durante o descarte. -->

A chamada a `doSomething()` produz dois erros. Um surge dentro de `doSomething`. O outro aparece ao descartar `reader` por causa do primeiro erro. Os dois são lançados juntos, e o que você captura é um [`SuppressedError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SuppressedError). Esse tipo especial reúne dois erros. A propriedade [`error`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SuppressedError/error) contém o erro mais recente. A propriedade [`suppressed`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SuppressedError/suppressed) contém o erro anterior, que ficou “suprimido” pelo mais recente.

Se houver mais de um recurso e os *dois* lançarem erros no descarte, cada erro anterior ficará suprimido pelo seguinte. Forma-se uma cadeia de erros suprimidos. Isso deve ser extremamente raro, pois uma falha no descarte por si só já é pouco comum.

```js
class MyReader {
  [Symbol.dispose]() {
    throw new Error("Failed to release lock on reader");
  }
}

class MyWriter {
  [Symbol.dispose]() {
    throw new Error("Failed to release lock on writer");
  }
}

function doSomething() {
  using reader = new MyReader();
  using writer = new MyWriter();
  throw new Error("Failed to read");
}

try {
  doSomething();
} catch (e) {
  console.error(e); // SuppressedError: An error was suppressed during disposal
  console.error(e.suppressed); // SuppressedError: An error was suppressed during disposal
  console.error(e.error); // Error: Failed to release lock on reader
  console.error(e.suppressed.suppressed); // Error: Failed to read
  console.error(e.suppressed.error); // Error: Failed to release lock on writer
}
```

<!-- fala: Agora há um leitor e um escritor. Cada um lança uma exceção própria quando a limpeza falha. A função cria primeiro o leitor, depois o escritor, e lança um erro de leitura. No catch, o código consulta as propriedades do erro composto para recuperar as falhas do leitor, da leitura inicial e do escritor. -->

- O último recurso liberado é `reader`. Seu erro é o mais recente, suprime todos os demais e aparece em `e.error`.

- O primeiro a ser liberado é `writer`. Seu erro ocorre depois do erro original que causou a saída e antes do erro do leitor. Ele aparece em `e.suppressed.error`.

- A falha de leitura original, “Failed to read”, foi o primeiro erro. Ela aparece em `e.suppressed.suppressed`.

<a name="examples"></a>
## Exemplos

<a name="automatically_releasing_object_urls"></a>
### Como liberar automaticamente URLs de objetos

No próximo exemplo, criamos uma [URL de objeto](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Schemes/blob) para um blob. Em uma aplicação real, esse blob viria de algum lugar, como um arquivo ou uma resposta de `fetch`. A ideia é baixar o blob como arquivo. Para evitar um vazamento de recursos, precisamos liberar a URL com [`URL.revokeObjectURL()`](https://developer.mozilla.org/en-US/docs/Web/API/URL/revokeObjectURL_static) assim que não precisarmos mais dela, ou seja, quando o download tiver começado com sucesso. A própria URL é apenas uma string e não implementa o protocolo de descarte. Como não dá para declarar `url` diretamente com `using`, criamos uma `DisposableStack` para cuidar daquele valor. Assim que `disposer` sai do escopo, a URL é revogada. Isso acontece tanto ao fim de `link.click()` quanto se ocorrer um erro em algum ponto.

```js
const downloadButton = document.getElementById("download-button");
const exampleBlob = new Blob(["example data"]);

downloadButton.addEventListener("click", () => {
  using disposer = new DisposableStack();
  const link = document.createElement("a");
  const url = disposer.adopt(
    URL.createObjectURL(exampleBlob),
    URL.revokeObjectURL,
  );

  link.href = url;
  link.download = "example.txt";
  link.click();
});
```

<!-- fala: O código localiza o botão de download e cria um blob com dados de exemplo. No clique, prepara uma pilha de descarte e um link. O método adopt recebe a URL do blob e a função que deve revogá-la. A URL vai para o endereço do link. O nome de download é example ponto tê xis tê. A chamada a click dispara o download. Ao sair do bloco, a pilha revoga a URL. -->

<a name="automatically_canceling_in-progress_requests"></a>
### Como cancelar automaticamente requisições em andamento

Aqui usamos [`fetch`](https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch) e [`Promise.all()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all) para buscar uma lista de recursos de forma concorrente. Assim que uma requisição falha, `Promise.all()` falha e rejeita a Promise resultante. As outras requisições pendentes continuam em execução, mesmo que o programa já não consiga acessar os resultados pela operação conjunta. Para impedir esse consumo desnecessário de recursos, queremos cancelar as requisições ainda em andamento sempre que `Promise.all()` terminar, independentemente de sucesso ou falha. Implementamos o cancelamento com [`AbortController`](https://developer.mozilla.org/en-US/docs/Web/API/AbortController) e passamos seu [`signal`](https://developer.mozilla.org/en-US/docs/Web/API/AbortController/signal) a todas as chamadas a `fetch()`. Se `Promise.all()` for atendida, a função retorna normalmente e o controlador dispara o cancelamento. Isso é inofensivo, pois já não há requisições pendentes. Se `Promise.all()` for rejeitada e a função lançar um erro, o controlador interrompe todas as requisições ainda pendentes.

```js
async function getAllData(urls) {
  using disposer = new DisposableStack();
  const { signal } = disposer.adopt(new AbortController(), (controller) =>
    controller.abort(),
  );

  // Fetch all URLs in parallel
  // Automatically cancel any incomplete requests if any request fails
  const pages = await Promise.all(
    urls.map((url) =>
      fetch(url, { signal }).then((response) => {
        if (!response.ok)
          throw new Error(
            `Response error: ${response.status} - ${response.statusText}`,
          );
        return response.text();
      }),
    ),
  );
  return pages;
}
```

<!-- fala: A função get All Data registra um Abort Controller na pilha e guarda seu sinal. O método map inicia as buscas com o mesmo sinal. Para cada resposta, o programa verifica se o status indica sucesso. Em caso de falha, cria um erro com o código e a mensagem do status. Para as respostas válidas lê o texto. Promise ponto all reúne os textos em páginas. Tanto ao devolvê-las quanto ao sair por erro, a limpeza chama abort no controlador. -->

<a name="pitfalls"></a>
## Armadilhas

A sintaxe de descarte oferece garantias fortes de tratamento de erros para que os recursos sejam liberados independentemente do que aconteça. Ainda assim, há armadilhas.

- **Esquecer de usar `using` ou `await using`.** A sintaxe ajuda quando você sabe que precisa dela. Se você esquecer de usá-la, nada na linguagem vai avisar. É difícil prevenir isso porque a sintaxe de criação de um objeto não identifica se ele é um recurso descartável. E há situações em que você realmente quer declarar um recurso descartável sem descarte automático. Para detectar esses problemas, você provavelmente precisará combinar um verificador de tipos e um linter, como o [typescript-eslint](https://typescript-eslint.io/). Na época da redação do guia, o projeto ainda [planejava implementar essa verificação](https://github.com/typescript-eslint/typescript-eslint/issues/8255).

- **Usar o recurso depois de liberá-lo.** Em geral, `using` garante a liberação quando a variável sai do escopo. Mas há várias maneiras de conservar o valor além do tempo de vida dessa variável. JavaScript não tem um mecanismo de propriedade como o de Rust. Você pode criar outro nome para o mesmo valor sem usar `using` ou guardar o recurso em uma [closure](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures), entre outras possibilidades. A [referência de `using`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/using) tem vários exemplos dessas armadilhas. Em um fluxo de controle complicado, também é difícil identificar esse problema com precisão. É preciso atenção.

O gerenciamento de recursos não resolve tudo sozinho. Ele representa uma melhoria em relação a chamar manualmente todos os métodos de descarte, mas não previne todos os erros de gerenciamento. Você ainda precisa entender como se comportam os recursos que usa e tomar os cuidados necessários.

<a name="conclusion"></a>
## Conclusão

Os componentes essenciais do sistema de gerenciamento de recursos são os seguintes.

- As declarações [`using`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/using) e [`await using`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/await_using), que automatizam o descarte.

- Os protocolos *disposable* e *async disposable*, que os recursos implementam por meio de [`Symbol.dispose`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/dispose) e [`Symbol.asyncDispose`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/asyncDispose), respectivamente.

- Os objetos [`DisposableStack`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack) e [`AsyncDisposableStack`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AsyncDisposableStack), para as situações em que `using` e `await using` sozinhos não atendem à necessidade.

Usando essas APIs corretamente, você pode criar sistemas que lidam com recursos externos e permanecem robustos diante dos mais diversos erros, sem precisar repetir grandes blocos de código de limpeza.

[Capítulo anterior](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_generators) · [Próximo capítulo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Internationalization)
