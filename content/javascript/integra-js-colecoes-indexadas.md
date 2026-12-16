Neste capítulo, você vai conhecer coleções em que os dados ficam em ordem de acordo com um índice. É o caso dos arrays e de estruturas parecidas com eles. Vamos ver objetos [`Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array) e [`TypedArray`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray).

Um _array_ é uma lista ordenada de valores. Para se referir a cada valor, você usa um nome e um índice.

Imagine um array chamado `emp` com os nomes dos funcionários de uma empresa. O número de cada funcionário serve de índice. Assim, `emp[0]` corresponde ao funcionário de número zero, `emp[1]` ao de número um e assim por diante.

O JavaScript não tem um tipo de dado específico para arrays separado dos objetos. Para trabalhar com arrays nas suas aplicações, você pode usar o objeto predefinido `Array` e seus métodos. Ele oferece várias maneiras de manipular arrays, como juntar dois deles, inverter a ordem dos elementos ou colocá-los em ordem. Há uma propriedade para determinar o comprimento do array e outras para usar com expressões regulares.

Vamos nos concentrar nos arrays neste artigo. Como os arrays e os arrays tipados têm muitos métodos parecidos, boa parte dos conceitos vale para ambos. Para saber mais, consulte o [guia de arrays tipados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Typed_arrays).

<a name="creating_an_array"></a>
## Como criar um array

As instruções a seguir criam arrays equivalentes.

```js
const arr1 = new Array(element0, element1, /* …, */ elementN);
const arr2 = Array(element0, element1, /* …, */ elementN);
const arr3 = [element0, element1, /* …, */ elementN];
```

<!-- fala: As três versões recebem a mesma sequência de elementos. A primeira usa new Array, a segunda chama Array como função e a terceira coloca os valores entre colchetes. -->

`element0, element1, …, elementN` é a lista de valores dos elementos do array. Quando você fornece esses valores, o array já começa com eles como elementos. O valor da propriedade `length` é a quantidade de argumentos.

A sintaxe com colchetes se chama “literal de array” ou “inicializador de array”. Como é a forma mais curta de criar um array, costuma ser a preferida. Veja os detalhes em [Inicializador de array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Array_initializer).

Se quiser um array com comprimento diferente de zero, mas sem nenhum item, você pode usar qualquer uma destas formas.

```js
// This...
const arr1 = new Array(arrayLength);

// … results in the same array as this
const arr2 = Array(arrayLength);

// This has exactly the same effect
const arr3 = [];
arr3.length = arrayLength;
```

<!-- fala: Você pode passar o comprimento ao construtor Array, com ou sem new. A terceira opção é criar um array vazio e atribuir o comprimento desejado à propriedade length. -->

> **Observação.** No exemplo, `arrayLength` precisa ser um `Number`. Com outro tipo, você cria um array com um único elemento, o próprio valor fornecido. No caso numérico, ler `arr.length` devolve `arrayLength`, mas o array não tem nenhum elemento. Um laço [`for...in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in) não encontra nenhuma propriedade enumerável nesse array.

Além de atribuir o array a uma variável nova, como acabamos de ver, você pode atribuí-lo a uma propriedade de um objeto novo ou de um objeto que já existe.

```js
const obj = {};
// …
obj.prop = [element0, element1, /* …, */ elementN];

// OR
const obj = { prop: [element0, element1, /* …, */ elementN] };
```

<!-- fala: Na primeira opção, o objeto já existe quando você atribui o array à propriedade prop. Na segunda, você define prop com o array na hora de criar o objeto. -->

Se quiser inicializar um array com um único elemento e ele for um `Number`, use os colchetes. Ao receber um único `Number`, o construtor ou a função `Array()` interpreta o argumento como o comprimento `arrayLength`, e não como um elemento.

Assim você cria um array com um único elemento, o número 42.

```js
const arr = [42];
```

<!-- fala: Quarenta e dois entre colchetes é o primeiro valor do array. O comprimento é um. -->

Já este código cria um array sem elementos e com `arr.length` igual a 42.

```js
const arr = Array(42);
```

<!-- fala: Passe o mesmo quarenta e dois entre parênteses a Array e repare na diferença. Agora há quarenta e duas posições vazias. -->

O resultado equivale ao do código a seguir.

```js
const arr = [];
arr.length = 42;
```

<!-- fala: Criamos um array vazio e definimos length como quarenta e dois. Nenhum valor foi colocado nessas posições. -->

Se `N` for um número com parte fracionária diferente de zero, chamar `Array(N)` causa um `RangeError`. Veja o que acontece neste exemplo.

