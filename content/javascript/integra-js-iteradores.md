Os iteradores e os geradores trazem o conceito de iteração para o núcleo da linguagem e oferecem uma forma de personalizar o comportamento dos laços [`for...of`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of).

Para saber mais, consulte também os tópicos a seguir.

- [Protocolos de iteração](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols)

- [`for...of`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of)

- [`function*`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function*) e [`Generator`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Generator)

- [`yield`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/yield) e [`yield*`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/yield*)

<a name="iterators"></a>
## Iteradores

Em JavaScript, um **iterador** é um objeto que define uma sequência e pode definir também um valor de retorno para o momento em que ela termina.

Mais precisamente, qualquer objeto que implemente o [protocolo de iterador](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols#the_iterator_protocol) é um iterador. Para isso, ele precisa ter um método `next()` que devolva um objeto com duas propriedades.

- `value` é o próximo valor da sequência de iteração.

- `done` vale `true` quando o último valor da sequência já foi consumido. Se `value` vier junto de `done` nesse momento, ele representa o valor de retorno do iterador.

Depois de criar um iterador, você pode percorrê-lo explicitamente chamando `next()` várias vezes. Dizemos que percorrer um iterador o *consome*, porque em geral só dá para percorrê-lo uma vez. Depois que ele fornece o resultado que indica o fim da sequência, as próximas chamadas a `next()` devem continuar devolvendo `{done: true}`.

O iterador mais comum em JavaScript é o de um array. Ele devolve em sequência cada valor do array ao qual está associado.

Pode parecer que daria para representar qualquer iterador como um array. Há um limite nessa comparação. Um array precisa ser alocado por inteiro, enquanto os valores de um iterador só são consumidos à medida que fazem falta. Por isso, um iterador consegue representar sequências de tamanho ilimitado, como os inteiros no intervalo entre `0` e [`Infinity`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Infinity).

O exemplo a seguir faz exatamente isso. Ele permite criar um iterador de intervalo para uma sequência de inteiros que começa em `start`, inclusive, e vai até `end`, sem incluir esse limite. A distância entre dois números consecutivos é `step`. Ao terminar, o iterador devolve o tamanho da sequência que produziu, registrado na variável `iterationCount`.

```js
function makeRangeIterator(start = 0, end = Infinity, step = 1) {
  let nextIndex = start;
  let iterationCount = 0;

  const rangeIterator = {
    next() {
      let result;
      if (nextIndex < end) {
        result = { value: nextIndex, done: false };
        nextIndex += step;
        iterationCount++;
        return result;
      }
      return { value: iterationCount, done: true };
    },
  };
  return rangeIterator;
}
```

<!-- fala: A função make Range Iterator recebe início, fim e passo. Os padrões são zero, infinito e um. A variável next Index começa no início e o contador começa em zero. A cada chamada de next, enquanto o índice for menor que o limite, o objeto de resultado guarda o índice atual e o indicador done como falso. A função soma o passo ao índice, conta a passagem e entrega o resultado. Quando alcança o limite, devolve o total de passagens com done verdadeiro. O que a função de fora entrega é o próprio iterador. -->

Veja como usar esse iterador.

```js
const iter = makeRangeIterator(1, 10, 2);

let result = iter.next();
while (!result.done) {
  console.log(result.value); // 1 3 5 7 9
  result = iter.next();
}

console.log("Iterated over sequence of size:", result.value); // [5 numbers returned, that took interval in between: 0 to 10]
```

<!-- fala: A chamada começa em um, para antes de dez e avança de dois em dois. O programa pede o primeiro resultado e, enquanto done for falso, imprime o valor e pede outro. Aparecem um, três, cinco, sete e nove. Ao sair do laço, o programa lê o valor final. A sequência teve cinco números. -->

> **Observação.** A reflexão por si só não permite descobrir se determinado objeto é um iterador. Se precisar fazer essa verificação, use [iteráveis](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_generators#iterables).

<a name="generator_functions"></a>
## Funções geradoras

Iteradores personalizados são úteis, mas exigem cuidado ao programar porque você precisa manter explicitamente o estado interno de cada um. As **funções geradoras** oferecem uma alternativa poderosa. Você descreve o algoritmo de iteração em uma única função cuja execução pode parar e continuar. Para escrever uma função geradora, use a sintaxe [`function*`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function*).

Quando você chama uma função geradora, o código do corpo ainda não é executado. A chamada devolve um tipo especial de iterador, o **Generator**. Quando você pede um valor pelo método `next` do gerador, a função é executada até encontrar a palavra-chave `yield`.

Você pode chamar a função quantas vezes quiser. Cada chamada cria um novo Generator. Cada um desses geradores só pode ser percorrido uma vez.

Agora podemos adaptar o exemplo anterior. O comportamento é idêntico, e a implementação fica muito mais fácil de escrever e ler.

```js
function* makeRangeIterator(start = 0, end = Infinity, step = 1) {
  let iterationCount = 0;
  for (let i = start; i < end; i += step) {
    iterationCount++;
    yield i;
  }
  return iterationCount;
}
```

<!-- fala: Nesta versão, function recebe um asterisco. Um laço for parte de start, verifica se o índice é menor que end e avança de acordo com step. A cada volta, o contador aumenta e yield entrega o índice, suspendendo a execução. Quando você pede o próximo valor, a função continua dali. Ao fim do laço, return entrega o contador. -->

<a name="iterables"></a>
## Iteráveis

Um objeto é **iterável** quando define como deve ser percorrido. Por exemplo, ele pode definir quais valores entram em um laço [`for...of`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of). Alguns tipos integrados, como [`Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array) e [`Map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map), já têm um comportamento de iteração padrão. Outros, como [`Object`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object), não têm.

Para ser **iterável**, o objeto precisa implementar o método `[Symbol.iterator]()`. Isso significa que o próprio objeto, ou algum objeto da sua [cadeia de protótipos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain), precisa ter uma propriedade cuja chave seja [`Symbol.iterator`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/iterator).

Alguns iteráveis permitem várias passagens. Outros permitem uma só. Cabe a quem programa saber em qual desses casos está.

Os iteráveis que só admitem uma passagem, como os geradores, costumam devolver `this` no método `[Symbol.iterator]()`. Os que permitem várias passagens precisam devolver um iterador novo a cada chamada a `[Symbol.iterator]()`.

```js
function* makeIterator() {
  yield 1;
  yield 2;
}

const iter = makeIterator();

for (const itItem of iter) {
  console.log(itItem);
}

console.log(iter[Symbol.iterator]() === iter); // true

// This example shows us generator(iterator) is an iterable object,
// which has the [Symbol.iterator]() method return the `iter` (itself),
// and consequently, the `iter` object can iterate only _once_.

// If we change the [Symbol.iterator]() method of `iter` to a function/generator
// which returns a new iterator/generator object, `iter`
// can iterate many times

iter[Symbol.iterator] = function* () {
  yield 2;
  yield 1;
};
```

<!-- fala: A função make Iterator produz um e depois dois. O laço for of imprime esses valores. Ao pedir o iterador do objeto e compará-lo com o próprio objeto, o resultado é verdadeiro. Por isso, uma segunda passagem já o encontraria esgotado. Na parte final, o exemplo troca o método associado a Symbol ponto iterator por uma função geradora que cria um gerador novo a cada chamada. Assim, dá para percorrer o objeto várias vezes, recebendo dois e depois um a cada passagem. -->

<a name="user-defined_iterables"></a>
### Iteráveis definidos por você

Você pode criar os próprios iteráveis desta maneira.

```js
const myIterable = {
  *[Symbol.iterator]() {
    yield 1;
    yield 2;
    yield 3;
  },
};
```

<!-- fala: O objeto my Iterable implementa o método de iteração como gerador. O asterisco antes da chave calculada indica isso. A cada pedido, yield entrega um dos números, primeiro um, depois dois e por fim três. -->

É possível usar esses iteráveis em laços `for...of` ou na sintaxe de spread, como de costume.

```js
for (const value of myIterable) {
  console.log(value);
}
// 1
// 2
// 3

[...myIterable]; // [1, 2, 3]
```

<!-- fala: O laço imprime um, dois e três, cada um em uma linha. Quando você usa os três pontos dentro dos colchetes, o mesmo objeto é percorrido de novo e os três valores passam a formar um array. -->

<a name="built-in_iterables"></a>
### Iteráveis integrados à linguagem

[`String`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String), [`Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array), [`TypedArray`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray), [`Map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map) e [`Set`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set) já são iteráveis. Todos têm o método [`Symbol.iterator`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/iterator) em seus respectivos objetos de protótipo.

<a name="syntaxes_expecting_iterables"></a>
### Sintaxes que esperam um iterável

Algumas instruções e expressões esperam receber iteráveis. Entre os exemplos estão os laços [`for...of`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of), a [sintaxe de spread](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax), [`yield*`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/yield*) e a [sintaxe de desestruturação](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring).

```js
for (const value of ["a", "b", "c"]) {
  console.log(value);
}
// "a"
// "b"
// "c"

[..."abc"];
// ["a", "b", "c"]

function* gen() {
  yield* ["a", "b", "c"];
}

gen().next();
// { value: "a", done: false }

[a, b, c] = new Set(["a", "b", "c"]);
a;
// "a"
```

<!-- fala: No primeiro trecho, o laço imprime as letras a, bê e cê do array. No segundo, o spread transforma a string com essas três letras em um array de três elementos. No terceiro, yield com asterisco delega a iteração ao array. A primeira chamada de next entrega a letra a com done falso. No último, a desestruturação de um Set distribui as três letras entre três variáveis. A primeira fica com a letra a. -->

<a name="advanced_generators"></a>
## Geradores avançados

Geradores calculam os valores que entregam por `yield` *sob demanda*. Assim, representam com eficiência sequências caras de calcular e até sequências infinitas, como vimos no início do capítulo.

O método [`next()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Generator/next) também aceita um valor. Você pode aproveitar esse valor para mudar o estado interno do gerador. A expressão `yield` recebe o que você passar para `next()`.

> **Observação.** O valor enviado na *primeira* chamada a `next()` é sempre ignorado.

Veja um gerador de números de Fibonacci que usa `next(x)` para reiniciar a sequência.

```js
function* fibonacci() {
  let current = 0;
  let next = 1;
  while (true) {
    const reset = yield current;
    [current, next] = [next, next + current];
    if (reset) {
      current = 0;
      next = 1;
    }
  }
}

const sequence = fibonacci();
console.log(sequence.next().value); // 0
console.log(sequence.next().value); // 1
console.log(sequence.next().value); // 1
console.log(sequence.next().value); // 2
console.log(sequence.next().value); // 3
console.log(sequence.next().value); // 5
console.log(sequence.next().value); // 8
console.log(sequence.next(true).value); // 0
console.log(sequence.next().value); // 1
console.log(sequence.next().value); // 1
console.log(sequence.next().value); // 2
```

<!-- fala: A função fibonacci guarda o número atual, que começa em zero, e o próximo, que começa em um. Dentro de um laço sem fim, yield entrega o atual. Ao retomar, a variável reset recebe o argumento de next. O par passa a ser o próximo número e a soma dos dois anteriores. Se reset for verdadeiro, os valores retornam a zero e um. As chamadas iniciais mostram zero, um, um, dois, três, cinco e oito. Quando next recebe verdadeiro, a sequência recomeça e voltamos a ouvir zero, um, um e dois. -->

Para forçar o gerador a lançar uma exceção, chame [`throw()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Generator/throw) e passe o valor da exceção que ele deve lançar. A exceção é lançada no ponto em que o gerador está suspenso, como se o `yield` que está em pausa fosse uma instrução `throw value`.

Se o gerador não capturar a exceção internamente, ela se propaga pela chamada a `throw()`. Nas próximas chamadas a `next()`, a propriedade `done` será `true`.

Geradores também têm o método [`return()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Generator/return), que devolve o valor informado e encerra o próprio gerador.

[Capítulo anterior](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Typed_arrays) · [Próximo capítulo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Resource_management)
