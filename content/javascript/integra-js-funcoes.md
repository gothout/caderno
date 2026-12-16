Funções estão entre os componentes fundamentais de JavaScript. Uma função reúne instruções que calculam um valor, realizam uma tarefa ou fazem as duas coisas. Em algumas linguagens, o termo “procedimento” designa o caso em que se executa uma tarefa. Uma função pode receber zero ou mais argumentos e devolver um valor a quem a chamou.

Para conhecer os detalhes, consulte também o [capítulo completo de referência sobre funções em JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions).

<a name="defining_functions"></a>
## Como definir funções

<a name="function_declarations"></a>
### Declarações de função

Uma **declaração de função** começa com a palavra-chave [`function`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function). Em seguida, vêm os seguintes elementos.

- O nome da função.
- A lista de parâmetros entre parênteses, com vírgulas separando os parâmetros.
- As instruções JavaScript que definem a função, entre chaves, na forma `{ /* … */ }`.

O código a seguir, por exemplo, define uma função chamada `square`.

```js
function square(number) {
  return number * number;
}
```

<!-- fala: Depois da palavra function, escrevemos o nome square, que significa quadrado. Entre parênteses vai o parâmetro number. O corpo traz uma única linha. Return devolve number vezes number. -->

A função `square` recebe um parâmetro chamado `number`. Sua única instrução manda devolver o parâmetro da função, ou seja, `number`, multiplicado por ele mesmo. A instrução [`return`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/return) especifica o valor devolvido pela função, neste caso `number * number`.

Em essência, a passagem dos argumentos às funções acontece **por valor**. Se o código no corpo da função atribuir um valor inteiramente novo a um parâmetro recebido, **a reatribuição fica restrita à função**. Ela não se reflete no escopo global nem no código que fez a chamada.

Quando você passa um objeto como parâmetro e a função altera as propriedades desse objeto, a alteração é visível fora da função. Veja um exemplo.

```js
function myFunc(theObject) {
  theObject.make = "Toyota";
}

const myCar = {
  make: "Honda",
  model: "Accord",
  year: 1998,
};

console.log(myCar.make); // "Honda"
myFunc(myCar);
console.log(myCar.make); // "Toyota"
```

<!-- fala: O objeto my Car identifica um Honda Accord de mil novecentos e noventa e oito. Antes da chamada, o console mostra Honda. Passamos o objeto para my Func, que altera sua propriedade make para Toyota. Quando voltamos a consultar a marca fora da função, vemos Toyota. -->

Quando você passa um array como parâmetro e a função altera algum de seus valores, a mudança também é visível fora da função.

```js
function myFunc(theArr) {
  theArr[0] = 30;
}

const arr = [45];

console.log(arr[0]); // 45
myFunc(arr);
console.log(arr[0]); // 30
```

<!-- fala: O array começa com um único valor, quarenta e cinco. A função recebe esse array e substitui o conteúdo do índice zero por trinta. A consulta ao primeiro item mostra quarenta e cinco antes da chamada e trinta depois dela. -->

Podemos aninhar declarações e expressões de função. Isso forma uma _cadeia de escopos_. Veja um exemplo.

```js
function addSquares(a, b) {
  function square(x) {
    return x * x;
  }
  return square(a) + square(b);
}
```

<!-- fala: A função add Squares recebe a e b. Dentro dela, definimos a função square, que multiplica um valor por ele mesmo. Para obter a soma dos quadrados, chamamos square com a, depois com b, e somamos os dois resultados. -->