```js
const arr = Array(9.3); // RangeError: Invalid array length
```

<!-- fala: Nove vírgula três não é um comprimento válido. Ao receber esse argumento, Array lança um RangeError. -->

Quando o código precisa criar arrays com um único elemento de qualquer tipo, é mais seguro usar literais de array. Outra opção é criar um array vazio e depois acrescentar o único elemento.

Também dá para criar arrays de um único elemento com o método estático [`Array.of`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/of).

```js
const arr = Array.of(9.3); // arr contains only one element 9.3
```

<!-- fala: Agora, com Array ponto of, nove vírgula três entra como valor e fica na posição zero. O array tem um elemento só. -->

<a name="referring_to_array_elements"></a>
## Como acessar os elementos de um array

Como os elementos também são propriedades, você pode usar os [operadores de acesso a propriedades](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Property_accessors) para chegar até eles. Digamos que você defina o array a seguir.

```js
const myArray = ["Wind", "Rain", "Fire"];
```

<!-- fala: No array chamado myArray, as três strings aparecem nesta ordem. Wind, Rain e Fire. -->

Você pode se referir ao primeiro elemento com `myArray[0]`, ao segundo com `myArray[1]` e assim por diante. Os índices dos elementos começam em zero.

> **Observação.** Assim como em qualquer objeto, você também pode usar os [operadores de acesso a propriedades](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Property_accessors) para acessar outras propriedades do array.

```js
const arr = ["one", "two", "three"];
arr[2]; // three
arr["length"]; // 3
```

<!-- fala: Entre colchetes, o índice dois dá acesso à terceira string, three. Se você escrever o nome da propriedade length entre aspas, recebe o número três. -->

<a name="populating_an_array"></a>
## Como preencher um array

Para preencher um array, você pode atribuir valores aos elementos. Veja um exemplo.

```js
const emp = [];
emp[0] = "Casey Jones";
emp[1] = "Phil Lesh";
emp[2] = "August West";
```

<!-- fala: O array de funcionários começa vazio. Casey Jones entra no índice zero, Phil Lesh no um e August West no dois. -->

> **Observação.** Se, no exemplo anterior, você passar aos colchetes um número que não seja inteiro, vai criar uma propriedade no objeto que representa o array. Essa propriedade fica fora da sequência de elementos.

```js
const arr = [];
arr[3.4] = "Oranges";
console.log(arr.length); // 0
console.log(Object.hasOwn(arr, 3.4)); // true
```

<!-- fala: Usamos três vírgula quatro como chave para guardar a string Oranges. O comprimento continua zero, mas Object ponto hasOwn confirma que a propriedade existe. -->

Você também pode preencher o array na hora de criá-lo.

```js
const myArray = new Array("Hello", myVar, 3.14159);
// OR
const myArray = ["Mango", "Apple", "Orange"];
```

<!-- fala: Uma opção usa o construtor para reunir a string Hello, o valor de uma variável e um número. A outra usa colchetes para criar uma lista de três frutas. -->

<a name="understanding_length"></a>
### Como funciona a propriedade length

Por trás dos panos, os arrays do JavaScript armazenam seus elementos como propriedades comuns de objetos. O índice de cada elemento serve de nome para a propriedade.

A propriedade `length` é especial. Se houver pelo menos um elemento, seu valor é sempre um inteiro positivo maior que o índice do último elemento. No exemplo a seguir, `'Dusty'` está em um array no índice `30`. Por isso, `cats.length` devolve `30 + 1`.

Lembre que a contagem dos índices em um `Array` do JavaScript começa em `0`, em vez de `1`. Por isso, quando você atribui um valor ao maior índice até então, `length` passa a valer esse índice mais um.

```js
const cats = [];
cats[30] = ["Dusty"];
console.log(cats.length); // 31
```

<!-- fala: Imagine que você começa a preencher o array de gatos lá no índice trinta. Só há um elemento, mas o comprimento já é trinta e um. -->

Você também pode atribuir um valor a `length`.

Se você definir um comprimento menor que a quantidade de itens armazenados, o array será cortado. Se atribuir `0`, ele ficará totalmente vazio.

```js
const cats = ["Dusty", "Misty", "Twiggy"];
console.log(cats.length); // 3

cats.length = 2;
console.log(cats); // [ 'Dusty', 'Misty' ] - Twiggy has been removed

cats.length = 0;
console.log(cats); // []; the cats array is empty

cats.length = 3;
console.log(cats); // [ <3 empty items> ]
```

