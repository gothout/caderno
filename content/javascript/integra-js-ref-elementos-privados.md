**Elementos privados** são as versões privadas dos elementos públicos comuns de uma classe, como [campos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields) e métodos. Para criá-los, use o prefixo `#`, a cerquilha. Fazer referência a eles de fora da classe é inválido. O próprio JavaScript garante o encapsulamento desses elementos. Para acessar um elemento privado, você precisa usar a [notação de ponto](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Property_accessors#dot_notation) dentro da classe que o define.

Antes dessa sintaxe, a linguagem não tinha elementos privados nativos. Na herança por protótipos, é possível simular esse comportamento com objetos [`WeakMap`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap#emulating_private_members) ou [closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures#emulating_private_methods_with_closures), mas a sintaxe com `#` é bem mais prática.

> **Observação.** Na MDN, evitamos o termo “propriedade privada”. Uma [propriedade](https://developer.mozilla.org/en-US/docs/Glossary/Property/JavaScript) do JavaScript tem uma chave do tipo string ou símbolo e atributos como `writable`, `enumerable` e `configurable`. Elementos privados não têm nada disso. Embora você use a conhecida notação de ponto para acessá-los, não pode interceptá-los com um [`Proxy`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy), enumerá-los, excluí-los nem manipulá-los pelos métodos de [`Object`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object).

<a name="syntax"></a>
## Sintaxe

```js
class ClassWithPrivate {
  #privateField;
  #privateFieldWithInitializer = 42;

  #privateMethod() {
    // …
  }

  static #privateStaticField;
  static #privateStaticFieldWithInitializer = 42;

  static #privateStaticMethod() {
    // …
  }
}
```

<!-- fala: O exemplo declara dois campos privados de instância, um sem valor explícito e outro com quarenta e dois. Depois vem um método privado. Repetimos o padrão na própria classe com a palavra static. Em todos esses nomes, a cerquilha indica que o elemento é privado. -->

Há algumas restrições adicionais de sintaxe.

- Cada identificador privado declarado na classe precisa ser único. Os elementos estáticos e os de instância compartilham o mesmo espaço de nomes. A única exceção é quando duas declarações formam um par de getter e setter.
- O identificador privado não pode ser `#constructor`.

<a name="description"></a>
## Descrição

A maioria dos elementos de classe tem uma versão privada.

- Campos privados.
- Métodos privados.
- Campos estáticos privados.
- Métodos estáticos privados.
- Getters privados.
- Setters privados.
- Getters estáticos privados.
- Setters estáticos privados.

Esses recursos recebem o nome coletivo de _elementos privados_. Já os [construtores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/constructor) não podem ser privados em JavaScript. Para impedir a criação de instâncias fora da classe, você precisa [usar uma flag privada](#simulating_private_constructors).

Você declara elementos privados com **nomes iniciados por #**, chamados de _hash names_ em inglês. São identificadores com o prefixo `#`. A cerquilha faz parte do nome. Talvez você se lembre da antiga convenção de começar o nome com um sublinhado, como em `_privateField`. Mas um nome privado não é uma propriedade comum com chave do tipo string. Por isso, você não pode acessá-lo dinamicamente com a [notação de colchetes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Property_accessors#bracket_notation).

Fazer referência a nomes com `#` de fora da classe é um erro de sintaxe. Também é erro de sintaxe tentar acessar elementos privados que não tenham sido declarados no corpo da classe ou remover elementos declarados com [`delete`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/delete).

```js
class ClassWithPrivateField {
  #privateField;

  constructor() {
    delete this.#privateField; // Syntax error
    this.#undeclaredField = 42; // Syntax error
  }
}

const instance = new ClassWithPrivateField();
instance.#privateField; // Syntax error
```

<!-- fala: Há três tentativas inválidas no exemplo. Apagar um campo privado declarado, atribuir um valor a um campo privado sem declaração e acessar o campo de fora da classe. Qualquer uma delas basta para causar um erro de sintaxe. -->

Mesmo sendo uma linguagem dinâmica, o JavaScript consegue fazer essa verificação na compilação, pois a cerquilha distingue os identificadores privados das propriedades comuns já na sintaxe.

> **Observação.** O código executado no console do Chrome pode acessar elementos privados de fora da classe. Essa flexibilização da regra de sintaxe do JavaScript só existe nas DevTools.

Se você tentar acessar um elemento privado em um objeto que não tem aquele elemento, o JavaScript lança um [`TypeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError), em vez de devolver `undefined` como faria com uma propriedade comum inexistente.

```js
class C {
  #x;

  static getX(obj) {
    return obj.#x;
  }
}

console.log(C.getX(new C())); // undefined
console.log(C.getX({})); // TypeError: Cannot read private member #x from an object whose class did not declare it
```

<!-- fala: Dentro de C, o método estático getX lê o campo privado x do objeto recebido. A instância de C tem esse campo, mas sem valor explícito, então a leitura dá undefined. Um objeto vazio nem tem o campo, e a leitura lança um erro de tipo. -->

O exemplo também mostra que, dentro da classe, você pode acessar elementos privados a partir de funções estáticas e em instâncias da classe criadas fora dela.

Para verificar se um objeto definido externamente tem determinado elemento privado, use o operador [`in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/in). Ele devolve `true` se o campo ou método privado existir e `false` caso contrário.

```js
class C {
  #x;
  constructor(x) {
    this.#x = x;
  }
  static getX(obj) {
    if (#x in obj) return obj.#x;

    return "obj must be an instance of C";
  }
}
console.log(C.getX(new C("foo"))); // "foo"
console.log(C.getX(new C(0.196))); // 0.196
console.log(C.getX(new C(new Date()))); // the current date and time
console.log(C.getX({})); // "obj must be an instance of C"
```

<!-- fala: Agora getX usa in antes de ler o campo. Em três instâncias de C, a leitura devolve a string foo, o número zero vírgula cento e noventa e seis e a data e a hora atuais. Para o objeto vazio, o método devolve uma mensagem pedindo uma instância de C. -->

O fato de os nomes privados serem sempre declarados de antemão e não poderem ser excluídos tem uma consequência. Se você confirmar com `try...catch` ou com `in` que um objeto já inicializado tem um elemento privado de instância da classe atual, ele deve ter também os outros elementos privados de instância dela. Em geral, um objeto com os elementos privados de uma classe foi construído por essa classe, embora [haja exceções](#returning_overriding_object).

Os elementos privados ficam fora do modelo de [herança por protótipos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain), pois só podem ser acessados dentro da classe que os declara e não são herdados pelas subclasses. Elementos privados com o mesmo nome em classes diferentes são inteiramente independentes e não interagem entre si. Pense neles como metadados externos associados a cada instância e gerenciados pela classe. Por essa razão, [`structuredClone()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone) não copia elementos privados, e [`Object.freeze()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze) e [`Object.seal()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/seal) não têm efeito sobre eles.

Para saber como e quando os campos privados são inicializados, consulte [Campos públicos de classe](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields).

<a name="examples"></a>
## Exemplos

<a name="private_fields"></a>
### Campos privados

Essa categoria inclui campos privados de instância e campos estáticos privados. Só é possível acessá-los de dentro da declaração da classe.

<a name="private_instance_fields"></a>
#### Campos privados de instância

Assim como os campos públicos de instância, os privados têm as características a seguir.

- São adicionados antes de o construtor rodar em uma classe base ou imediatamente após a chamada a [`super()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super) em uma subclasse.
- Só ficam disponíveis nas instâncias da classe.

```js
class ClassWithPrivateField {
  #privateField;

  constructor() {
    this.#privateField = 42;
  }
}

class Subclass extends ClassWithPrivateField {
  #subPrivateField;

  constructor() {
    super();
    this.#subPrivateField = 23;
  }
}

new Subclass(); // In some dev tools, it shows Subclass {#privateField: 42, #subPrivateField: 23}
```

<!-- fala: A classe base grava quarenta e dois em seu campo privado. A subclasse chama super e grava vinte e três em outro campo privado. Algumas ferramentas de desenvolvimento mostram os dois campos ao inspecionar a instância. -->

> **Observação.** O `#privateField` da classe base `ClassWithPrivateField` é privado dessa classe. A classe derivada `Subclass` não pode acessá-lo.

<a name="returning_overriding_object"></a>
#### Quando o construtor devolve um objeto substituto

O construtor de uma classe pode devolver outro objeto para servir de `this` no construtor da classe derivada. A classe derivada pode então definir campos privados nesse objeto. Em outras palavras, é possível “carimbar” campos privados em objetos sem relação com a classe.

```js
class Stamper extends class {
  // A base class whose constructor returns the object it's given
  constructor(obj) {
    return obj;
  }
} {
  // This declaration will "stamp" the private field onto the object
  // returned by the base class constructor
  #stamp = 42;
  static getStamp(obj) {
    return obj.#stamp;
  }
}

const obj = {};
new Stamper(obj);
// `Stamper` calls `Base`, which returns `obj`, so `obj` is
// now the `this` value. `Stamper` then defines `#stamp` on `obj`

console.log(obj); // In some dev tools, it shows {#stamp: 42}
console.log(Stamper.getStamp(obj)); // 42
console.log(obj instanceof Stamper); // false

// You cannot stamp private elements twice
new Stamper(obj); // Error: Initializing an object twice is an error with private fields
```

<!-- fala: O construtor da base devolve o próprio objeto que recebeu. A classe Stamper define nele o campo privado stamp com o valor quarenta e dois. O método de leitura confirma esse valor, embora o teste com instanceof dê falso. Tentar aplicar o mesmo campo privado uma segunda vez ao objeto provoca um erro. -->

> **Atenção.** Esse comportamento pode gerar bastante confusão. Em geral, evite devolver qualquer valor de um construtor, principalmente algo sem relação com `this`.

<a name="private_static_fields"></a>
#### Campos estáticos privados

Assim como os campos estáticos públicos, os privados seguem estas regras.

- São adicionados ao construtor da classe no momento da avaliação da classe.
- Só ficam disponíveis na própria classe.

```js
class ClassWithPrivateStaticField {
  static #privateStaticField = 42;

  static publicStaticMethod() {
    return ClassWithPrivateStaticField.#privateStaticField;
  }
}

console.log(ClassWithPrivateStaticField.publicStaticMethod()); // 42
```

<!-- fala: Um método estático público usa o nome da classe para ler o campo estático privado. A chamada feita pela própria classe devolve quarenta e dois. -->

Há uma restrição para campos estáticos privados. Só a classe que define o campo pode acessá-lo. Isso pode ter resultados inesperados quando você usa [`this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this). No próximo exemplo, ao tentarmos chamar `Subclass.publicStaticMethod()`, o valor de `this` é a classe `Subclass`, em vez de `ClassWithPrivateStaticField`. Isso causa um `TypeError`.

```js
class ClassWithPrivateStaticField {
  static #privateStaticField = 42;

  static publicStaticMethod() {
    return this.#privateStaticField;
  }
}

class Subclass extends ClassWithPrivateStaticField {}

Subclass.publicStaticMethod(); // TypeError: Cannot read private member #privateStaticField from an object whose class did not declare it
```

<!-- fala: Agora o método usa this para acessar o campo privado. A chamada vem da subclasse, então this aponta para ela. A subclasse não tem aquele campo estático privado, e a leitura falha. -->

O mesmo ocorre se você chamar o método com `super`, pois [chamar um método por `super` não faz `this` apontar para a superclasse](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super#calling_methods_from_super).

```js
class ClassWithPrivateStaticField {
  static #privateStaticField = 42;

  static publicStaticMethod() {
    // When invoked through super, `this` still refers to Subclass
    return this.#privateStaticField;
  }
}

class Subclass extends ClassWithPrivateStaticField {
  static callSuperMethod() {
    return super.publicStaticMethod();
  }
}

Subclass.callSuperMethod(); // TypeError: Cannot read private member #privateStaticField from an object whose class did not declare it
```

<!-- fala: A subclasse define um método que chama o método público da base por meio de super. A busca do método começa na base, mas this continua sendo a subclasse. A tentativa de ler o campo estático privado gera o mesmo erro de tipo. -->

Para evitar que a herança quebre o método, prefira sempre acessar campos estáticos privados pelo nome da classe que os declarou, em vez de usar `this`.

<a name="private_methods"></a>
### Métodos privados

Métodos privados incluem métodos privados de instância e métodos estáticos privados. Eles só podem ser acessados de dentro da declaração da classe.

<a name="private_instance_methods"></a>
#### Métodos privados de instância

Os métodos privados de instância têm duas diferenças em relação aos públicos.

- São instalados imediatamente antes dos campos de instância.
- Só ficam disponíveis nas instâncias da classe. Eles não ficam na propriedade `.prototype` da classe.

```js
class ClassWithPrivateMethod {
  #privateMethod() {
    return 42;
  }

  publicMethod() {
    return this.#privateMethod();
  }
}

const instance = new ClassWithPrivateMethod();
console.log(instance.publicMethod()); // 42
```

<!-- fala: O método privado devolve quarenta e dois. De fora da classe chamamos o método público, que por dentro usa this para chamar o privado. O valor que chega ao console é quarenta e dois. -->

Métodos privados de instância também podem ser funções geradoras, funções assíncronas ou funções geradoras assíncronas. É possível criar getters e setters privados seguindo as mesmas regras de sintaxe das versões públicas de [getter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/get) e [setter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/set).

```js
class ClassWithPrivateAccessor {
  #message;

  get #decoratedMessage() {
    return `🎬${this.#message}🛑`;
  }
  set #decoratedMessage(msg) {
    this.#message = msg;
  }

  constructor() {
    this.#decoratedMessage = "hello world";
    console.log(this.#decoratedMessage);
  }
}

new ClassWithPrivateAccessor(); // 🎬hello world🛑
```

<!-- fala: O setter privado guarda a mensagem no campo interno. Quando o construtor lê o valor pelo getter privado, ele recebe o texto hello world com uma claquete antes e um sinal de pare depois. -->

Ao contrário dos públicos, os métodos privados não ficam acessíveis pela propriedade `.prototype` da classe.

```js
class C {
  #method() {}

  static getMethod(x) {
    return x.#method;
  }
}

console.log(C.getMethod(new C())); // [Function: #method]
console.log(C.getMethod(C.prototype)); // TypeError: Receiver must be an instance of class C
```

<!-- fala: O método estático getMethod recebe um objeto e tenta obter dele o método privado de C. Quando passamos uma instância de C, recebemos a função. Quando passamos o próprio protótipo de C, ocorre um TypeError. -->

<a name="private_static_methods"></a>
#### Métodos estáticos privados

Assim como os métodos estáticos públicos, os privados seguem estas regras.

- São adicionados ao construtor da classe no momento da avaliação da classe.
- Só ficam disponíveis na própria classe.

```js
class ClassWithPrivateStaticMethod {
  static #privateStaticMethod() {
    return 42;
  }

  static publicStaticMethod() {
    return ClassWithPrivateStaticMethod.#privateStaticMethod();
  }
}

console.log(ClassWithPrivateStaticMethod.publicStaticMethod()); // 42
```

<!-- fala: O método estático público usa o nome da classe para chamar o método estático privado. O resultado dessa chamada é quarenta e dois. -->

Métodos estáticos privados também podem ser funções geradoras, funções assíncronas ou funções geradoras assíncronas.

A restrição que vimos nos campos estáticos privados também vale para métodos estáticos privados e pode causar o mesmo tipo de surpresa com `this`. No exemplo a seguir, ao tentarmos chamar `Subclass.publicStaticMethod()`, `this` aponta para `Subclass`, em vez de `ClassWithPrivateStaticMethod`. Isso causa um `TypeError`.

```js
class ClassWithPrivateStaticMethod {
  static #privateStaticMethod() {
    return 42;
  }

  static publicStaticMethod() {
    return this.#privateStaticMethod();
  }
}

class Subclass extends ClassWithPrivateStaticMethod {}

console.log(Subclass.publicStaticMethod()); // TypeError: Cannot read private member #privateStaticMethod from an object whose class did not declare it
```

<!-- fala: A chamada do método público parte da subclasse. Ao tentar encontrar o método estático privado em this, a função procura na subclasse um método privado que só pertence à base. O erro ocorre antes que o console consiga imprimir o resultado. -->

<a name="simulating_private_constructors"></a>
### Como simular construtores privados

Muitas linguagens permitem marcar um construtor como privado para impedir que a classe seja instanciada de fora dela mesma. Nesse caso, você precisa recorrer a métodos estáticos de fábrica para criar instâncias ou fica sem qualquer maneira de criá-las externamente. O JavaScript não tem um recurso nativo para isso, mas dá para simular esse comportamento com uma flag estática privada.

```js
class PrivateConstructor {
  static #isInternalConstructing = false;

  constructor() {
    if (!PrivateConstructor.#isInternalConstructing) {
      throw new TypeError("PrivateConstructor is not constructable");
    }
    PrivateConstructor.#isInternalConstructing = false;
    // More initialization logic
  }

  static create() {
    PrivateConstructor.#isInternalConstructing = true;
    const instance = new PrivateConstructor();
    return instance;
  }
}

new PrivateConstructor(); // TypeError: PrivateConstructor is not constructable
PrivateConstructor.create(); // PrivateConstructor {}
```

<!-- fala: A flag começa falsa. Usar new diretamente provoca um erro de tipo. Em um teste separado, a função estática create ativa a flag e chama o construtor. Ele confere a flag, volta a desativá-la e conclui a inicialização. Assim, a fábrica consegue devolver uma instância. -->

<a name="specifications"></a>
## Especificações

[ECMAScript® Language Specification — Campos privados](https://tc39.es/ecma262/multipage/ecmascript-language-lexical-grammar.html#prod-PrivateIdentifier)

<a name="browser_compatibility"></a>
## Compatibilidade com navegadores

A tabela indica a primeira versão com suporte completo em cada ambiente. Os dados vêm do [MDN Browser Compat Data 8.1.13](https://github.com/mdn/browser-compat-data/blob/v8.1.13/javascript/classes.json).

| Ambiente | Campos privados | Teste com `in` | Métodos privados |
| --- | --- | --- | --- |
| Bun | 1.0.0 | 1.0.0 | 1.0.0 |
| Chrome | 74 | 91 | 84 |
| Chrome para Android | 74 | 91 | 84 |
| Deno | 1.0 | 1.9 | 1.0 |
| Edge | 79 | 91 | 84 |
| Firefox | 90 | 90 | 90 |
| Firefox para Android | 90 | 90 | 90 |
| Internet Explorer | Sem suporte | Sem suporte | Sem suporte |
| Node.js | 12.0.0 | 16.4.0 | 14.6.0 |
| Quest Browser | 6.0 | 16.0 | 11.0 |
| Opera | 62 | 77 | 70 |
| Opera para Android | 53 | 64 | 60 |
| Safari | 14.1 | 15 | 15 |
| Safari no iOS | 14.5 | 15 | 15 |
| Samsung Browser | 11.0 | 16.0 | 14.0 |
| WebView para Android | 74 | 91 | 84 |
| WebView no iOS | 14.5 | 15 | 15 |

<a name="see_also"></a>
## Veja também

- Guia [Como usar classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_classes)
- [Classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes)
- [Campos públicos de classe](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields)
- [`class`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/class)
- [Perguntas frequentes sobre a sintaxe privada](https://github.com/tc39/proposal-class-fields/blob/main/PRIVATE_SYNTAX_FAQ.md), na proposta de campos de classe do TC39
- [The semantics of all JS class elements](https://rfrn.org/~shu/2018/05/02/the-semantics-of-all-js-class-elements.html), de Shu-yu Guo (2018)
- [Public and private class fields](https://v8.dev/features/class-fields), no site v8.dev (2018)
