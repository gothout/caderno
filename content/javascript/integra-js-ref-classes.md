As classes servem de modelo para criar objetos. Elas encapsulam os dados junto com o código que trabalha com esses dados. Em JavaScript, as classes se baseiam em [protótipos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain), mas têm também algumas regras próprias de sintaxe e de comportamento.

Para ver mais exemplos e explicações, consulte o guia [Como usar classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_classes).

<a name="description"></a>
## Descrição

<a name="defining_classes"></a>
### Como definir classes

Na prática, as classes são “[funções](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions) especiais”. Da mesma maneira que você pode definir uma [expressão de função](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/function) ou uma [declaração de função](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function), há duas formas de definir uma classe. Você pode usar uma [expressão de classe](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/class) ou uma [declaração de classe](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/class).

```js
// Declaration
class Rectangle {
  constructor(height, width) {
    this.height = height;
    this.width = width;
  }
}

// Expression; the class is anonymous but assigned to a variable
const Rectangle = class {
  constructor(height, width) {
    this.height = height;
    this.width = width;
  }
};

// Expression; the class has its own name
const Rectangle = class Rectangle2 {
  constructor(height, width) {
    this.height = height;
    this.width = width;
  }
};
```

<!-- fala: São três alternativas para representar um retângulo. Na primeira, declaramos a classe Rectangle. Na segunda, atribuímos uma classe anônima à constante Rectangle. Na terceira, a expressão tem um nome próprio, Rectangle dois. Nos três casos, o construtor guarda altura e largura. -->