<!-- fala: Começamos com três gatos. Quando o comprimento cai para dois, Twiggy sai. Ao zerar o comprimento, os outros dois saem também. E se voltarmos para três? As três posições ficam vazias. -->

<a name="iterating_over_arrays"></a>
### Como percorrer um array

Uma operação comum é percorrer os valores de um array e fazer algum processamento com cada um deles, como no exemplo a seguir.

```js
const colors = ["red", "green", "blue"];
for (let i = 0; i < colors.length; i++) {
  console.log(colors[i]);
}
```

<!-- fala: O contador começa em zero e avança enquanto for menor que o comprimento do array. A cada volta, o console mostra a próxima cor. Vermelho, verde e azul, em inglês. -->

Se você sabe que nenhum elemento do array equivale a `false` em um contexto booleano, pode usar uma forma mais eficiente de escrever o laço. É o caso, por exemplo, de uma coleção formada só por nós do [DOM](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model).

```js
const divs = document.getElementsByTagName("div");
for (let i = 0, div; (div = divs[i]); i++) {
  /* Process div in some way */
}
```

<!-- fala: Buscamos todos os elementos div do documento. A cada volta, a própria condição do laço guarda em div o elemento do índice atual. Quando ele deixa de existir, a condição falha e o laço termina. -->

Isso evita o custo de consultar o comprimento do array. E ainda tem a vantagem de atribuir o item atual à variável `div` a cada passagem pelo laço.

Outra maneira de percorrer um array é usar o método [`forEach()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach).

```js
const colors = ["red", "green", "blue"];
colors.forEach((color) => console.log(color));
// red
// green
// blue
```

<!-- fala: Passamos uma função ao forEach da lista de cores. Ela recebe cada cor e a escreve no console. Aparecem red, green e blue, uma por linha. -->

O `forEach` executa a função recebida uma vez para cada item do array e passa o item como argumento. Ele pula as posições que não receberam valor.

Repare que o `forEach` não lista os elementos omitidos na definição do array, mas _lista_ aqueles aos quais você atribuiu `undefined` explicitamente.

```js
const sparseArray = ["first", "second", , "fourth"];

sparseArray.forEach((element) => {
  console.log(element);
});
// Logs:
// first
// second
// fourth

if (sparseArray[2] === undefined) {
  console.log("sparseArray[2] is undefined"); // true
}

const nonsparseArray = ["first", "second", undefined, "fourth"];

nonsparseArray.forEach((element) => {
  console.log(element);
});
// Logs:
// first
// second
// undefined
// fourth
```

<!-- fala: Na primeira lista, a terceira posição ficou vazia. Consultar essa posição dá undefined, mas o forEach vai do segundo item direto para o quarto. Na outra lista, escrevemos undefined no terceiro lugar. Agora a função roda quatro vezes e mostra também o undefined. -->

Como o JavaScript guarda os elementos de arrays em propriedades comuns de objetos, evite percorrer arrays com laços [`for...in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in). Além dos elementos, eles listam todas as outras propriedades enumeráveis.

<a name="array_methods"></a>
### Métodos de array

O objeto [`Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array) oferece os métodos a seguir.

O método [`concat()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/concat) junta dois ou mais arrays e devolve um novo array.

```js
let myArray = ["1", "2", "3"];
myArray = myArray.concat("a", "b", "c");
// myArray is now ["1", "2", "3", "a", "b", "c"]
```

<!-- fala: Começamos com as strings um, dois e três. O concat acrescenta as letras a, b e c. Guardamos o novo array de seis elementos na mesma variável. -->

O método [`join()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/join) reúne todos os elementos de um array em uma string.

```js
const myArray = ["Wind", "Rain", "Fire"];
const list = myArray.join(" - "); // list is "Wind - Rain - Fire"
```

<!-- fala: O separador é um hífen com um espaço de cada lado. O resultado é uma única string com as palavras Wind, Rain e Fire separadas por esses hífens. -->

O método [`push()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/push) acrescenta um ou mais elementos ao fim do array e devolve o novo valor de `length`.

```js
const myArray = ["1", "2"];
myArray.push("3"); // myArray is now ["1", "2", "3"]
```

<!-- fala: O array já contém as strings um e dois. O push coloca três no fim e devolve o novo comprimento, três. -->

O método [`pop()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/pop) tira o último elemento do array e devolve esse elemento.

```js
const myArray = ["1", "2", "3"];
const last = myArray.pop();
// myArray is now ["1", "2"], last = "3"
```

<!-- fala: O pop guarda na variável last a string três, que estava no fim. No array, sobram um e dois. -->

O método [`shift()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/shift) tira o primeiro elemento do array e devolve esse elemento.

