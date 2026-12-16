Uma [`Promise`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) é um objeto que representa a conclusão, com sucesso ou falha, de uma operação assíncrona. Como a maioria das pessoas trabalha com promises que já vêm prontas, vamos primeiro aprender a usar as promises que as funções devolvem. Depois veremos como criá-las.

Em essência, a função devolve um objeto, a promise, ao qual você associa seus callbacks. Isso muda o jeito de trabalhar com callbacks que, em outras APIs, você passaria diretamente à função. Imagine uma função chamada `createAudioFileAsync()` que gera um arquivo de áudio de forma assíncrona. Ela recebe um conjunto de configurações e duas funções de callback. Uma roda se o arquivo for criado com sucesso e a outra, se ocorrer um erro.

Veja um trecho que usa `createAudioFileAsync()`.

```js
function successCallback(result) {
  console.log(`Audio file ready at URL: ${result}`);
}

function failureCallback(error) {
  console.error(`Error generating audio file: ${error}`);
}

createAudioFileAsync(audioSettings, successCallback, failureCallback);
```

<!-- fala: Se a criação do áudio der certo, o primeiro callback mostra o endereço do arquivo pronto. Se falhar, o segundo exibe o erro. Passamos os dois callbacks para a função junto com as configurações de áudio. -->

Se reescrevêssemos `createAudioFileAsync()` para devolver uma promise, você associaria os callbacks à promise assim.

```js
createAudioFileAsync(audioSettings).then(successCallback, failureCallback);
```

<!-- fala: Agora a função recebe só as configurações de áudio. Chamamos then na promise devolvida e passamos a ele os callbacks de sucesso e de falha. -->

Essa convenção tem várias vantagens. Vamos explorar cada uma delas.

<a name="chaining"></a>
## Encadeamento

