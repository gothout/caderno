Uma **closure** é a combinação de uma função com as referências ao estado ao seu redor, o chamado **ambiente léxico**. Em outras palavras, a closure dá à função acesso ao escopo externo. Em JavaScript, toda vez que criamos uma função, também criamos uma closure naquele mesmo instante.

<a name="lexical_scoping"></a>
## Escopo léxico

Considere o código a seguir.

```js
function init() {
  var name = "Mozilla"; // name is a local variable created by init
  function displayName() {
    // displayName() is the inner function, that forms a closure
    console.log(name); // use variable declared in the parent function
  }
  displayName();
}
init();
```

<!-- fala: A função init declara uma variável local com o nome Mozilla. Dentro dela, outra função usa essa variável para escrever o nome no console. Por fim, init chama a função interna. -->

A função `init()` cria uma variável local chamada `name` e uma função chamada `displayName()`. Essa segunda função é interna, definida dentro de `init()` e disponível apenas no corpo de `init()`. Observe que `displayName()` não tem variáveis locais próprias. Mesmo assim, como funções internas têm acesso às variáveis dos escopos externos, `displayName()` consegue acessar a variável `name` declarada na função que a contém, `init()`.

Se você executar esse código no console, verá que o `console.log()` dentro de `displayName()` exibe o valor de `name`, variável declarada na função externa. Esse é um exemplo de *escopo léxico*, conceito que descreve como o analisador sintático resolve os nomes de variáveis quando há funções aninhadas. A palavra *léxico* se refere ao fato de que o lugar onde a variável foi declarada no código-fonte determina onde ela está disponível. Funções aninhadas têm acesso às variáveis declaradas no escopo externo.

<a name="scoping_with_let_and_const"></a>
### Escopo com let e const

Tradicionalmente, antes do ES6, as variáveis do JavaScript tinham apenas dois tipos de escopo, o *escopo de função* e o *escopo global*. Uma variável declarada com `var` tem escopo de função se estiver dentro de uma função ou escopo global se estiver fora. Isso pode causar confusão, porque os blocos delimitados por chaves não criam um escopo para `var`.

```js
if (Math.random() > 0.5) {
  var x = 1;
} else {
  var x = 2;
}
console.log(x);
```

<!-- fala: Um número aleatório decide qual ramo do if vai rodar. Se for maior que meio, xis recebe um. Caso contrário, recebe dois. Mesmo depois das chaves, o console consegue exibir o valor escolhido. -->