Consulte [Escopos de função e closures](#function_scopes_and_closures) para saber mais.

<a name="function_expressions"></a>
### Expressões de função

Outra opção é criar a função com uma [expressão de função](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/function).

Uma função criada assim pode ser **anônima**, ou seja, o nome é opcional. Poderíamos definir `square` desta forma.

```js
const square = function (number) {
  return number * number;
};

console.log(square(4)); // 16
```

<!-- fala: Guardamos uma função sem nome na constante square. Ela devolve o quadrado do número recebido. Ao chamar square com quatro, o console exibe dezesseis. -->

Se quiser, você _pode_ dar um nome à função dentro da expressão. Esse nome permite que ela faça referência a si mesma. Também facilita identificá-la nos registros da pilha de chamadas, ou _stack traces_, do depurador.

```js
const factorial = function fac(n) {
  return n < 2 ? 1 : n * fac(n - 1);
};

console.log(factorial(3)); // 6
```

<!-- fala: Guardamos na constante factorial uma função chamada fac. Se o argumento for menor que dois, ela devolve um. Caso contrário, multiplica o argumento pelo resultado de chamar fac com uma unidade a menos. Para três, o cálculo é três vezes dois vezes um, e o console mostra seis. -->

Expressões de função são convenientes quando você passa uma função como argumento para outra. O exemplo a seguir define `map`, que deve receber uma função como primeiro argumento e um array como segundo. Na chamada de `map`, passamos uma função definida por meio de uma expressão.

```js
function map(f, a) {
  const result = new Array(a.length);
  for (let i = 0; i < a.length; i++) {
    result[i] = f(a[i]);
  }
  return result;
}

const numbers = [0, 1, 2, 5, 10];
const cubedNumbers = map(function (x) {
  return x * x * x;
}, numbers);
console.log(cubedNumbers); // [0, 1, 8, 125, 1000]
```

<!-- fala: A função map cria um array de saída do mesmo comprimento que o de entrada. Para cada índice, aplica a função recebida ao valor original e guarda o resultado na posição correspondente. A função anônima que passamos calcula o cubo de cada número. Com zero, um, dois, cinco e dez, obtemos zero, um, oito, cento e vinte e cinco e mil. -->

Em JavaScript, você pode fazer a definição de uma função depender de uma condição. No exemplo abaixo, `myFunc` só recebe a função se `num` for igual a `0`.

```js
let myFunc;
if (num === 0) {
  myFunc = function (theObject) {
    theObject.make = "Toyota";
  };
}
```

<!-- fala: Declaramos my Func com let. Se num for estritamente igual a zero, atribuímos à variável uma função que recebe um objeto e altera a marca dele para Toyota. Caso contrário, a variável continua com valor undefined. -->

Além das formas que acabamos de estudar, você pode usar o construtor [`Function`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function) para criar funções a partir de uma string durante a execução, de maneira semelhante a [`eval()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval).

Um **método** é uma função que corresponde a uma propriedade de um objeto. Saiba mais sobre objetos e métodos em [Como trabalhar com objetos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects).

<a name="calling_functions"></a>
## Como chamar funções

Ao _definir_ uma função, você especifica o que fazer no momento da chamada. A definição por si só não _executa_ essas ações.

É ao **chamar** a função que as ações definidas são realizadas com os parâmetros indicados. Depois de definir `square`, por exemplo, você pode chamá-la assim.

```js
square(5);
```

<!-- fala: Escrevemos o nome square e colocamos o número cinco entre parênteses para fazer a chamada. -->

A instrução acima chama a função passando `5` como argumento. A função executa suas instruções e devolve o valor `25`.

A função precisa estar _no escopo_ no momento da chamada. Como a declaração pode passar por [hoisting](#function_hoisting), ela pode aparecer abaixo da chamada no mesmo escopo. Declarações de função no nível superior têm escopo global em um script e escopo de módulo em um módulo. O escopo de uma função também pode se limitar a outra função ou, em strict mode, a um bloco.

Os argumentos de uma função podem ir além de strings e números. É possível passar objetos inteiros. A função `showProps()`, definida em [Como trabalhar com objetos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects#enumerating_properties), é um exemplo que recebe um objeto como argumento.

Uma função pode chamar a si mesma. Veja como calcular fatoriais de maneira recursiva.

```js
function factorial(n) {
  if (n === 0 || n === 1) {
    return 1;
  }
  return n * factorial(n - 1);
}
```

<!-- fala: A função factorial recebe um número n. Se n for zero ou um, o resultado é um. Para os demais inteiros positivos, ela devolve n multiplicado pelo fatorial de n menos um. -->

Com essa função, você pode calcular os fatoriais de `1` a `5` da seguinte forma.

```js
console.log(factorial(1)); // 1
console.log(factorial(2)); // 2
console.log(factorial(3)); // 6
console.log(factorial(4)); // 24
console.log(factorial(5)); // 120
```

<!-- fala: O fatorial de um é um. O de dois é dois. Para três, o resultado é seis. Para quatro, vinte e quatro. E o fatorial de cinco é cento e vinte. -->

Existem outras maneiras de chamar funções. É comum precisar fazer uma chamada de forma dinâmica, trabalhar com uma quantidade variável de argumentos ou definir como contexto da chamada um objeto específico que só será conhecido durante a execução.

As _próprias funções são objetos_. E esses objetos, por sua vez, têm métodos. Veja a referência do objeto [`Function`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function). Os métodos [`call()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/call) e [`apply()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/apply) permitem fazer esse tipo de chamada.

<a name="function_hoisting"></a>
### Hoisting de funções

Considere o seguinte exemplo.

```js
console.log(square(5)); // 25

function square(n) {
  return n * n;
}
```

<!-- fala: O console chama square com cinco antes mesmo de aparecer a declaração de square no texto do programa. A função multiplica n por ele mesmo e o resultado exibido é vinte e cinco. -->

Mesmo com a chamada a `square()` antes da declaração, o código roda sem erros. Isso acontece porque o interpretador de JavaScript leva em conta a declaração inteira da função desde o início do escopo atual. Esse efeito é o _hoisting_. O código acima equivale ao seguinte.

```js
// All function declarations are effectively at the top of the scope
function square(n) {
  return n * n;
}

console.log(square(5)); // 25
```

<!-- fala: Agora a declaração da função square aparece no início do escopo e a chamada vem abaixo. O comportamento é o mesmo e o console volta a mostrar vinte e cinco. -->

O hoisting da função inteira se aplica às _declarações_ de função. As _expressões_ de função seguem outra regra. O código a seguir vai falhar.

```js
console.log(square(5)); // ReferenceError: Cannot access 'square' before initialization
const square = function (n) {
  return n * n;
};
```

<!-- fala: Tentamos chamar square com cinco antes que a constante square receba a expressão de função. O resultado é um erro de referência, pois a constante ainda não foi inicializada. -->

<a name="recursion"></a>
### Recursão

Uma função pode fazer referência a si mesma e chamar a si própria. Para isso, pode usar o nome que aparece na expressão ou declaração de função ou qualquer variável no escopo que aponte para o objeto da função. Considere esta definição.

```js
const foo = function bar() {
  // statements go here
};
```

<!-- fala: A constante foo recebe uma expressão de função com o nome bar. As instruções da função ficam entre as chaves. -->

Dentro do corpo, a própria função pode ser identificada como `bar` ou como `foo` e chamada por meio de `bar()` ou `foo()`.

Uma função que chama a si mesma recebe o nome de _função recursiva_. Em alguns aspectos, a recursão lembra um laço. Tanto um laço quanto uma função recursiva executam o mesmo código várias vezes. Os dois precisam de uma condição de parada para evitar um laço infinito ou, neste caso, uma recursão infinita.

Considere o seguinte laço.

```js
let x = 0;
// "x < 10" is the loop condition
while (x < 10) {
  // do stuff
  x++;
}
```

<!-- fala: A variável x começa em zero. Enquanto x for menor que dez, o programa realiza o trabalho de uma iteração e aumenta x em um. -->

Podemos convertê-lo em uma declaração de função recursiva seguida de uma chamada.

```js
function loop(x) {
  // "x >= 10" is the exit condition (equivalent to "!(x < 10)")
  if (x >= 10) {
    return;
  }
  // do stuff
  loop(x + 1); // the recursive call
}
loop(0);
```

<!-- fala: A função loop recebe x e encerra a chamada quando x é maior ou igual a dez. Essa é a negação da condição usada no laço anterior. Nos outros casos, executa a tarefa e chama loop com x mais um. A primeira chamada passa zero. -->

Alguns algoritmos são mais difíceis de escrever como laços iterativos. Por exemplo, percorrer todos os nós de uma estrutura em árvore, como o [DOM](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model), fica mais simples com recursão.

```js
function walkTree(node) {
  if (node === null) {
    return;
  }
  // do something with node
  for (const child of node.childNodes) {
    walkTree(child);
  }
}
```

<!-- fala: A função walk Tree recebe um nó. Se o valor for nulo, ela encerra a chamada. Caso contrário, faz o trabalho desejado sobre esse nó e percorre seus nós filhos com um for of. Para cada filho, chama walk Tree novamente. -->

A cada execução, `loop` faz no máximo uma chamada recursiva. Já `walkTree` faz uma chamada recursiva para cada nó filho.

É possível converter qualquer algoritmo recursivo em outro sem recursão, mas a lógica costuma ficar bem mais complexa e pode exigir uma pilha explícita.

Na verdade, a própria recursão já usa uma pilha, a pilha de chamadas de função. Veja como ela se comporta no exemplo abaixo.

```js
function foo(i) {
  if (i < 0) {
    return;
  }
  console.log(`begin: ${i}`);
  foo(i - 1);
  console.log(`end: ${i}`);
}
foo(3);

// Logs:
// begin: 3
// begin: 2
// begin: 1
// begin: 0
// end: 0
// end: 1
// end: 2
// end: 3
```

<!-- fala: Chamamos foo com três. Se o valor for negativo, a função termina. Caso contrário, ela mostra a palavra begin e o valor atual, chama foo com uma unidade a menos e, na volta, mostra end e o mesmo valor. Os inícios aparecem na ordem três, dois, um e zero. Depois os finais aparecem na ordem inversa, zero, um, dois e três. -->

<a name="immediately_invoked_function_expressions_iife"></a>
### Expressões de função invocadas imediatamente (IIFE)

Uma [Immediately Invoked Function Expression (IIFE)](https://developer.mozilla.org/en-US/docs/Glossary/IIFE) é um padrão de código em que uma função definida como expressão é chamada imediatamente. Veja a estrutura.

```js
(function () {
  // Do something
})();

const value = (function () {
  // Do something
  return someValue;
})();
```

<!-- fala: No primeiro caso, envolvemos uma função anônima em parênteses e, logo depois, usamos outro par de parênteses para executá-la. No segundo, a função devolve um valor, que fica guardado na constante value. -->

A função é chamada na hora, sem que seja necessário guardá-la em uma variável. O efeito é quase o mesmo de escrever diretamente as instruções do corpo da função, com algumas vantagens próprias.

- Ela cria um [escopo](#function_scopes_and_closures) adicional para as variáveis. Assim, fica mais fácil mantê-las restritas ao local onde são úteis.
- O conjunto passa a ser uma _expressão_ em vez de uma sequência de _instruções_. Com isso, você pode usar uma lógica de cálculo complexa ao inicializar variáveis.

Para saber mais, leia o verbete [IIFE](https://developer.mozilla.org/en-US/docs/Glossary/IIFE) do glossário.

<a name="function_scopes_and_closures"></a>
## Escopos de função e closures

As funções estabelecem um [escopo](https://developer.mozilla.org/en-US/docs/Glossary/Scope) para as variáveis. Isso quer dizer que as variáveis definidas dentro de uma função ficam inacessíveis para quem está fora dela. O escopo da função herda o acesso aos escopos externos. Por exemplo, uma função definida no escopo global tem acesso a todas as variáveis globais. Uma função definida dentro de outra também pode acessar todas as variáveis da função que a contém, além das demais variáveis às quais essa função externa tem acesso. No sentido inverso, a função externa e os outros escopos que a contêm ficam sem acesso às variáveis e funções definidas no interior da função mais interna. Isso dá às variáveis da função interna uma forma de encapsulamento.

```js
// The following variables are defined in the global scope
const num1 = 20;
const num2 = 3;
const name = "Chamakh";

// This function is defined in the global scope
function multiply() {
  return num1 * num2;
}

console.log(multiply()); // 60

// A nested function example
function getScore() {
  const num1 = 2;
  const num2 = 3;

  function add() {
    return `${name} scored ${num1 + num2}`;
  }

  return add();
}

console.log(getScore()); // "Chamakh scored 5"
```

<!-- fala: No escopo global, num um vale vinte, num dois vale três, e o nome Chamakh. A função multiply usa os números globais e devolve sessenta. Já get Score declara suas próprias variáveis com os mesmos nomes, valendo dois e três. Dentro dela, add soma esses dois números e usa o nome global. O console informa que Chamakh marcou cinco. -->

<a name="closures"></a>
### Closures

Também nos referimos ao corpo de uma função como uma _closure_. Uma closure é um trecho de código-fonte, em geral uma função, que faz referência a determinadas variáveis e se “lembra” delas mesmo depois de terminar a execução do escopo em que foram declaradas.

É comum ilustrar closures com funções aninhadas para mostrar como elas se lembram das variáveis depois que o escopo externo sai de cena. Mas o aninhamento de funções é opcional. Tecnicamente, todas as funções de JavaScript formam closures. Algumas apenas não capturam nada, e uma closure nem precisa ser uma função. Estes são os ingredientes principais de uma closure _útil_.

- Um escopo externo que define variáveis ou funções. Ele precisa ter uma duração bem delimitada, ou seja, sua execução deve terminar em algum momento. Qualquer escopo fora o global atende a essa condição. Alguns exemplos são blocos, funções e módulos.
- Um escopo interno definido dentro do externo, com referências a variáveis ou funções definidas nele.
- Um modo de o escopo interno sobreviver ao externo. Por exemplo, ele pode ficar guardado em uma variável definida fora do escopo externo ou ser devolvido por esse escopo, se o escopo externo for uma função.
- Quando você chama a função fora do escopo externo, ela ainda consegue acessar as variáveis ou funções definidas ali, mesmo depois que a execução daquele escopo terminou.

Este é um exemplo típico de closure.

```js
// The outer function defines a variable called "name"
const pet = function (name) {
  const getName = function () {
    // The inner function has access to the "name" variable of the outer function
    return name;
  };
  return getName; // Return the inner function, thereby exposing it to outer scopes
};
const myPet = pet("Vivie");

console.log(myPet()); // "Vivie"
```

<!-- fala: A função pet recebe um nome. Dentro dela, get Name lê esse nome e o devolve. Pet devolve a própria função get Name. Chamamos pet com o nome Vivie e guardamos a função devolvida em my Pet. Mesmo depois que pet terminou, chamar my Pet ainda retorna Vivie. -->

O código pode ser bem mais complexo. A função externa pode devolver um objeto com métodos que manipulam suas variáveis internas.

```js
const createPet = function (name) {
  let sex;

  const pet = {
    // setName(newName) is equivalent to setName: function (newName)
    // in this context
    setName(newName) {
      name = newName;
    },

    getName() {
      return name;
    },

    getSex() {
      return sex;
    },

    setSex(newSex) {
      if (
        typeof newSex === "string" &&
        (newSex.toLowerCase() === "male" || newSex.toLowerCase() === "female")
      ) {
        sex = newSex;
      }
    },
  };

  return pet;
};

const pet = createPet("Vivie");
console.log(pet.getName()); // Vivie

pet.setName("Oliver");
pet.setSex("male");
console.log(pet.getSex()); // male
console.log(pet.getName()); // Oliver
```

<!-- fala: A função create Pet recebe o nome do animal e declara uma variável para o sexo. O objeto que ela devolve tem métodos para ler e alterar os dois dados. Ao trocar o sexo, o método verifica se recebeu uma string e compara o texto em minúsculas com male e female. Só grava se o valor for aceito. Criamos o animal Vivie e consultamos o nome. Depois mudamos o nome para Oliver e definimos male. As consultas seguintes mostram male e Oliver. -->

No código acima, as funções internas têm acesso à variável `name` da função externa. O restante do programa só consegue acessar os dados internos por meio dessas funções. As variáveis que ficam ao alcance das funções internas servem de armazenamento protegido para os argumentos e variáveis da função externa. Elas mantêm os dados “persistentes” e “encapsulados” à disposição das funções internas. Essas funções nem precisam receber um nome ou ser atribuídas a uma variável.

```js
const getCode = (function () {
  const apiCode = "0]Eal(eh&2"; // A code we do not want outsiders to be able to modify…

  return function () {
    return apiCode;
  };
})();

console.log(getCode()); // "0]Eal(eh&2"
```

<!-- fala: Uma função anônima executada imediatamente cria uma constante com um código e devolve outra função sem nome. Essa segunda função lê a constante e fica guardada em get Code. Quando chamamos get Code, o console exibe a mesma sequência de caracteres que foi guardada no início. -->

Aqui usamos o padrão [IIFE](#immediately_invoked_function_expressions_iife). Há dois valores no escopo dessa IIFE, a variável `apiCode` e uma função sem nome que é devolvida e atribuída à variável `getCode`. A função anônima devolvida tem `apiCode` em seu escopo. Nenhuma outra parte do programa tem esse acesso, de modo que a única forma de ler o valor de `apiCode` é pela função `getCode`.

<a name="multiply-nested_functions"></a>
### Funções aninhadas em vários níveis

Uma função pode ficar dentro de outra em vários níveis. Pense neste caso.

- Uma função `A` contém uma função `B` que, por sua vez, contém uma função `C`.
- As funções `B` e `C` formam closures. Assim, `B` tem acesso ao escopo de `A`, e `C` tem acesso ao de `B`.
- Além disso, como `C` pode acessar o escopo de `B` e `B` pode acessar o de `A`, `C` também tem acesso ao escopo de `A`.

Dessa maneira, uma closure pode incluir vários escopos. Ela inclui, de forma recursiva, os escopos das funções que a contêm. Chamamos esse mecanismo de _encadeamento de escopos_, ou _scope chaining_. Veja o exemplo.

```js
function A(x) {
  function B(y) {
    function C(z) {
      console.log(x + y + z);
    }
    C(3);
  }
  B(2);
}
A(1); // Logs 6 (which is 1 + 2 + 3)
```

<!-- fala: Chamamos a função A com um. Dentro dela, B recebe dois. Dentro de B, a função C recebe três. A função C soma os parâmetros x, y e z, definidos nos três níveis, e o console exibe seis. -->

Neste exemplo, `C` acessa o `y` de `B` e o `x` de `A`. Isso é possível pelos seguintes motivos.

1. `B` forma uma closure que inclui `A`. Isso significa que `B` consegue acessar os argumentos e as variáveis de `A`.
2. `C` forma uma closure que inclui `B`.
3. Como a closure de `C` inclui `B` e a de `B` inclui `A`, a closure de `C` também inclui `A`. Assim, `C` pode acessar os argumentos e variáveis _tanto de `B` quanto de `A`_. Em outras palavras, `C` _encadeia_ os escopos de `B` e `A`, _nessa ordem_.

O inverso não se aplica. `A` não tem acesso a `C`, porque os argumentos e as variáveis de `B` ficam fora do alcance de `A` e `C` é uma variável de `B`. Dessa forma, `C` continua privada de `B`.

<a name="name_conflicts"></a>
### Conflitos de nomes

Quando dois argumentos ou variáveis nos escopos de uma closure têm o mesmo nome, ocorre um _conflito de nomes_. Os escopos mais internos têm prioridade. O mais interno de todos tem a maior prioridade, e o mais externo tem a menor. Essa é a cadeia de escopos. Ela começa no escopo mais interno e termina no mais externo. Considere o exemplo abaixo.

```js
function outside() {
  const x = 5;
  function inside(x) {
    return x * 2;
  }
  return inside;
}

console.log(outside()(10)); // 20 (instead of 10)
```

<!-- fala: Dentro de outside, x vale cinco. A função interna inside também chama seu parâmetro de x e devolve o dobro dele. Outside devolve inside. O primeiro par de parênteses chama outside e o segundo passa dez para inside. O resultado é vinte. -->

O conflito está na instrução `return x * 2`, entre o parâmetro `x` de `inside` e a variável `x` de `outside`. A cadeia de escopos neste caso segue a ordem `inside` → `outside` → objeto global. Assim, o `x` de `inside` tem prioridade sobre o `x` de `outside`. A função retorna `20`, o dobro do `x` de `inside`, em vez de `10`, que seria o dobro do `x` de `outside`.

<a name="using_the_arguments_object"></a>
## Como usar o objeto arguments

Dentro de uma função comum, fora da sintaxe de arrow function, você pode acessar os argumentos recebidos por meio de [`arguments`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/arguments), um objeto que se parece com um array.

```js
arguments[i];
```

<!-- fala: Para recuperar um argumento, escreva arguments seguido do índice desejado entre colchetes. -->

O `i` representa a posição do argumento, começando em `0`. Assim, o primeiro argumento passado a uma função fica em `arguments[0]`. O número total de argumentos é indicado por `arguments.length`.

Com o objeto `arguments`, você pode definir uma função que aceite mais argumentos do que os declarados formalmente. Isso costuma ser útil quando você não sabe de antemão quantos argumentos serão passados. A propriedade `arguments.length` indica quantos foram efetivamente recebidos. Então você pode acessar cada um deles pelo objeto `arguments`.

Imagine uma função que concatena várias strings. O único parâmetro declarado é uma string que especifica os caracteres que irão separar os itens a concatenar. A definição da função fica assim.

```js
function myConcat(separator) {
  let result = ""; // initialize list
  // iterate through arguments
  for (let i = 1; i < arguments.length; i++) {
    result += arguments[i] + separator;
  }
  return result;
}
```

<!-- fala: A função my Concat recebe o separador e inicia o resultado com uma string vazia. O laço começa no índice um porque o argumento zero é o separador. A cada volta, acrescenta ao resultado o argumento atual e o separador. No fim, devolve o texto. -->

Você pode passar quantos argumentos quiser a essa função. Ela concatena os itens em uma string que forma uma “lista”.

```js
console.log(myConcat(", ", "red", "orange", "blue"));
// "red, orange, blue, "

console.log(myConcat("; ", "elephant", "giraffe", "lion", "cheetah"));
// "elephant; giraffe; lion; cheetah; "

console.log(myConcat(". ", "sage", "basil", "oregano", "pepper", "parsley"));
// "sage. basil. oregano. pepper. parsley. "
```

<!-- fala: A primeira chamada junta os nomes em inglês de vermelho, laranja e azul com vírgula e espaço. A segunda junta elefante, girafa, leão e guepardo com ponto e vírgula e espaço. A terceira usa ponto e espaço entre os nomes de sálvia, manjericão, orégano, pimenta e salsa. Em todos os casos, o separador aparece também depois do último item. -->

> [!NOTE]
> A variável `arguments` é _array-like_. Ela se parece com um array porque tem índices numéricos e uma propriedade `length`. Porém, o objeto não é um array e não oferece todos os métodos de manipulação de arrays.

Veja mais informações sobre o objeto [`Function`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function) na referência de JavaScript.

<a name="function_parameters"></a>
## Parâmetros de função

Há duas formas especiais de escrever parâmetros, os _parâmetros com valor padrão_ e os _parâmetros rest_.

<a name="default_parameters"></a>
### Parâmetros com valor padrão

Em JavaScript, os parâmetros de uma função têm `undefined` como valor padrão. Em algumas situações, pode ser útil escolher outro valor para usar por padrão. É justamente para isso que servem os _default parameters_.

Antigamente, a estratégia mais comum era testar os valores dos parâmetros no corpo da função e atribuir outro valor àqueles que fossem `undefined`.

No próximo exemplo, se você omitir o valor de `b`, ele seria `undefined` no momento de calcular `a * b`. Uma chamada a `multiply` normalmente devolveria `NaN`. A segunda linha do exemplo evita esse resultado.

```js
function multiply(a, b) {
  b = typeof b !== "undefined" ? b : 1;
  return a * b;
}

console.log(multiply(5)); // 5
```

<!-- fala: Dentro de multiply, se o tipo de b for diferente de undefined, mantemos b. Caso contrário, usamos um. Depois multiplicamos a por b. Ao passar só cinco, o cálculo vira cinco vezes um e o resultado é cinco. -->

Com _parâmetros com valor padrão_, você pode dispensar a verificação manual no corpo da função. Basta definir `1` como valor padrão de `b` no cabeçalho.

```js
function multiply(a, b = 1) {
  return a * b;
}

console.log(multiply(5)); // 5
```

<!-- fala: Definimos b igual a um na lista de parâmetros. O corpo da função fica apenas com a multiplicação. Como só passamos cinco, b assume o valor padrão e a função retorna cinco. -->

Para saber mais, consulte [Parâmetros com valor padrão](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters) na referência.

<a name="rest_parameters"></a>
### Parâmetros rest

A sintaxe de [parâmetro rest](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/rest_parameters) permite representar uma quantidade indefinida de argumentos em um array.

No exemplo abaixo, `multiply` usa um _parâmetro rest_ para reunir os argumentos do segundo até o último. A função multiplica cada um deles pelo primeiro argumento.

```js
function multiply(multiplier, ...theArgs) {
  return theArgs.map((x) => multiplier * x);
}

const arr = multiply(2, 1, 2, 3);
console.log(arr); // [2, 4, 6]
```

<!-- fala: O primeiro argumento é o multiplicador. Os três pontos antes de the Args reúnem os valores restantes em um array. Usamos map para multiplicar cada valor. Na chamada com dois, um, dois e três, o multiplicador é dois. O resultado é um array com dois, quatro e seis. -->

<a name="arrow_functions"></a>
## Arrow functions

Uma [expressão de arrow function](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions) tem sintaxe mais curta do que uma expressão de função tradicional. Também é chamada de _fat arrow_, ou seta grossa, para distingui-la de uma possível sintaxe `->` em uma versão futura de JavaScript. Ela não tem [`this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this), [`arguments`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/arguments), [`super`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super) ou [`new.target`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new.target) próprios. Arrow functions são sempre anônimas.

Dois fatores motivaram a introdução das arrow functions, a possibilidade de escrever _funções mais curtas_ e a ausência de uma _vinculação própria_ de `this`.

<a name="shorter_functions"></a>
### Funções mais curtas

Em alguns padrões de programação funcional, é conveniente escrever funções curtas. Compare as duas versões.

```js
const a = ["Hydrogen", "Helium", "Lithium", "Beryllium"];

const a2 = a.map(function (s) {
  return s.length;
});

console.log(a2); // [8, 6, 7, 9]

const a3 = a.map((s) => s.length);

console.log(a3); // [8, 6, 7, 9]
```

<!-- fala: Um array guarda os nomes em inglês de hidrogênio, hélio, lítio e berílio. A primeira chamada de map recebe uma função comum que devolve o comprimento de cada nome. Na segunda, uma arrow function recebe a string e devolve diretamente seu comprimento. Os dois arrays de resultado contêm oito, seis, sete e nove. -->

<a name="no_separate_this"></a>
### Sem um this próprio

Antes das arrow functions, cada nova função definia seu próprio valor de [`this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this). Em um construtor, era o objeto recém-criado. Em uma chamada de função simples em [strict mode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode), era `undefined`. Em uma chamada de método de objeto, era o objeto usado como base, e assim por diante. Esse comportamento se mostrou pouco conveniente para o estilo de programação orientado a objetos.

```js
function Person() {
  // The Person() constructor defines `this` as itself.
  this.age = 0;

  setInterval(function growUp() {
    // In nonstrict mode, the growUp() function defines `this`
    // as the global object, which is different from the `this`
    // defined by the Person() constructor.
    this.age++;
  }, 1000);
}

const p = new Person();
```

<!-- fala: O construtor Person inicia a idade da pessoa em zero. A cada mil milissegundos, set Interval chama a função comum grow Up. No navegador e fora do modo estrito, o this dessa chamada aponta para o objeto global. Assim, o incremento da idade atinge o objeto errado e a idade da pessoa fica parada. -->

Nas versões 3 e 5 de ECMAScript, uma solução era guardar o valor de `this` em uma variável que pudesse ser capturada por uma closure.

```js
function Person() {
  // Some choose `that` instead of `self`.
  // Choose one and be consistent.
  const self = this;
  self.age = 0;

  setInterval(function growUp() {
    // The callback refers to the `self` variable of which
    // the value is the expected object.
    self.age++;
  }, 1000);
}
```

<!-- fala: O construtor guarda this em uma constante chamada self. Há quem prefira o nome that. O importante é manter o padrão. A idade começa em zero e, a cada segundo, a função grow Up acessa a mesma variável self. Assim, ela aumenta a idade do objeto correto. -->

Outra opção seria criar uma [função com vínculo explícito](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind), ou _bound function_, para passar o valor desejado de `this` à função `growUp()`.

Uma arrow function usa o valor de `this` do contexto de execução que a envolve, sem criar um `this` próprio. Assim, no código a seguir, o `this` dentro da função passada a `setInterval` tem o mesmo valor do `this` da função externa.

```js
function Person() {
  this.age = 0;

  setInterval(() => {
    this.age++; // `this` properly refers to the person object
  }, 1000);
}

const p = new Person();
```

<!-- fala: Criamos uma pessoa com new Person. O construtor começa com idade zero e agenda uma arrow function para rodar a cada segundo. Como ela usa o mesmo this do construtor, o incremento passa a alterar a idade dessa pessoa. -->
