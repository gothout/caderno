Os laços, também chamados de _loops_, são uma forma rápida e fácil de repetir uma ação. Este capítulo do [Guia de JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide) apresenta as diferentes instruções de iteração disponíveis na linguagem.

Pense no laço como uma versão para computador daquela brincadeira em que você pede a uma pessoa que dê _X_ passos em uma direção e depois _Y_ passos em outra. A instrução “dê cinco passos para o leste”, por exemplo, pode virar o seguinte laço.

```js
for (let step = 0; step < 5; step++) {
  // Runs 5 times, with values of step 0 through 4.
  console.log("Walking east one step");
}
```

<!-- fala: A variável step começa em zero. Enquanto ela for menor que cinco, o console exibe a mensagem de que avançamos um passo para o leste. A cada volta, step aumenta uma unidade. Com os valores de zero a quatro, damos cinco passos. -->

Há muitos tipos de laço. No fundo, todos repetem uma ação certo número de vezes. E esse número pode até ser zero!

Cada mecanismo oferece uma maneira de determinar onde o laço começa e termina. Por isso, conforme a situação, um tipo de laço pode facilitar mais a tarefa do que outro.

JavaScript oferece as seguintes instruções para trabalhar com laços.

- [Instrução `for`](#for_statement)
- [Instrução `do...while`](#do...while_statement)
- [Instrução `while`](#while_statement)
- [Instrução com rótulo](#labeled_statement)
- [Instrução `break`](#break_statement)
- [Instrução `continue`](#continue_statement)
- [Instrução `for...in`](#for...in_statement)
- [Instrução `for...of`](#for...of_statement)

<a name="for_statement"></a>
## Instrução for

O laço [`for`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for) repete a execução até que uma condição especificada seja avaliada como falsa. O `for` de JavaScript é parecido com o de Java e de C.

A estrutura de um `for` é a seguinte.

```js
for (initialization; condition; afterthought)
  statement
```

<!-- fala: Dentro dos parênteses do for, há três posições separadas por pontos e vírgulas. Na primeira vem a inicialização, depois a condição e por último a atualização. A instrução a repetir vem depois dos parênteses. -->

A execução de um laço `for` segue estes passos.

1. O programa executa a expressão de inicialização, `initialization`, se ela tiver sido informada. Em geral, essa expressão inicia um ou mais contadores do laço. A sintaxe, porém, aceita expressões de qualquer grau de complexidade. Você também pode declarar variáveis nessa etapa.
2. O programa avalia a expressão `condition`. Se o valor for verdadeiro, executa as instruções do laço. Caso contrário, encerra o `for`. Se você omitir a expressão `condition` por completo, o programa considera a condição verdadeira.
3. O programa executa a instrução indicada por `statement`. Para executar várias instruções, reúna-as em um [bloco](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/block) entre chaves (`{ }`).
4. Se houver uma expressão de atualização, `afterthought`, o programa a executa.
5. O controle volta ao passo 2.

<a name="example"></a>
### Exemplo

No exemplo a seguir, a função usa um `for` para contar quantas opções estão marcadas em uma lista com rolagem. A lista é um elemento [`<select>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/select) que permite selecionar várias opções.

<a name="html"></a>
#### HTML

```html
<form name="selectForm">
  <label for="musicTypes"
    >Choose some music types, then click the button below:</label
  >
  <select id="musicTypes" name="musicTypes" multiple>
    <option selected>R&amp;B</option>
    <option>Jazz</option>
    <option>Blues</option>
    <option>New Age</option>
    <option>Classical</option>
    <option>Opera</option>
  </select>
  <button id="btn" type="button">How many are selected?</button>
</form>
```

<!-- fala: O formulário se chama select Form. O rótulo pede que a pessoa escolha estilos musicais e clique no botão abaixo. A lista music Types aceita várias escolhas. R e B vem marcado. As demais opções são jazz, blues, new age, música clássica e ópera. O texto do botão pergunta quantas opções estão selecionadas. -->

<a name="javascript"></a>
#### JavaScript

Neste exemplo, o `for` declara a variável `i` e atribui a ela o valor inicial `0`. O programa verifica se `i` é menor que o número de opções do elemento `<select>`, executa o `if` que vem em seguida e soma 1 a `i` depois de cada passagem pelo laço.

```js
function countSelected(selectObject) {
  let numberSelected = 0;
  for (let i = 0; i < selectObject.options.length; i++) {
    if (selectObject.options[i].selected) {
      numberSelected++;
    }
  }
  return numberSelected;
}

const btn = document.getElementById("btn");

btn.addEventListener("click", () => {
  const musicTypes = document.selectForm.musicTypes;
  console.log(`You have selected ${countSelected(musicTypes)} option(s).`);
});
```

<!-- fala: A função count Selected recebe a lista, começa com zero seleções e examina cada opção. Quando a propriedade selected é verdadeira, soma um ao total. Depois devolve esse total. Buscamos o botão pelo identificador e registramos uma função para o evento de clique. Ao clicar, a função consulta a lista de músicas no formulário e mostra no console quantas opções estão selecionadas. -->

<a name="do...while_statement"></a>
## Instrução do...while

A instrução [`do...while`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/do...while) repete a execução até que uma condição especificada seja avaliada como falsa.

A estrutura de `do...while` é a seguinte.

```js
do
  statement
while (condition);
```

<!-- fala: A palavra do vem antes da instrução que queremos repetir. Depois dela, a palavra while introduz a condição entre parênteses. Um ponto e vírgula encerra a estrutura. -->

A instrução `statement` sempre é executada uma vez antes da primeira verificação da condição. Para executar várias instruções, reúna-as em um bloco entre chaves (`{ }`).

Se `condition` for `true`, a instrução será executada novamente. O programa testa a condição ao fim de cada execução. Quando o resultado é `false`, a repetição para e o controle passa à primeira instrução depois do `do...while`.

<a name="example"></a>
### Exemplo

No exemplo abaixo, o laço `do` passa pelo corpo pelo menos uma vez e continua repetindo até que `i` deixe de ser menor que `5`.

```js
let i = 0;
do {
  i += 1;
  console.log(i);
} while (i < 5);
```

<!-- fala: Começamos com i igual a zero. A cada volta, primeiro somamos um a i e exibimos o resultado. Só então comparamos i com cinco. A saída mostra um, dois, três, quatro e cinco. Na última comparação, o laço termina. -->

<a name="while_statement"></a>
## Instrução while

A instrução [`while`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/while) executa o conteúdo do laço enquanto a condição especificada for avaliada como `true`. Veja sua estrutura.

```js
while (condition)
  statement
```

<!-- fala: Escrevemos while, a condição entre parênteses e depois a instrução a repetir. -->

Se `condition` passar a ser `false`, a instrução `statement` dentro do laço deixa de ser executada. O controle passa para a instrução que vem depois do laço.

O teste da condição acontece _antes_ de executar `statement`. Se o resultado for `true`, o programa executa `statement` e volta a testar `condition`. Se o resultado for `false`, a repetição termina e o controle passa à instrução depois do `while`.

Para executar várias instruções, reúna-as em um bloco entre chaves (`{ }`).

<a name="example_1"></a>
### Exemplo 1

Este laço `while` se repete enquanto `n` for menor que `3`.

```js
let n = 0;
let x = 0;
while (n < 3) {
  n++;
  x += n;
}
```

<!-- fala: As variáveis n e x começam em zero. O while testa se n ainda é menor que três. Dentro das chaves, n aumenta uma unidade e o novo valor de n é somado a x. -->

Em cada iteração, o laço incrementa `n` e soma esse valor a `x`. Assim, `n` e `x` assumem os seguintes valores.

- Depois da primeira passagem, `n` = `1` e `x` = `1`.
- Depois da segunda, `n` = `2` e `x` = `3`.
- Depois da terceira, `n` = `3` e `x` = `6`.

Ao fim da terceira passagem, `n < 3` deixa de ser `true`. O laço termina.

<a name="example_2"></a>
### Exemplo 2

Evite laços infinitos. Verifique se a condição do laço vai se tornar `false` em algum momento. Do contrário, ele nunca vai terminar! As instruções do `while` abaixo se repetem para sempre porque a condição nunca se torna `false`.

```js
// Infinite loops are bad!
while (true) {
  console.log("Hello, world!");
}
```

<!-- fala: Este é um exemplo do que evitar. O while recebe diretamente o valor true e imprime a saudação Hello, world a cada volta. A condição permanece verdadeira para sempre e o código não tem uma saída. -->

<a name="labeled_statement"></a>
## Instrução com rótulo

Um rótulo, ou [`label`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/label), dá a uma instrução um identificador. Assim, você pode fazer referência a ela em outro ponto do programa. Por exemplo, pode identificar um laço com um rótulo e usar `break` ou `continue` para indicar se o programa deve interromper esse laço ou dar continuidade à execução.

A sintaxe de uma instrução com rótulo é a seguinte.

```js
label:
  statement
```

<!-- fala: Escrevemos o nome do rótulo seguido de dois pontos. Em seguida vem a instrução que recebe esse nome. -->

O valor de `label` pode ser qualquer identificador JavaScript que não seja uma palavra reservada. Você pode associar esse rótulo a qualquer instrução, indicada acima por `statement`. As seções sobre `break` e `continue` a seguir trazem exemplos de instruções com rótulos.

<a name="break_statement"></a>
## Instrução break

Use a instrução [`break`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/break) para encerrar um laço, um `switch` ou, em conjunto com um rótulo, a instrução identificada por ele.

- Sem rótulo, `break` encerra imediatamente o `while`, `do...while`, `for` ou `switch` mais interno que o contém e transfere o controle para a instrução seguinte.
- Com rótulo, `break` encerra a instrução que tem aquele rótulo.

A sintaxe de `break` oferece duas opções.

```js
break;
break label;
```

<!-- fala: Na primeira linha, break aparece sozinho. Na segunda, o nome do rótulo vem imediatamente depois da palavra break. -->

1. A primeira forma encerra o laço ou `switch` mais interno que contém o `break`.
2. A segunda encerra a instrução externa identificada pelo rótulo informado.

<a name="example_1"></a>
### Exemplo 1

O exemplo a seguir percorre os elementos de um array até encontrar o índice de um elemento cujo valor seja `theValue`.

```js
for (let i = 0; i < a.length; i++) {
  if (a[i] === theValue) {
    break;
  }
}
```

<!-- fala: O contador i começa em zero e avança enquanto for menor que o comprimento do array a. Em cada passo, comparamos o item daquele índice com o valor procurado usando igualdade estrita. Assim que o encontramos, break encerra a busca. -->

<a name="example_2_breaking_to_a_label"></a>
### Exemplo 2. Como sair de uma instrução com rótulo

```js
let x = 0;
let z = 0;
labelCancelLoops: while (true) {
  console.log("Outer loops:", x);
  x += 1;
  z = 1;
  while (true) {
    console.log("Inner loops:", z);
    z += 1;
    if (z === 10 && x === 10) {
      break labelCancelLoops;
    } else if (z === 10) {
      break;
    }
  }
}
```

<!-- fala: Os contadores x e z começam em zero. O laço externo tem o rótulo label Cancel Loops. Ele mostra x, aumenta x e reinicia z em um. O laço interno exibe z e soma um. Quando z chega a dez sozinho, o break simples encerra apenas o laço interno. Quando x e z valem dez ao mesmo tempo, o break com o rótulo do laço externo encerra os dois laços. -->

<a name="continue_statement"></a>
## Instrução continue

A instrução [`continue`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/continue) permite começar a próxima iteração de um `while`, `do...while`, `for` ou de um laço identificado por um `label`.

- Sem rótulo, `continue` encerra a iteração atual do `while`, `do...while` ou `for` mais interno em que aparece e passa à iteração seguinte. O `break` encerra o laço inteiro. O `continue` mantém o laço em execução. Em um `while`, o controle volta para o teste da condição. Em um `for`, passa para a expressão de incremento, ou `increment-expression`.
- Com rótulo, `continue` se aplica ao laço identificado por esse rótulo.

A instrução `continue` pode ser escrita das seguintes formas.

```js
continue;
continue label;
```

<!-- fala: Primeiro vemos continue sozinho. Na segunda linha, continue recebe o nome do laço em que queremos iniciar a próxima iteração. -->

<a name="example_1"></a>
### Exemplo 1

No laço `while` abaixo, o `continue` é executado quando `i` vale `3`. Por isso, `n` assume os valores `1`, `3`, `7` e `12`.

```js
let i = 0;
let n = 0;
while (i < 5) {
  i++;
  if (i === 3) {
    continue;
  }
  n += i;
  console.log(n);
}
// Logs:
// 1 3 7 12
```

<!-- fala: As variáveis i e n começam em zero. Enquanto i for menor que cinco, somamos um a i. Quando i vale três, continue pula a soma e a impressão. Nas outras voltas, somamos i a n e mostramos o total. Assim entram na soma os números um, dois, quatro e cinco. -->

Se você transformar a linha `continue;` em comentário, o restante do corpo será executado também naquela passagem. A saída passa a ser `1, 3, 6, 10, 15`.

<a name="example_2"></a>
### Exemplo 2

Uma instrução com o rótulo `checkIandJ` contém outra com o rótulo `checkJ`. Ao encontrar `continue`, o programa encerra a iteração atual de `checkJ` e inicia a próxima. A cada `continue`, o laço `checkJ` volta ao teste da condição e segue até ela retornar `false`. Nesse ponto, o programa executa o restante de `checkIandJ`. O laço `checkIandJ` também se repete até sua condição retornar `false`. Quando isso acontece, o programa continua na instrução que vem depois de `checkIandJ`.

Se o `continue` recebesse o rótulo `checkIandJ`, o programa retomaria a execução no início do laço `checkIandJ`.

```js
let i = 0;
let j = 10;
checkIandJ: while (i < 4) {
  console.log(i);
  i += 1;
  checkJ: while (j > 4) {
    console.log(j);
    j -= 1;
    if (j % 2 === 0) {
      continue;
    }
    console.log(j, "is odd.");
  }
  console.log("i =", i);
  console.log("j =", j);
}
```

<!-- fala: A variável i começa em zero e j em dez. O laço externo roda enquanto i for menor que quatro. Ele exibe i e soma um. O interno roda enquanto j for maior que quatro. Ele exibe j e subtrai um. Quando o novo j é par, continue pula a mensagem. Quando é ímpar, aparece a indicação de que ele é ímpar. Ao sair do laço interno, o programa exibe os valores de i e j. Como j já chegou a quatro, nas outras voltas só o laço externo prossegue. -->

<a name="for...in_statement"></a>
## Instrução for...in

A instrução [`for...in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in) faz uma variável percorrer as propriedades enumeráveis de um objeto que têm chaves do tipo string. Para cada propriedade distinta, JavaScript executa as instruções especificadas. Esta é a estrutura de `for...in`.

```js
for (variable in object)
  statement
```

<!-- fala: Dentro dos parênteses do for, colocamos a variável, a palavra in e o objeto. O corpo executa uma vez para cada nome de propriedade encontrado. -->

<a name="example"></a>
### Exemplo

A função a seguir recebe um objeto e o nome dele como argumentos. Depois, percorre as propriedades do objeto e devolve uma string com a lista de nomes e valores das propriedades.

```js
function dumpProps(obj, objName) {
  let result = "";
  for (const i in obj) {
    result += `${objName}.${i} = ${obj[i]}<br>`;
  }
  result += "<hr>";
  return result;
}
```

<!-- fala: A função dump Props começa com uma string vazia. Para cada chave, acrescenta o nome do objeto, um ponto, o nome da propriedade, um sinal de igual, o valor lido com colchetes e uma quebra de linha de HTML. Ao fim, acrescenta uma linha horizontal e devolve o texto montado. -->

Para um objeto `car` com as propriedades `make` e `model`, o conteúdo de `result` apareceria assim.

```plain
car.make = Ford
car.model = Mustang
```

<!-- fala: A primeira linha mostra car ponto make igual a Ford. A segunda mostra car ponto model igual a Mustang. -->

<a name="arrays"></a>
### Arrays

Pode parecer conveniente usar essa técnica para percorrer os elementos de um [`Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array). Entretanto, `for...in` também retorna os nomes das propriedades que você definiu, além dos índices numéricos.

Por isso, para percorrer arrays por índice, prefira um laço [`for`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for) tradicional com um índice numérico. Se você modificar o objeto Array adicionando, por exemplo, propriedades ou métodos próprios enumeráveis, o `for...in` vai passar por eles também.

<a name="for...of_statement"></a>
## Instrução for...of

A instrução [`for...of`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of) cria um laço que percorre [objetos iteráveis](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols), entre eles [`Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array), [`Map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map), [`Set`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set) e o objeto [`arguments`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/arguments). Ela aciona o mecanismo de iteração definido pelo próprio objeto e executa as instruções para cada valor produzido.

```js
for (variable of iterable)
  statement
```

<!-- fala: Dentro dos parênteses do for, escrevemos o nome da variável, a palavra of e o iterável. A cada passagem, a variável recebe o próximo valor entregue pelo iterável. -->

O exemplo a seguir compara um laço `for...of` e um laço [`for...in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in). O `for...in` percorre os nomes das propriedades. O `for...of` percorre os valores fornecidos pelo iterável.

```js
const arr = [3, 5, 7];
arr.foo = "hello";

for (const i in arr) {
  console.log(i);
}
// "0" "1" "2" "foo"

for (const i of arr) {
  console.log(i);
}
// Logs: 3 5 7
```

<!-- fala: O array contém três, cinco e sete. Acrescentamos uma propriedade chamada foo com a string hello. O for in mostra os nomes zero, um, dois e foo. O for of percorre os valores do array e mostra três, cinco e sete. -->

As instruções `for...of` e `for...in` também aceitam [desestruturação](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring). Por exemplo, com [`Object.entries()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/entries) você pode percorrer ao mesmo tempo as chaves e os valores de um objeto.

```js
const obj = { foo: 1, bar: 2 };

for (const [key, val] of Object.entries(obj)) {
  console.log(key, val);
}
// "foo" 1
// "bar" 2
```

<!-- fala: O objeto tem a chave foo com valor um e a chave bar com valor dois. Object ponto entries produz pares. Com a desestruturação, o laço separa cada par em chave e valor. O console mostra foo e um, depois bar e dois. -->