Quem vem de outras linguagens, como C ou Java, em que blocos criam escopos, talvez espere um erro na linha do `console.log`. Afinal, estamos fora do escopo de `x` em qualquer um dos dois blocos. Mas como os blocos não criam escopo para `var`, as declarações do exemplo criam uma variável global. Mais adiante, veremos [um exemplo prático](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures#creating_closures_in_loops_a_common_mistake) de como isso pode causar erros reais em combinação com closures.

No ES6, o JavaScript introduziu as declarações `let` e `const`. Entre outras novidades, como as [zonas mortas temporais](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let#temporal_dead_zone_tdz), elas permitem criar variáveis com escopo de bloco.

```js
if (Math.random() > 0.5) {
  const x = 1;
} else {
  const x = 2;
}
console.log(x); // ReferenceError: x is not defined
```

<!-- fala: Desta vez cada ramo declara uma constante xis. A variável só está disponível dentro do respectivo bloco. Ao tentar exibi-la depois das chaves, recebemos um ReferenceError informando que xis não está definida. -->

Em resumo, a partir do ES6 os blocos finalmente passam a funcionar como escopos para variáveis declaradas com `let` ou `const`. O ES6 também introduziu os [módulos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules), que trouxeram mais um tipo de escopo. Como veremos adiante, as closures conseguem capturar variáveis de todos esses escopos.

<a name="closure"></a>
## Closure

Considere agora este exemplo de código.

```js
function makeFunc() {
  const name = "Mozilla";
  function displayName() {
    console.log(name);
  }
  return displayName;
}

const myFunc = makeFunc();
myFunc();
```

<!-- fala: Dentro de makeFunc, definimos o nome Mozilla e uma função que o mostra. A função externa devolve a interna. Guardamos o resultado em myFunc e só depois chamamos essa função. O console ainda exibe Mozilla. -->

Executar esse código tem exatamente o mesmo efeito do exemplo anterior com `init()`. A diferença interessante é que a função externa devolve a função interna `displayName()` *antes que ela seja executada*.

À primeira vista, pode parecer estranho que o código continue funcionando. Em algumas linguagens de programação, as variáveis locais de uma função só existem enquanto ela está em execução. Seria razoável esperar que `name` deixasse de ser acessível depois que `makeFunc()` terminasse. Como o código funciona, fica claro que o JavaScript se comporta de outro jeito.

O motivo é que as funções em JavaScript formam closures. Uma *closure* reúne uma função e o ambiente léxico em que ela foi declarada. Esse ambiente contém as variáveis que estavam no escopo quando a closure foi criada. Neste caso, `myFunc` é uma referência à instância de `displayName` criada durante a execução de `makeFunc`. Essa instância de `displayName` mantém uma referência ao seu ambiente léxico, onde existe a variável `name`. Por isso, quando chamamos `myFunc`, a variável `name` continua disponível e o valor “Mozilla” chega ao `console.log`.

Vamos a um exemplo um pouco mais interessante com uma função chamada `makeAdder`.

```js
function makeAdder(x) {
  return function (y) {
    return x + y;
  };
}

const add5 = makeAdder(5);
const add10 = makeAdder(10);

console.log(add5(2)); // 7
console.log(add10(2)); // 12
```

<!-- fala: Criamos duas funções de soma. A primeira se lembra do número cinco e a segunda, do dez. Ao passar dois para cada uma, a primeira devolve sete e a segunda, doze. -->

No exemplo, definimos a função `makeAdder(x)`, que recebe um único argumento `x` e devolve uma nova função. Essa nova função recebe um único argumento `y` e devolve a soma de `x` com `y`.

Na prática, `makeAdder` é uma fábrica de funções. Ela cria funções que acrescentam um valor específico ao argumento recebido. Acima, a fábrica cria duas funções, uma que soma cinco ao argumento e outra que soma dez.

Tanto `add5` quanto `add10` formam closures. Elas compartilham a mesma definição do corpo da função, mas guardam ambientes léxicos diferentes. No ambiente de `add5`, `x` vale 5. No de `add10`, `x` vale 10.

<a name="practical_closures"></a>
## Closures na prática

Closures são úteis porque permitem associar dados, representados pelo ambiente léxico, a uma função que trabalha com esses dados. É fácil ver o paralelo com a programação orientada a objetos, em que os objetos permitem associar dados, as propriedades do objeto, a um ou mais métodos.

Por isso, você pode usar uma closure em situações nas quais normalmente usaria um objeto com um único método.

Essas situações são especialmente comuns na web. Grande parte do código JavaScript de front-end é orientada a eventos. Você define um comportamento e o associa a um evento disparado por quem usa a página, como um clique ou o pressionamento de uma tecla. O código é associado como um *callback*, uma função que roda em resposta ao evento.

Por exemplo, imagine que queremos adicionar botões a uma página para ajustar o tamanho do texto. Uma forma de fazer isso é especificar o tamanho da fonte do elemento `body` em pixels e definir o tamanho dos outros elementos da página, como os títulos, com a unidade relativa `em`.

```css
body {
  font-family: "Helvetica", "Arial", sans-serif;
  font-size: 12px;
}

h1 {
  font-size: 1.5em;
}

h2 {
  font-size: 1.2em;
}
```

<!-- fala: No corpo da página, a fonte começa com doze pixels. A preferência é Helvetica, depois Arial e, por último, uma fonte sem serifa. O título principal usa uma vez e meia o tamanho de referência e o segundo nível usa uma vírgula duas vezes esse tamanho. -->

Os botões interativos podem mudar a propriedade `font-size` do elemento `body`. Graças às unidades relativas, os outros elementos da página acompanham a mudança.

Veja a parte em JavaScript.

```js
function makeSizer(size) {
  return () => {
    document.body.style.fontSize = `${size}px`;
  };
}

const size12 = makeSizer(12);
const size14 = makeSizer(14);
const size16 = makeSizer(16);
```

<!-- fala: A função makeSizer recebe um tamanho e devolve uma função que o aplica à fonte do corpo da página. Criamos três funções, cada uma com seu tamanho em pixels, doze, quatorze ou dezesseis. -->

Agora `size12`, `size14` e `size16` são funções que ajustam o texto do corpo para 12, 14 e 16 pixels, respectivamente. Você pode associá-las aos botões como no exemplo abaixo.

```js
document.getElementById("size-12").onclick = size12;
document.getElementById("size-14").onclick = size14;
document.getElementById("size-16").onclick = size16;
```

<!-- fala: Localizamos cada botão pelo identificador e atribuímos a função correspondente à propriedade onclick. Guardamos a função para que ela rode quando houver um clique. -->

```html
<button id="size-12">12</button>
<button id="size-14">14</button>
<button id="size-16">16</button>
<p>This is some text that will change size when you click the buttons above.</p>
```

<!-- fala: O HTML cria três botões identificados pelos números doze, quatorze e dezesseis. Abaixo deles, um parágrafo explica que o tamanho do texto muda ao clicar nos botões. -->

[Abra a demonstração na MDN e experimente os três tamanhos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures?demo=practical_closures#practical_closures).

<a name="emulating_private_methods_with_closures"></a>
## Como simular métodos privados com closures

Linguagens como Java permitem declarar métodos privados, ou seja, métodos que só podem ser chamados por outros métodos da mesma classe.

Antes das [classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes), o JavaScript não tinha uma forma nativa de declarar [métodos privados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements#private_methods), mas era possível simular esse comportamento com closures. Métodos privados servem para restringir o acesso a trechos de código e também são uma ferramenta poderosa para organizar o espaço global de nomes.

O próximo exemplo mostra como usar closures para definir funções públicas que acessam funções e variáveis privadas. Observe que essas closures seguem o [padrão de projeto Module](https://www.google.com/search?q=javascript+module+pattern).

```js
const counter = (function () {
  let privateCounter = 0;
  function changeBy(val) {
    privateCounter += val;
  }

  return {
    increment() {
      changeBy(1);
    },

    decrement() {
      changeBy(-1);
    },

    value() {
      return privateCounter;
    },
  };
})();

console.log(counter.value()); // 0.

counter.increment();
counter.increment();
console.log(counter.value()); // 2.

counter.decrement();
console.log(counter.value()); // 1.
```

<!-- fala: Uma função anônima roda imediatamente e começa com um contador privado em zero. Outra função, também privada, soma ao contador o valor que receber. O objeto devolvido expõe três operações, incrementar, decrementar e consultar. A primeira consulta mostra zero. Depois de dois incrementos, a leitura mostra dois. Um decremento faz o contador voltar a um. -->

Nos exemplos anteriores, cada closure tinha seu próprio ambiente léxico. Aqui, há um único ambiente léxico compartilhado pelas três funções `counter.increment`, `counter.decrement` e `counter.value`.

Esse ambiente compartilhado nasce no corpo de uma função anônima *executada assim que é definida*, também conhecida como [IIFE](https://developer.mozilla.org/en-US/docs/Glossary/IIFE). O ambiente contém dois elementos privados, uma variável chamada `privateCounter` e uma função chamada `changeBy`. Nenhum desses membros privados pode ser acessado diretamente de fora da função anônima. O acesso indireto se dá pelas três funções públicas devolvidas pela função anônima que os envolve.

Essas três funções públicas formam closures que compartilham o mesmo ambiente léxico. Graças ao escopo léxico do JavaScript, cada uma tem acesso à variável `privateCounter` e à função `changeBy`.

```js
function makeCounter() {
  let privateCounter = 0;
  function changeBy(val) {
    privateCounter += val;
  }
  return {
    increment() {
      changeBy(1);
    },

    decrement() {
      changeBy(-1);
    },

    value() {
      return privateCounter;
    },
  };
}

const counter1 = makeCounter();
const counter2 = makeCounter();

console.log(counter1.value()); // 0.

counter1.increment();
counter1.increment();
console.log(counter1.value()); // 2.

counter1.decrement();
console.log(counter1.value()); // 1.
console.log(counter2.value()); // 0.
```

<!-- fala: Agora temos uma fábrica de contadores chamada makeCounter. Cada chamada cria uma variável privada e devolve o mesmo conjunto de três operações. Criamos dois contadores. O primeiro começa em zero, sobe para dois e volta a um. Quando consultamos o segundo, ele continua em zero. -->

Observe como os dois contadores se mantêm independentes. Cada conjunto de closures referencia uma versão diferente de `privateCounter` por meio de seu próprio ambiente. Sempre que uma operação altera um contador, muda o valor dessa variável em seu ambiente léxico. Alterar a variável em uma closure não afeta o valor guardado pelo outro contador.

> [!NOTE]
> Usar closures dessa forma traz benefícios normalmente associados à programação orientada a objetos, em particular a *ocultação de dados* e o *encapsulamento*.

<a name="closure_scope_chain"></a>
## Cadeia de escopos de uma closure

O acesso de uma função aninhada ao escopo da função externa também inclui o escopo que contém essa função externa. Na prática, forma-se uma cadeia de escopos de funções. Veja o exemplo.

```js
// global scope
const e = 10;
function sum(a) {
  return function (b) {
    return function (c) {
      // outer functions scope
      return function (d) {
        // local scope
        return a + b + c + d + e;
      };
    };
  };
}

console.log(sum(1)(2)(3)(4)); // 20
```

<!-- fala: No escopo global, a variável e vale dez. Uma sequência de chamadas recebe um, dois, três e quatro, cada valor em uma função mais interna. A última função soma seu argumento aos três anteriores e ao dez global. O resultado é vinte. -->

Você também pode escrever esse código sem funções anônimas.

```js
// global scope
const e = 10;
function sum(a) {
  return function sum2(b) {
    return function sum3(c) {
      // outer functions scope
      return function sum4(d) {
        // local scope
        return a + b + c + d + e;
      };
    };
  };
}

const sum2 = sum(1);
const sum3 = sum2(2);
const sum4 = sum3(3);
const result = sum4(4);
console.log(result); // 20
```

<!-- fala: Agora as funções intermediárias têm nomes e guardamos cada resultado em uma constante antes da chamada seguinte. Os quatro argumentos e o valor global continuam disponíveis na soma final. O console mostra vinte. -->

O exemplo traz uma série de funções aninhadas e todas têm acesso aos escopos das funções externas. Nesse contexto, podemos dizer que closures têm acesso a *todos* os escopos externos.

Closures também conseguem capturar variáveis de escopos de bloco e de módulo. O exemplo a seguir cria uma closure sobre a variável `y`, que tem escopo de bloco.

```js
function outer() {
  let getY;
  {
    const y = 6;
    getY = () => y;
  }
  console.log(typeof y); // undefined
  console.log(getY()); // 6
}

outer();
```

<!-- fala: Dentro de um bloco, a constante ípsilon recebe seis. Uma função definida ali passa a devolver ípsilon. Fora do bloco, a consulta direta com typeof resulta em undefined. Mas, ao chamar a função guardada, ainda conseguimos ler seis. -->

Closures sobre variáveis de módulos podem ser ainda mais interessantes.

```js
// myModule.js
let x = 5;
export const getX = () => x;
export const setX = (val) => {
  x = val;
};
```

<!-- fala: O módulo começa com uma variável xis valendo cinco. Ele exporta duas funções. Uma lê o valor atual e a outra troca esse valor pelo argumento recebido. -->

Aqui, o módulo exporta um par de funções *getter* e *setter*, que capturam a variável `x` do escopo do módulo. Mesmo que outros módulos não tenham acesso direto a `x`, essas funções permitem ler e alterar seu valor.

```js
import { getX, setX } from "./myModule.js";

console.log(getX()); // 5
setX(6);
console.log(getX()); // 6
```

<!-- fala: Importamos as duas funções. A primeira leitura devolve cinco. Alteramos o valor para seis e, na leitura seguinte, recebemos seis. -->

Closures também podem capturar valores importados. Essas associações são chamadas de *live [bindings](https://developer.mozilla.org/en-US/docs/Glossary/Binding)*, ou vínculos ativos, porque, quando o valor original muda, o importado acompanha a mudança.

```js
// myModule.js
export let x = 1;
export const setX = (val) => {
  x = val;
};
```

<!-- fala: Desta vez, o módulo exporta a própria variável xis, iniciada em um, além da função que pode alterar o valor dela. -->

```js
// closureCreator.js
import { x } from "./myModule.js";

export const getX = () => x; // Close over an imported live binding
```

<!-- fala: Outro módulo importa xis e exporta uma função que o lê. A closure captura o vínculo ativo com a variável de origem. -->

```js
import { getX } from "./closureCreator.js";
import { setX } from "./myModule.js";

console.log(getX()); // 1
setX(2);
console.log(getX()); // 2
```

<!-- fala: No terceiro arquivo, importamos a função de leitura do segundo módulo e a de escrita do primeiro. De início, a leitura devolve um. Após gravar dois pelo módulo de origem, a mesma função de leitura devolve dois. -->

<a name="creating_closures_in_loops_a_common_mistake"></a>
## Um erro comum ao criar closures dentro de laços

Antes da introdução da palavra-chave [`let`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let), era comum encontrar um problema ao criar closures dentro de um laço. Para entendê-lo, veja o exemplo.

```html
<p id="help">Helpful notes will appear here</p>
<p>Email: <input type="text" id="email" name="email" /></p>
<p>Name: <input type="text" id="name" name="name" /></p>
<p>Age: <input type="text" id="age" name="age" /></p>
```

<!-- fala: Um parágrafo no início do HTML reserva espaço para dicas. Abaixo dele há três campos de texto. Eles pedem o endereço de e-mail, o nome e a idade. -->

```js
function showHelp(help) {
  document.getElementById("help").textContent = help;
}

function setupHelp() {
  var helpText = [
    { id: "email", help: "Your email address" },
    { id: "name", help: "Your full name" },
    { id: "age", help: "Your age (you must be over 16)" },
  ];

  for (var i = 0; i < helpText.length; i++) {
    // Culprit is the use of `var` on this line
    var item = helpText[i];
    document.getElementById(item.id).onfocus = function () {
      showHelp(item.help);
    };
  }
}

setupHelp();
```

<!-- fala: A função de ajuda troca o texto do parágrafo inicial. Outra função monta uma lista com três dicas e associa uma função ao evento de foco de cada campo. A intenção é pedir o endereço de e-mail, o nome completo ou a idade, com o aviso de que a pessoa deve ter mais de dezesseis anos. Preste atenção no item declarado com var dentro do laço. -->

[Experimente a demonstração com o erro na MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures?demo=closures_bad#creating_closures_in_loops_a_common_mistake). Selecione cada campo e observe a mensagem.

O array `helpText` define três dicas, cada uma associada ao ID de um campo de entrada do documento. O laço percorre as definições e liga a cada campo um manipulador `onfocus` que deve mostrar a dica correspondente.

Ao testar o código, você verá que ele não funciona como esperado. Qualquer que seja o campo em foco, a mensagem exibida será a da idade.

Isso acontece porque as funções atribuídas a `onfocus` formam closures. Elas reúnem a definição da função e o ambiente capturado no escopo de `setupHelp`. O laço cria três closures, mas todas compartilham um único ambiente léxico com uma variável que muda de valor, `item`. Como `item` foi declarada com `var`, o *hoisting* faz com que ela tenha escopo de função. O valor de `item.help` só é consultado quando os callbacks de `onfocus` são executados. Nesse momento, o laço já terminou. A variável `item`, compartilhada pelas três closures, ficou apontando para a última entrada de `helpText`.

Uma solução é usar mais closures, em particular uma fábrica de funções como a que vimos anteriormente.

```html
<p id="help">Helpful notes will appear here</p>
<p>Email: <input type="text" id="email" name="email" /></p>
<p>Name: <input type="text" id="name" name="name" /></p>
<p>Age: <input type="text" id="age" name="age" /></p>
```

<!-- fala: Mantemos o parágrafo de ajuda e os mesmos três campos de e-mail, nome e idade. A correção vai acontecer no JavaScript. -->

```js
function showHelp(help) {
  document.getElementById("help").textContent = help;
}

function makeHelpCallback(help) {
  return function () {
    showHelp(help);
  };
}

function setupHelp() {
  var helpText = [
    { id: "email", help: "Your email address" },
    { id: "name", help: "Your full name" },
    { id: "age", help: "Your age (you must be over 16)" },
  ];

  for (var i = 0; i < helpText.length; i++) {
    var item = helpText[i];
    document.getElementById(item.id).onfocus = makeHelpCallback(item.help);
  }
}

setupHelp();
```

<!-- fala: Criamos uma função chamada makeHelpCallback. Ela recebe o texto da ajuda e devolve uma função que sabe exibir esse texto. Dentro do laço, chamamos a fábrica imediatamente com a dica do item atual e guardamos a função devolvida no evento de foco de cada campo. -->

[Teste a demonstração corrigida na MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures?demo=closures_factory#creating_closures_in_loops_a_common_mistake). Agora mude o foco entre os três campos.

A solução funciona como esperado. A função `makeHelpCallback` cria *um novo ambiente léxico* para cada callback, em vez de compartilhar um único ambiente entre todos. Em cada ambiente, `help` se refere à string correspondente do array `helpText`.

Outra forma de escrever o exemplo usa closures anônimas.

```js
function showHelp(help) {
  document.getElementById("help").textContent = help;
}

function setupHelp() {
  var helpText = [
    { id: "email", help: "Your email address" },
    { id: "name", help: "Your full name" },
    { id: "age", help: "Your age (you must be over 16)" },
  ];

  for (var i = 0; i < helpText.length; i++) {
    (function () {
      var item = helpText[i];
      document.getElementById(item.id).onfocus = function () {
        showHelp(item.help);
      };
    })(); // Immediate event listener attachment with the current value of item (preserved until iteration).
  }
}

setupHelp();
```

<!-- fala: Em cada volta do laço, uma função anônima roda imediatamente. Dentro dela, a variável item recebe a entrada atual e o campo recebe seu callback. Cada execução preserva uma variável própria para a dica que será exibida mais tarde. -->

Se preferir dispensar as closures adicionais, use [`let`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let) ou [`const`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const).

```js
function showHelp(help) {
  document.getElementById("help").textContent = help;
}

function setupHelp() {
  const helpText = [
    { id: "email", help: "Your email address" },
    { id: "name", help: "Your full name" },
    { id: "age", help: "Your age (you must be over 16)" },
  ];

  for (let i = 0; i < helpText.length; i++) {
    const item = helpText[i];
    document.getElementById(item.id).onfocus = () => {
      showHelp(item.help);
    };
  }
}

setupHelp();
```

<!-- fala: O contador do laço usa let e o item de cada volta usa const. A função associada ao foco acessa o item daquele bloco e mostra a dica certa quando a pessoa seleciona o campo. -->

Este exemplo usa `const` no lugar de `var`. Cada closure fica ligada à variável do escopo do bloco, por isso não precisamos criar closures adicionais.

Se você já escreve JavaScript moderno, também pode considerar alternativas ao `for` tradicional. Uma é o laço [`for...of`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of) com `item` declarado por `let` ou `const`. Outra é o método [`forEach()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach). As duas evitam o problema com as closures.

```js
for (const item of helpText) {
  document.getElementById(item.id).onfocus = () => {
    document.getElementById("help").textContent = item.help;
  };
}

helpText.forEach((item) => {
  document.getElementById(item.id).onfocus = () => {
    showHelp(item.help);
  };
});
```

<!-- fala: A primeira alternativa percorre diretamente os itens com for of e escreve o texto no parágrafo de ajuda quando o campo recebe foco. A segunda usa for each, recebe cada item como parâmetro e chama a função de ajuda dentro do evento. Nos dois casos, cada campo conserva a própria dica. -->

<a name="performance_considerations"></a>
## Considerações sobre desempenho

Como vimos, cada instância de função administra seu próprio escopo e sua própria closure. Se a tarefa dispensa closures, evite criar funções dentro de outras sem necessidade. Isso pode piorar o desempenho do script tanto em velocidade de processamento quanto em consumo de memória.

Por exemplo, ao criar um objeto ou uma classe, normalmente convém associar os métodos ao protótipo do objeto em vez de defini-los dentro do construtor. Se estivessem no construtor, os métodos seriam atribuídos de novo a cada chamada, ou seja, a cada objeto criado.

Considere o caso a seguir.

```js
function MyObject(name, message) {
  this.name = name.toString();
  this.message = message.toString();
  this.getName = function () {
    return this.name;
  };

  this.getMessage = function () {
    return this.message;
  };
}
```

<!-- fala: O construtor recebe um nome e uma mensagem e converte os dois em strings. Depois cria uma função para ler o nome e outra para ler a mensagem. Esse trabalho de criar as duas funções se repete a cada nova instância. -->

Como o código anterior não aproveita as vantagens das closures nesse caso específico, podemos reescrevê-lo de modo a evitar a criação dessas funções dentro do construtor.

```js
function MyObject(name, message) {
  this.name = name.toString();
  this.message = message.toString();
}
MyObject.prototype = {
  getName() {
    return this.name;
  },
  getMessage() {
    return this.message;
  },
};
```

<!-- fala: O construtor continua guardando o nome e a mensagem. Desta vez, o código atribui ao protótipo um objeto com os dois métodos de leitura. Assim, as instâncias podem compartilhar as funções. -->

No entanto, não se recomenda redefinir o protótipo. O próximo exemplo acrescenta os métodos ao protótipo que já existe.

```js
function MyObject(name, message) {
  this.name = name.toString();
  this.message = message.toString();
}
MyObject.prototype.getName = function () {
  return this.name;
};
MyObject.prototype.getMessage = function () {
  return this.message;
};
```

<!-- fala: Preservamos o objeto de protótipo original e acrescentamos a ele primeiro a função que lê o nome e depois a que lê a mensagem. Cada método usa this para consultar os dados da instância que fez a chamada. -->

Nos dois últimos exemplos, todos os objetos podem compartilhar o protótipo herdado e os métodos dispensam uma nova definição a cada objeto criado. Saiba mais em [herança e a cadeia de protótipos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain).