É comum precisar executar duas ou mais operações assíncronas em sequência. Cada uma começa quando a anterior termina com sucesso e usa o resultado da etapa anterior. Antigamente, fazer várias operações assíncronas seguidas levava ao clássico [callback hell](https://medium.com/@raihan_tazdid/callback-hell-in-javascript-all-you-need-to-know-296f7f5d3c1), um emaranhado de callbacks dentro de callbacks.

```js
doSomething(function (result) {
  doSomethingElse(result, function (newResult) {
    doThirdThing(newResult, function (finalResult) {
      console.log(`Got the final result: ${finalResult}`);
    }, failureCallback);
  }, failureCallback);
}, failureCallback);
```

<!-- fala: A primeira operação chama um callback que inicia a segunda. Dentro dele, outro callback inicia a terceira operação. Só no nível mais interno chegamos ao resultado final. Em cada um dos três níveis repetimos o callback para tratar falhas. -->

Com promises, fazemos isso criando uma cadeia. O desenho da API facilita o encadeamento porque associamos os callbacks ao objeto devolvido por cada função, em vez de passá-los como argumentos à própria função.

O detalhe que torna isso possível é que `then()` devolve uma **nova promise**, diferente da original.

```js
const promise = doSomething();
const promise2 = promise.then(successCallback, failureCallback);
```

<!-- fala: A variável promise recebe o resultado de doSomething. Quando associamos os dois callbacks com then, recebemos uma segunda promise e a guardamos em promise2. -->

Essa segunda promise, `promise2`, representa a conclusão de `doSomething()` e também do callback que rodar em seguida, `successCallback` ou `failureCallback`. Esses callbacks podem ser outras funções assíncronas que devolvem promises. Nesse caso, os callbacks associados a `promise2` ficam na fila à espera da conclusão da promise devolvida por `successCallback` ou `failureCallback`.

> **Observação.** Para experimentar com um exemplo que funciona, você pode usar o modelo a seguir para criar qualquer função que devolva uma promise.

```js
function doSomething() {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Other things to do before completion of the promise
      console.log("Did something");
      // The fulfillment value of the promise
      resolve("https://example.com/");
    }, 200);
  });
}
```

<!-- fala: A função doSomething devolve uma nova promise. Um temporizador espera duzentos milissegundos. Depois, a função escreve uma mensagem no console e chama resolve com o endereço de exemplo. Esse endereço será o resultado da operação. -->

> Vamos explicar a implementação mais adiante, na seção [Como criar uma promise para uma API antiga baseada em callbacks](#creating_a_promise_around_an_old_callback_api).

Com esse padrão, você pode montar sequências de processamento maiores. Cada promise representa a conclusão de uma etapa assíncrona da cadeia. Além disso, os argumentos de `then` são opcionais, e `catch(failureCallback)` é uma forma curta de escrever `then(null, failureCallback)`. Se todas as etapas usam o mesmo tratamento de erros, você pode colocá-lo no fim da cadeia.

```js
doSomething()
  .then(function (result) {
    return doSomethingElse(result);
  })
  .then(function (newResult) {
    return doThirdThing(newResult);
  })
  .then(function (finalResult) {
    console.log(`Got the final result: ${finalResult}`);
  })
  .catch(failureCallback);
```

<!-- fala: Cada then recebe o resultado da etapa anterior e devolve a operação seguinte. O último mostra o resultado final. Um único catch no fim atende às falhas de toda a cadeia. -->

Você também pode encontrar o mesmo código escrito com [arrow functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions).

```js
doSomething()
  .then((result) => doSomethingElse(result))
  .then((newResult) => doThirdThing(newResult))
  .then((finalResult) => {
    console.log(`Got the final result: ${finalResult}`);
  })
  .catch(failureCallback);
```

<!-- fala: As duas primeiras funções agora cabem em uma linha cada. A primeira devolve a segunda operação. A próxima devolve a terceira. O último then imprime o resultado e o catch continua cuidando dos erros. -->

> **Observação.** Expressões de arrow function podem ter [retorno implícito](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions#function_body). Assim, `() => x` equivale a `() => { return x; }`.

`doSomethingElse` e `doThirdThing` podem devolver qualquer valor. Se devolverem uma promise, a cadeia espera que ela se conclua. Em caso de sucesso, o próximo callback recebe o valor do resultado, em vez da promise em si. É importante sempre devolver as promises iniciadas nos callbacks de `then`, mesmo quando o valor de sucesso é sempre `undefined`. Se um callback iniciar uma promise e não devolvê-la, a cadeia perde a possibilidade de acompanhar sua conclusão. Dizemos que essa promise ficou “solta”, uma _floating promise_.

```js
doSomething()
  .then((url) => {
    // Missing `return` keyword in front of fetch(url).
    fetch(url);
  })
  .then((result) => {
    // result is undefined, because nothing is returned from the previous
    // handler. There's no way to know the return value of the fetch()
    // call anymore, or whether it succeeded at all.
  });
```

<!-- fala: O primeiro then recebe um endereço e chama fetch, mas falta o return. O próximo then recebe undefined. Pela cadeia, não dá mais para saber qual foi a resposta de fetch nem se a requisição deu certo. -->

Ao devolver o resultado da chamada a `fetch`, que é uma promise, conseguimos acompanhar o término da operação e receber o valor quando ela termina.

```js
doSomething()
  .then((url) => {
    // `return` keyword added
    return fetch(url);
  })
  .then((result) => {
    // result is a Response object
  });
```

<!-- fala: Agora há um return antes de fetch. A cadeia espera pela resposta e, se a operação der certo, o callback seguinte recebe um objeto Response. -->

Promises soltas podem causar problemas ainda maiores quando há condições de corrida. Se um callback não devolver a promise que iniciou, o próximo `then` pode rodar cedo demais e ler dados incompletos.

```js
const listOfIngredients = [];

doSomething()
  .then((url) => {
    // Missing `return` keyword in front of fetch(url).
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        listOfIngredients.push(data);
      });
  })
  .then(() => {
    console.log(listOfIngredients);
    // listOfIngredients will always be [], because the fetch request hasn't completed yet.
  });
```

<!-- fala: Começamos com uma lista de ingredientes vazia. O fetch busca os dados, lê o JSON e acrescenta o resultado à lista. Mas falta devolver essa cadeia. O console mostra a lista vazia antes de a requisição terminar. -->

Por isso, uma boa regra prática é devolver a promise assim que a operação produzir uma e deixar o tratamento do resultado para o próximo `then`.

```js
const listOfIngredients = [];

doSomething()
  .then((url) => {
    // `return` keyword now included in front of fetch call.
    return fetch(url)
      .then((res) => res.json())
      .then((data) => {
        listOfIngredients.push(data);
      });
  })
  .then(() => {
    console.log(listOfIngredients);
    // listOfIngredients will now contain data from fetch call.
  });
```

<!-- fala: Colocamos return antes do fetch e devolvemos a cadeia que também lê o JSON e preenche a lista. Agora o próximo then só imprime os ingredientes depois que os dados entram na lista. -->

Melhor ainda, você pode reorganizar as cadeias aninhadas em uma única sequência. Isso simplifica o código e o tratamento de erros. Vamos ver os detalhes na seção [Aninhamento](#nesting).

```js
doSomething()
  .then((url) => fetch(url))
  .then((res) => res.json())
  .then((data) => {
    listOfIngredients.push(data);
  })
  .then(() => {
    console.log(listOfIngredients);
  });
```

<!-- fala: Agora cada etapa ocupa seu próprio then na mesma sequência. Primeiro buscamos o endereço, depois fazemos a requisição, lemos o JSON, guardamos os dados e mostramos a lista. -->

Usar [`async` e `await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function) pode ajudar a escrever um código mais intuitivo, parecido com o código síncrono. Veja o mesmo exemplo com `async` e `await`.

```js
async function logIngredients() {
  const url = await doSomething();
  const res = await fetch(url);
  const data = await res.json();
  listOfIngredients.push(data);
  console.log(listOfIngredients);
}
```

<!-- fala: Dentro da função assíncrona logIngredients, usamos await três vezes. Esperamos pelo endereço, pela resposta da requisição e pelos dados em JSON. Só então incluímos os dados e mostramos a lista. -->

Repare que o código tem a mesma aparência de um trecho síncrono, com a diferença de que há um `await` antes das promises. Uma das poucas desvantagens é a facilidade de esquecer a palavra-chave [`await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function). Talvez você só perceba o esquecimento quando aparecer uma incompatibilidade de tipos, por exemplo, ao tentar usar uma promise no lugar do valor esperado.

`async` e `await` funcionam sobre promises. A função `doSomething()`, por exemplo, continua sendo a mesma de antes. Por isso, a mudança para `async` e `await` exige pouca refatoração. Para saber mais sobre a sintaxe, consulte as referências de [funções assíncronas](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function) e de [`await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await).

> **Observação.** As regras de concorrência de `async` e `await` são as mesmas das cadeias de promises comuns. Um `await` dentro de uma função assíncrona só suspende o trecho que depende daquele resultado. O restante do programa continua, e outras tarefas assíncronas podem rodar enquanto o `await` espera.

<a name="error_handling"></a>
## Tratamento de erros

Lembra que `failureCallback` aparecia três vezes naquela pirâmide de callbacks? Na cadeia de promises, ele aparece uma única vez, no fim.

```js
doSomething()
  .then((result) => doSomethingElse(result))
  .then((newResult) => doThirdThing(newResult))
  .then((finalResult) => console.log(`Got the final result: ${finalResult}`))
  .catch(failureCallback);
```

<!-- fala: Os três resultados seguem de um then para o próximo. Se qualquer uma das etapas falhar, o catch no fim chama failureCallback. -->

Se ocorrer uma exceção, o navegador segue pela cadeia em busca de um `.catch()` ou de um callback `onRejected`. A ideia segue de perto o funcionamento do código síncrono.

```js
try {
  const result = syncDoSomething();
  const newResult = syncDoSomethingElse(result);
  const finalResult = syncDoThirdThing(newResult);
  console.log(`Got the final result: ${finalResult}`);
} catch (error) {
  failureCallback(error);
}
```

<!-- fala: Na versão síncrona, colocamos as três operações e a impressão do resultado em um bloco try. Se uma delas lançar uma exceção, o bloco catch passa o erro para failureCallback. -->

Essa semelhança entre o código síncrono e o assíncrono fica ainda mais evidente na sintaxe de `async` e `await`.

```js
async function foo() {
  try {
    const result = await doSomething();
    const newResult = await doSomethingElse(result);
    const finalResult = await doThirdThing(newResult);
    console.log(`Got the final result: ${finalResult}`);
  } catch (error) {
    failureCallback(error);
  }
}
```

<!-- fala: A função foo é assíncrona. Cada operação dentro de try tem um await. Se uma promise for rejeitada ou houver uma exceção, o mesmo bloco catch recebe o erro. -->

As promises resolvem um problema fundamental da pirâmide de callbacks. Elas capturam os erros ocorridos na cadeia, inclusive exceções lançadas pelo código e erros de programação. Isso é essencial para compor operações assíncronas com funções. Agora o método [`catch()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/catch) no fim da cadeia trata todos esses erros. Quando você não estiver usando `async` e `await`, raramente vai precisar de `try` e `catch` para lidar com essas cadeias.

<a name="nesting"></a>
### Aninhamento

Nos exemplos anteriores com `listOfIngredients`, vimos duas soluções. Na primeira, uma cadeia de promises fica aninhada no valor devolvido por outro callback de `then()`. Na segunda, a cadeia inteira fica no mesmo nível. Para sequências simples, prefira manter tudo em um nível só. Um aninhamento desnecessário pode ser sinal de que as operações foram combinadas sem o devido cuidado.

O aninhamento é uma estrutura de controle que permite delimitar o alcance de um `catch`. Um `catch` interno só captura falhas do seu próprio escopo e dos níveis dentro dele. Erros de etapas anteriores da cadeia que ficam fora desse escopo não chegam a ele. Quando usado com cuidado, esse recurso dá mais precisão à recuperação de erros.

```js
doSomethingCritical()
  .then((result) =>
    doSomethingOptional(result)
      .then((optionalResult) => doSomethingExtraNice(optionalResult))
      .catch((e) => {}),
  ) // Ignore if optional stuff fails; proceed.
  .then(() => moreCriticalStuff())
  .catch((e) => console.error(`Critical failure: ${e.message}`));
```

<!-- fala: A primeira tarefa é essencial. Depois vêm duas tarefas opcionais com um catch só para elas. Se alguma falhar, seguimos para a próxima tarefa essencial. Uma falha em uma tarefa essencial chega ao catch de fora e é registrada no console. -->

Repare que as etapas opcionais ficam aninhadas. O que cria o aninhamento é a posição dos parênteses externos `(` e `)` em volta dessas etapas, independentemente da indentação.

O `catch` interno, que ignora os erros, só captura falhas de `doSomethingOptional()` e `doSomethingExtraNice()`. Depois disso, a execução continua em `moreCriticalStuff()`. Há um detalhe importante. Se `doSomethingCritical()` falhar, somente o `catch` final, o de fora, captura o erro. O `catch` interno não o esconde.

Com `async` e `await`, o código fica assim.

```js
async function main() {
  try {
    const result = await doSomethingCritical();
    try {
      const optionalResult = await doSomethingOptional(result);
      await doSomethingExtraNice(optionalResult);
    } catch (e) {
      // Ignore failures in optional steps and proceed.
    }
    await moreCriticalStuff();
  } catch (e) {
    console.error(`Critical failure: ${e.message}`);
  }
}
```

<!-- fala: A função main tem um try externo para o fluxo principal e outro interno para as duas operações opcionais. O catch interno permite continuar depois de uma falha opcional. O externo informa as falhas críticas. -->

> **Observação.** Se o tratamento de erros for simples, é bem provável que você não precise de callbacks de `then` aninhados. Mantenha a cadeia em um nível só e deixe a lógica de tratamento de erros no fim.

<a name="chaining_after_a_catch"></a>
### Como continuar a cadeia depois de um catch

É possível continuar a cadeia _depois_ de uma falha tratada com `catch`. Isso é útil para realizar novas ações mesmo quando uma etapa da cadeia falhou. Leia o próximo exemplo.

```js
doSomething()
  .then(() => {
    throw new Error("Something failed");

    console.log("Do this");
  })
  .catch(() => {
    console.error("Do that");
  })
  .then(() => {
    console.log("Do this, no matter what happened before");
  });
```

<!-- fala: Depois da primeira operação, lançamos um erro de propósito. Isso interrompe aquele callback. O catch escreve uma mensagem e termina sem lançar outro erro. Com isso, o then seguinte pode rodar. -->

O resultado será o texto a seguir.

```plain
Do that
Do this, no matter what happened before
```

<!-- fala: Aparecem duas mensagens em inglês. A primeira diz para fazer aquilo. A segunda diz para fazer isto independentemente do que tenha acontecido antes. -->

> **Observação.** A mensagem `Do this` não aparece porque o erro `Something failed` provocou uma rejeição.

Com `async` e `await`, o mesmo código fica assim.

```js
async function main() {
  try {
    await doSomething();
    throw new Error("Something failed");
    console.log("Do this");
  } catch (e) {
    console.error("Do that");
  }
  console.log("Do this, no matter what happened before");
}
```

<!-- fala: Dentro do try, esperamos pela primeira operação e lançamos o erro. A linha logo depois do lançamento não roda. O catch exibe sua mensagem e a última linha da função roda normalmente. -->

<a name="promise_rejection_events"></a>
### Eventos de rejeição de promises

Se ninguém tratar a rejeição de uma promise, ela chega ao topo da pilha de chamadas, e o ambiente de execução precisa torná-la visível. Na web, há dois eventos ligados a esse processo, enviados ao escopo global. Em geral, esse escopo é [`window`](https://developer.mozilla.org/en-US/docs/Web/API/Window) ou, no caso de um web worker, o ambiente global de um [`Worker`](https://developer.mozilla.org/en-US/docs/Web/API/Worker) ou de outra interface baseada em workers. Veja quando ocorre cada evento.

- [`unhandledrejection`](https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event) ocorre quando uma promise é rejeitada e não há uma função disponível para tratar a rejeição.
- [`rejectionhandled`](https://developer.mozilla.org/en-US/docs/Web/API/Window/rejectionhandled_event) ocorre quando você associa uma função de tratamento a uma promise rejeitada que já tinha provocado um evento `unhandledrejection`.

Nos dois casos, o evento é do tipo [`PromiseRejectionEvent`](https://developer.mozilla.org/en-US/docs/Web/API/PromiseRejectionEvent). A propriedade [`promise`](https://developer.mozilla.org/en-US/docs/Web/API/PromiseRejectionEvent/promise) indica qual promise foi rejeitada e a propriedade [`reason`](https://developer.mozilla.org/en-US/docs/Web/API/PromiseRejectionEvent/reason) traz o motivo informado na rejeição.

Esses eventos permitem oferecer um tratamento de erros de último recurso para promises e ajudam a investigar problemas no gerenciamento delas. Os ouvintes desses eventos são globais dentro de cada contexto. Portanto, todos os erros desse tipo chegam aos mesmos ouvintes, seja qual for a origem.

No [Node.js](https://developer.mozilla.org/en-US/docs/Glossary/Node.js), o tratamento de rejeições funciona de maneira um pouco diferente. Para capturar rejeições que ficaram sem tratamento, registre uma função para o evento `unhandledRejection` do Node.js. Repare na diferença entre maiúsculas e minúsculas no nome.

```js
process.on("unhandledRejection", (reason, promise) => {
  // Add code here to examine the "promise" and "reason" values
});
```

<!-- fala: Chamamos process ponto on com o nome do evento, que tem um R maiúsculo em Rejection. A função registrada recebe primeiro o motivo da rejeição e depois a promise rejeitada. É aqui que você pode examinar os dois. -->

No Node.js, para evitar que o erro apareça no console por padrão, basta registrar esse ouvinte com `process.on()`. Você não precisa de um equivalente ao método [`preventDefault()`](https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault) do navegador.

Se você registrar o ouvinte com `process.on` e não incluir nele código que trate as promises rejeitadas, as falhas serão descartadas em silêncio. O ideal é examinar cada rejeição dentro do ouvinte e conferir se ela foi provocada por um erro no código.

<a name="composition"></a>
## Composição

Há quatro [recursos de composição](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise#promise_concurrency) para trabalhar com operações assíncronas concorrentes. São eles [`Promise.all()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all), [`Promise.allSettled()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled), [`Promise.any()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/any) e [`Promise.race()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/race).

Podemos iniciar as operações ao mesmo tempo e esperar que todas terminem da seguinte maneira.

```js
Promise.all([func1(), func2(), func3()]).then(([result1, result2, result3]) => {
  // use result1, result2 and result3
});
```

<!-- fala: Chamamos as três funções e entregamos suas promises a Promise ponto all. Quando as três terminam com sucesso, o then recebe os resultados na ordem em que passamos as promises, mesmo que terminem em outra ordem. -->

Se uma das promises do array for rejeitada, `Promise.all()` rejeita imediatamente a promise que devolveu. As outras operações continuam rodando, mas seus resultados não ficam disponíveis pelo retorno de `Promise.all()`. Isso pode deixar o programa em um estado inesperado ou provocar comportamentos imprevistos. Outra opção de composição é [`Promise.allSettled()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled), que só se resolve depois que todas as operações terminam, com sucesso ou falha.

Todos esses métodos permitem trabalhar com promises de forma concorrente. As operações podem começar juntas, sem que uma espere pela outra. Com um pequeno recurso do JavaScript, também dá para compor operações em sequência.

```js
[func1, func2, func3]
  .reduce((p, f) => p.then(f), Promise.resolve())
  .then((result3) => {
    /* use result3 */
  });
```

<!-- fala: Desta vez, o array contém as próprias funções. O reduce começa com uma promise já resolvida e acrescenta cada função a um novo then. O resultado da terceira fica disponível só depois das duas primeiras. -->

Neste exemplo, [reduzimos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce) um array de funções assíncronas a uma cadeia de promises. O trecho anterior equivale a este.

```js
Promise.resolve()
  .then(func1)
  .then(func2)
  .then(func3)
  .then((result3) => {
    /* use result3 */
  });
```

<!-- fala: Começamos com Promise ponto resolve. Ligamos a primeira, a segunda e a terceira função, uma por then. O último callback recebe o resultado da terceira. -->

Podemos transformar isso em uma função de composição reutilizável, algo comum na programação funcional.

```js
const applyAsync = (acc, val) => acc.then(val);
const composeAsync =
  (...funcs) =>
  (x) =>
    funcs.reduce(applyAsync, Promise.resolve(x));
```

<!-- fala: A função applyAsync encadeia a próxima função na promise acumulada. A composeAsync reúne as funções recebidas e devolve outra função, que começa a redução com uma promise resolvida com o valor inicial. -->

A função `composeAsync()` aceita quantas funções você quiser como argumentos e devolve uma nova função. Ela recebe o valor inicial que vai percorrer a sequência de transformações.

```js
const transformData = composeAsync(func1, func2, func3);
const result3 = transformData(data);
```

<!-- fala: Reunimos as três funções em transformData. Quando passamos os dados de entrada, obtemos em result3 a promise que representa o resultado final das três transformações. -->

Com `async` e `await`, a composição em sequência pode ficar ainda mais curta.

```js
let result;
for (const f of [func1, func2, func3]) {
  result = await f(result);
}
/* use last result (i.e. result3) */
```

<!-- fala: O laço for of passa por cada função. A cada volta, await espera o resultado e o guarda na mesma variável para a próxima função usar. Quando o laço acaba, temos o último resultado. -->

Antes de compor promises em sequência, avalie se isso é mesmo necessário. Quando a execução de uma operação não depende do resultado de outra, é melhor deixá-las avançar de forma concorrente para que uma não atrase a outra sem necessidade.

<a name="cancellation"></a>
## Cancelamento

A própria `Promise` não tem um protocolo nativo de cancelamento. Em alguns casos, porém, você pode cancelar diretamente a operação assíncrona que ela representa. Em geral, isso é feito com [`AbortController`](https://developer.mozilla.org/en-US/docs/Web/API/AbortController).

<a name="creating_a_promise_around_an_old_callback_api"></a>
## Como criar uma promise para uma API antiga baseada em callbacks

Você pode criar uma [`Promise`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) do zero com o [construtor](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/Promise). Em geral, isso só é necessário para adaptar APIs antigas.

Em um mundo ideal, todas as funções assíncronas já devolveriam promises. Infelizmente, algumas APIs ainda esperam receber callbacks de sucesso, de falha ou dos dois tipos, à moda antiga. O exemplo mais conhecido é a função [`setTimeout()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout).

```js
setTimeout(() => saySomething("10 seconds passed"), 10 * 1000);
```

<!-- fala: O temporizador recebe uma função que chama saySomething para avisar que se passaram dez segundos. O prazo é dez vezes mil, porque setTimeout usa milissegundos. -->

Misturar callbacks no estilo antigo com promises pode causar problemas. Se `saySomething()` falhar ou tiver um erro de programação, nada nesse trecho captura o erro. É uma consequência da própria maneira como `setTimeout()` foi projetada.

Felizmente, podemos colocar `setTimeout()` dentro de uma promise. A boa prática é adaptar as funções que recebem callbacks no nível mais baixo possível e, a partir de então, deixar de chamá-las diretamente.

```js
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

wait(10 * 1000)
  .then(() => saySomething("10 seconds"))
  .catch(failureCallback);
```

<!-- fala: Criamos uma função wait que devolve uma promise. Quando o prazo termina, o temporizador chama resolve. O then executa saySomething depois de dez segundos e, se ela falhar, o catch recebe o erro. -->

O construtor de promises recebe uma função executora que permite resolver ou rejeitar a promise manualmente. Como aqui não esperamos uma falha do próprio temporizador `setTimeout()`, omitimos `reject`. Para saber mais sobre a função executora, consulte a referência de [`Promise()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/Promise).

<a name="timing"></a>
## Ordem de execução

Por fim, vamos ver detalhes mais técnicos sobre o momento em que os callbacks registrados são chamados.

<a name="guarantees"></a>
### Garantias

Em uma API baseada em callbacks, quem implementa a API decide quando e como o callback é chamado. Ele pode rodar de forma síncrona ou assíncrona, por exemplo.

```js
function doSomething(callback) {
  if (Math.random() > 0.5) {
    callback();
  } else {
    setTimeout(() => callback(), 1000);
  }
}
```

<!-- fala: A função sorteia um número. Se for maior que meio, chama o callback imediatamente. Caso contrário, agenda a chamada para depois de um segundo. Quem usa a função não sabe qual das duas situações vai acontecer. -->

Evite esse tipo de API. Ela leva ao chamado “estado de Zalgo”. No desenho de APIs assíncronas, esse termo descreve uma situação em que o callback roda de forma síncrona em alguns casos e assíncrona em outros, deixando uma ambiguidade para quem faz a chamada. Para entender a origem do termo, leia o artigo [Designing APIs for Asynchrony](https://blog.izs.me/2013/08/designing-apis-for-asynchrony/), em que ele foi apresentado formalmente pela primeira vez. Com uma API assim, fica difícil analisar efeitos colaterais.

```js
let value = 1;
doSomething(() => {
  value = 2;
});
console.log(value); // 1 or 2?
```

<!-- fala: A variável começa com um e o callback muda seu valor para dois. Se o callback rodar na hora, o console mostra dois. Se for agendado, o console ainda mostra um. -->

As promises são uma forma de [inversão de controle](https://en.wikipedia.org/wiki/Inversion_of_control). Quem implementa a API deixa de controlar o momento de chamar o callback. A implementação das promises assume a tarefa de manter a fila e decidir quando executar cada callback. Com isso, tanto quem usa quanto quem desenvolve a API pode contar com garantias bem definidas, entre elas as seguintes.

- Callbacks adicionados com [`then()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/then) nunca rodam antes do [fim da execução atual](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model#run-to-completion) do event loop do JavaScript.
- Esses callbacks rodam mesmo que tenham sido registrados _depois_ do sucesso ou da falha da operação assíncrona representada pela promise.
- Você pode registrar vários callbacks em uma promise com chamadas sucessivas a [`then()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/then). Eles vão rodar um após o outro, na ordem em que foram adicionados.

Para evitar surpresas, funções passadas a [`then()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/then) nunca são chamadas de forma síncrona, mesmo quando a promise já está resolvida.

```js
Promise.resolve().then(() => console.log(2));
console.log(1);
// Logs: 1, 2
```

<!-- fala: A promise já está resolvida quando registramos o callback que imprime dois. Mesmo assim, a linha síncrona que imprime um roda primeiro. A ordem é sempre um, dois. -->

A função recebida vai para uma fila de microtarefas. Ela roda um pouco depois, quando a função que a criou já terminou e a pilha de execução do JavaScript está vazia, logo antes de o controle voltar ao event loop. Ou seja, a espera costuma ser bem curta.

```js
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

wait(0).then(() => console.log(4));
Promise.resolve()
  .then(() => console.log(2))
  .then(() => console.log(3));
console.log(1); // 1, 2, 3, 4
```

<!-- fala: Embora o temporizador de zero milissegundos venha primeiro no código, a linha síncrona imprime um. Os dois callbacks da promise já resolvida imprimem dois e três. Só então o temporizador permite que o último callback imprima quatro. -->

<a name="task_queues_vs._microtasks"></a>
### Filas de tarefas e microtarefas

Os callbacks de promises são processados como [microtarefas](https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide). Os callbacks de [`setTimeout()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout) passam pela fila de tarefas.

```js
const promise = new Promise((resolve, reject) => {
  console.log("Promise callback");
  resolve();
}).then((result) => {
  console.log("Promise callback (.then)");
});

setTimeout(() => {
  console.log("event-loop cycle: Promise (fulfilled)", promise);
}, 0);

console.log("Promise (pending)", promise);
```

<!-- fala: O executor da promise imprime uma mensagem imediatamente e chama resolve. A variável promise guarda a nova promise devolvida pelo then, que ainda está pendente na leitura síncrona. A microtarefa do then roda antes do callback do temporizador. -->

O código anterior gera a saída a seguir.

```plain
Promise callback
Promise (pending) Promise {<pending>}
Promise callback (.then)
event-loop cycle: Promise (fulfilled) Promise {<fulfilled>}
```

<!-- fala: Primeiro aparece a mensagem do executor. Em seguida, vemos a promise pendente. A terceira mensagem vem do then. Na última linha, quando o temporizador roda, a promise já terminou com sucesso. -->

Veja mais detalhes em [Tarefas e microtarefas](https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide/In_depth#tasks_vs._microtasks).

<a name="when_promises_and_tasks_collide"></a>
### Quando promises e tarefas se misturam

Às vezes, promises e tarefas, como eventos ou callbacks, são disparadas em uma ordem difícil de prever. Nesses casos, pode ser útil empregar uma microtarefa para conferir o estado de uma operação ou manter uma ordem de execução consistente quando só alguns caminhos do código criam promises.

Se você acha que microtarefas podem resolver esse problema, consulte o [guia de microtarefas](https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide) para aprender a usar [`queueMicrotask()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/queueMicrotask) e colocar uma função na fila como microtarefa.

<a name="see_also"></a>
## Veja também

- [`Promise`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)
- [`async function`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)
- [`await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await)
- [Especificação Promises/A+](https://promisesaplus.com/)
- [We have a problem with promises](https://pouchdb.com/2015/05/18/we-have-a-problem-with-promises.html), no site pouchdb.com (2015)
