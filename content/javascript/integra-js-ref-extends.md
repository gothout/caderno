A palavra-chave **`extends`** permite criar uma classe derivada de outra, tanto em [declarações de classe](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/class) quanto em [expressões de classe](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/class).

[Experimente a herança com `extends` na MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends#try_it).

```js
class DateFormatter extends Date {
  getFormattedDate() {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    return `${this.getDate()}-${months[this.getMonth()]}-${this.getFullYear()}`;
  }
}

console.log(new DateFormatter("August 19, 1975 23:15:30").getFormattedDate());
// Expected output: "19-Aug-1975"
```

<!-- fala: A classe DateFormatter estende Date e acrescenta um método de formatação. Ele busca o dia, usa o número do mês como índice de uma lista de abreviações em inglês e lê o ano completo. A data do exemplo aparece como dezenove, agosto abreviado em inglês e mil novecentos e setenta e cinco, separados por hífens. -->

<a name="syntax"></a>
## Sintaxe

```js
class ChildClass extends ParentClass { /* … */ }
```

<!-- fala: Escreva class e o nome da classe derivada. Depois de extends vem a classe base. Dentro das chaves ficam os membros da nova classe. -->

- `ParentClass` é uma expressão cujo resultado é uma função construtora, inclusive uma classe, ou `null`.

<a name="description"></a>
## Descrição

Com a palavra-chave `extends`, você pode criar subclasses tanto de classes que você definiu quanto de objetos nativos.

Um construtor pode servir de classe base se aceitar chamadas com [`new`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new) e tiver a propriedade [`prototype`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/prototype). As duas condições precisam valer. Por exemplo, é possível criar instâncias com certas [funções vinculadas com `bind`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind) e com [`Proxy`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy), mas eles não têm a propriedade `prototype` por padrão. Assim, não podem servir diretamente de base para subclasses.

```js
function OldStyleClass() {
  this.someProperty = 1;
}
OldStyleClass.prototype.someMethod = function () {};

class ChildClass extends OldStyleClass {}

class ModernClass {
  someProperty = 1;
  someMethod() {}
}

class AnotherChildClass extends ModernClass {}
```

<!-- fala: A primeira subclasse estende uma função construtora tradicional. Ela guarda uma propriedade na instância e tem um método no protótipo. A segunda estende uma classe moderna com o mesmo campo e método. Os dois estilos servem de base para extends. -->

A propriedade `prototype` de `ParentClass` precisa ser um [`Object`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object) ou [`null`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/null). Na prática, você raramente precisa se preocupar com isso, pois um `prototype` com um valor primitivo diferente de `null` já não funciona como se esperaria. O operador [`new`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new) ignora esse valor.

```js
function ParentClass() {}
ParentClass.prototype = 3;

class ChildClass extends ParentClass {}
// Uncaught TypeError: Class extends value does not have valid prototype property 3

console.log(Object.getPrototypeOf(new ParentClass()));
// [Object: null prototype] {}
// Not actually a number!
```

<!-- fala: Atribuímos o número três ao prototype da função construtora. Ao tentar estendê-la, recebemos um TypeError porque o protótipo é inválido. Se testarmos separadamente a criação de uma instância da função original, o protótipo será um objeto. O número três é ignorado. -->

`extends` define tanto o protótipo de `ChildClass` quanto o de `ChildClass.prototype`.

| Declaração | Protótipo de `ChildClass` | Protótipo de `ChildClass.prototype` |
| --- | --- | --- |
| Sem cláusula `extends` | `Function.prototype` | `Object.prototype` |
| [`extends null`](#extending_null) | `Function.prototype` | `null` |
| `extends ParentClass` | `ParentClass` | `ParentClass.prototype` |

```js
class ParentClass {}
class ChildClass extends ParentClass {}

// Allows inheritance of static properties
Object.getPrototypeOf(ChildClass) === ParentClass;
// Allows inheritance of instance properties
Object.getPrototypeOf(ChildClass.prototype) === ParentClass.prototype;
```

<!-- fala: No primeiro teste, o protótipo do construtor da classe derivada é a classe base. Por aí vêm os membros estáticos. No segundo, o protótipo de ChildClass ponto prototype é ParentClass ponto prototype. Por aí vêm as propriedades de instância herdadas. -->

À direita de `extends`, você pode usar qualquer expressão que resulte em um construtor. Não precisa ser um identificador. Isso é especialmente útil para criar [mixins](#mix-ins). O valor de `this` nessa expressão vem do contexto que envolve a definição da classe. Se a expressão tentar acessar o nome da própria classe, ocorrerá um [`ReferenceError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ReferenceError), pois a classe ainda não foi inicializada. [`await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await) e [`yield`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/yield) funcionam nessa expressão como de costume.

```js
class SomeClass extends class {
  constructor() {
    console.log("Base class");
  }
} {
  constructor() {
    super();
    console.log("Derived class");
  }
}

new SomeClass();
// Base class
// Derived class
```

<!-- fala: Aqui a expressão depois de extends é a definição de uma classe anônima inteira. Ao criar a instância, a chamada a super imprime primeiro a mensagem da classe base. Em seguida, aparece a mensagem da classe derivada. -->

O construtor da classe base pode devolver qualquer valor. O da classe derivada precisa devolver um objeto ou `undefined`. Caso contrário, o JavaScript lança um [`TypeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError).

```js
class ParentClass {
  constructor() {
    return 1;
  }
}

console.log(new ParentClass()); // ParentClass {}
// The return value is ignored because it's not an object
// This is consistent with function constructors

class ChildClass extends ParentClass {
  constructor() {
    super();
    return 1;
  }
}

console.log(new ChildClass()); // TypeError: Derived constructors may only return object or undefined
```

<!-- fala: A classe base devolve um, mas o operador new ignora esse número e entrega a instância. A classe derivada chama super e também devolve um. Nesse caso, o retorno provoca um erro de tipo. -->

Se o construtor da classe base devolver um objeto, esse objeto será usado como valor de `this` na continuação da inicialização dos [campos da classe](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields) derivada. Essa técnica, chamada de [_return overriding_](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements#returning_overriding_object), permite definir os campos da classe derivada, inclusive os [privados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements), em objetos sem relação com a classe.

<a name="subclassing_built-ins"></a>
### Como criar subclasses de objetos nativos

> **Atenção.** O comitê responsável pelo padrão considera que os mecanismos de herança de classes nativas das versões anteriores da especificação ficaram complexos demais e têm impactos relevantes no desempenho e na segurança. Os métodos nativos mais recentes levam menos em conta as subclasses, e as equipes que implementam os motores [estudam a remoção de alguns desses mecanismos](https://github.com/tc39/proposal-rm-builtin-subclassing). Para acrescentar recursos a objetos nativos, considere usar composição no lugar da herança.

Ao estender uma classe, talvez você espere os comportamentos a seguir.

- Ao chamar um método estático de fábrica, como [`Promise.resolve()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/resolve) ou [`Array.from()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/from), em uma subclasse, a instância devolvida seria sempre da subclasse.
- Ao chamar em uma instância da subclasse um método que cria uma nova instância, como [`Promise.prototype.then()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/then) ou [`Array.prototype.map()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map), o resultado também seria sempre uma instância da subclasse.
- Sempre que possível, os métodos de instância tentariam delegar o trabalho a um conjunto mínimo de métodos básicos. Por exemplo, em uma subclasse de [`Promise`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise), sobrescrever [`then()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/then) alteraria automaticamente o comportamento de [`catch()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/catch). Em uma subclasse de [`Map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map), sobrescrever [`set()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/set) mudaria automaticamente o comportamento do construtor [`Map()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/Map).

Na prática, implementar corretamente essas expectativas dá bastante trabalho.

- A primeira exige que o método estático leia [`this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this) para obter o construtor que vai criar a instância de retorno. Por isso, `[p1, p2, p3].map(Promise.resolve)` lança um erro. Dentro de `Promise.resolve`, o valor de `this` é `undefined`. Uma saída seria recorrer à classe base se `this` não fosse um construtor, como faz [`Array.from()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/from). Mesmo assim, seria preciso dar um tratamento especial à classe base.
- A segunda exige que o método de instância leia [`this.constructor`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/constructor) para descobrir a função construtora. Mas `new this.constructor()` pode quebrar código antigo, porque a propriedade `constructor` é gravável, configurável e não tem nenhuma proteção especial. Por isso, muitos métodos nativos que fazem cópias usam a propriedade [`[Symbol.species]`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/species) do construtor. Por padrão, ela só devolve `this`, o próprio construtor. Porém, `[Symbol.species]` permite executar código arbitrário e criar instâncias de qualquer tipo. Isso levanta questões de segurança e complica bastante as regras de comportamento das subclasses.
- A terceira faz com que as chamadas ao código personalizado sejam observáveis. Isso dificulta várias otimizações. Se alguém chamar o construtor `Map()` com um iterável de _x_ elementos, por exemplo, o construtor precisa fazer _x_ chamadas observáveis a `set()`, em vez de simplesmente copiar os elementos para o armazenamento interno.

Esses problemas também aparecem fora das classes nativas. Ao criar suas próprias classes, provavelmente você terá decisões parecidas pela frente. Nas classes nativas, porém, a possibilidade de otimizar e a segurança têm um peso bem maior. Os métodos nativos mais novos criam sempre instâncias da classe base e chamam o mínimo possível de métodos personalizados. Para criar subclasses de objetos nativos e atender às expectativas anteriores, você precisa sobrescrever todos os métodos que trazem o comportamento padrão embutido. Além disso, novos métodos na classe base podem quebrar o comportamento esperado da subclasse, pois são herdados automaticamente. Por isso, para ampliar os recursos de objetos nativos, é preferível usar [_composição_](#avoiding_inheritance).

<a name="extending_null"></a>
### Como estender null

A ideia de `extends null` era facilitar a criação de [objetos que não herdam de `Object.prototype`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object#null-prototype_objects). Porém, como ainda há questões em aberto sobre a necessidade de chamar `super()` no construtor, na prática não é possível criar uma instância assim sem que o construtor devolva um objeto. [O comitê TC39 trabalha para viabilizar novamente esse recurso](https://github.com/tc39/ecma262/pull/1321).

```js
new (class extends null {})();
// TypeError: Super constructor null of anonymous class is not a constructor

new (class extends null {
  constructor() {}
})();
// ReferenceError: Must call super constructor in derived class before accessing 'this' or returning from derived constructor

new (class extends null {
  constructor() {
    super();
  }
})();
// TypeError: Super constructor null of anonymous class is not a constructor
```

<!-- fala: Há três tentativas independentes. O construtor padrão tenta chamar null como construtor e falha. Um construtor vazio termina sem ter chamado super e provoca um erro de referência. Quando chamamos super explicitamente, voltamos ao erro de tipo porque null não é um construtor. -->

A solução é devolver uma instância explicitamente no construtor.

```js
class NullClass extends null {
  constructor() {
    // Using new.target allows derived classes to
    // have the correct prototype chain
    return Object.create(new.target.prototype);
  }
}

const proto = Object.getPrototypeOf;
console.log(proto(proto(new NullClass()))); // null
```

<!-- fala: Criamos e devolvemos um objeto com o protótipo indicado por new ponto target. Assim, subclasses também recebem a cadeia de protótipos correta. Subindo dois níveis a partir da nova instância de NullClass, encontramos null. -->

<a name="examples"></a>
## Exemplos

<a name="using_extends"></a>
### Como usar extends

O primeiro exemplo cria a classe `Square` a partir da classe `Polygon`. O trecho foi retirado desta [demonstração ao vivo](https://googlechrome.github.io/samples/classes-es6/index.html). Veja também o [código-fonte](https://github.com/GoogleChrome/samples/blob/gh-pages/classes-es6/index.html).

```js
class Square extends Polygon {
  constructor(length) {
    // Here, it calls the parent class' constructor with lengths
    // provided for the Polygon's width and height
    super(length, length);
    // Note: In derived classes, super() must be called before you
    // can use 'this'. Leaving this out will cause a reference error.
    this.name = "Square";
  }

  get area() {
    return this.height * this.width;
  }
}
```

<!-- fala: O quadrado recebe uma medida e a passa duas vezes para o construtor do polígono, como largura e altura. Depois de super, já podemos usar this para definir o nome. O getter da área multiplica as duas dimensões. -->

<a name="extending_plain_objects"></a>
### Como herdar de objetos simples

Classes não podem estender objetos comuns que não sejam construtores. Para herdar de um objeto comum e disponibilizar todas as propriedades dele às instâncias, você pode usar [`Object.setPrototypeOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/setPrototypeOf).

```js
const Animal = {
  speak() {
    console.log(`${this.name} makes a noise.`);
  },
};

class Dog {
  constructor(name) {
    this.name = name;
  }
}

Object.setPrototypeOf(Dog.prototype, Animal);

const d = new Dog("Mitzie");
d.speak(); // Mitzie makes a noise.
```

<!-- fala: Animal é um objeto comum com o método speak. Definimos esse objeto como protótipo de Dog ponto prototype. Ao chamar speak na nova instância de Dog, o método herdado usa o nome Mitzie e informa que ela faz um barulho. -->

<a name="extending_built-in_objects"></a>
### Como estender objetos nativos

O exemplo estende o objeto nativo [`Date`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date). O trecho vem desta [demonstração ao vivo](https://googlechrome.github.io/samples/classes-es6/index.html), que também tem o [código-fonte disponível](https://github.com/GoogleChrome/samples/blob/gh-pages/classes-es6/index.html).

```js
class MyDate extends Date {
  getFormattedDate() {
    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    return `${this.getDate()}-${months[this.getMonth()]}-${this.getFullYear()}`;
  }
}
```

<!-- fala: A classe MyDate herda os métodos de Date. O método novo combina o dia, a abreviação em inglês do mês e o ano completo em uma única string, separando as partes com hífens. -->

<a name="extending_object"></a>
### Como estender `Object`

Por padrão, os objetos do JavaScript herdam de `Object.prototype`. Por isso, à primeira vista, escrever `extends Object` parece redundante. A diferença em relação a omitir `extends` é que o próprio construtor passa a herdar os métodos estáticos de `Object`, como [`Object.keys()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/keys). Porém, como nenhum método estático de `Object` usa o valor de `this`, há pouca vantagem em herdar esses métodos.

O construtor [`Object()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/Object) dá um tratamento especial ao caso das subclasses. Quando é chamado implicitamente por meio de [`super()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super), ele sempre inicializa um novo objeto com `new.target.prototype` como protótipo. Qualquer valor passado a `super()` é ignorado.

```js
class C extends Object {
  constructor(v) {
    super(v);
  }
}

console.log(new C(1) instanceof Number); // false
console.log(C.keys({ a: 1, b: 2 })); // [ 'a', 'b' ]
```

<!-- fala: A classe C estende Object e passa o valor um a super. A nova instância não é um objeto Number. Por outro lado, C herda o método estático keys. Ao usá-lo em um objeto com as chaves a e b, recebemos as duas em um array. -->

Compare esse comportamento ao de uma função personalizada que envolve o construtor sem dar tratamento especial às subclasses.

```js
function MyObject(v) {
  return new Object(v);
}
class D extends MyObject {
  constructor(v) {
    super(v);
  }
}
console.log(new D(1) instanceof Number); // true
```

<!-- fala: A função MyObject chama new Object com o valor recebido e devolve o resultado. A classe D estende essa função. Ao criar D com o número um, o objeto devolvido agora passa no teste de instância de Number. -->

<a name="species"></a>
### Species

Talvez você queira que os métodos de sua classe derivada `MyArray` devolvam objetos [`Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array) comuns. O padrão _species_ permite mudar o construtor usado por padrão.

Por exemplo, quando um método como [`Array.prototype.map()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map) cria um resultado pelo construtor padrão, você pode querer receber um objeto da classe base `Array` no lugar de um `MyArray`. O símbolo [`Symbol.species`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/species) permite fazer essa escolha.

```js
class MyArray extends Array {
  // Overwrite species to the parent Array constructor
  static get [Symbol.species]() {
    return Array;
  }
}

const a = new MyArray(1, 2, 3);
const mapped = a.map((x) => x * x);

console.log(mapped instanceof MyArray); // false
console.log(mapped instanceof Array); // true
```

<!-- fala: A classe MyArray define um getter estático para Symbol ponto species que devolve Array. Aplicamos map para elevar um, dois e três ao quadrado. O resultado tem um, quatro e nove. Ele é uma instância de Array, mas não de MyArray. -->

Muitos métodos nativos de cópia implementam esse comportamento. Veja as ressalvas na seção sobre [subclasses de objetos nativos](#subclassing_built-ins).

<a name="mix-ins"></a>
### Mixins

Subclasses abstratas, ou _mixins_, são modelos para classes. Uma classe só pode ter uma superclasse. Não é possível, por exemplo, herdar diretamente de várias classes utilitárias ao mesmo tempo. A funcionalidade precisa chegar pela superclasse.

Uma maneira de implementar mixins é usar uma função que recebe uma superclasse e devolve uma subclasse que a estende.

```js
const calculatorMixin = (Base) =>
  class extends Base {
    calc() {}
  };

const randomizerMixin = (Base) =>
  class extends Base {
    randomize() {}
  };
```

<!-- fala: Temos duas funções que recebem uma classe base e devolvem uma classe derivada. O primeiro mixin acrescenta o método calc. O segundo acrescenta randomize. -->

Uma classe que usa esses mixins pode ser escrita desta forma.

```js
class Foo {}
class Bar extends calculatorMixin(randomizerMixin(Foo)) {}
```

<!-- fala: Começamos pela classe Foo. Aplicamos primeiro o mixin que acrescenta randomize e, sobre o resultado, o que acrescenta calc. Bar estende a classe resultante e recebe os dois métodos. -->

<a name="avoiding_inheritance"></a>
### Como evitar a herança

Na programação orientada a objetos, a herança cria um acoplamento muito forte. Por padrão, a subclasse herda todos os comportamentos da classe base, e nem sempre é isso que você quer. Considere esta implementação de um `ReadOnlyMap`, um mapa somente para leitura.

```js
class ReadOnlyMap extends Map {
  set() {
    throw new TypeError("A read-only map must be set at construction time.");
  }
}
```

<!-- fala: A classe estende Map e sobrescreve set para sempre lançar um erro de tipo. A intenção é permitir que os dados sejam fornecidos apenas na construção e impedir mudanças posteriores. -->

O problema é que não conseguimos construir um `ReadOnlyMap` com esses dados iniciais, pois o construtor [`Map()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/Map) chama o método `set()` da instância.

```js
const m = new ReadOnlyMap([["a", 1]]); // TypeError: A read-only map must be set at construction time.
```

<!-- fala: Tentamos criar o mapa com uma única entrada, a chave a e o valor um. O próprio construtor recorre ao set que acabamos de bloquear. O erro aparece antes mesmo de obtermos a instância. -->

Poderíamos contornar isso com uma flag privada que indicasse se a instância está em construção. Há, porém, um problema maior no projeto. Ele viola o [princípio da substituição de Liskov](https://en.wikipedia.org/wiki/Liskov_substitution_principle), segundo o qual uma subclasse deve poder ocupar o lugar da superclasse. Uma função que espera um objeto `Map` deveria também conseguir usar um `ReadOnlyMap`. Aqui, ela pode falhar ao fazer isso.

A herança muitas vezes leva ao [problema do círculo e da elipse](https://en.wikipedia.org/wiki/Circle%E2%80%93ellipse_problem). Embora tenham várias características em comum, nenhum dos tipos representa perfeitamente o comportamento do outro. Em geral, a menos que haja uma razão muito boa para usar herança, prefira a composição. Com ela, uma classe mantém uma referência a um objeto de outra classe e usa esse objeto apenas como detalhe de implementação.

```js
class ReadOnlyMap {
  #data;
  constructor(values) {
    this.#data = new Map(values);
  }
  get(key) {
    return this.#data.get(key);
  }
  has(key) {
    return this.#data.has(key);
  }
  get size() {
    return this.#data.size;
  }
  *keys() {
    yield* this.#data.keys();
  }
  *values() {
    yield* this.#data.values();
  }
  *entries() {
    yield* this.#data.entries();
  }
  *[Symbol.iterator]() {
    yield* this.#data[Symbol.iterator]();
  }
}
```

<!-- fala: A nova classe guarda um Map em um campo privado. Ela delega a ele as consultas por chave, a leitura do tamanho e os iteradores de chaves, valores e entradas. Também permite percorrer o mapa diretamente. O método de escrita fica fora da interface pública. -->

Aqui, `ReadOnlyMap` implementa a maioria dos mesmos métodos de `Map` sem ser uma subclasse dele. Isso exige repetir um pouco mais de código, mas reduz o acoplamento entre as classes. Mudanças em `Map` têm menos chance de quebrar `ReadOnlyMap`. Assim, evitamos os [problemas de comportamento das subclasses de objetos nativos](#subclassing_built-ins). Por exemplo, imagine que `Map` ganhe um método utilitário como [`getOrInsert()`](https://github.com/tc39/proposal-upsert) que não chama `set()`. Na solução com herança, `ReadOnlyMap` deixaria de ser somente para leitura, a menos que fosse atualizado para sobrescrever `getOrInsert()` também. Além disso, com a composição, os objetos `ReadOnlyMap` nem sequer têm o método `set`. Isso representa melhor o que oferecem do que lançar um erro durante a execução.

<a name="specifications"></a>
## Especificações

[ECMAScript® Language Specification — Herança com `extends`](https://tc39.es/ecma262/multipage/ecmascript-language-functions-and-classes.html#sec-class-definitions)

<a name="browser_compatibility"></a>
## Compatibilidade com navegadores

A tabela indica a primeira versão com suporte completo em cada ambiente. Os dados vêm do [MDN Browser Compat Data 8.1.13](https://github.com/mdn/browser-compat-data/blob/v8.1.13/javascript/classes.json).

| Ambiente | Herança com `extends` |
| --- | --- |
| Bun | 1.0.0 |
| Chrome | 49, 42–48 (1) |
| Chrome para Android | 49, 42–48 (1) |
| Deno | 1.0 |
| Edge | 13 |
| Firefox | 45 |
| Firefox para Android | 45 |
| Internet Explorer | Sem suporte |
| Node.js | 6.0.0 |
| Quest Browser | 5.0 |
| Opera | 36, 29–35 (1) |
| Opera para Android | 36, 29–35 (1) |
| Safari | 9 |
| Safari no iOS | 9 |
| Samsung Browser | 5.0, 4.0–4.2 (1) |
| WebView para Android | 49, 42–48 (1) |
| WebView no iOS | 9 |

- (1) Nessas versões, o recurso exige modo estrito.

<a name="see_also"></a>
## Veja também

- Guia [Como usar classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_classes)
- [Classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes)
- [`constructor`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/constructor)
- [`class`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/class)
- [`super`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super)
