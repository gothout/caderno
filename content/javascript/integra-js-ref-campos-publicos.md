**Campos públicos** são propriedades graváveis, enumeráveis e configuráveis definidas em cada instância da classe ou no próprio construtor.

<a name="syntax"></a>
## Sintaxe

```js
class ClassWithField {
  instanceField;
  instanceFieldWithInitializer = "instance field";
  static staticField;
  static staticFieldWithInitializer = "static field";
}
```

<!-- fala: A classe declara dois campos de instância e dois campos estáticos. Em cada par, o primeiro aparece só com o nome e o segundo já recebe uma string como valor inicial. -->

Há algumas restrições adicionais de sintaxe.

- Uma propriedade estática, seja campo ou método, não pode se chamar `prototype`.
- Um campo de classe, estático ou de instância, não pode se chamar `constructor`.

<a name="description"></a>
## Descrição

Esta página apresenta em detalhes os campos públicos de instância.

- Para campos públicos estáticos, consulte [`static`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static).
- Para campos privados, consulte [Elementos privados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements).
- Para métodos públicos, consulte [Definições de métodos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Method_definitions).
- Para acessores públicos, consulte [getter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/get) e [setter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/set).

Os campos públicos de instância existem em toda instância criada a partir de uma classe. Ao declarar um campo público, você garante que ele estará sempre presente e ajuda a própria definição da classe a documentar sua estrutura.

Em uma classe base, os campos públicos de instância são adicionados na construção, antes da execução do corpo do construtor. Em uma subclasse, eles são adicionados logo após o retorno de `super()`. Campos sem inicializador recebem `undefined`. Assim como os nomes de propriedades, os nomes de campos podem ser calculados.

```js
const PREFIX = "prefix";

class ClassWithField {
  field;
  fieldWithInitializer = "instance field";
  [`${PREFIX}Field`] = "prefixed field";
}

const instance = new ClassWithField();
console.log(Object.hasOwn(instance, "field")); // true
console.log(instance.field); // undefined
console.log(instance.fieldWithInitializer); // "instance field"
console.log(instance.prefixField); // "prefixed field"
```

<!-- fala: O teste com Object ponto hasOwn confirma que o campo sem valor explícito existe, embora a leitura dê undefined. O segundo campo guarda uma string. Para o terceiro, a classe combina o texto da constante PREFIX com a palavra Field e cria o nome prefixField. -->