```js
const myArray = ["1", "2", "3"];
const first = myArray.shift();
// myArray is now ["2", "3"], first is "1"
```

<!-- fala: Desta vez, sai a string um. Ela fica na variável first, e no array sobram dois e três. -->

O método [`unshift()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/unshift) acrescenta um ou mais elementos no início do array e devolve o novo comprimento.

```js
const myArray = ["1", "2", "3"];
myArray.unshift("4", "5");
// myArray becomes ["4", "5", "1", "2", "3"]
```

<!-- fala: Colocamos quatro e cinco antes dos três itens que já estavam lá. O resultado começa com quatro e cinco, depois vêm um, dois e três. -->

O método [`slice()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/slice) extrai um trecho do array e o devolve em um novo array.

```js
let myArray = ["a", "b", "c", "d", "e"];
myArray = myArray.slice(1, 4); // [ "b", "c", "d"]
// starts at index 1 and extracts all elements
// until index 3
```

<!-- fala: Na lista de letras de a até e, o recorte começa no índice um e termina antes do quatro. Ficam as letras b, c e d. -->

O método [`at()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/at) devolve o elemento do índice informado ou `undefined` se o índice estiver fora dos limites do array. Ele é especialmente útil para usar índices negativos e contar do fim para o começo.

```js
const myArray = ["a", "b", "c", "d", "e"];
myArray.at(-2); // "d", the second-last element of myArray
```

<!-- fala: Com menos dois, contamos duas posições a partir do fim. O penúltimo elemento é a letra d. -->

O método [`splice()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/splice) remove elementos de um array e, se você quiser, coloca outros no lugar. Ele devolve os itens que removeu.

```js
const myArray = ["1", "2", "3", "4", "5"];
myArray.splice(1, 3, "a", "b", "c", "d");
// myArray is now ["1", "a", "b", "c", "d", "5"]
// This code started at index one (or where the "2" was),
// removed 3 elements there, and then inserted all consecutive
// elements in its place.
```

<!-- fala: O splice começa pelo índice um. Remove as strings dois, três e quatro e põe no lugar as letras a, b, c e d. Nas pontas, continuam o um e o cinco. -->

O método [`reverse()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reverse) inverte a ordem dos elementos no próprio array. O primeiro passa a ser o último e o último passa a ser o primeiro. O método devolve uma referência ao array.

```js
const myArray = ["1", "2", "3"];
myArray.reverse();
// transposes the array so that myArray = ["3", "2", "1"]
```

<!-- fala: Antes do reverse, a ordem era um, dois e três. Depois da chamada, o mesmo array contém três, dois e um. -->

O método [`flat()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/flat) devolve um novo array. Ele incorpora os elementos dos arrays internos de forma recursiva, até a profundidade indicada.

```js
let myArray = [1, 2, [3, 4]];
myArray = myArray.flat();
// myArray is now [1, 2, 3, 4], since the [3, 4] subarray is flattened
```

<!-- fala: No começo temos o um, o dois e um array com três e quatro dentro. O flat desfaz esse nível de aninhamento. Agora os quatro números estão lado a lado. -->

O método [`sort()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort) ordena os elementos no próprio array e devolve uma referência a ele.

```js
const myArray = ["Wind", "Rain", "Fire"];
myArray.sort();
// sorts the array so that myArray = ["Fire", "Rain", "Wind"]
```

<!-- fala: Nesse conjunto de palavras, a ordem padrão coloca Fire primeiro, Rain em seguida e Wind no fim. -->

Você também pode passar uma função de callback a `sort()` para definir como comparar os elementos. O callback recebe dois valores do array como argumentos, compara os dois e devolve um número positivo, um número negativo ou zero para indicar em que ordem eles devem ficar. No próximo exemplo, a última letra de cada string determina a ordem do array.

```js
const sortFn = (a, b) => {
  if (a[a.length - 1] < b[b.length - 1]) {
    return -1; // Negative number => a < b, a comes before b
  } else if (a[a.length - 1] > b[b.length - 1]) {
    return 1; // Positive number => a > b, a comes after b
  }
  return 0; // Zero => a = b, a and b keep their original order
};
myArray.sort(sortFn);
// sorts the array so that myArray = ["Wind","Fire","Rain"]
```

<!-- fala: A função pega o último caractere de cada palavra usando o comprimento menos um. Wind termina em d, Fire em e e Rain em n. Ao comparar essas letras, Wind passa para o início. -->

- Se `a` vier antes de `b` pelo critério de ordenação, retorne `-1` ou qualquer número negativo.
- Se `a` vier depois de `b`, retorne `1` ou qualquer número positivo.
- Se `a` e `b` forem equivalentes, retorne `0`.

O método [`indexOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/indexOf) procura `searchElement` no array e devolve o índice da primeira ocorrência.

