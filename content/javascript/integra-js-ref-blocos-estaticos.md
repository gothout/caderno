Os **blocos de inicialização estática** são declarados dentro de uma [`class`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/class). Eles reúnem instruções executadas durante a inicialização da classe. Isso dá mais flexibilidade do que inicializar cada propriedade [`static`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static) em separado. Por exemplo, você pode usar `try...catch` ou preencher vários campos a partir de um único valor. A inicialização acontece no contexto da declaração da classe atual, com acesso ao estado privado. Assim, a classe pode compartilhar informações dos seus elementos privados com outras classes ou funções declaradas no mesmo escopo, de modo semelhante às classes “amigas”, ou _friend classes_, do C++.

[Experimente os blocos de inicialização estática na MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Static_initialization_blocks#try_it).

```js
class ClassWithStaticInitializationBlock {
  static staticProperty1 = "Property 1";
  static staticProperty2;
  static {
    this.staticProperty2 = "Property 2";
  }
}

console.log(ClassWithStaticInitializationBlock.staticProperty1);
// Expected output: "Property 1"
console.log(ClassWithStaticInitializationBlock.staticProperty2);
// Expected output: "Property 2"
```

<!-- fala: A primeira propriedade estática já recebe o texto Property um na declaração. A segunda começa sem valor explícito. O bloco static usa this para atribuir a ela o texto Property dois. Depois da definição da classe, o console mostra os dois valores. -->

<a name="syntax"></a>
## Sintaxe

```js
class ClassWithSIB {
  static {
    // …
  }
}
```

<!-- fala: Dentro do corpo da classe, escreva a palavra static e abra um par de chaves. As instruções de inicialização vão entre essas chaves. -->

<a name="description"></a>
## Descrição

Sem os blocos de inicialização estática, uma maneira de fazer uma inicialização estática mais complexa seria chamar um método estático depois de declarar a classe.

```js
class MyClass {
  static init() {
    // Access to private static fields is allowed here
  }
}

MyClass.init();
```

<!-- fala: A classe define um método estático chamado init. Esse método pode acessar os campos estáticos privados, mas alguém precisa se lembrar de chamá-lo depois da declaração. -->

O problema dessa abordagem é que ela expõe a quem usa a classe um detalhe da implementação, o método `init()`. Por outro lado, qualquer lógica de inicialização declarada fora da classe fica sem acesso aos campos estáticos privados. Os blocos de inicialização estática permitem declarar a lógica de que você precisar dentro da classe e executá-la durante a avaliação da classe.

O corpo de uma [`class`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/class) pode ter quantos blocos de inicialização `static {}` você quiser. Eles são [avaliados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes#evaluation_order) na ordem das declarações, junto com os inicializadores de campos estáticos que aparecerem entre eles. Toda inicialização estática de uma superclasse ocorre antes da inicialização estática de suas subclasses.

O escopo das variáveis declaradas dentro de um bloco estático é local ao bloco. Isso inclui as declarações `var`, `function`, `const` e `let`. O hoisting das declarações `var` não ultrapassa o bloco estático.

```js
var y = "Outer y";

class A {
  static field = "Inner y";
  static {
    // var y only hoisted inside block
    console.log(y); // undefined <-- not 'Outer y'

    var y = this.field;
  }
}

// var y defined in static block is not hoisted
// outside the block
console.log(y); // 'Outer y'
```

<!-- fala: Há uma variável y fora da classe e outra dentro do bloco estático. Pelo hoisting, a declaração local de y já vale no começo do bloco, mas a atribuição ainda não aconteceu. A primeira leitura dá undefined. Fora do bloco, a variável externa continua com o texto original. -->

Dentro de um bloco estático, `this` aponta para o objeto construtor da classe. Com `super.property`, você pode acessar propriedades estáticas da superclasse. Porém, chamar [`super()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super) ou usar o objeto [`arguments`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/arguments) em um bloco de inicialização estática causa erro de sintaxe.

As instruções são avaliadas de forma síncrona. Você não pode usar [`await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await) ou [`yield`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/yield) nesse bloco. Pense nas instruções de inicialização como se estivessem implicitamente dentro de uma função.

O escopo do bloco estático fica _dentro_ do escopo léxico do corpo da classe. Por isso, pode acessar [nomes privados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements) declarados na classe sem causar erro de sintaxe.

Inicializadores de [campos estáticos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static) e blocos de inicialização estática são avaliados um a um. O bloco pode usar valores de campos declarados acima dele, mas ainda não conta com os valores dos campos abaixo. Todos os métodos estáticos já foram adicionados e estão acessíveis. A chamada de um deles, porém, pode produzir um resultado inesperado se o método tentar usar campos que só aparecem depois do bloco atual.

> **Observação.** A ordem tem importância ainda maior para [campos estáticos privados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements). Acessar um campo privado que ainda não foi inicializado causa um [`TypeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError), mesmo que o campo seja declarado mais adiante. Sem nenhuma declaração do campo, o resultado seria um [`SyntaxError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SyntaxError) antes da execução.

Um bloco de inicialização estática não pode ter decorators. A própria classe pode.

<a name="examples"></a>
## Exemplos

<a name="multiple_blocks"></a>
### Vários blocos

O código a seguir mostra uma classe com blocos de inicialização estática intercalados com inicializadores de campos estáticos. A saída mostra que os blocos e os campos são avaliados na ordem em que aparecem no fluxo de execução.

```js
class MyClass {
  static field1 = console.log("static field1");
  static {
    console.log("static block1");
  }
  static field2 = console.log("static field2");
  static {
    console.log("static block2");
  }
}
// 'static field1'
// 'static block1'
// 'static field2'
// 'static block2'
```

<!-- fala: Cada inicializador e cada bloco imprime uma mensagem. A ordem no console é primeiro campo, primeiro bloco, segundo campo e segundo bloco. Os blocos não ficam todos para o fim. -->

Lembre que toda inicialização estática de uma superclasse acontece antes da inicialização das subclasses.

<a name="using_this_and_super"></a>
### Como usar this e super

Dentro de um bloco estático, `this` se refere ao objeto construtor da classe. Este trecho mostra como acessar um campo estático público.

```js
class A {
  static field = "static field";
  static {
    console.log(this.field);
  }
}
// 'static field'
```

<!-- fala: A classe A define um campo estático com uma string. No bloco que vem logo depois, this ponto field recupera esse texto e o mostra no console. -->

Dentro de um bloco `static`, a sintaxe [`super.property`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super) permite fazer referência às propriedades estáticas de uma superclasse.

```js
class A {
  static field = "static field";
}

class B extends A {
  static {
    console.log(super.field);
  }
}
// 'static field'
```

<!-- fala: A classe B estende A. No bloco estático de B, usamos super ponto field para ler o campo que A definiu. O console mostra o texto guardado na classe base. -->

<a name="access_to_private_elements"></a>
### Acesso a elementos privados

O exemplo a seguir, do [blog do V8](https://v8.dev/features/class-static-initializer-blocks#access-to-private-fields), mostra como conceder a código externo à classe acesso a um campo privado de instância.

```js
let getDPrivateField;

class D {
  #privateField;
  constructor(v) {
    this.#privateField = v;
  }
  static {
    getDPrivateField = (d) => d.#privateField;
  }
}

console.log(getDPrivateField(new D("private"))); // 'private'
```

<!-- fala: Declaramos uma variável fora da classe D. Dentro do bloco estático, atribuímos a ela uma função que recebe uma instância e lê o campo privado. A função foi definida dentro da classe e conserva esse acesso. Quando a chamamos de fora com uma nova instância, ela devolve a string private. -->

<a name="specifications"></a>
## Especificações

[ECMAScript® Language Specification — Blocos estáticos](https://tc39.es/ecma262/multipage/ecmascript-language-functions-and-classes.html#prod-ClassStaticBlock)

<a name="browser_compatibility"></a>
## Compatibilidade com navegadores

A tabela indica a primeira versão com suporte completo em cada ambiente. Os dados vêm do [MDN Browser Compat Data 8.1.13](https://github.com/mdn/browser-compat-data/blob/v8.1.13/javascript/classes.json).

| Ambiente | Blocos estáticos |
| --- | --- |
| Bun | 1.0.0 |
| Chrome | 94 |
| Chrome para Android | 94 |
| Deno | 1.14 |
| Edge | 94 |
| Firefox | 93 |
| Firefox para Android | 93 |
| Internet Explorer | Sem suporte |
| Node.js | 16.11.0 |
| Quest Browser | 18.0 |
| Opera | 80 |
| Opera para Android | 66 |
| Safari | 16.4 |
| Safari no iOS | 16.4 |
| Samsung Browser | 17.0 |
| WebView para Android | 94 |
| WebView no iOS | 16.4 |

<a name="see_also"></a>
## Veja também

- Guia [Como usar classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_classes)
- [Classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes)
- [`static`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static)
- [`class`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/class)
- [Class static initialization blocks](https://v8.dev/features/class-static-initializer-blocks), no site v8.dev (2021)
- [ES2022 feature — class static initialization blocks](https://2ality.com/2021/09/class-static-block.html), de Dr. Axel Rauschmayer (2021)
