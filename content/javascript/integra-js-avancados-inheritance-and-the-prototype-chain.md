Em programação, *herança* é a passagem de características de um elemento pai para um filho. Isso permite que um código novo reaproveite e amplie os recursos de um código que já existe. O JavaScript implementa a herança por meio de [objetos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#objects). Cada objeto tem uma ligação interna com outro objeto, chamado de *protótipo*. Esse protótipo tem seu próprio protótipo e assim por diante, até chegarmos a um objeto cujo protótipo é `null`. Por definição, `null` não tem protótipo e marca o fim dessa **cadeia de protótipos**. Você pode alterar qualquer membro da cadeia ou até trocar o protótipo durante a execução. Por isso, conceitos como [despacho estático](https://en.wikipedia.org/wiki/Static_dispatch) não existem em JavaScript.

Quem já tem experiência em linguagens baseadas em classes, como Java ou C++, pode achar o JavaScript um pouco confuso, já que ele é [dinâmico](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#dynamic_and_weak_typing) e não tem tipos estáticos. Embora muita gente considere essa confusão uma fraqueza do JavaScript, o modelo de herança por protótipos é, na verdade, mais poderoso que o modelo clássico. É relativamente simples, por exemplo, construir um modelo clássico sobre um modelo de protótipos. É assim que as [classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes) são implementadas.

Hoje, o uso de classes é muito difundido e se tornou um novo paradigma em JavaScript. O padrão de herança, porém, continua o mesmo. As classes escondem boa parte do mecanismo de protótipos, mas ainda é útil entender como ele funciona internamente.

<a name="inheritance_with_the_prototype_chain"></a>
## Herança pela cadeia de protótipos

<a name="inheriting_properties"></a>
### Como herdar propriedades

Objetos JavaScript são conjuntos dinâmicos de propriedades, chamadas de **propriedades próprias**. Os objetos têm uma ligação com um objeto protótipo. Ao acessar uma propriedade, o JavaScript procura primeiro no próprio objeto, depois no protótipo dele, no protótipo desse protótipo e assim por diante. A busca termina quando encontra uma propriedade com o nome procurado ou chega ao fim da cadeia.

> [!NOTE]
> Seguindo o padrão ECMAScript, usamos a notação `someObject.[[Prototype]]` para indicar o protótipo de `someObject`. Você pode consultar e alterar o campo interno `[[Prototype]]` com as funções [`Object.getPrototypeOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getPrototypeOf) e [`Object.setPrototypeOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/setPrototypeOf), respectivamente. Isso equivale a usar o acessor [`__proto__`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/proto), um recurso legado fora do padrão principal e implementado, na prática, por muitos motores JavaScript. Para manter a explicação curta e evitar confusão, usaremos `obj.[[Prototype]]` em lugar de `obj.__proto__`. Essa notação corresponde a `Object.getPrototypeOf(obj)`.
>
> Não confunda esse campo com a propriedade `func.prototype` das funções. Ela indica qual `[[Prototype]]` atribuir a todas as *instâncias* de objetos criadas pela função quando ela atua como construtor. Falaremos sobre a propriedade `prototype` das funções construtoras [mais adiante](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain#constructors).

Há várias formas de especificar o `[[Prototype]]` de um objeto. Vamos listá-las em uma [seção posterior](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain#different_ways_of_creating_and_mutating_prototype_chains). Por enquanto, usaremos a [sintaxe `__proto__`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer#prototype_setter) para ilustrar. Vale observar que a sintaxe `{ __proto__: ... }` é diferente do acessor `obj.__proto__`. A primeira é padronizada e continua em uso.

Em um literal de objeto como `{ a: 1, b: 2, __proto__: c }`, o valor `c`, que precisa ser `null` ou outro objeto, se torna o `[[Prototype]]` do objeto representado pelo literal. As demais chaves, como `a` e `b`, se tornam *propriedades próprias* do objeto. Essa sintaxe tem uma leitura bastante natural quando pensamos em `[[Prototype]]` como uma “propriedade interna” do objeto.

Acompanhe o que acontece ao tentar acessar uma propriedade.

```js
const o = {
  a: 1,
  b: 2,
  // __proto__ sets the [[Prototype]]. It's specified here
  // as another object literal.
  __proto__: {
    b: 3,
    c: 4,
  },
};

// o.[[Prototype]] has properties b and c.
// o.[[Prototype]].[[Prototype]] is Object.prototype (we will explain
// what that means later).
// Finally, o.[[Prototype]].[[Prototype]].[[Prototype]] is null.
// This is the end of the prototype chain, as null,
// by definition, has no [[Prototype]].
// Thus, the full prototype chain looks like:
// { a: 1, b: 2 } ---> { b: 3, c: 4 } ---> Object.prototype ---> null

console.log(o.a); // 1
// Is there an 'a' own property on o? Yes, and its value is 1.

console.log(o.b); // 2
// Is there a 'b' own property on o? Yes, and its value is 2.
// The prototype also has a 'b' property, but it's not visited.
// This is called Property Shadowing

console.log(o.c); // 4
// Is there a 'c' own property on o? No, check its prototype.
// Is there a 'c' own property on o.[[Prototype]]? Yes, its value is 4.

console.log(o.d); // undefined
// Is there a 'd' own property on o? No, check its prototype.
// Is there a 'd' own property on o.[[Prototype]]? No, check its prototype.
// o.[[Prototype]].[[Prototype]] is Object.prototype and
// there is no 'd' property by default, check its prototype.
// o.[[Prototype]].[[Prototype]].[[Prototype]] is null, stop searching,
// no property found, return undefined.
```

<!-- fala: O objeto tem a igual a um e bê igual a dois. Seu protótipo tem bê igual a três e cê igual a quatro. Acima dele vêm o protótipo de Object e, por fim, nulo. A busca por a encontra um no próprio objeto. A busca por bê encontra dois e para ali. A propriedade própria esconde a de mesmo nome do protótipo, o que chamamos de shadowing. Para encontrar cê, é preciso subir um nível e ler quatro. Já a busca por dê chega ao fim da cadeia sem encontrar nada e devolve undefined. -->

Ao atribuir uma propriedade a um objeto, normalmente criamos uma propriedade própria. Uma exceção a essas regras de leitura e escrita ocorre quando um [getter ou setter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects#defining_getters_and_setters) intercepta a operação.

Da mesma forma, você pode criar cadeias de protótipos mais longas. A busca pela propriedade percorre os elos da cadeia.

```js
const o = {
  a: 1,
  b: 2,
  // __proto__ sets the [[Prototype]]. It's specified here
  // as another object literal.
  __proto__: {
    b: 3,
    c: 4,
    __proto__: {
      d: 5,
    },
  },
};

// { a: 1, b: 2 } ---> { b: 3, c: 4 } ---> { d: 5 } ---> Object.prototype ---> null

console.log(o.d); // 5
```

<!-- fala: Mantemos os dois primeiros objetos, mas agora o segundo tem como protótipo um terceiro objeto com dê igual a cinco. A busca por dê passa pelos dois primeiros níveis e encontra cinco nesse novo elo, antes de chegar ao protótipo de Object. -->

<a name="inheriting_methods"></a>
### Como herdar “métodos”

O conceito de “[métodos](https://developer.mozilla.org/en-US/docs/Glossary/Method)” em JavaScript difere do adotado nas linguagens baseadas em classes. Em JavaScript, qualquer função pode ser adicionada a um objeto na forma de uma propriedade. Uma função herdada se comporta como qualquer outra propriedade, inclusive no caso de *shadowing* mostrado acima. Nesse caso, temos uma forma de *sobrescrita de método* (*method overriding*).

Quando uma função herdada é executada como método, o valor de [`this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this) aponta para o objeto que herdou a função, mesmo que ela seja uma propriedade própria do protótipo.

```js
const parent = {
  value: 2,
  method() {
    return this.value + 1;
  },
};

console.log(parent.method()); // 3
// When calling parent.method in this case, 'this' refers to parent

// child is an object that inherits from parent
const child = {
  __proto__: parent,
};
console.log(child.method()); // 3
// When child.method is called, 'this' refers to child.
// So when child inherits the method of parent,
// The property 'value' is sought on child. However, since child
// doesn't have an own property called 'value', the property is
// found on the [[Prototype]], which is parent.value.

child.value = 4; // assign the value 4 to the property 'value' on child.
// This shadows the 'value' property on parent.
// The child object now looks like:
// { value: 4, __proto__: { value: 2, method: [Function] } }
console.log(child.method()); // 5
// Since child now has the 'value' property, 'this.value' means
// child.value instead
```

<!-- fala: O objeto pai guarda o valor dois e um método que soma um ao valor de quem fez a chamada. Chamado pelo pai, o método devolve três. Chamado pelo filho, também devolve três, porque o filho ainda herda o valor dois. Depois atribuímos quatro ao próprio filho. O método continua vindo do pai, mas this aponta para o filho. Agora o resultado é cinco. -->

<a name="constructors"></a>
## Construtores

A vantagem dos protótipos é poder reutilizar um conjunto de propriedades que precisa estar disponível em todas as instâncias, especialmente métodos. Imagine que queremos criar uma série de caixas. Cada caixa é um objeto que guarda um valor acessível pela função `getValue`. Uma primeira implementação poderia ser assim.

```js-nolint
const boxes = [
  { value: 1, getValue() { return this.value; } },
  { value: 2, getValue() { return this.value; } },
  { value: 3, getValue() { return this.value; } },
];
```

<!-- fala: O array contém três caixas com os valores um, dois e três. Cada caixa declara uma função para devolver seu próprio valor. Repare como a definição da função se repete. -->

Essa solução deixa a desejar, pois cada instância tem sua própria propriedade de função que faz exatamente a mesma coisa. É uma repetição desnecessária. Podemos mover `getValue` para o `[[Prototype]]` de todas as caixas.

```js
const boxPrototype = {
  getValue() {
    return this.value;
  },
};

const boxes = [
  { value: 1, __proto__: boxPrototype },
  { value: 2, __proto__: boxPrototype },
  { value: 3, __proto__: boxPrototype },
];
```

<!-- fala: Definimos a função uma única vez em um objeto que servirá de protótipo. As três caixas mantêm seus valores individuais e apontam para esse protótipo em comum. -->

Assim, o método `getValue` de todas as caixas aponta para a mesma função, reduzindo o uso de memória. Ainda é inconveniente, porém, associar `__proto__` manualmente a cada objeto criado. É aqui que entra uma função *construtora*, que define automaticamente o `[[Prototype]]` de cada objeto produzido. Construtores são funções chamadas com [`new`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new).

```js
// A constructor function
function Box(value) {
  this.value = value;
}

// Properties all boxes created from the Box() constructor
// will have
Box.prototype.getValue = function () {
  return this.value;
};

const boxes = [new Box(1), new Box(2), new Box(3)];
```

<!-- fala: A função Box recebe um valor e o guarda na nova instância. O método de leitura fica em Box ponto prototype. Três chamadas com new criam as caixas um, dois e três, todas com acesso ao mesmo método. -->

Dizemos que `new Box(1)` é uma *instância* criada pela função construtora `Box`. O objeto `Box.prototype` se parece muito com o `boxPrototype` que criamos antes. É um objeto comum. Toda instância criada por uma função construtora recebe automaticamente a propriedade [`prototype`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/prototype) do construtor como seu `[[Prototype]]`. Em outras palavras, `Object.getPrototypeOf(new Box()) === Box.prototype`. Por padrão, `Constructor.prototype` tem uma propriedade própria, [`constructor`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/constructor), que referencia a própria função construtora. Assim, `Box.prototype.constructor === Box`. Isso permite acessar o construtor original a partir de qualquer instância.

> [!NOTE]
> Se a função construtora devolver um valor que não seja primitivo, esse valor se tornará o resultado da expressão `new`. Nesse caso, a ligação com `[[Prototype]]` pode ficar incorreta, embora isso não deva acontecer com frequência na prática.

Podemos reescrever a função construtora anterior usando [classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes).

```js
class Box {
  constructor(value) {
    this.value = value;
  }

  // Methods are created on Box.prototype
  getValue() {
    return this.value;
  }
}
```

<!-- fala: Na classe Box, o construtor recebe e armazena o valor. Ao definir o método de leitura no corpo da classe, o JavaScript o cria no protótipo de Box, como fizemos manualmente antes. -->

Classes são uma forma mais conveniente de escrever funções construtoras. Você ainda pode manipular `Box.prototype` para mudar o comportamento de todas as instâncias. Como as classes foram projetadas para abstrair o mecanismo de protótipos, neste tutorial usaremos a sintaxe mais enxuta de funções construtoras para mostrar em detalhes como os protótipos funcionam.

Como `Box.prototype` referencia o mesmo objeto que o `[[Prototype]]` de todas as instâncias, podemos mudar o comportamento de todas elas alterando `Box.prototype`.

```js
function Box(value) {
  this.value = value;
}
Box.prototype.getValue = function () {
  return this.value;
};
const box = new Box(1);

// Mutate Box.prototype after an instance has already been created
Box.prototype.getValue = function () {
  return this.value + 1;
};
box.getValue(); // 2
```

<!-- fala: Criamos uma caixa que guarda um. Só depois trocamos o método do protótipo por uma função que soma um ao valor guardado. Ao chamar o método na caixa que já existia, o resultado é dois. -->

Uma consequência é que fazer uma *nova atribuição* a `Constructor.prototype` (`Constructor.prototype = ...`) é uma má ideia por dois motivos.

- O `[[Prototype]]` das instâncias criadas antes da atribuição passa a apontar para um objeto diferente do `[[Prototype]]` das instâncias criadas depois. Alterar o protótipo de um grupo já não afeta o outro.
- A menos que você redefina manualmente a propriedade `constructor`, já não será possível chegar à função construtora por `instance.constructor`, contrariando o que se poderia esperar. Algumas operações nativas também leem `constructor` e podem não funcionar como esperado quando ela não está definida.

A propriedade `Constructor.prototype` serve para a construção de instâncias. Ela é independente de `Constructor.[[Prototype]]`, que é o protótipo da *própria* função construtora. No caso comum, ele é `Function.prototype`, ou seja, `Object.getPrototypeOf(Constructor) === Function.prototype`.

<a name="implicit_constructors_of_literals"></a>
### Construtores implícitos de literais

Algumas sintaxes literais de JavaScript criam instâncias que definem `[[Prototype]]` de forma implícita. Veja alguns exemplos.

```js
// Object literals (without the `__proto__` key) automatically
// have `Object.prototype` as their `[[Prototype]]`
const object = { a: 1 };
Object.getPrototypeOf(object) === Object.prototype; // true

// Array literals automatically have `Array.prototype` as their `[[Prototype]]`
const array = [1, 2, 3];
Object.getPrototypeOf(array) === Array.prototype; // true

// RegExp literals automatically have `RegExp.prototype` as their `[[Prototype]]`
const regexp = /abc/;
Object.getPrototypeOf(regexp) === RegExp.prototype; // true
```

<!-- fala: Um literal de objeto sem a chave especial recebe o protótipo de Object. Um literal de array recebe o protótipo de Array. Um literal de expressão regular recebe o protótipo de RegExp. As três verificações devolvem verdadeiro. -->

Podemos desfazer essa simplificação de sintaxe e escrever as formas com construtores.

```js
const array = new Array(1, 2, 3);
const regexp = new RegExp("abc");
```

<!-- fala: O array com um, dois e três é criado com new Array. A expressão que procura as letras a, bê e cê em sequência é criada com new RegExp, recebendo a string correspondente. -->

Por exemplo, os “métodos de array”, como [`map()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map), são simplesmente métodos definidos em `Array.prototype`. Por isso, ficam disponíveis automaticamente em todas as instâncias de array.

> [!WARNING]
> Uma prática problemática já foi muito comum, a de estender `Object.prototype` ou outros protótipos nativos. Um exemplo seria definir `Array.prototype.myMethod = function () {...}` e usar `myMethod` em todas as instâncias de array.
>
> Essa prática se chama *monkey patching*. Ela coloca em risco a compatibilidade com versões futuras. Se a linguagem adicionar esse método com outra assinatura, seu código vai parar de funcionar. Isso já levou a episódios como o [SmooshGate](https://developer.chrome.com/blog/smooshgate/) e pode atrapalhar bastante a evolução da linguagem, já que o JavaScript procura “não quebrar a web”.
>
> O **único** bom motivo para estender um protótipo nativo é levar recursos de motores JavaScript mais novos aos antigos, como no caso de `Array.prototype.forEach`.

Por razões históricas, em alguns construtores nativos a própria propriedade `prototype` é uma instância. Por exemplo, `Number.prototype` é um objeto `Number` que envolve o número zero, e `Array.prototype` é um array vazio.

```js
Number.prototype + 1; // 1
Array.prototype.map((x) => x + 1); // []
String.prototype + "a"; // "a"
Boolean.prototype.valueOf(); // false
Function.prototype(); // Function.prototype is a no-op function by itself
```

<!-- fala: Ao somar um ao protótipo de Number, obtemos um. Mapear o protótipo de Array devolve um array vazio. Concatenar a letra a ao protótipo de String produz apenas essa letra. O valor do protótipo de Boolean é falso. Já o próprio protótipo de Function é uma função que pode ser chamada e não faz nada. -->

Isso não vale para construtores definidos por quem programa nem para construtores modernos como `Map`.

```js
Map.prototype.get(1);
// Uncaught TypeError: get method called on incompatible Map.prototype
```

<!-- fala: Tentar consultar a chave um diretamente no protótipo de Map lança um TypeError. O método get exige uma instância compatível de Map. -->

<a name="building_longer_inheritance_chains"></a>
### Como construir cadeias de herança mais longas

A propriedade `Constructor.prototype` se torna o `[[Prototype]]` das instâncias do construtor tal como é, inclusive com o próprio `[[Prototype]]` de `Constructor.prototype`. Por padrão, `Constructor.prototype` é um *objeto comum*. Isso significa que `Object.getPrototypeOf(Constructor.prototype) === Object.prototype`. A exceção é o próprio `Object.prototype`, cujo `[[Prototype]]` é `null`, ou seja, `Object.getPrototypeOf(Object.prototype) === null`. Assim, um construtor típico cria a cadeia de protótipos a seguir.

```js
function Constructor() {}

const obj = new Constructor();
// obj ---> Constructor.prototype ---> Object.prototype ---> null
```

<!-- fala: A nova instância aponta para o objeto prototype do construtor. Esse objeto aponta para o protótipo de Object e a cadeia termina em nulo. -->

Para criar cadeias mais longas, podemos definir o `[[Prototype]]` de `Constructor.prototype` por meio de [`Object.setPrototypeOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/setPrototypeOf).

```js
function Base() {}
function Derived() {}
// Set the `[[Prototype]]` of `Derived.prototype`
// to `Base.prototype`
Object.setPrototypeOf(Derived.prototype, Base.prototype);

const obj = new Derived();
// obj ---> Derived.prototype ---> Base.prototype ---> Object.prototype ---> null
```

<!-- fala: Temos uma função de base e outra derivada. Ligamos o protótipo da derivada ao da base. Quando criamos uma instância da derivada, a busca passa primeiro pelo protótipo da derivada, depois pelo da base, pelo de Object e finalmente chega a nulo. -->

Em termos de classes, isso equivale a usar a sintaxe [`extends`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends).

```js
class Base {}
class Derived extends Base {}

const obj = new Derived();
// obj ---> Derived.prototype ---> Base.prototype ---> Object.prototype ---> null
```

<!-- fala: Ao declarar que a classe Derived estende Base, a própria sintaxe cria a cadeia de protótipos que acabamos de montar manualmente. -->

Talvez você encontre código antigo usando [`Object.create()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/create) para construir a cadeia de herança. No entanto, essa técnica faz uma nova atribuição à propriedade `prototype` e elimina a propriedade própria [`constructor`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/constructor). Por isso, facilita a introdução de erros. Além disso, pode não haver ganho perceptível de desempenho quando os construtores ainda não criaram nenhuma instância.

```js
function Base() {}
function Derived() {}
// Re-assigns `Derived.prototype` to a new object
// with `Base.prototype` as its `[[Prototype]]`
// DON'T DO THIS — use Object.setPrototypeOf to mutate it instead
Derived.prototype = Object.create(Base.prototype);
```

<!-- fala: Neste exemplo de uma prática a evitar, substituímos o protótipo da derivada por um objeto novo que herda do protótipo da base. Isso descarta o objeto de protótipo anterior. A recomendação é preservar esse objeto e mudar sua ligação com Object set prototype of. -->

<a name="inspecting_prototypes_a_deeper_dive"></a>
## Como inspecionar protótipos em detalhes

Vamos examinar um pouco mais de perto o que acontece nos bastidores.

Como vimos, as funções em JavaScript podem ter propriedades. As funções construtoras têm uma propriedade especial chamada `prototype`. O código abaixo é independente. Você pode supor que a página não contém nenhum outro JavaScript. Para aproveitar melhor o exemplo, abra as ferramentas de desenvolvimento do navegador, vá à aba **Console**, copie e cole o JavaScript abaixo e pressione Enter ou Return para executá-lo. A maioria dos navegadores inclui um console nas ferramentas de desenvolvimento. Veja mais informações nas páginas do [Firefox Developer Tools](https://firefox-source-docs.mozilla.org/devtools-user/index.html), [Chrome DevTools](https://developer.chrome.com/docs/devtools/) e [Edge DevTools](https://learn.microsoft.com/en-us/archive/microsoft-edge/legacy/developer/).

```js
function doSomething() {}
console.log(doSomething.prototype);
// It does not matter how you declare the function; a
// function in JavaScript will always have a default
// prototype property — with one exception: an arrow
// function doesn't have a default prototype property:
const doSomethingFromArrowFunction = () => {};
console.log(doSomethingFromArrowFunction.prototype);
```

<!-- fala: Primeiro declaramos uma função comum e consultamos sua propriedade prototype. Depois fazemos o mesmo com uma arrow function. A função comum tem essa propriedade por padrão. Na arrow function, a consulta devolve undefined. -->

Como o console demonstra, `doSomething()` tem uma propriedade `prototype` padrão. Depois da execução, você deve ver um objeto parecido com este.

```plain
{
  constructor: ƒ doSomething(),
  [[Prototype]]: {
    constructor: ƒ Object(),
    hasOwnProperty: ƒ hasOwnProperty(),
    isPrototypeOf: ƒ isPrototypeOf(),
    propertyIsEnumerable: ƒ propertyIsEnumerable(),
    toLocaleString: ƒ toLocaleString(),
    toString: ƒ toString(),
    valueOf: ƒ valueOf()
  }
}
```

<!-- fala: No primeiro nível aparece a propriedade constructor, que aponta de volta para a função doSomething. Ao expandir o protótipo, encontramos o construtor Object e métodos herdados. Entre eles há métodos para consultar propriedades próprias, verificar protótipos e enumerabilidade, converter em texto, inclusive no formato local, e obter um valor. -->

> [!NOTE]
> O console do Chrome usa `[[Prototype]]` para indicar o protótipo de um objeto, seguindo a terminologia da especificação. O Firefox usa `<prototype>`. Para manter a consistência, usaremos `[[Prototype]]`.

Podemos acrescentar propriedades ao protótipo de `doSomething()`.

```js
function doSomething() {}
doSomething.prototype.foo = "bar";
console.log(doSomething.prototype);
```

<!-- fala: Depois de declarar a função, adicionamos a propriedade foo com o texto bar ao objeto guardado em prototype. Em seguida, pedimos ao console que mostre esse objeto. -->

O resultado é o seguinte.

```plain
{
  foo: "bar",
  constructor: ƒ doSomething(),
  [[Prototype]]: {
    constructor: ƒ Object(),
    hasOwnProperty: ƒ hasOwnProperty(),
    isPrototypeOf: ƒ isPrototypeOf(),
    propertyIsEnumerable: ƒ propertyIsEnumerable(),
    toLocaleString: ƒ toLocaleString(),
    toString: ƒ toString(),
    valueOf: ƒ valueOf()
  }
}
```

<!-- fala: Agora foo aparece com o valor bar ao lado da propriedade constructor. O nível seguinte continua trazendo o protótipo de Object e seus métodos. -->

Agora podemos usar o operador `new` para criar uma instância de `doSomething()` baseada nesse protótipo. Para isso, chame a função normalmente, com `new` antes do nome. A chamada com `new` devolve um objeto que é uma instância da função. Em seguida, podemos acrescentar propriedades ao objeto.

Experimente o código abaixo.

```js
function doSomething() {}
doSomething.prototype.foo = "bar"; // add a property onto the prototype
const doSomeInstancing = new doSomething();
doSomeInstancing.prop = "some value"; // add a property onto the object
console.log(doSomeInstancing);
```

<!-- fala: Mantemos foo no protótipo. Criamos uma instância com new e acrescentamos uma propriedade chamada prop diretamente a ela, com o texto some value. Desta vez, mostramos a instância no console. -->

A saída será parecida com esta.

```plain
{
  prop: "some value",
  [[Prototype]]: {
    foo: "bar",
    constructor: ƒ doSomething(),
    [[Prototype]]: {
      constructor: ƒ Object(),
      hasOwnProperty: ƒ hasOwnProperty(),
      isPrototypeOf: ƒ isPrototypeOf(),
      propertyIsEnumerable: ƒ propertyIsEnumerable(),
      toLocaleString: ƒ toLocaleString(),
      toString: ƒ toString(),
      valueOf: ƒ valueOf()
    }
  }
}
```

<!-- fala: No primeiro nível está a propriedade prop da própria instância. Um nível acima aparecem foo e o construtor doSomething. Subindo mais um nível, encontramos de novo o protótipo de Object e seus métodos. -->

Como vimos, o `[[Prototype]]` de `doSomeInstancing` é `doSomething.prototype`. O que isso significa na prática? Ao acessar uma propriedade de `doSomeInstancing`, o ambiente de execução verifica primeiro se a propriedade pertence ao próprio `doSomeInstancing`.

Se `doSomeInstancing` não tiver a propriedade, o ambiente procura em `doSomeInstancing.[[Prototype]]`, ou seja, em `doSomething.prototype`. Se `doSomeInstancing.[[Prototype]]` tiver a propriedade procurada, a busca usará a propriedade desse objeto.

Caso `doSomeInstancing.[[Prototype]]` também não a tenha, a busca segue para `doSomeInstancing.[[Prototype]].[[Prototype]]`. Por padrão, o `[[Prototype]]` do objeto guardado na propriedade `prototype` de uma função comum é `Object.prototype`. Portanto, o próximo lugar a examinar é `doSomeInstancing.[[Prototype]].[[Prototype]]`, também conhecido como `doSomething.prototype.[[Prototype]]` ou simplesmente `Object.prototype`.

Se a propriedade não estiver em `doSomeInstancing.[[Prototype]].[[Prototype]]`, seria hora de procurar em `doSomeInstancing.[[Prototype]].[[Prototype]].[[Prototype]]`. Mas aí não há outro objeto para consultar, porque `Object.prototype.[[Prototype]]` é `null`. Somente depois de percorrer toda a cadeia de ligações `[[Prototype]]` o ambiente de execução conclui que a propriedade não existe e que o resultado da leitura é `undefined`.

Experimente digitar mais um pouco de código no console.

```js
function doSomething() {}
doSomething.prototype.foo = "bar";
const doSomeInstancing = new doSomething();
doSomeInstancing.prop = "some value";
console.log("doSomeInstancing.prop:     ", doSomeInstancing.prop);
console.log("doSomeInstancing.foo:      ", doSomeInstancing.foo);
console.log("doSomething.prop:          ", doSomething.prop);
console.log("doSomething.foo:           ", doSomething.foo);
console.log("doSomething.prototype.prop:", doSomething.prototype.prop);
console.log("doSomething.prototype.foo: ", doSomething.prototype.foo);
```

<!-- fala: Vamos consultar duas propriedades, prop e foo, em três lugares. Primeiro na instância, depois na própria função construtora e por último no objeto guardado na propriedade prototype da função. Antes de ler o resultado, tente prever quais dessas seis consultas vão encontrar um valor. -->

O resultado é o seguinte.

```plain
doSomeInstancing.prop:      some value
doSomeInstancing.foo:       bar
doSomething.prop:           undefined
doSomething.foo:            undefined
doSomething.prototype.prop: undefined
doSomething.prototype.foo:  bar
```

<!-- fala: A instância encontra some value em prop e bar em foo, por herança. A própria função construtora não tem nenhuma dessas propriedades, então as duas consultas devolvem undefined. No objeto de protótipo, prop também fica indefinida, mas foo contém bar. -->

<a name="different_ways_of_creating_and_mutating_prototype_chains"></a>
## Diferentes formas de criar e modificar cadeias de protótipos

Já vimos várias formas de criar objetos e alterar suas cadeias de protótipos. Agora vamos organizar essas abordagens e comparar suas vantagens e desvantagens.

<a name="objects_created_with_syntax_constructs"></a>
### Objetos criados com estruturas da própria sintaxe

```js
const o = { a: 1 };
// The newly created object o has Object.prototype as its [[Prototype]]
// Object.prototype has null as its [[Prototype]].
// o ---> Object.prototype ---> null

const b = ["yo", "sup", "?"];
// Arrays inherit from Array.prototype
// (which has methods indexOf, forEach, etc.)
// The prototype chain looks like:
// b ---> Array.prototype ---> Object.prototype ---> null

function f() {
  return 2;
}
// Functions inherit from Function.prototype
// (which has methods call, bind, etc.)
// f ---> Function.prototype ---> Object.prototype ---> null

const p = { b: 2, __proto__: o };
// It is possible to point the newly created object's [[Prototype]] to
// another object via the __proto__ literal property. (Not to be confused
// with Object.prototype.__proto__ accessors)
// p ---> o ---> Object.prototype ---> null
```

<!-- fala: Um objeto literal aponta para o protótipo de Object. Um array passa primeiro pelo protótipo de Array, de onde vêm métodos como index of e for each. Uma função passa antes pelo protótipo de Function, de onde vêm call e bind. No último exemplo, a chave especial no literal faz o novo objeto apontar para o primeiro. Todas essas cadeias chegam ao protótipo de Object e terminam em nulo. -->

Ao usar a chave `__proto__` em [inicializadores de objeto](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer), fornecer algo diferente de um objeto ou de `null` causa uma falha silenciosa, sem lançar exceção. Ao contrário do setter [`Object.prototype.__proto__`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/proto), o `__proto__` dos literais de objeto é padronizado e otimizado. Pode até ter desempenho melhor que [`Object.create`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/create). Declarar propriedades próprias adicionais no momento da criação também é mais prático com um literal do que com [`Object.create`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/create).

<a name="with_constructor_functions"></a>
### Com funções construtoras

```js
function Graph() {
  this.vertices = [];
  this.edges = [];
}

Graph.prototype.addVertex = function (v) {
  this.vertices.push(v);
};

const g = new Graph();
// g is an object with own properties 'vertices' and 'edges'.
// g.[[Prototype]] is the value of Graph.prototype when new Graph() is executed.
```

<!-- fala: O construtor Graph cria dois arrays vazios, um para os vértices e outro para as arestas. O método que acrescenta um vértice fica no protótipo. Quando usamos new, a instância recebe os dois arrays como propriedades próprias e se liga ao valor que Graph ponto prototype tem naquele momento. -->

As funções construtoras existem desde as primeiras versões do JavaScript. Por isso, são rápidas, bem padronizadas e fáceis de otimizar com compilação *just-in-time* (JIT). Ainda assim, é difícil acertar todos os detalhes. Métodos adicionados dessa forma são enumeráveis por padrão, diferentemente dos métodos definidos pela sintaxe de classe ou dos métodos nativos. Como vimos, criar cadeias de herança mais longas por esse caminho também facilita a introdução de erros.

<a name="with_objectcreate"></a>
### Com Object.create()

Uma chamada a [`Object.create()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/create) cria um novo objeto. O primeiro argumento da função se torna o `[[Prototype]]` desse objeto.

```js
const a = { a: 1 };
// a ---> Object.prototype ---> null

const b = Object.create(a);
// b ---> a ---> Object.prototype ---> null
console.log(b.a); // 1 (inherited)

const c = Object.create(b);
// c ---> b ---> a ---> Object.prototype ---> null

const d = Object.create(null);
// d ---> null (d is an object that has null directly as its prototype)
console.log(d.hasOwnProperty);
// undefined, because d doesn't inherit from Object.prototype
```

<!-- fala: A propriedade a do primeiro objeto vale um. O segundo objeto herda do primeiro e consegue ler esse um. O terceiro herda do segundo, alongando a cadeia. Já o quarto é criado diretamente com protótipo nulo. Como ele não herda do protótipo de Object, a consulta ao método has own property devolve undefined. -->

Assim como a chave `__proto__` nos inicializadores de objeto, `Object.create()` permite definir o protótipo diretamente durante a criação do objeto. Isso permite que o ambiente de execução faça otimizações adicionais. Também é possível criar objetos com protótipo `null` usando `Object.create(null)`. O segundo parâmetro de `Object.create()` permite especificar com precisão os atributos de cada propriedade do novo objeto. Isso tem vantagens e desvantagens.

- Você pode criar propriedades não enumeráveis e definir outros atributos durante a criação do objeto, algo que os literais não permitem.
- O código é bem mais extenso e sujeito a erros que o uso de literais de objeto.
- Pode ser mais lento que um literal, principalmente na criação de muitas propriedades.

<a name="with_classes"></a>
### Com classes

```js
class Rectangle {
  constructor(height, width) {
    this.name = "Rectangle";
    this.height = height;
    this.width = width;
  }
}

class FilledRectangle extends Rectangle {
  constructor(height, width, color) {
    super(height, width);
    this.name = "Filled rectangle";
    this.color = color;
  }
}

const filledRectangle = new FilledRectangle(5, 10, "blue");
// filledRectangle ---> FilledRectangle.prototype ---> Rectangle.prototype ---> Object.prototype ---> null
```

<!-- fala: A classe Rectangle guarda o nome, a altura e a largura. A classe derivada representa um retângulo preenchido. Ela chama o construtor da classe base, atualiza o nome e guarda a cor. Criamos um retângulo azul de altura cinco e largura dez. Sua cadeia passa pelos protótipos do retângulo preenchido, do retângulo comum e de Object antes de chegar a nulo. -->

Para definir estruturas de herança complexas, as classes oferecem a melhor legibilidade e facilidade de manutenção. Os [elementos privados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements) são um recurso sem substituto simples na herança por protótipos. Por outro lado, as classes podem receber menos otimizações que as funções construtoras tradicionais e não são compatíveis com ambientes antigos.

<a name="with_objectsetprototypeof"></a>
### Com Object.setPrototypeOf()

Todos os métodos anteriores definem a cadeia de protótipos na criação do objeto. Já [`Object.setPrototypeOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/setPrototypeOf) permite alterar a propriedade interna `[[Prototype]]` de um objeto existente. Você pode até atribuir um protótipo a um objeto criado sem ele, com `Object.create(null)`, ou remover o protótipo de um objeto definindo-o como `null`.

```js
const obj = { a: 1 };
const anotherObj = { b: 2 };
Object.setPrototypeOf(obj, anotherObj);
// obj ---> anotherObj ---> Object.prototype ---> null
```

<!-- fala: O primeiro objeto tem a propriedade a e o segundo tem bê. Depois de criar os dois, definimos o segundo como protótipo do primeiro. A busca que começa no primeiro agora passa pelo segundo antes de chegar ao protótipo de Object. -->

Sempre que possível, defina o protótipo durante a criação do objeto. Alterá-lo dinamicamente desfaz as otimizações que os motores fizeram para a cadeia de protótipos. Alguns motores podem precisar recompilar o código sem essas otimizações para preservar o comportamento exigido pela especificação.

<a name="with_the___proto___accessor"></a>
### Com o acessor `__proto__`

Os objetos que herdam o setter [`Object.prototype.__proto__`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/proto) podem usá-lo para definir o `[[Prototype]]` de um objeto existente, desde que a chave `__proto__` não tenha sido sobrescrita no objeto.

> [!WARNING]
> Os acessores `Object.prototype.__proto__` são um recurso legado **fora do padrão principal** e seu uso está obsoleto. Quase sempre você deve preferir `Object.setPrototypeOf`.

```js
const obj = {};
// DON'T USE THIS: for example only.
obj.__proto__ = { barProp: "bar val" };
obj.__proto__.__proto__ = { fooProp: "foo val" };
console.log(obj.fooProp);
console.log(obj.barProp);
```

<!-- fala: Este trecho serve apenas para ilustrar a sintaxe antiga. O objeto começa vazio. O primeiro protótipo recebe uma propriedade barProp. Acima dele, outro protótipo recebe fooProp. Mesmo a partir do objeto vazio, conseguimos ler primeiro foo val e depois bar val. -->

Em comparação com `Object.setPrototypeOf`, atribuir a `__proto__` um valor que não seja um objeto nem `null` falha silenciosamente, sem lançar exceção. O acessor também tem compatibilidade um pouco maior com navegadores antigos. Ainda assim, é um recurso legado e obsoleto. Quase sempre você deve preferir `Object.setPrototypeOf`.

<a name="performance"></a>
## Desempenho

Buscar propriedades que ficam muitos níveis acima na cadeia de protótipos pode prejudicar o desempenho. Isso pode fazer diferença em trechos críticos do código. Além disso, a tentativa de acessar uma propriedade inexistente sempre percorre a cadeia inteira.

Ao percorrer as propriedades de um objeto com `for...in`, o laço enumera **todas** as propriedades enumeráveis de chave string na cadeia de protótipos. Para verificar se uma propriedade foi definida no *próprio* objeto ou em algum protótipo, use os métodos [`hasOwnProperty`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwnProperty) ou [`Object.hasOwn`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn). Os objetos que chegam a `Object.prototype` pela cadeia herdam [`hasOwnProperty`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwnProperty) dele, a menos que o método tenha sido sobrescrito em um nível mais próximo. Objetos cujo `[[Prototype]]` é `null` não o herdam. Vamos retomar o exemplo do grafo para ver isso na prática.

```js
function Graph() {
  this.vertices = [];
  this.edges = [];
}

Graph.prototype.addVertex = function (v) {
  this.vertices.push(v);
};

const g = new Graph();
// g ---> Graph.prototype ---> Object.prototype ---> null

g.hasOwnProperty("vertices"); // true
Object.hasOwn(g, "vertices"); // true

g.hasOwnProperty("nope"); // false
Object.hasOwn(g, "nope"); // false

g.hasOwnProperty("addVertex"); // false
Object.hasOwn(g, "addVertex"); // false

Object.getPrototypeOf(g).hasOwnProperty("addVertex"); // true
```

<!-- fala: Tanto o método da instância quanto Object has own confirmam que vertices é uma propriedade própria do grafo. Para o nome inexistente nope, os dois devolvem falso. Para o método addVertex, os dois também devolvem falso, porque esse método foi herdado. Ao consultar o próprio protótipo do grafo, encontramos addVertex como propriedade própria e o resultado é verdadeiro. -->

**Observação.** Verificar apenas se uma propriedade vale [`undefined`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/undefined) **não basta**. É perfeitamente possível que a propriedade exista e tenha recebido o valor `undefined`.

<a name="conclusion"></a>
## Conclusão

Para quem vem de Java ou C++, o JavaScript pode parecer um pouco confuso. Tudo é dinâmico, as decisões acontecem durante a execução e não há tipos estáticos. No modelo de herança que estudamos, trabalhamos com objetos (instâncias) e funções (construtores). Até as próprias funções são instâncias do construtor `Function`. Mesmo as “classes” da sintaxe são funções construtoras em tempo de execução.

As funções construtoras JavaScript têm uma propriedade especial chamada `prototype` que trabalha junto com o operador `new`. A referência ao objeto protótipo é copiada para a propriedade interna `[[Prototype]]` da nova instância. Por exemplo, ao executar `const a1 = new A()`, o JavaScript cria o objeto na memória e, antes de executar a função `A()` com `this` apontando para esse objeto, faz o equivalente a `a1.[[Prototype]] = A.prototype`. Ao acessar uma propriedade da instância, o JavaScript verifica primeiro se ela existe diretamente no objeto. Se não existir, procura em `[[Prototype]]`. A busca é *recursiva*. Ela tenta `a1.doSomething`, `Object.getPrototypeOf(a1).doSomething`, `Object.getPrototypeOf(Object.getPrototypeOf(a1)).doSomething` e assim por diante, até encontrar a propriedade ou até `Object.getPrototypeOf` devolver `null`. Isso significa que todas as propriedades definidas em `prototype` são, na prática, compartilhadas entre as instâncias. Você pode até modificar partes de `prototype` depois e ver as alterações refletidas em todas as instâncias existentes.

No exemplo anterior, se você criar `const a1 = new A(); const a2 = new A();`, a expressão `a1.doSomething` vai se referir a `Object.getPrototypeOf(a1).doSomething`, que é o mesmo `A.prototype.doSomething` definido por você. Em outras palavras, `Object.getPrototypeOf(a1).doSomething`, `Object.getPrototypeOf(a2).doSomething` e `A.prototype.doSomething` são três referências à mesma função. Compare cada par com `===` para verificar a igualdade.

É essencial entender o modelo de herança por protótipos antes de escrever código complexo que dependa dele. Preste atenção ao comprimento das cadeias de protótipos do seu código e divida-as quando necessário para evitar problemas de desempenho. Por fim, **nunca** estenda os protótipos nativos, a menos que o objetivo seja oferecer compatibilidade com recursos de versões mais novas do JavaScript.
