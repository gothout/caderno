A palavra-chave **`static`** define um [método ou campo estático](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes#static_methods_and_fields) de uma classe. Ela também permite declarar um [bloco de inicialização estática](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Static_initialization_blocks), assunto detalhado na página do link. Para acessar uma propriedade estática, use a própria classe. A propriedade não fica diretamente disponível nas instâncias.

Métodos estáticos costumam ser funções utilitárias, como as que criam ou clonam objetos. Propriedades estáticas são úteis para caches, configurações fixas e outros dados que você não precisa repetir em todas as instâncias.

> **Observação.** No contexto das classes, a MDN Web Docs usa os termos “propriedades” e “[campos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields)” como sinônimos.

[Experimente os membros estáticos de uma classe na MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static#try_it).

```js
class ClassWithStaticMethod {
  static staticProperty = "someValue";
  static staticMethod() {
    return "static method has been called.";
  }
  static {
    console.log("Class static initialization block called");
    // Expected output: "Class static initialization block called"
  }
}

console.log(ClassWithStaticMethod.staticProperty);
// Expected output: "someValue"
console.log(ClassWithStaticMethod.staticMethod());
// Expected output: "static method has been called."
```

<!-- fala: Ao definir a classe, já vemos no console a mensagem do bloco de inicialização estática. Em seguida, lemos a propriedade estática pelo nome da classe e chamamos o método estático. O console mostra o valor guardado e a mensagem que confirma a chamada. -->

<a name="syntax"></a>
## Sintaxe

```js
class ClassWithStatic {
  static staticField;
  static staticFieldWithInitializer = value;
  static staticMethod() {
    // …
  }
}
```

<!-- fala: A palavra static vem antes do nome do campo ou do método. O primeiro campo não tem valor explícito. O segundo recebe um valor na declaração. No método, depois do nome vêm os parênteses e o corpo entre chaves. -->

Há algumas restrições adicionais de sintaxe.

- Uma propriedade estática, seja campo ou método, não pode se chamar `prototype`.
- Um campo de classe, estático ou de instância, não pode se chamar `constructor`.

<a name="description"></a>
## Descrição

Esta página apresenta as propriedades estáticas públicas das classes. Elas incluem métodos estáticos, acessores estáticos e campos estáticos.

- Para os recursos estáticos privados, consulte [Elementos privados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements).
- Para os recursos de instância, consulte [Definições de métodos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Method_definitions), [getter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/get), [setter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/set) e [Campos públicos de classe](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields).

Você declara os membros estáticos públicos com a palavra-chave `static`. Eles são adicionados ao construtor durante a [avaliação da classe](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes#evaluation_order) por meio da operação interna [`[[DefineOwnProperty]]`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy/defineProperty), que, em essência, equivale a [`Object.defineProperty()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty). É também pelo construtor da classe que você os acessa.

Métodos estáticos costumam ser funções utilitárias, como as de criar ou clonar instâncias. Campos estáticos públicos são úteis quando você quer que exista um único campo por classe, sem criar outra cópia em cada instância. É o caso de caches, configurações fixas e outros dados que não precisam ser replicados entre as instâncias.

Os nomes dos campos estáticos podem ser [calculados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer#computed_property_names). Na expressão que calcula o nome, o valor de `this` vem do contexto que envolve a definição da classe. Fazer referência ao nome da própria classe causa um [`ReferenceError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ReferenceError) porque ela ainda não foi inicializada. [`await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await) e [`yield`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/yield) funcionam nessa expressão como de costume.

Campos estáticos podem ter um inicializador. Se você não informar um, o campo recebe `undefined`. Os campos estáticos públicos não são inicializados de novo nas subclasses, mas elas podem acessá-los pela cadeia de protótipos.

```js
class ClassWithStaticField {
  static staticField;
  static staticFieldWithInitializer = "static field";
}

class SubclassWithStaticField extends ClassWithStaticField {
  static subStaticField = "subclass field";
}

console.log(Object.hasOwn(ClassWithStaticField, "staticField")); // true
console.log(ClassWithStaticField.staticField); // undefined
console.log(ClassWithStaticField.staticFieldWithInitializer); // "static field"
console.log(SubclassWithStaticField.staticFieldWithInitializer); // "static field"
console.log(SubclassWithStaticField.subStaticField); // "subclass field"
```

<!-- fala: O primeiro campo existe na classe base, embora a leitura devolva undefined. O segundo contém uma string que podemos ler tanto pela base quanto pela subclasse. A subclasse também tem um campo estático próprio com outro texto. -->

No inicializador do campo, [`this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this) aponta para a classe atual, que você também pode acessar pelo nome. Já [`super`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super) se refere ao construtor da classe base.

```js
class ClassWithStaticField {
  static baseStaticField = "base static field";
  static anotherBaseStaticField = this.baseStaticField;

  static baseStaticMethod() {
    return "base static method output";
  }
}

class SubClassWithStaticField extends ClassWithStaticField {
  static subStaticField = super.baseStaticMethod();
}

console.log(ClassWithStaticField.anotherBaseStaticField); // "base static field"
console.log(SubClassWithStaticField.subStaticField); // "base static method output"
```

<!-- fala: Na base, usamos this para copiar o valor do primeiro campo estático em outro campo. Na subclasse, chamamos o método estático da base por meio de super e usamos o texto devolvido como valor inicial de um campo próprio. -->

A expressão é avaliada de forma síncrona. Não dá para usar [`await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await) ou [`yield`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/yield) na expressão de inicialização. Pense nela como se estivesse implicitamente dentro de uma função.

Os inicializadores de campos estáticos e os [blocos de inicialização estática](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Static_initialization_blocks) são avaliados um a um. Um inicializador pode usar valores dos campos que aparecem acima dele, mas ainda não conta com os valores dos campos que vêm abaixo. Todos os métodos estáticos são adicionados antes e já estão disponíveis. Porém, se um método fizer referência a campos que vêm depois daquele que está sendo inicializado, a chamada pode ter um resultado inesperado.

> **Observação.** A ordem importa ainda mais para [campos estáticos privados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements). Acessar um campo privado ainda não inicializado lança um [`TypeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError), mesmo que o campo apareça declarado mais adiante. Se o campo nem sequer tiver sido declarado, haverá um [`SyntaxError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SyntaxError) antes da execução.

<a name="examples"></a>
## Exemplos

<a name="using_static_members_in_classes"></a>
### Como usar membros estáticos em classes

O exemplo a seguir mostra vários aspectos desse recurso.

1. Como definir um membro estático, seja método ou propriedade, em uma classe.
2. Como criar uma subclasse de uma classe que tem um membro estático.
3. Quais formas de chamar um membro estático funcionam e quais falham.

```js
class Triple {
  static customName = "Tripler";
  static description = "I triple any number you provide";
  static calculate(n = 1) {
    return n * 3;
  }
}

class SquaredTriple extends Triple {
  static longDescription;
  static description = "I square the triple of any number you provide";
  static calculate(n) {
    return super.calculate(n) * super.calculate(n);
  }
}

console.log(Triple.description); // 'I triple any number you provide'
console.log(Triple.calculate()); // 3
console.log(Triple.calculate(6)); // 18

const tp = new Triple();

console.log(SquaredTriple.calculate(3)); // 81 (not affected by parent's instantiation)
console.log(SquaredTriple.description); // 'I square the triple of any number you provide'
console.log(SquaredTriple.longDescription); // undefined
console.log(SquaredTriple.customName); // 'Tripler'

// This throws because calculate() is a static member, not an instance member.
console.log(tp.calculate()); // 'tp.calculate is not a function'
```

<!-- fala: A classe Triple calcula o triplo. Sem argumento, usa um e devolve três. Com seis, devolve dezoito. A subclasse calcula o quadrado do triplo. Com três, devolve oitenta e um. Ela tem uma descrição própria, outra descrição sem valor inicial e um nome herdado. A última linha falha porque tenta chamar o método estático pela instância. -->

<a name="calling_static_members_from_another_static_method"></a>
### Como chamar membros estáticos a partir de outro método estático

Para chamar um método estático ou ler uma propriedade estática dentro de outro método estático da mesma classe, você pode usar a palavra-chave [`this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this).

```js
class StaticMethodCall {
  static staticProperty = "static property";
  static staticMethod() {
    return `Static method and ${this.staticProperty} has been called`;
  }
  static anotherStaticMethod() {
    return `${this.staticMethod()} from another static method`;
  }
}
StaticMethodCall.staticMethod();
// 'Static method and static property has been called'

StaticMethodCall.anotherStaticMethod();
// 'Static method and static property has been called from another static method'
```

<!-- fala: O primeiro método usa this para ler a propriedade estática e montar uma mensagem. O segundo usa this para chamar o primeiro método e acrescenta à mensagem a informação de que a chamada veio de outro método estático. -->

<a name="calling_static_members_from_a_class_constructor_and_other_methods"></a>
### Como chamar membros estáticos a partir do construtor e de outros métodos

Em métodos não estáticos, você não consegue acessar os membros estáticos diretamente com [`this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this). Uma opção é usar o nome da classe, como em `CLASSNAME.STATIC_METHOD_NAME()` e `CLASSNAME.STATIC_PROPERTY_NAME`. Outra é acessar o membro como propriedade de `constructor`, como em `this.constructor.STATIC_METHOD_NAME()` e `this.constructor.STATIC_PROPERTY_NAME`.

```js
class StaticMethodCall {
  constructor() {
    console.log(StaticMethodCall.staticProperty); // 'static property'
    console.log(this.constructor.staticProperty); // 'static property'
    console.log(StaticMethodCall.staticMethod()); // 'static method has been called.'
    console.log(this.constructor.staticMethod()); // 'static method has been called.'
  }

  static staticProperty = "static property";
  static staticMethod() {
    return "static method has been called.";
  }
}
```

<!-- fala: Dentro do construtor, lemos a propriedade primeiro pelo nome da classe e depois por this ponto constructor. O console mostra o mesmo texto duas vezes. Repetimos as duas formas para chamar o método estático e, de novo, os resultados coincidem. -->

<a name="specifications"></a>
## Especificações

[ECMAScript® Language Specification — Membros estáticos](https://tc39.es/ecma262/multipage/ecmascript-language-functions-and-classes.html#sec-class-definitions)

<a name="browser_compatibility"></a>
## Compatibilidade com navegadores

A tabela indica a primeira versão com suporte completo em cada ambiente. Os dados vêm do [MDN Browser Compat Data 8.1.13](https://github.com/mdn/browser-compat-data/blob/v8.1.13/javascript/classes.json).

| Ambiente | Membros estáticos | Campos estáticos | Blocos estáticos |
| --- | --- | --- | --- |
| Bun | 1.0.0 | 1.0.0 | 1.0.0 |
| Chrome | 49, 42–48 (1) | 72 | 94 |
| Chrome para Android | 49, 42–48 (1) | 72 | 94 |
| Deno | 1.0 | 1.0 | 1.14 |
| Edge | 13 | 79 | 94 |
| Firefox | 45 | 75 | 93 |
| Firefox para Android | 45 | 79 | 93 |
| Internet Explorer | Sem suporte | Sem suporte | Sem suporte |
| Node.js | 6.0.0 | 12.0.0 | 16.11.0 |
| Quest Browser | 5.0 | 6.0 | 18.0 |
| Opera | 36, 29–35 (1) | 60 | 80 |
| Opera para Android | 36, 29–35 (1) | 51 | 66 |
| Safari | 9 | 14.1 | 16.4 |
| Safari no iOS | 9 | 14.5 | 16.4 |
| Samsung Browser | 5.0, 4.0–4.2 (1) | 11.0 | 17.0 |
| WebView para Android | 49, 42–48 (1) | 72 | 94 |
| WebView no iOS | 9 | 14.5 | 16.4 |

- (1) Nessas versões, o recurso exige modo estrito.

<a name="see_also"></a>
## Veja também

- Guia [Como usar classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_classes)
- [Classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes)
- [Blocos de inicialização estática](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Static_initialization_blocks)
- [`class`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/class)