Um nome de campo calculado só é avaliado uma vez, [na definição da classe](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes#evaluation_order). Assim, cada classe tem um conjunto fixo de nomes de campos. Usar nomes calculados não permite que duas instâncias recebam nomes diferentes para o mesmo campo. Na expressão que calcula o nome, `this` tem o valor de `this` do contexto ao redor da definição da classe. Tentar acessar o nome da própria classe causa um [`ReferenceError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ReferenceError), pois ela ainda não foi inicializada. [`await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await) e [`yield`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/yield) funcionam nessa expressão como de costume.

```js
class C {
  [Math.random()] = 1;
}

console.log(new C());
console.log(new C());
// Both instances have the same field name
```

<!-- fala: Usamos Math ponto random entre colchetes para escolher o nome do campo. O sorteio acontece uma vez, na definição de C. Quando criamos duas instâncias, as duas têm um campo com o mesmo nome aleatório e o valor um. -->

No inicializador do campo, [`this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this) se refere à instância em construção. Já [`super`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super) permite acessar a propriedade `prototype` da classe base, que contém os métodos de instância da base, mas não os campos de instância dela.

```js
class Base {
  baseField = "base field";
  anotherBaseField = this.baseField;
  baseMethod() {
    return "base method output";
  }
}

class Derived extends Base {
  subField = super.baseMethod();
}

const base = new Base();
const sub = new Derived();

console.log(base.anotherBaseField); // "base field"

console.log(sub.subField); // "base method output"
```

<!-- fala: Na classe base, o segundo campo copia o valor do primeiro por meio de this. Na derivada, usamos super para chamar um método da base e guardamos o texto devolvido no campo da subclasse. -->

A expressão que inicializa o campo é avaliada toda vez que você cria uma instância. Como cada instância tem um valor diferente para `this`, a expressão consegue acessar propriedades específicas daquele objeto.

```js
class C {
  obj = {};
}

const instance1 = new C();
const instance2 = new C();
console.log(instance1.obj === instance2.obj); // false
```

<!-- fala: O campo obj começa com um objeto vazio. Cada nova instância de C cria seu próprio objeto. Ao comparar as duas referências com igualdade estrita, obtemos falso. -->

A avaliação da expressão é síncrona. Você não pode usar [`await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await) nem [`yield`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/yield) na expressão que inicializa o campo. Para entender o motivo, pense nessa expressão como se ela estivesse implicitamente dentro de uma função.

Os campos de instância já estão disponíveis quando a parte correspondente do construtor começa a usá-los. Por isso, você pode ler seus valores dentro do construtor. Porém, como os campos da classe derivada só são definidos depois do retorno de `super()`, o construtor da classe base não tem acesso aos campos da classe derivada.

```js
class Base {
  constructor() {
    console.log("Base constructor:", this.field);
  }
}

class Derived extends Base {
  field = 1;
  constructor() {
    super();
    console.log("Derived constructor:", this.field);
    this.field = 2;
  }
}

const instance = new Derived();
// Base constructor: undefined
// Derived constructor: 1
console.log(instance.field); // 2
```

<!-- fala: No construtor da base, a leitura de field ainda dá undefined. Assim que super retorna, o campo da subclasse recebe um. O construtor da subclasse mostra esse um e depois grava dois. Na instância pronta, lemos dois. -->

Os campos são adicionados um a um. Os inicializadores podem usar os valores de campos declarados acima deles, mas ainda não contam com os valores dos campos declarados abaixo. Todos os métodos de instância e estáticos já foram adicionados e estão acessíveis. Porém, uma chamada pode ter um resultado inesperado se o método usar campos que aparecem abaixo daquele que está sendo inicializado.

```js
class C {
  a = 1;
  b = this.c;
  c = this.a + 1;
  d = this.c + 1;
}

const instance = new C();
console.log(instance.d); // 3
console.log(instance.b); // undefined
```

<!-- fala: A recebe um. B tenta copiar C antes que C esteja pronto e fica com undefined. Depois, C recebe A mais um, ou seja, dois. D recebe C mais um e chega a três. Por isso, o console mostra três e depois undefined. -->

> **Observação.** A ordem tem importância ainda maior para [campos privados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements). Acessar um campo privado que ainda não foi inicializado causa um [`TypeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError), mesmo que o campo esteja declarado mais adiante. Se ele nem sequer tiver sido declarado, haverá um [`SyntaxError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SyntaxError) antes da execução.

O JavaScript adiciona campos de classe com a operação interna [`[[DefineOwnProperty]]`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy/defineProperty), que, em essência, equivale a [`Object.defineProperty()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty). Por isso, uma declaração de campo em uma classe derivada não chama o setter da classe base. Escrever `this.field = …` no construtor tem outro comportamento.

```js
class Base {
  set field(val) {
    console.log(val);
  }
}

class DerivedWithField extends Base {
  field = 1;
}

const instance = new DerivedWithField(); // No log

class DerivedWithConstructor extends Base {
  constructor() {
    super();
    this.field = 1;
  }
}

const instance2 = new DerivedWithConstructor(); // Logs 1
```

<!-- fala: A classe base tem um setter que imprime o valor recebido. A primeira subclasse declara um campo com valor um. A criação da instância não imprime nada. A outra subclasse faz a atribuição por meio de this dentro do construtor. Nesse caso, o setter herdado imprime um. -->

> **Observação.** Antes da conclusão da especificação dos campos de classe com a operação `[[DefineOwnProperty]]`, a maioria dos transpiladores, inclusive [Babel](https://babeljs.io/) e [tsc](https://www.typescriptlang.org/), convertia os campos para a forma de `DerivedWithConstructor`. A diferença de comportamento provocou bugs sutis depois da padronização dos campos de classe.

<a name="examples"></a>
## Exemplos

<a name="using_class_fields"></a>
### Como usar campos de classe

Os inicializadores de campos não têm acesso direto aos argumentos do construtor. Por isso, normalmente produzem o mesmo valor para cada instância, exceto quando a mesma expressão pode gerar um valor diferente a cada avaliação, como em [`Math.random()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/random) ou em inicializadores de objetos.

```js
class Person {
  name = nameArg; // nameArg is out of scope of the constructor
  constructor(nameArg) {}
}
```

<!-- fala: O parâmetro nameArg só existe dentro do construtor. O inicializador de name fica fora desse escopo e não consegue ler o argumento dessa maneira. -->

```js
class Person {
  // All instances of Person will have the same name
  name = "Dragomir";
}
```

<!-- fala: Aqui o campo name começa com a string Dragomir. Toda nova instância de Person recebe esse mesmo nome inicial. -->

Mesmo declarar um campo vazio tem uma vantagem. A declaração indica que o campo existe. Isso permite que tanto os verificadores de tipos quanto as pessoas que leem o código analisem a estrutura da classe sem executá-la.

```js
class Person {
  name;
  age;
  constructor(name, age) {
    this.name = name;
    this.age = age;
  }
}
```

<!-- fala: Antes do construtor, declaramos os campos de nome e idade. O construtor recebe os dois valores e os atribui aos campos da pessoa. -->

O código anterior parece repetitivo, mas pense em um caso em que `this` seja modificado dinamicamente. A declaração explícita deixa claro quais campos estarão presentes na instância com certeza.

```js
class Person {
  name;
  age;
  constructor(properties) {
    Object.assign(this, properties);
  }
}
```

<!-- fala: Agora o construtor copia as propriedades recebidas com Object ponto assign. Mesmo sem saber quais propriedades vão chegar, conseguimos ver na definição da classe que toda pessoa terá os campos de nome e idade. -->

Como os inicializadores da classe derivada são avaliados depois da execução do construtor da classe base, eles conseguem acessar propriedades criadas por esse construtor.

```js
class Person {
  name;
  age;
  constructor(name, age) {
    this.name = name;
    this.age = age;
  }
}

class Professor extends Person {
  name = `Professor ${this.name}`;
}

console.log(new Professor("Radev", 54).name); // "Professor Radev"
```

<!-- fala: O construtor de Person já guardou Radev como nome e cinquenta e quatro como idade. Ao inicializar o campo name, a subclasse lê o nome que a base gravou e acrescenta o título Professor. O console mostra Professor Radev. -->

<a name="specifications"></a>
## Especificações

[ECMAScript® Language Specification — Campos públicos](https://tc39.es/ecma262/multipage/ecmascript-language-functions-and-classes.html#prod-FieldDefinition)

<a name="browser_compatibility"></a>
## Compatibilidade com navegadores

A tabela indica a primeira versão com suporte completo em cada ambiente. Os dados vêm do [MDN Browser Compat Data 8.1.13](https://github.com/mdn/browser-compat-data/blob/v8.1.13/javascript/classes.json).

| Ambiente | Campos públicos |
| --- | --- |
| Bun | 1.0.0 |
| Chrome | 72 |
| Chrome para Android | 72 |
| Deno | 1.0 |
| Edge | 79 |
| Firefox | 69 |
| Firefox para Android | 79 |
| Internet Explorer | Sem suporte |
| Node.js | 12.0.0 |
| Quest Browser | 6.0 |
| Opera | 60 |
| Opera para Android | 51 |
| Safari | 16, 14.1–15.6 (1), 14 (2) |
| Safari no iOS | 16, 14.5–15.6 (1), 14 (2) |
| Samsung Browser | 11.0 |
| WebView para Android | 72 |
| WebView no iOS | 16, 14.5–15.6 (1), 14 (2) |

- (1) Suporte parcial. Parênteses em inicializadores de campo podem causar `ReferenceError`. Veja o [bug 236843 do WebKit](https://webkit.org/b/236843).
- (2) Suporte parcial. Essas versões não aceitam campos estáticos públicos. Veja o [bug 194095 do WebKit](https://webkit.org/b/194095).

<a name="see_also"></a>
## Veja também

- Guia [Como usar classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_classes)
- [Classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes)
- [Elementos privados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements)
- [`class`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/class)
- [The semantics of all JS class elements](https://rfrn.org/~shu/2018/05/02/the-semantics-of-all-js-class-elements.html), de Shu-yu Guo (2018)
- [Public and private class fields](https://v8.dev/features/class-fields), no site v8.dev (2018)
