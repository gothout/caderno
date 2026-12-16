O método **`constructor`** é um método especial de uma [classe](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes) que cria e inicializa uma instância dela.

> **Observação.** Esta página apresenta a sintaxe de `constructor`. Para conhecer a propriedade `constructor` encontrada nos objetos, consulte [`Object.prototype.constructor`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/constructor).

[Experimente na MDN o construtor de uma classe JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/constructor#try_it).

```js
class Polygon {
  constructor() {
    this.name = "Polygon";
  }
}

const poly = new Polygon();

console.log(poly.name);
// Expected output: "Polygon"
```

<!-- fala: O construtor da classe Polygon define a propriedade name com a string Polygon. Basta criar uma instância com new e ler o nome na variável poly para ver esse valor no console. -->

<a name="syntax"></a>
## Sintaxe

```js
constructor() { /* … */ }
constructor(argument0) { /* … */ }
constructor(argument0, argument1) { /* … */ }
constructor(argument0, argument1, /* …, */ argumentN) { /* … */ }
```

<!-- fala: O método constructor pode ter uma lista vazia de parâmetros, um parâmetro só ou vários, separados por vírgulas. O corpo vem entre chaves. -->

Há algumas restrições adicionais de sintaxe.

- Um método de classe não estático cujo nome `constructor` não seja calculado não pode ser um [getter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/get), um [setter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/set), uma [função assíncrona](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function) ou uma [função geradora](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function*).
- Uma classe não pode ter mais de um método `constructor`.

<a name="description"></a>
## Descrição

Com um construtor, você pode definir toda a inicialização personalizada que precisa acontecer antes de os demais métodos serem chamados na instância.

```js
class Person {
  constructor(name) {
    this.name = name;
  }

  introduce() {
    console.log(`Hello, my name is ${this.name}`);
  }
}

const otto = new Person("Otto");

otto.introduce(); // Hello, my name is Otto
```

<!-- fala: O construtor de Person recebe um nome e o guarda na nova pessoa. Criamos uma instância com o nome Otto. Quando chamamos o método de apresentação, ele já consegue dizer que o nome da pessoa é Otto. -->

Se você não escrever seu próprio construtor, o JavaScript fornece um construtor padrão. Se a classe for uma classe base, esse construtor é vazio.

```js
constructor() {}
```

<!-- fala: Na classe base, o construtor padrão equivale a um método constructor sem parâmetros nem instruções no corpo. -->

Se a classe for derivada, o construtor padrão chama o construtor da classe base e repassa todos os argumentos recebidos.

```js
constructor(...args) {
  super(...args);
}
```

<!-- fala: A versão explícita reúne os argumentos com rest e usa spread para repassá-los a super. É o comportamento que esperamos do construtor padrão da classe derivada. -->

> **Observação.** Há uma diferença entre o construtor explícito acima e o construtor padrão. O padrão não chega a chamar o [iterador do array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/Symbol.iterator) para fazer o [spread dos argumentos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax).

É isso que permite que o código a seguir funcione.

```js
class ValidationError extends Error {
  printCustomerMessage() {
    return `Validation failed :-( (details: ${this.message})`;
  }
}

try {
  throw new ValidationError("Not a valid phone number");
} catch (error) {
  if (error instanceof ValidationError) {
    console.log(error.name); // This is Error instead of ValidationError!
    console.log(error.printCustomerMessage());
  } else {
    console.log("Unknown error", error);
    throw error;
  }
}
```

<!-- fala: A classe ValidationError estende Error e só acrescenta um método que prepara a mensagem para o cliente. Lançamos um erro de telefone inválido e verificamos o tipo com instanceof. A mensagem chega à instância, mas a propriedade name ainda diz Error. Se o erro for de outro tipo, o código o registra e o lança de novo. -->

A classe `ValidationError` dispensa um construtor explícito porque não precisa de uma inicialização personalizada. O construtor padrão cuida de inicializar a classe base `Error` com o argumento recebido.

No entanto, se você definir seu próprio construtor em uma classe que deriva de outra, deve chamar explicitamente o construtor da classe base com [`super()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super). Veja um exemplo.

```js
class ValidationError extends Error {
  constructor(message) {
    super(message); // call parent class constructor
    this.name = "ValidationError";
    this.code = "42";
  }

  printCustomerMessage() {
    return `Validation failed :-( (details: ${this.message}, code: ${this.code})`;
  }
}

try {
  throw new ValidationError("Not a valid phone number");
} catch (error) {
  if (error instanceof ValidationError) {
    console.log(error.name); // Now this is ValidationError!
    console.log(error.printCustomerMessage());
  } else {
    console.log("Unknown error", error);
    throw error;
  }
}
```

<!-- fala: O novo construtor passa a mensagem a super e depois personaliza o nome e o código do erro. No mesmo teste de telefone inválido, o nome agora é ValidationError, e a mensagem para o cliente também inclui o código quarenta e dois. -->

Quando você usa [`new`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new) em uma classe, o JavaScript segue estas etapas.

1. Se a classe for derivada, executa o trecho do corpo de `constructor` anterior à chamada a `super()`. Esse trecho não deve acessar `this`, que ainda não foi inicializado.
2. Se a classe for derivada, executa a chamada a `super()`. Ela inicializa a classe base seguindo o mesmo processo.
3. Inicializa os [campos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields) da classe atual.
4. Executa a parte do corpo de `constructor` que vem depois de `super()` ou, no caso de uma classe base, o corpo inteiro.

Dentro de `constructor`, você pode acessar o objeto em criação com [`this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this) e descobrir qual classe foi chamada com [`new`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new) por meio de [`new.target`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new.target). Os métodos, inclusive [getters](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/get) e [setters](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/set), e a [cadeia de protótipos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain) já estão disponíveis no objeto antes da execução do construtor da classe base. Assim, até o construtor da superclasse consegue chamar métodos da subclasse. Porém, se esses métodos usarem `this`, a inicialização do objeto ainda estará incompleta. Ler campos públicos da classe derivada nesse momento resulta em `undefined`. Ler campos privados causa um `TypeError`.

```js
new (class C extends class B {
  constructor() {
    console.log(this.foo());
  }
} {
  #a = 1;
  foo() {
    return this.#a; // TypeError: Cannot read private member #a from an object whose class did not declare it
    // It's not really because the class didn't declare it,
    // but because the private field isn't initialized yet
    // when the superclass constructor is running
  }
})();
```

<!-- fala: A classe C estende B. O construtor de B encontra e chama o método foo de C, mas o método tenta ler o campo privado a. A declaração existe. O erro de tipo surge porque a inicialização desse campo só vai acontecer depois que o construtor da classe base terminar. -->

O método `constructor` pode ter um valor de retorno. O construtor da classe base pode devolver qualquer valor. Já o de uma classe derivada precisa devolver um objeto ou `undefined`. Outro valor provoca um [`TypeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError).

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
    return 1;
  }
}

console.log(new ChildClass()); // TypeError: Derived constructors may only return object or undefined
```

<!-- fala: Os dois construtores tentam devolver o número um. Na classe base, o valor primitivo é ignorado e recebemos a instância. Na classe derivada, a tentativa de devolver o mesmo número causa um erro de tipo. -->

Se o construtor da classe base devolver um objeto, ele será o valor de `this` sobre o qual os [campos da classe](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields) derivada serão definidos. Essa técnica é chamada de [`return overriding`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements#returning_overriding_object). Ela permite definir os campos da classe derivada, inclusive os [privados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements), em objetos que não têm relação com a classe.

O `constructor` segue a sintaxe comum de [métodos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Method_definitions). Você pode usar [valores padrão para parâmetros](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters), [parâmetros rest](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/rest_parameters) e outros recursos dessa sintaxe.

```js
class Person {
  constructor(name = "Anonymous") {
    this.name = name;
  }
  introduce() {
    console.log(`Hello, my name is ${this.name}`);
  }
}

const person = new Person();
person.introduce(); // Hello, my name is Anonymous
```

<!-- fala: O parâmetro name tem como padrão a palavra inglesa Anonymous. Criamos uma pessoa sem passar nome. Quando ela se apresenta, a mensagem usa esse nome padrão. -->

O nome do construtor precisa aparecer literalmente na definição. [Propriedades com nome calculado](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer#computed_property_names) não podem servir de construtor.

```js
class Foo {
  // This is a computed property. It will not be picked up as a constructor.
  ["constructor"]() {
    console.log("called");
    this.a = 1;
  }
}

const foo = new Foo(); // No log
console.log(foo); // Foo {}
foo.constructor(); // Logs "called"
console.log(foo); // Foo { a: 1 }
```

<!-- fala: O método tem o nome constructor escrito como string entre colchetes. Ao usar new Foo, nada é impresso e a instância começa vazia. Só quando chamamos esse método explicitamente aparece a mensagem e a propriedade a recebe o valor um. -->

Métodos assíncronos, métodos geradores e acessores de instância não podem ter o nome não calculado `constructor`. A mesma restrição vale para campos estáticos e de instância. Nomes privados não podem ser `#constructor`. Qualquer membro não estático com o nome não calculado `constructor` precisa ser um método comum.

<a name="examples"></a>
## Exemplos

<a name="using_the_constructor"></a>
### Como usar o construtor

O trecho a seguir vem do [exemplo de classes](https://github.com/GoogleChrome/samples/blob/gh-pages/classes-es6/index.html), que você também pode [executar no navegador](https://googlechrome.github.io/samples/classes-es6/index.html).

```js
class Square extends Polygon {
  constructor(length) {
    // Here, it calls the parent class' constructor with lengths
    // provided for the Polygon's width and height
    super(length, length);
    // NOTE: In derived classes, `super()` must be called before you
    // can use `this`. Leaving this out will cause a ReferenceError.
    this.name = "Square";
  }

  get area() {
    return this.height * this.width;
  }

  set area(value) {
    this.height = value ** 0.5;
    this.width = value ** 0.5;
  }
}
```

<!-- fala: A classe Square deriva de Polygon. O construtor passa a medida do lado duas vezes para super, uma para a largura e outra para a altura. Só depois define o nome do quadrado. O getter da área multiplica os lados, e o setter tira a raiz quadrada da área para atualizar as duas medidas. -->

<a name="calling_super_in_a_constructor_bound_to_a_different_prototype"></a>
### Como chamar super em um construtor vinculado a outro protótipo

`super()` chama o construtor que serve de protótipo da classe atual. Se você mudar o protótipo da própria classe, `super()` vai chamar o construtor que passou a ser o novo protótipo. Já mudar o protótipo do objeto guardado na propriedade `prototype` da classe não afeta qual construtor `super()` chama.

```js
class Polygon {
  constructor() {
    this.name = "Polygon";
  }
}

class Rectangle {
  constructor() {
    this.name = "Rectangle";
  }
}

class Square extends Polygon {
  constructor() {
    super();
  }
}

// Make Square extend Rectangle (which is a base class) instead of Polygon
Object.setPrototypeOf(Square, Rectangle);

const newInstance = new Square();

// newInstance is still an instance of Polygon, because we didn't
// change the prototype of Square.prototype, so the prototype chain
// of newInstance is still
//   newInstance --> Square.prototype --> Polygon.prototype
console.log(newInstance instanceof Polygon); // true
console.log(newInstance instanceof Rectangle); // false

// However, because super() calls Rectangle as constructor, the name property
// of newInstance is initialized with the logic in Rectangle
console.log(newInstance.name); // Rectangle
```

<!-- fala: Square começa estendendo Polygon. Mudamos o protótipo da própria classe Square para Rectangle, mas deixamos intacta a cadeia dos objetos de instância. Por isso, a instância ainda passa no teste com Polygon e falha no teste com Rectangle. Já o nome vem do construtor chamado por super e aparece como Rectangle. -->

<a name="specifications"></a>
## Especificações

[ECMAScript® Language Specification — Construtor](https://tc39.es/ecma262/multipage/ecmascript-language-functions-and-classes.html#sec-static-semantics-constructormethod)

<a name="browser_compatibility"></a>
## Compatibilidade com navegadores

A tabela indica a primeira versão com suporte completo em cada ambiente. Os dados vêm do [MDN Browser Compat Data 8.1.13](https://github.com/mdn/browser-compat-data/blob/v8.1.13/javascript/classes.json).

| Ambiente | Construtor |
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
- [Blocos de inicialização estática](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Static_initialization_blocks)
- [`class`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/class)
- [`super()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super)
- [`Object.prototype.constructor`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/constructor)