Assim como as expressões de função, as expressões de classe podem ser anônimas ou ter um nome diferente do nome da variável à qual são atribuídas. Já as declarações de classe, ao contrário das de função, têm as mesmas restrições de [zona morta temporal](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let#temporal_dead_zone_tdz) de `let` e `const`. Na prática, elas se comportam como se [não houvesse hoisting](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_classes#class_declaration_hoisting).

<a name="class_body"></a>
### Corpo da classe

O corpo da classe é a parte entre as chaves `{}`. É nele que você define os membros da classe, como os métodos e o construtor.

O corpo da classe roda em [modo estrito](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode), mesmo sem a diretiva `"use strict"`.

Há três aspectos para caracterizar cada elemento da classe.

- O tipo pode ser getter, setter, método ou campo.
- O elemento pode ser estático ou de instância.
- A visibilidade pode ser pública ou privada.

Ao todo, são 16 combinações possíveis. Para organizar a referência e evitar repetições, os detalhes de cada elemento ficam em páginas diferentes.

- [Definições de métodos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Method_definitions) apresenta os métodos públicos de instância.
- [Getter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/get) trata dos getters públicos de instância.
- [Setter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/set) trata dos setters públicos de instância.
- [Campos públicos de classe](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields) explica os campos públicos de instância.
- [`static`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static) cobre métodos, getters, setters e campos estáticos públicos.
- [Elementos privados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements) reúne todos os elementos privados.

> **Observação.** Todos os nomes privados declarados na mesma classe precisam ser únicos. A exceção é um par de getter e setter em que ambos sejam estáticos ou ambos sejam de instância. As demais propriedades públicas não têm essa restrição. Se você definir várias propriedades públicas com o mesmo nome, a última sobrescreve as anteriores, como acontece nos [inicializadores de objeto](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer#duplicate_property_names).

Há ainda duas sintaxes especiais de elementos de classe, [`constructor`](#constructor) e [blocos de inicialização estática](#static_initialization_blocks). Cada uma tem uma página de referência própria.

<a name="constructor"></a>
#### Construtor

O método [`constructor`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/constructor) é um método especial para criar e inicializar um objeto a partir de uma classe. Só pode haver um método especial com o nome “constructor” na classe. Se a definição incluir mais de um método `constructor`, o JavaScript lança um [`SyntaxError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SyntaxError).

Um construtor pode usar a palavra-chave [`super`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super) para chamar o construtor da superclasse.

Você pode criar propriedades de instância dentro do construtor.

```js
class Rectangle {
  constructor(height, width) {
    this.height = height;
    this.width = width;
  }
}
```

<!-- fala: A cada retângulo criado, o construtor recebe altura e largura. Usando this, ele grava esses dois valores em propriedades da nova instância. -->

Se os valores das propriedades da instância não dependerem dos argumentos do construtor, outra opção é defini-las como [campos de classe](#field_declarations).

<a name="static_initialization_blocks"></a>
#### Blocos de inicialização estática

Os [blocos de inicialização estática](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Static_initialization_blocks) dão flexibilidade para inicializar [propriedades estáticas](#static_methods_and_fields). Eles permitem executar instruções durante a inicialização e dão acesso ao escopo privado.

Você pode declarar vários blocos estáticos e intercalá-los com declarações de campos e métodos estáticos. A avaliação dos inicializadores estáticos segue a ordem das declarações.

<a name="methods"></a>
#### Métodos

Os métodos são definidos no protótipo das instâncias da classe e compartilhados entre todas elas. Um método pode ser uma função comum, uma função assíncrona, uma função geradora ou uma função geradora assíncrona. Para saber mais, consulte [Definições de métodos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Method_definitions).

```js
class Rectangle {
  constructor(height, width) {
    this.height = height;
    this.width = width;
  }
  // Getter
  get area() {
    return this.calcArea();
  }
  // Method
  calcArea() {
    return this.height * this.width;
  }
  *getSides() {
    yield this.height;
    yield this.width;
    yield this.height;
    yield this.width;
  }
}

const square = new Rectangle(10, 10);

console.log(square.area); // 100
console.log([...square.getSides()]); // [10, 10, 10, 10]
```

<!-- fala: No retângulo, o getter area chama o método que multiplica a altura pela largura. O método gerador getSides fornece os quatro lados, alternando altura e largura. Em um quadrado de lado dez, a área é cem e a lista dos lados tem quatro valores iguais a dez. -->

<a name="static_methods_and_fields"></a>
#### Métodos e campos estáticos

A palavra-chave [`static`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static) define um método ou campo estático para a classe. As propriedades estáticas, sejam campos ou métodos, ficam na própria classe e não em cada instância. É comum usar métodos estáticos para criar funções utilitárias da aplicação. Campos estáticos são úteis para caches, configurações fixas ou qualquer outro dado que não precise ser repetido em todas as instâncias.

```js
class Point {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }

  static displayName = "Point";
  static distance(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;

    return Math.hypot(dx, dy);
  }
}

const p1 = new Point(5, 5);
const p2 = new Point(10, 10);
p1.displayName; // undefined
p1.distance; // undefined
p2.displayName; // undefined
p2.distance; // undefined

console.log(Point.displayName); // "Point"
console.log(Point.distance(p1, p2)); // 7.0710678118654755
```

<!-- fala: Criamos dois pontos, um nas coordenadas cinco e cinco e outro em dez e dez. O nome de exibição e a função de distância estão na classe Point. Nas instâncias, a leitura dá undefined. Ao chamar o método na classe, obtemos a distância entre os pontos, aproximadamente sete vírgula zero sete. -->

<a name="field_declarations"></a>
#### Declarações de campos

Com a sintaxe de declaração de campos de classe, podemos reescrever o exemplo do [construtor](#constructor) desta maneira.

```js
class Rectangle {
  height = 0;
  width;
  constructor(height, width) {
    this.height = height;
    this.width = width;
  }
}
```

<!-- fala: Antes do construtor, declaramos a altura com o valor inicial zero e a largura sem valor explícito. Quando o construtor roda, ele atribui os dois valores recebidos à instância. -->

Campos de classe se parecem com propriedades de objetos. Como não são variáveis, não usamos palavras-chave como `const` para declará-los. No JavaScript, [elementos privados](#private_elements) têm uma sintaxe especial de identificadores. Também não se usam modificadores como `public` e `private`.

Como vimos, é possível declarar campos com ou sem um valor padrão. Sem um valor informado, o campo começa com `undefined`. Declarar os campos de antemão ajuda a própria definição da classe a documentar sua estrutura. Como os campos estão sempre presentes, também fica mais fácil fazer otimizações.

Consulte [Campos públicos de classe](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields) para saber mais.

<a name="private_elements"></a>
#### Elementos privados

Podemos refinar a definição anterior com campos privados.

```js
class Rectangle {
  #height = 0;
  #width;
  constructor(height, width) {
    this.#height = height;
    this.#width = width;
  }
}
```

<!-- fala: Colocamos uma cerquilha antes dos nomes dos campos de altura e largura. O construtor usa os mesmos nomes com cerquilha para gravar as dimensões. Agora o acesso a esses campos é interno à classe. -->

Fazer referência a campos privados fora da classe é um erro. Só o código dentro do corpo da classe pode ler ou gravar esses campos. Ao definir detalhes que não ficam visíveis do lado de fora, você evita que quem usa suas classes passe a depender da implementação interna, que pode mudar de uma versão para outra.

Campos privados precisam aparecer em uma declaração de campo desde o início. Não dá para criá-los mais tarde apenas atribuindo um valor, como acontece com propriedades comuns.

Você também pode definir métodos e acessores privados com a mesma sintaxe das versões públicas, mas começando o identificador com `#`.

Para saber mais, consulte [Elementos privados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements).

<a name="inheritance"></a>
### Herança

A palavra-chave [`extends`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends) permite criar, em uma _declaração de classe_ ou _expressão de classe_, uma classe que deriva de outro construtor. Esse construtor pode ser uma classe ou uma função.

```js
class Animal {
  constructor(name) {
    this.name = name;
  }

  speak() {
    console.log(`${this.name} makes a noise.`);
  }
}

class Dog extends Animal {
  constructor(name) {
    super(name); // call the super class constructor and pass in the name parameter
  }

  speak() {
    console.log(`${this.name} barks.`);
  }
}

const d = new Dog("Mitzie");
d.speak(); // Mitzie barks.
```

<!-- fala: A classe Animal guarda o nome e oferece um método para emitir um som. A classe Dog passa o nome ao construtor de Animal e redefine o método speak. Para a cachorra Mitzie, a mensagem em inglês diz que Mitzie late. -->

Se a subclasse tiver um construtor, ele precisa chamar `super()` antes de usar `this`. A palavra-chave [`super`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super) também permite chamar os métodos correspondentes da superclasse.

```js
class Cat {
  constructor(name) {
    this.name = name;
  }

  speak() {
    console.log(`${this.name} makes a noise.`);
  }
}

class Lion extends Cat {
  speak() {
    super.speak();
    console.log(`${this.name} roars.`);
  }
}

const l = new Lion("Fuzzy");
l.speak();
// Fuzzy makes a noise.
// Fuzzy roars.
```

<!-- fala: A classe Lion estende Cat. Ao emitir um som, o leão primeiro chama o método da classe base e depois acrescenta uma mensagem própria. A saída diz que Fuzzy faz um barulho e, em seguida, que Fuzzy ruge. -->

<a name="evaluation_order"></a>
### Ordem de avaliação

Quando uma [declaração `class`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/class) ou uma [expressão `class`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/class) é avaliada, seus componentes são avaliados na ordem a seguir.

1. Primeiro vem a cláusula [`extends`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends), se houver. O resultado precisa ser uma função construtora válida ou `null`. Caso contrário, o JavaScript lança um [`TypeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError).
2. O motor extrai o método [`constructor`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/constructor). Na ausência de `constructor`, ele usa uma implementação padrão. Como definir `constructor` é apenas definir um método, não é possível observar essa etapa diretamente.
3. As chaves das propriedades dos elementos da classe são avaliadas na ordem das declarações. Se a chave for calculada, a expressão correspondente é avaliada com o valor de `this` do contexto ao redor da classe, em vez da própria classe. Nenhum valor de propriedade foi avaliado até aqui.
4. Os métodos e acessores são instalados na ordem das declarações. Os de instância ficam na propriedade `prototype` da classe atual. Os estáticos ficam na própria classe. Os métodos e acessores privados de instância ficam guardados para instalação posterior diretamente na instância. Essa etapa também não é observável.
5. Agora a classe é inicializada com o protótipo especificado por `extends` e a implementação definida por `constructor`. Em todas as etapas anteriores, se uma expressão avaliada tentar acessar o nome da classe, o JavaScript lançará um [`ReferenceError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ReferenceError) porque a classe ainda não foi inicializada.
6. Os valores dos elementos da classe são processados na ordem das declarações.
   - Para cada [campo de instância](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields), público ou privado, a expressão inicializadora fica guardada. Ela é avaliada na criação da instância, no começo do construtor para classes base ou imediatamente antes do retorno da chamada `super()` para classes derivadas.
   - Para cada [campo estático](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static), público ou privado, o inicializador é avaliado com `this` apontando para a própria classe, e a propriedade é criada nela.
   - Os [blocos de inicialização estática](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Static_initialization_blocks) são avaliados com `this` apontando para a própria classe.
7. A classe está completamente inicializada e pode ser usada como função construtora.

Para entender como as instâncias são criadas, consulte a referência de [`constructor`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/constructor).

<a name="examples"></a>
## Exemplos

<a name="binding_this_with_instance_and_static_methods"></a>
### Como this é definido nos métodos de instância e nos estáticos

Quando um método de instância ou estático é chamado sem um valor para [`this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this), como ao atribuir o método a uma variável e depois chamá-la, `this` vale `undefined` dentro do método. Isso ocorre mesmo sem a diretiva [`"use strict"`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode), pois o corpo de uma `class` sempre roda em modo estrito.

```js
class Animal {
  speak() {
    return this;
  }
  static eat() {
    return this;
  }
}

const obj = new Animal();
obj.speak(); // the Animal object
const speak = obj.speak;
speak(); // undefined

Animal.eat(); // class Animal
const eat = Animal.eat;
eat(); // undefined
```

<!-- fala: Os dois métodos de Animal devolvem this. Chamado pelo objeto, speak devolve a instância. Chamado pela classe, eat devolve a própria classe. Quando guardamos cada método em uma variável e o chamamos sozinho, os dois devolvem undefined. -->

Se reescrevermos o exemplo com a sintaxe tradicional de funções fora do modo estrito, o `this` das chamadas sem objeto será associado automaticamente a [`globalThis`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/globalThis). No modo estrito, o valor de `this` continua sendo `undefined`.

```js
function Animal() {}

Animal.prototype.speak = function () {
  return this;
};

Animal.eat = function () {
  return this;
};

const obj = new Animal();
const speak = obj.speak;
speak(); // global object (in non–strict mode)

const eat = Animal.eat;
eat(); // global object (in non-strict mode)
```

<!-- fala: Na versão com funções comuns, um método vai para o protótipo e o outro para a própria função Animal. Fora do modo estrito, quando separamos os métodos em variáveis e chamamos as funções sozinhas, as duas devolvem o objeto global. -->

<a name="specifications"></a>
## Especificações

[ECMAScript® Language Specification — Classes](https://tc39.es/ecma262/multipage/ecmascript-language-functions-and-classes.html#sec-class-definitions)

<a name="browser_compatibility"></a>
## Compatibilidade com navegadores

As tabelas indicam a primeira versão com suporte completo em cada ambiente. Os dados vêm do [MDN Browser Compat Data 8.1.13](https://github.com/mdn/browser-compat-data/blob/v8.1.13/javascript/classes.json).

| Ambiente | Classes | Construtor | Herança com `extends` |
| --- | --- | --- | --- |
| Bun | 1.0.0 | 1.0.0 | 1.0.0 |
| Chrome | 49, 42–48 (1) | 49, 42–48 (1) | 49, 42–48 (1) |
| Chrome para Android | 49, 42–48 (1) | 49, 42–48 (1) | 49, 42–48 (1) |
| Deno | 1.0 | 1.0 | 1.0 |
| Edge | 13 | 13 | 13 |
| Firefox | 45 | 45 | 45 |
| Firefox para Android | 45 | 45 | 45 |
| Internet Explorer | Sem suporte | Sem suporte | Sem suporte |
| Node.js | 6.0.0 | 6.0.0 | 6.0.0 |
| Quest Browser | 5.0 | 5.0 | 5.0 |
| Opera | 36, 29–35 (1) | 36, 29–35 (1) | 36, 29–35 (1) |
| Opera para Android | 36, 29–35 (1) | 36, 29–35 (1) | 36, 29–35 (1) |
| Safari | 9 | 9 | 9 |
| Safari no iOS | 9 | 9 | 9 |
| Samsung Browser | 5.0, 4.0–4.2 (1) | 5.0, 4.0–4.2 (1) | 5.0, 4.0–4.2 (1) |
| WebView para Android | 49, 42–48 (1) | 49, 42–48 (1) | 49, 42–48 (1) |
| WebView no iOS | 9 | 9 | 9 |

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

| Ambiente | Campos públicos | Membros estáticos |
| --- | --- | --- |
| Bun | 1.0.0 | 1.0.0 |
| Chrome | 72 | 49, 42–48 (1) |
| Chrome para Android | 72 | 49, 42–48 (1) |
| Deno | 1.0 | 1.0 |
| Edge | 79 | 13 |
| Firefox | 69 | 45 |
| Firefox para Android | 79 | 45 |
| Internet Explorer | Sem suporte | Sem suporte |
| Node.js | 12.0.0 | 6.0.0 |
| Quest Browser | 6.0 | 5.0 |
| Opera | 60 | 36, 29–35 (1) |
| Opera para Android | 51 | 36, 29–35 (1) |
| Safari | 16, 14.1–15.6 (2), 14 (3) | 9 |
| Safari no iOS | 16, 14.5–15.6 (2), 14 (3) | 9 |
| Samsung Browser | 11.0 | 5.0, 4.0–4.2 (1) |
| WebView para Android | 72 | 49, 42–48 (1) |
| WebView no iOS | 16, 14.5–15.6 (2), 14 (3) | 9 |

| Ambiente | Campos estáticos | Blocos estáticos |
| --- | --- | --- |
| Bun | 1.0.0 | 1.0.0 |
| Chrome | 72 | 94 |
| Chrome para Android | 72 | 94 |
| Deno | 1.0 | 1.14 |
| Edge | 79 | 94 |
| Firefox | 75 | 93 |
| Firefox para Android | 79 | 93 |
| Internet Explorer | Sem suporte | Sem suporte |
| Node.js | 12.0.0 | 16.11.0 |
| Quest Browser | 6.0 | 18.0 |
| Opera | 60 | 80 |
| Opera para Android | 51 | 66 |
| Safari | 14.1 | 16.4 |
| Safari no iOS | 14.5 | 16.4 |
| Samsung Browser | 11.0 | 17.0 |
| WebView para Android | 72 | 94 |
| WebView no iOS | 14.5 | 16.4 |

- (1) Nessas versões, o recurso exige modo estrito.
- (2) Suporte parcial. Parênteses em inicializadores de campo podem causar `ReferenceError`. Veja o [bug 236843 do WebKit](https://webkit.org/b/236843).
- (3) Suporte parcial. Essas versões não aceitam campos estáticos públicos. Veja o [bug 194095 do WebKit](https://webkit.org/b/194095).

<a name="see_also"></a>
## Veja também

- Guia [Como usar classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_classes)
- [`class`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/class)
- [Expressão `class`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/class)
- [Funções](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions)
- [ES6 In Depth — Classes](https://hacks.mozilla.org/2015/07/es6-in-depth-classes/), no site hacks.mozilla.org (2015)