```js
const a = ["a", "b", "a", "b", "a"];
console.log(a.indexOf("b")); // 1

// Now try again, starting from after the last match
console.log(a.indexOf("b", 2)); // 3
console.log(a.indexOf("z")); // -1, because 'z' was not found
```

<!-- fala: A primeira letra b está no índice um. Se começarmos a busca no dois, encontramos outro b no três. A busca por z devolve menos um porque a letra não aparece na lista. -->

O método [`lastIndexOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/lastIndexOf) funciona como `indexOf`, mas começa no fim e percorre o array de trás para a frente.

```js
const a = ["a", "b", "c", "d", "a", "b"];
console.log(a.lastIndexOf("b")); // 5

// Now try again, starting from before the last match
console.log(a.lastIndexOf("b", 4)); // 1
console.log(a.lastIndexOf("z")); // -1
```

<!-- fala: De trás para a frente, o primeiro b aparece no índice cinco. Começando no quatro, o método chega ao b do índice um. Para z, o resultado continua sendo menos um. -->

O método [`forEach()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach) executa `callback` para cada item do array e devolve `undefined`.

```js
const a = ["a", "b", "c"];
a.forEach((element) => {
  console.log(element);
});
// Logs:
// a
// b
// c
```

<!-- fala: O callback escreve no console a letra que recebeu. Primeiro a, depois b e por último c. -->

O `forEach` e outros métodos que recebem um callback e que vamos ver a seguir são chamados de _métodos iterativos_, pois percorrem o array de alguma forma. Cada um deles aceita um segundo argumento opcional chamado `thisArg`. Se você o passar, ele se torna o valor da palavra-chave `this` no corpo da função de callback. Se o omitir, vale a regra das funções chamadas sem o contexto explícito de um objeto. Em uma função [fora do modo estrito](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode), `this` aponta para o objeto global ([`window`](https://developer.mozilla.org/en-US/docs/Web/API/Window), [`globalThis`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/globalThis) etc.). Em modo estrito, vale `undefined`.

> **Observação.** O método `sort()` que vimos antes não entra na categoria dos métodos iterativos. Ele usa o callback apenas para comparar valores e pode chamá-lo em uma ordem que não acompanha a posição dos elementos. O `sort()` também não aceita o parâmetro `thisArg`.

O método [`map()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map) cria e devolve um novo array com os valores que `callback` retorna ao ser executado para cada item.

```js
const a1 = ["a", "b", "c"];
const a2 = a1.map((item) => item.toUpperCase());
console.log(a2); // ['A', 'B', 'C']
```

<!-- fala: Cada letra minúscula passa por uma função que a converte em maiúscula. O novo array contém A, B e C em maiúsculas. -->

O método [`flatMap()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/flatMap) faz o equivalente a um `map()` seguido de um `flat()` com profundidade 1.

```js
const a1 = ["a", "b", "c"];
const a2 = a1.flatMap((item) => [item.toUpperCase(), item.toLowerCase()]);
console.log(a2); // ['A', 'a', 'B', 'b', 'C', 'c']
```

<!-- fala: Para cada letra, o callback cria um par com a versão maiúscula e a minúscula. O flatMap reúne os três pares em um array só, com seis letras. -->

O método [`filter()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter) devolve um novo array com os itens para os quais `callback` devolveu `true`.

```js
const a1 = ["a", 10, "b", 20, "c", 30];
const a2 = a1.filter((item) => typeof item === "number");
console.log(a2); // [10, 20, 30]
```

<!-- fala: Misturamos letras e números e testamos o tipo de cada item. Só passam pelo filtro os números dez, vinte e trinta. -->

O método [`find()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/find) devolve o primeiro item para o qual `callback` devolveu `true`.

```js
const a1 = ["a", 10, "b", 20, "c", 30];
const i = a1.find((item) => typeof item === "number");
console.log(i); // 10
```

<!-- fala: Com o mesmo teste de tipo, o find para assim que encontra o primeiro número. É o dez. -->

O método [`findLast()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/findLast) devolve o último item para o qual `callback` devolveu `true`.

```js
const a1 = ["a", 10, "b", 20, "c", 30];
const i = a1.findLast((item) => typeof item === "number");
console.log(i); // 30
```

<!-- fala: O findLast procura a partir do fim. Na mesma lista, o número que ele encontra é trinta. -->

O método [`findIndex()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/findIndex) devolve o índice do primeiro item para o qual `callback` devolveu `true`.

```js
const a1 = ["a", 10, "b", 20, "c", 30];
const i = a1.findIndex((item) => typeof item === "number");
console.log(i); // 1
```

<!-- fala: O primeiro número é dez. Agora queremos saber onde ele está. O findIndex devolve um, o índice do segundo elemento. -->

O método [`findLastIndex()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/findLastIndex) devolve o índice do último item para o qual `callback` devolveu `true`.

```js
const a1 = ["a", 10, "b", 20, "c", 30];
const i = a1.findLastIndex((item) => typeof item === "number");
console.log(i); // 5
```

<!-- fala: O último número é trinta e ocupa a sexta posição. Como a contagem começa em zero, o índice devolvido é cinco. -->

O método [`every()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/every) devolve `true` se `callback` devolver `true` para todos os itens do array.

```js
function isNumber(value) {
  return typeof value === "number";
}
const a1 = [1, 2, 3];
console.log(a1.every(isNumber)); // true
const a2 = [1, "2", 3];
console.log(a2.every(isNumber)); // false
```

<!-- fala: Na primeira lista, um, dois e três são números, então o teste passa. Na segunda, o dois está entre aspas. Como é uma string, o every devolve falso. -->

O método [`some()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/some) devolve `true` se `callback` devolver `true` para pelo menos um item do array.

```js
function isNumber(value) {
  return typeof value === "number";
}
const a1 = [1, 2, 3];
console.log(a1.some(isNumber)); // true
const a2 = [1, "2", 3];
console.log(a2.some(isNumber)); // true
const a3 = ["1", "2", "3"];
console.log(a3.some(isNumber)); // false
```

<!-- fala: Tanto a lista de números quanto a lista mista passam no teste. Basta um número. Só a terceira lista falha, porque todos os dígitos estão em strings. -->

O método [`reduce()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce) aplica `callback(accumulator, currentValue, currentIndex, array)` a cada valor do array para reduzir a lista de itens a um único valor. A função `reduce` devolve o último resultado de `callback`.

Se você informar `initialValue`, a primeira chamada de `callback` recebe `initialValue` no primeiro parâmetro e o valor do primeiro item do array no segundo.

Se você _não_ informar `initialValue`, os dois primeiros parâmetros de `callback` recebem o primeiro e o segundo elementos do array. Em _cada_ chamada seguinte, o primeiro parâmetro recebe o resultado da chamada anterior de `callback` e o segundo recebe o próximo valor do array.

Se `callback` precisar do índice do item que está processando ou do array inteiro, pode recebê-los pelos parâmetros opcionais.

```js
const a = [10, 20, 30];
const total = a.reduce(
  (accumulator, currentValue) => accumulator + currentValue,
  0,
);
console.log(total); // 60
```

<!-- fala: O acumulador começa em zero. Somamos dez e chegamos a dez. Somamos vinte e chegamos a trinta. Com os últimos trinta, o total devolvido por reduce é sessenta. -->

O método [`reduceRight()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduceRight) funciona como `reduce()`, mas começa pelo último elemento.

De todos os métodos iterativos de array, `reduce` e `reduceRight` costumam ser os menos intuitivos. Use-os em algoritmos que combinam dois valores de forma recursiva até reduzir uma sequência a um único valor.

<a name="array_transformations"></a>
## Transformações de arrays

Você pode converter arrays em outras estruturas de dados e fazer o caminho de volta.

<a name="grouping_the_elements_of_an_array"></a>
### Como agrupar os elementos de um array

Com o método [`Object.groupBy()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/groupBy), você pode agrupar os elementos de um array. Para isso, use uma função de teste que devolva uma string com o grupo do elemento atual.

Aqui temos um array de estoque com objetos que representam alimentos. Cada um tem um nome (`name`) e um tipo (`type`).

```js
const inventory = [
  { name: "asparagus", type: "vegetables" },
  { name: "bananas", type: "fruit" },
  { name: "goat", type: "meat" },
  { name: "cherries", type: "fruit" },
  { name: "fish", type: "meat" },
];
```

<!-- fala: O estoque tem cinco alimentos. Aspargos são vegetais, bananas e cerejas são frutas, e carne de cabra e peixe estão na categoria de carnes. -->

Para usar `Object.groupBy()`, passe uma função de callback que recebe o elemento atual e pode usar também o índice atual. Ela devolve uma string que identifica o grupo do elemento. Se precisar consultar o array inteiro, você pode acessá-lo pela variável que o contém.

O código a seguir usa uma arrow function para devolver o `type` de cada elemento. A [desestruturação de objetos nos argumentos da função](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring#unpacking_properties_from_objects_passed_as_a_function_parameter) extrai `type` do objeto recebido. O resultado é um objeto com uma propriedade para cada string distinta que o callback devolveu. Cada propriedade recebe um array com os elementos daquele grupo.

```js
const result = Object.groupBy(inventory, ({ type }) => type);
console.log(result);
// Logs
// {
//   vegetables: [{ name: 'asparagus', type: 'vegetables' }],
//   fruit: [
//     { name: 'bananas', type: 'fruit' },
//     { name: 'cherries', type: 'fruit' }
//   ],
//   meat: [
//     { name: 'goat', type: 'meat' },
//     { name: 'fish', type: 'meat' }
//   ]
// }
```

<!-- fala: O callback devolve o tipo do alimento. O resultado tem três propriedades, vegetables, fruit e meat. Na de frutas, por exemplo, aparece um array com os objetos das bananas e das cerejas. -->

Observe que o objeto devolvido faz referência aos _mesmos_ elementos do array original. Eles não são [cópias profundas](https://developer.mozilla.org/en-US/docs/Glossary/Deep_copy). Se você alterar a estrutura interna desses elementos, a mudança vai aparecer tanto no array original quanto no objeto devolvido.

Às vezes uma string não serve como chave. Por exemplo, as informações que definem o grupo podem estar associadas a um objeto sujeito a mudanças. Nesse caso, você pode usar [`Map.groupBy()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/groupBy). Ele se parece muito com `Object.groupBy()`, mas agrupa os elementos em um [`Map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map), que aceita qualquer valor como chave, seja um [objeto](https://developer.mozilla.org/en-US/docs/Glossary/Object) ou um [valor primitivo](https://developer.mozilla.org/en-US/docs/Glossary/Primitive).

<a name="sparse_arrays"></a>
## Arrays esparsos

Um array pode ter posições vazias. Há uma diferença entre deixar uma posição vazia e preenchê-la com o valor `undefined`. Veja algumas maneiras de criar essas posições vazias.

```js
// Array constructor:
const a = Array(5); // [ <5 empty items> ]

// Consecutive commas in array literal:
const b = [1, 2, , , 5]; // [ 1, 2, <2 empty items>, 5 ]

// Directly setting a slot with index greater than array.length:
const c = [1, 2];
c[4] = 5; // [ 1, 2, <2 empty items>, 5 ]

// Elongating an array by directly setting .length:
const d = [1, 2];
d.length = 5; // [ 1, 2, <3 empty items> ]

// Deleting an element:
const e = [1, 2, 3, 4, 5];
delete e[2]; // [ 1, 2, <1 empty item>, 4, 5 ]
```

<!-- fala: Há cinco caminhos no exemplo. Criar um array só com o comprimento, deixar espaços entre vírgulas, pular índices ao fazer uma atribuição, aumentar o comprimento ou apagar um elemento com delete. Nesse último caso, os elementos seguintes continuam nos mesmos índices. -->

Em algumas operações, as posições vazias se comportam como se contivessem `undefined`.

```js
const arr = [1, 2, , , 5]; // Create a sparse array

// Indexed access
console.log(arr[2]); // undefined

// For...of
for (const i of arr) {
  console.log(i);
}
// Logs: 1 2 undefined undefined 5

// Spreading
const another = [...arr]; // "another" is [ 1, 2, undefined, undefined, 5 ]
```

<!-- fala: A lista tem um, dois, duas posições vazias e cinco. Tanto o acesso pelo índice quanto o laço for of devolvem undefined para essas posições. Ao copiar a lista com spread, os dois undefined viram valores explícitos. -->

Já outras operações, em especial os métodos iterativos de array, pulam as posições vazias.

```js
const mapped = arr.map((i) => i + 1); // [ 2, 3, <2 empty items>, 6 ]
arr.forEach((i) => console.log(i)); // 1 2 5
const filtered = arr.filter(() => true); // [ 1, 2, 5 ]
const hasFalsy = arr.some((k) => !k); // false

// Property enumeration
const keys = Object.keys(arr); // [ '0', '1', '4' ]
for (const key in arr) {
  console.log(key);
}
// Logs: '0' '1' '4'
// Spreading into an object uses property enumeration, not the array's iterator
const objectSpread = { ...arr }; // { '0': 1, '1': 2, '4': 5 }
```

<!-- fala: O map soma um a cada número e preserva os dois espaços vazios. O forEach e o filter visitam só um, dois e cinco. O some não encontra valor falsy. Ao enumerar as propriedades, inclusive com spread em um objeto, só aparecem as chaves zero, um e quatro. -->

Para conferir como cada método lida com arrays esparsos, consulte a lista completa na [referência de `Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array#array_methods_and_empty_slots).

<a name="multi-dimensional_arrays"></a>
## Arrays multidimensionais

Arrays podem ficar dentro de outros arrays. Em outras palavras, um elemento de um array pode ser outro array. Essa característica do JavaScript permite criar arrays multidimensionais.

O código a seguir cria um array de duas dimensões.

```js
const a = new Array(4);
for (let i = 0; i < 4; i++) {
  a[i] = new Array(4);
  for (let j = 0; j < 4; j++) {
    a[i][j] = `[${i}, ${j}]`;
  }
}
```

<!-- fala: O laço externo monta quatro linhas. Em cada linha, o laço interno preenche quatro colunas. O texto de cada célula mostra o número da linha e o da coluna. -->

O array que acabamos de criar tem as linhas a seguir.

```plain
Row 0: [0, 0] [0, 1] [0, 2] [0, 3]
Row 1: [1, 0] [1, 1] [1, 2] [1, 3]
Row 2: [2, 0] [2, 1] [2, 2] [2, 3]
Row 3: [3, 0] [3, 1] [3, 2] [3, 3]
```

<!-- fala: Na primeira linha, os pares vão de zero, zero até zero, três. Na segunda, o primeiro número passa a ser um. A mesma lógica segue até a última célula, três, três. -->

<a name="using_arrays_to_store_other_properties"></a>
## Como usar arrays para guardar outras propriedades

Assim como outros objetos, arrays também podem guardar informações relacionadas em propriedades.

```js
const arr = [1, 2, 3];
arr.property = "value";
console.log(arr.property); // "value"
```

<!-- fala: O array já tem os números um, dois e três. Acrescentamos uma propriedade chamada property e, ao consultá-la, o console mostra a string value. -->

Por exemplo, quando um array é o resultado de uma correspondência entre uma expressão regular e uma string, suas propriedades e seus elementos trazem informações sobre o que foi encontrado. Os métodos [`RegExp.prototype.exec()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/exec), [`String.prototype.match()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/match) e [`String.prototype.split()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/split) podem devolver arrays. Para saber como usar arrays com expressões regulares, consulte [Expressões regulares](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions).

<a name="working_with_array-like_objects"></a>
## Como trabalhar com objetos semelhantes a arrays

Alguns objetos do JavaScript, como uma [`NodeList`](https://developer.mozilla.org/en-US/docs/Web/API/NodeList), a coleção de elementos que [`document.getElementsByTagName()`](https://developer.mozilla.org/en-US/docs/Web/API/Document/getElementsByTagName) devolve ou o objeto [`arguments`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/arguments) disponível no corpo de uma função, parecem arrays e se comportam como eles à primeira vista. Mas não têm todos os seus métodos. O objeto `arguments` tem um atributo [`length`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/arguments/length), por exemplo, mas não implementa métodos de array como [`forEach()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach).

Não dá para chamar os métodos de array diretamente em objetos semelhantes a arrays que não os implementam.

```js
function printArguments() {
  arguments.forEach((item) => {
    console.log(item);
  }); // TypeError: arguments.forEach is not a function
}
```

<!-- fala: A função printArguments tenta chamar forEach diretamente em arguments. Como o objeto não tem esse método, ao executar a função você recebe um TypeError. -->

Mas você pode chamá-los indiretamente com [`Function.prototype.call()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/call).

```js
function printArguments() {
  Array.prototype.forEach.call(arguments, (item) => {
    console.log(item);
  });
}
```

<!-- fala: Usamos o forEach do protótipo de Array. Com call, indicamos que o método deve percorrer arguments. A função agora consegue imprimir os argumentos recebidos, um por vez. -->

Os métodos do protótipo de `Array` também funcionam com strings, que oferecem acesso sequencial aos caracteres de um jeito parecido com o dos arrays.

```js
Array.prototype.forEach.call("a string", (chr) => {
  console.log(chr);
});
```

<!-- fala: Passamos a string a string para o mesmo forEach por meio de call. No console, cada caractere aparece em uma linha, inclusive o espaço entre as palavras. -->
