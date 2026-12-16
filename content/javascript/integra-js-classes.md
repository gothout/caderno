O JavaScript é uma linguagem baseada em protótipos. O comportamento de um objeto é definido pelas propriedades dele e pelas do seu protótipo. Com a chegada das [classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes), criar hierarquias de objetos e herdar propriedades e seus valores passou a funcionar de um jeito bem mais próximo do que se vê em outras linguagens orientadas a objetos, como Java. Nesta seção, vamos ver como criar objetos a partir de classes.

Em muitas linguagens, há uma distinção clara entre _classes_, ou construtores, e _objetos_, ou instâncias. No JavaScript, as classes são principalmente uma abstração que usa o mecanismo de herança por protótipos já presente na linguagem. É possível expressar os padrões de herança de classes em termos de protótipos. As próprias classes são valores comuns do JavaScript e têm suas próprias cadeias de protótipos. Na prática, a maioria das funções comuns do JavaScript pode servir de construtor. Use o operador `new` com uma função construtora para criar um objeto.

Neste tutorial, vamos experimentar o modelo de classes, que abstrai boa parte desses detalhes, e entender como os recursos das classes se comportam. Para se aprofundar no sistema de protótipos por trás delas, leia o guia [Herança e cadeia de protótipos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain).

Este capítulo pressupõe que você já tenha alguma familiaridade com JavaScript e que já tenha usado objetos comuns.

<a name="overview_of_classes"></a>
## Visão geral das classes

Se você já teve alguma experiência prática com JavaScript ou acompanhou o guia até aqui, provavelmente já usou classes, mesmo que nunca tenha criado uma. Por exemplo, este trecho [talvez pareça familiar](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Representing_dates_times).

```js
const bigDay = new Date(2019, 6, 19);
console.log(bigDay.toLocaleDateString());
if (bigDay.getTime() < Date.now()) {
  console.log("Once upon a time...");
}
```

<!-- fala: Criamos a data de dezenove de julho de dois mil e dezenove. O mês é seis porque janeiro é zero. Mostramos a data no formato local. Se o instante representado for anterior ao atual, o console também mostra a frase em inglês que significa era uma vez. -->

Na primeira linha, criamos uma instância da classe [`Date`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date) e demos a ela o nome de `bigDay`. Na segunda, chamamos na instância `bigDay` o [método](https://developer.mozilla.org/en-US/docs/Glossary/Method) [`toLocaleDateString()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleDateString), que devolve uma string. Depois, comparamos dois números. Um veio do método [`getTime()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/getTime). O outro veio de uma chamada feita diretamente na _própria classe_ `Date`, com [`Date.now()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/now).

`Date` é uma classe nativa do JavaScript. O exemplo já dá uma ideia do que as classes fazem.

- Classes criam objetos com o operador [`new`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new).
- Cada objeto tem algumas propriedades que a classe fornece, sejam dados ou métodos.
- A própria classe também guarda algumas propriedades, sejam dados ou métodos, que costumam servir para interagir com as instâncias.

Esses três pontos correspondem aos principais recursos das classes.

- Construtor.
- Métodos e campos de instância.
- Métodos e campos estáticos.

<a name="declaring_a_class"></a>
## Como declarar uma classe

O mais comum é criar classes com _declarações de classe_.

```js
class MyClass {
  // class body...
}
```

<!-- fala: Comece com a palavra class e o nome da classe, aqui MyClass. O que você escrever entre as chaves forma o corpo da classe. -->

Dentro do corpo de uma classe, há vários recursos à disposição.

```js
class MyClass {
  // Constructor
  constructor() {
    // Constructor body
  }
  // Instance field
  myField = "foo";
  // Instance method
  myMethod() {
    // myMethod body
  }
  // Static field
  static myStaticField = "bar";
  // Static method
  static myStaticMethod() {
    // myStaticMethod body
  }
  // Static block
  static {
    // Static initialization code
  }
  // Fields, methods, static fields, and static methods all have
  // "private" forms
  #myPrivateField = "bar";
}
```

<!-- fala: A declaração reúne o construtor, um campo e um método para as instâncias. Com a palavra static, definimos também um campo, um método e um bloco de inicialização da própria classe. No fim, o sinal de cerquilha identifica um campo privado. -->

Se você já usava JavaScript antes do ES6, talvez tenha mais familiaridade com funções usadas como construtores. Com funções construtoras, o padrão que acabamos de ver ficaria mais ou menos assim.

```js
function MyClass() {
  this.myField = "foo";
  // Constructor body
}
MyClass.myStaticField = "bar";
MyClass.myStaticMethod = function () {
  // myStaticMethod body
};
MyClass.prototype.myMethod = function () {
  // myMethod body
};

(function () {
  // Static initialization code
})();
```

<!-- fala: A função construtora atribui o campo de instância a this. O campo e o método estáticos ficam na própria função. O método de instância vai para o protótipo. Uma função executada na hora faz a inicialização estática. -->

> **Observação.** Os campos e métodos privados são recursos novos das classes, sem um equivalente direto nas funções construtoras.

<a name="constructing_a_class"></a>
### Como criar instâncias de uma classe

Depois de declarar a classe, você pode criar instâncias dela com o operador [`new`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new).

```js
const myInstance = new MyClass();
console.log(myInstance.myField); // 'foo'
myInstance.myMethod();
```

<!-- fala: Criamos uma instância de MyClass com new, lemos o campo myField, que contém a string foo, e chamamos o método myMethod da instância. -->

Em geral, as funções construtoras permitem tanto criar uma instância com `new` quanto fazer uma chamada comum sem `new`. Já tentar “chamar” uma classe sem `new` causa um erro.

```js
const myInstance = MyClass(); // TypeError: Class constructor MyClass cannot be invoked without 'new'
```

<!-- fala: Tiramos o new e tentamos chamar MyClass como uma função. O JavaScript lança um TypeError porque o construtor da classe exige o operador new. -->

<a name="class_declaration_hoisting"></a>
### Hoisting de declarações de classe

As declarações de classe não têm o mesmo [hoisting](https://developer.mozilla.org/en-US/docs/Glossary/Hoisting) das declarações de função. Em algumas interpretações, elas têm hoisting, mas estão sujeitas à restrição da zona morta temporal. Na prática, você não pode usar uma classe antes de declará-la.

```js
new MyClass(); // ReferenceError: Cannot access 'MyClass' before initialization

class MyClass {}
```

<!-- fala: A tentativa de criar a instância vem antes da declaração de MyClass. O nome ainda não foi inicializado e a primeira linha causa um ReferenceError. -->

O comportamento é parecido com o das variáveis declaradas com [`let`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let) e [`const`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const).

<a name="class_expressions"></a>
### Expressões de classe

Assim como acontece com funções, as declarações de classe também têm uma forma correspondente em expressão.

```js
const MyClass = class {
  // Class body...
};
```

<!-- fala: Aqui a classe aparece depois do sinal de igual. A constante MyClass recebe o valor dessa expressão de classe. -->

Expressões de classe também podem ter nome. O nome dado à expressão só fica visível dentro do corpo da classe.

```js
const MyClass = class MyClassLongerName {
  // Class body. Here MyClass and MyClassLongerName point to the same class.
};
new MyClassLongerName(); // ReferenceError: MyClassLongerName is not defined
```

<!-- fala: Por dentro da classe, tanto MyClass quanto o nome mais longo da expressão apontam para a mesma classe. Do lado de fora, só MyClass está disponível. Usar o nome longo ali causa um ReferenceError. -->

<a name="constructor"></a>
## Construtor

Talvez a função mais importante de uma classe seja servir de “fábrica” de objetos. Quando usamos o construtor `Date`, por exemplo, esperamos receber um novo objeto que represente a data informada. A partir daí, podemos manipulá-la com os outros métodos que a instância oferece. Nas classes, quem cuida da criação da instância é o [construtor](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/constructor).

Como exemplo, vamos criar uma classe chamada `Color` que representa uma cor específica. Para criar uma cor, quem usa a classe informa os três componentes [RGB](https://developer.mozilla.org/en-US/docs/Glossary/RGB).

```js
class Color {
  constructor(r, g, b) {
    // Assign the RGB values as a property of `this`.
    this.values = [r, g, b];
  }
}
```

<!-- fala: O construtor recebe os valores de vermelho, verde e azul. Os três vão para um array, nessa ordem, e o array fica na propriedade values da instância. -->

Abra as ferramentas de desenvolvimento do navegador, cole o código anterior no console e crie uma instância.

```js
const red = new Color(255, 0, 0);
console.log(red);
```

<!-- fala: Vamos criar o vermelho puro. Passe duzentos e cinquenta e cinco para vermelho e zero para verde e azul. Em seguida, mostre a instância no console. -->

Você deve ver uma saída parecida com esta.

```plain
Object { values: (3) […] }
  values: Array(3) [ 255, 0, 0 ]
```

<!-- fala: Ao expandir o objeto, aparece a propriedade values. Ela contém um array de três posições com duzentos e cinquenta e cinco, zero e zero. -->

Pronto, você criou uma instância de `Color`. A propriedade `values` dessa instância é um array com os valores RGB que você passou. Isso é quase equivalente ao código a seguir.

```js
function createColor(r, g, b) {
  return {
    values: [r, g, b],
  };
}
```

<!-- fala: A função createColor recebe os mesmos três números e devolve um objeto simples. A propriedade values desse objeto contém o array com os três componentes da cor. -->

A sintaxe dos parâmetros do construtor é a mesma de uma função comum. Assim, você pode recorrer a outras formas de escrevê-los, como os [parâmetros rest](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/rest_parameters).

```js
class Color {
  constructor(...values) {
    this.values = values;
  }
}

const red = new Color(255, 0, 0);
// Creates an instance with the same shape as above.
```

<!-- fala: Os três pontos antes de values reúnem os argumentos em um array. Basta guardar esse array na instância para obter o mesmo formato de antes. -->

Cada chamada com `new` cria uma instância diferente.

```js
const red = new Color(255, 0, 0);
const anotherRed = new Color(255, 0, 0);
console.log(red === anotherRed); // false
```

<!-- fala: Criamos duas vezes o mesmo tom de vermelho. As instâncias têm os mesmos valores, mas a comparação de igualdade estrita dá falso. Cada chamada criou um objeto. -->

Dentro do construtor de uma classe, `this` aponta para a instância recém-criada. Você pode atribuir propriedades a ela ou ler as que já existem, em especial os métodos, que vamos ver a seguir.

A expressão com `new` devolve automaticamente o valor de `this`. A recomendação é deixar o construtor sem um valor de retorno explícito. Se você devolver um valor não primitivo, esse valor passa a ser o resultado da expressão com `new`, e o valor de `this` é descartado. Saiba mais sobre o que `new` faz na [descrição do operador](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new#description).

```js
class MyClass {
  constructor() {
    this.myField = "foo";
    return {};
  }
}

console.log(new MyClass().myField); // undefined
```

<!-- fala: O construtor guarda foo em myField, mas depois devolve um objeto vazio. É esse objeto que sai da expressão com new. Como nele não existe myField, a leitura devolve undefined. -->

<a name="instance_methods"></a>
## Métodos de instância

Uma classe que só tem o construtor se parece bastante com uma função de fábrica do tipo `createX` que simplesmente cria objetos comuns. Uma das vantagens das classes é que elas podem servir de modelo para disponibilizar métodos automaticamente às instâncias.

Por exemplo, nas instâncias de `Date` há vários métodos para consultar informações diferentes a partir de uma única data, como o [ano](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/getFullYear), o [mês](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/getMonth) e o [dia da semana](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/getDay). Você também pode modificar esses valores com os respectivos métodos `setX`, como [`setFullYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/setFullYear).

Na nossa classe `Color`, podemos acrescentar um método chamado `getRed` que devolve o valor do componente vermelho da cor.

```js
class Color {
  constructor(r, g, b) {
    this.values = [r, g, b];
  }
  getRed() {
    return this.values[0];
  }
}

const red = new Color(255, 0, 0);
console.log(red.getRed()); // 255
```

<!-- fala: O método getRed lê a posição zero do array de valores da própria instância. Quando chamamos o método na cor vermelha, ele devolve duzentos e cinquenta e cinco. -->

Sem usar a sintaxe de métodos da classe, talvez sua primeira ideia seja definir a função no próprio construtor.

```js
class Color {
  constructor(r, g, b) {
    this.values = [r, g, b];
    this.getRed = function () {
      return this.values[0];
    };
  }
}
```

<!-- fala: Agora o construtor cria uma função que lê a primeira posição do array e a atribui à propriedade getRed de cada instância. -->

Isso também funciona. O problema é que cada vez que criamos uma instância de `Color`, criamos uma função nova, mesmo que todas façam exatamente a mesma coisa.

```js
console.log(new Color().getRed === new Color().getRed); // false
```

<!-- fala: Criamos duas cores e comparamos as próprias funções getRed, sem chamá-las. A comparação dá falso porque o construtor criou duas funções separadas. -->

Quando você define um método na classe, todas as instâncias compartilham a mesma função. Mesmo compartilhada, a função pode se comportar de maneira diferente a cada instância que a chama, porque o valor de `this` muda. Quer saber _onde_ esse método fica armazenado? Ele é definido no protótipo comum às instâncias, `Color.prototype`. O guia [Herança e cadeia de protótipos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain) explica isso em detalhes.

Da mesma forma, podemos criar o método `setRed` para alterar o componente vermelho da cor.

```js
class Color {
  constructor(r, g, b) {
    this.values = [r, g, b];
  }
  getRed() {
    return this.values[0];
  }
  setRed(value) {
    this.values[0] = value;
  }
}

const red = new Color(255, 0, 0);
red.setRed(0);
console.log(red.getRed()); // 0; of course, it should be called "black" at this stage!
```

<!-- fala: O método setRed escreve na primeira posição do array. Começamos com vermelho puro e passamos zero. O getRed confirma o zero. Agora os três componentes estão zerados e a cor virou preto. -->

<a name="private_fields"></a>
## Campos privados

Talvez você esteja se perguntando por que ter o trabalho de usar `getRed` e `setRed` se dá para acessar o array `values` diretamente na instância.

```js
class Color {
  constructor(r, g, b) {
    this.values = [r, g, b];
  }
}

const red = new Color(255, 0, 0);
red.values[0] = 0;
console.log(red.values[0]); // 0
```

<!-- fala: Sem métodos, acessamos a primeira posição de values, gravamos zero e depois lemos esse zero. Funciona enquanto soubermos exatamente como a classe guarda uma cor. -->

Na programação orientada a objetos, há um princípio chamado “encapsulamento”. A ideia é interagir com o objeto por meio de métodos que abstraiam bem os detalhes da implementação, sem precisar acessar esses detalhes diretamente. Por exemplo, imagine que a gente resolva mudar a representação interna das cores para [HSL](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/hsl).

```js
class Color {
  constructor(r, g, b) {
    // values is now an HSL array!
    this.values = rgbToHSL([r, g, b]);
  }
  getRed() {
    return hslToRGB(this.values)[0];
  }
  setRed(value) {
    const rgb = hslToRGB(this.values);
    rgb[0] = value;
    this.values = rgbToHSL(rgb);
  }
}

const red = new Color(255, 0, 0);
console.log(red.values[0]); // 0; It's not 255 anymore, because the H value for pure red is 0
```

<!-- fala: O construtor converte o RGB para HSL. Os métodos fazem as conversões necessárias para continuar lendo e alterando o vermelho. Mas, se você ler o primeiro item de values diretamente, vai encontrar a matiz. Para vermelho puro, ela vale zero, embora o componente vermelho em RGB continue em duzentos e cinquenta e cinco. -->

Quem usava o código contando que `values` guardava valores RGB acaba de perder essa garantia, e a lógica da aplicação pode parar de funcionar. Ao implementar uma classe, convém esconder de quem vai usá-la a estrutura interna dos dados da instância. Isso mantém a API simples e evita que uma refatoração aparentemente inofensiva quebre o código de outras pessoas. Nas classes, você faz isso com [_campos privados_](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements).

Um campo privado é um identificador que começa com `#`, o símbolo de cerquilha. A cerquilha é parte do nome. Assim, um campo privado nunca entra em conflito de nome com um campo ou método público. Para usar um campo privado em qualquer lugar da classe, você precisa _declará-lo_ no corpo dela. Não dá para criar um elemento privado durante a execução de um método. Fora esses detalhes, o campo privado funciona de maneira muito parecida com uma propriedade comum.

```js
class Color {
  // Declare: every Color instance has a private field called #values.
  #values;
  constructor(r, g, b) {
    this.#values = [r, g, b];
  }
  getRed() {
    return this.#values[0];
  }
  setRed(value) {
    this.#values[0] = value;
  }
}

const red = new Color(255, 0, 0);
console.log(red.getRed()); // 255
```

<!-- fala: Declaramos o campo values com uma cerquilha na frente. O construtor grava os três componentes nesse campo privado e os métodos da classe têm acesso a ele. De fora, chamamos getRed e recebemos duzentos e cinquenta e cinco. -->

Tentar acessar campos privados fora da classe causa um erro de sintaxe detectado antes da execução. Como `#privateField` tem uma sintaxe própria, o JavaScript consegue analisar o código de forma estática e localizar todos os usos de campos privados antes mesmo de avaliar as instruções.

```js
console.log(red.#values); // SyntaxError: Private field '#values' must be declared in an enclosing class
```

<!-- fala: Ao tentar mostrar diretamente o campo privado de red no console a partir de um script externo à classe, o JavaScript encontra um erro de sintaxe. Esse código não chega a rodar. -->

> **Observação.** O código executado diretamente no console do Chrome consegue acessar elementos privados fora da classe. Essa exceção à restrição de sintaxe do JavaScript só vale nas DevTools.

No JavaScript, a privacidade desses campos é garantida pela linguagem, o que se conhece como _hard private_. Se a classe não oferecer métodos que exponham esses campos, não há como recuperar seus valores de fora da classe pelo código comum da aplicação. Assim, você pode refatorar os campos privados à vontade, desde que mantenha o comportamento dos métodos expostos.

Agora que `values` é privado, podemos acrescentar mais lógica a `getRed` e `setRed`, em vez de só repassar os valores. Por exemplo, `setRed` pode verificar se o valor de R é válido.

```js
class Color {
  #values;
  constructor(r, g, b) {
    this.#values = [r, g, b];
  }
  getRed() {
    return this.#values[0];
  }
  setRed(value) {
    if (value < 0 || value > 255) {
      throw new RangeError("Invalid R value");
    }
    this.#values[0] = value;
  }
}

const red = new Color(255, 0, 0);
red.setRed(1000); // RangeError: Invalid R value
```

<!-- fala: Antes de gravar o vermelho, verificamos se o valor é menor que zero ou maior que duzentos e cinquenta e cinco. A tentativa de usar mil lança um RangeError. O método para antes da atribuição. -->

Se deixássemos `values` exposta, seria fácil contornar a verificação com uma atribuição direta a `values[0]` e criar cores inválidas. Com uma API bem encapsulada, o código fica mais robusto e evita erros de lógica em quem usa a classe.

Um método pode ler os campos privados de outras instâncias, desde que sejam da mesma classe.

```js
class Color {
  #values;
  constructor(r, g, b) {
    this.#values = [r, g, b];
  }
  redDifference(anotherColor) {
    // #values doesn't necessarily need to be accessed from this:
    // you can access private fields of other instances belonging
    // to the same class.
    return this.#values[0] - anotherColor.#values[0];
  }
}

const red = new Color(255, 0, 0);
const crimson = new Color(220, 20, 60);
red.redDifference(crimson); // 35
```

<!-- fala: O método redDifference lê o campo privado do vermelho puro e o da outra cor, o carmesim. Subtrai duzentos e vinte de duzentos e cinquenta e cinco. A diferença é trinta e cinco. -->

Se `anotherColor` não for uma instância de `Color`, porém, esse `#values` não existirá. Mesmo que outra classe declare um campo privado chamado `#values`, trata-se de outro campo, inacessível aqui. Acessar um elemento privado inexistente lança um erro, em vez de devolver `undefined` como aconteceria com uma propriedade comum. Se você não souber se o objeto tem o campo privado e quiser acessá-lo sem recorrer a `try` e `catch` para tratar um eventual erro, use o operador [`in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/in).

```js
class Color {
  #values;
  constructor(r, g, b) {
    this.#values = [r, g, b];
  }
  redDifference(anotherColor) {
    if (!(#values in anotherColor)) {
      throw new TypeError("Color instance expected");
    }
    return this.#values[0] - anotherColor.#values[0];
  }
}
```

<!-- fala: Antes da subtração, testamos com in se o outro objeto tem o campo privado desta classe. Se não tiver, lançamos um TypeError com uma mensagem que pede uma instância de Color. -->

> **Observação.** Lembre que `#` faz parte de uma sintaxe especial de identificadores. Não trate o nome do campo como string. A expressão `"#values" in anotherColor` procuraria uma propriedade cujo nome literal é `"#values"`, em vez de procurar o campo privado.

Há restrições ao uso de elementos privados. Você não pode declarar o mesmo campo duas vezes em uma classe nem excluir um elemento privado. Ambas as tentativas causam erros de sintaxe antes da execução.

```js
class BadIdeas {
  #firstName;
  #firstName; // syntax error occurs here
  #lastName;
  constructor() {
    delete this.#lastName; // also a syntax error
  }
}
```

<!-- fala: A classe do exemplo tem dois erros independentes. Declara o campo privado do primeiro nome duas vezes e tenta apagar o campo privado do sobrenome com delete. Nenhuma das duas operações é válida. -->

Métodos, [getters e setters](#accessor_fields) também podem ser privados. Isso é útil quando a classe precisa fazer alguma operação interna complexa que nenhuma outra parte do código deveria chamar.

Imagine, por exemplo, que você crie [elementos HTML personalizados](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements) que executem uma tarefa um pouco complicada ao receber um clique, um toque ou outra forma de ativação. Toda essa lógica de resposta ao clique deve ficar restrita à classe, pois nenhuma outra parte do JavaScript vai precisar, nem deveria ter a possibilidade, de acessá-la.

```js
class Counter extends HTMLElement {
  #xValue = 0;
  constructor() {
    super();
    this.onclick = this.#clicked.bind(this);
  }
  get #x() {
    return this.#xValue;
  }
  set #x(value) {
    this.#xValue = value;
    window.requestAnimationFrame(this.#render.bind(this));
  }
  #clicked() {
    this.#x++;
  }
  #render() {
    this.textContent = this.#x.toString();
  }
  connectedCallback() {
    this.#render();
  }
}

customElements.define("num-counter", Counter);
```

<!-- fala: O elemento personalizado num-counter começa em zero. Ao entrar na página, ele mostra a contagem. O clique chama um método privado que incrementa o contador. O setter guarda o novo valor e agenda a atualização do texto para o próximo quadro de animação. -->

Nesse caso, praticamente todos os campos e métodos são privados. Para o restante do código, a interface é quase igual à de um elemento HTML nativo. Nenhuma outra parte do programa tem acesso direto ao funcionamento interno de `Counter`.

<a name="accessor_fields"></a>
## Campos com getters e setters

`color.getRed()` e `color.setRed()` permitem ler e alterar o componente vermelho de uma cor. Para quem vem de linguagens como Java, esse padrão é bem familiar. No JavaScript, chamar métodos só para acessar uma propriedade ainda é um pouco trabalhoso. Os _campos com acessores_ permitem manipular um valor como se fosse uma propriedade comum.

```js
class Color {
  constructor(r, g, b) {
    this.values = [r, g, b];
  }
  get red() {
    return this.values[0];
  }
  set red(value) {
    this.values[0] = value;
  }
}

const red = new Color(255, 0, 0);
red.red = 0;
console.log(red.red); // 0
```

<!-- fala: Definimos get red para ler o primeiro componente e set red para alterá-lo. Atribuir zero à propriedade red chama o setter. Ler a mesma propriedade chama o getter, que agora devolve zero. -->

Parece que o objeto tem uma propriedade própria chamada `red`, mas esse campo de dados não existe na instância. Há dois métodos com os prefixos `get` e `set`, que permitem usá-los como se fossem uma propriedade.

Um campo que só tem getter, sem setter, funciona como uma propriedade somente para leitura.

```js
class Color {
  constructor(r, g, b) {
    this.values = [r, g, b];
  }
  get red() {
    return this.values[0];
  }
}

const red = new Color(255, 0, 0);
red.red = 0;
console.log(red.red); // 255
```

<!-- fala: Desta vez, a classe só define como ler o vermelho. Fora do modo estrito, a tentativa de gravar zero não muda o valor. A leitura seguinte ainda devolve duzentos e cinquenta e cinco. -->

Em [modo estrito](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode), a linha `red.red = 0` lança um erro de tipo com a mensagem `Cannot set property red of #<Color> which has only a getter`. Ela indica que não dá para atribuir um valor a `red` porque a propriedade só tem getter. Fora do modo estrito, o JavaScript ignora a atribuição sem emitir aviso.

<a name="public_fields"></a>
## Campos públicos

Assim como existem campos privados, há campos públicos, que permitem definir uma propriedade para cada instância. Em geral, os valores iniciais desses campos independem dos parâmetros do construtor.

```js
class MyClass {
  luckyNumber = Math.random();
}
console.log(new MyClass().luckyNumber); // 0.5
console.log(new MyClass().luckyNumber); // 0.3
```

<!-- fala: O campo luckyNumber chama Math ponto random a cada nova instância. Uma pode receber zero vírgula cinco, outra zero vírgula três. Os números variam a cada execução. -->

Definir um campo público é quase equivalente a atribuir uma propriedade a `this`. Por exemplo, podemos reescrever o trecho anterior assim.

```js
class MyClass {
  constructor() {
    this.luckyNumber = Math.random();
  }
}
```

<!-- fala: Agora o construtor faz o sorteio e atribui o número à propriedade luckyNumber de this. Continua havendo um sorteio por instância. -->

<a name="static_properties"></a>
## Propriedades estáticas

No exemplo de `Date`, vimos também o método [`Date.now()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/now), que devolve o instante atual. Esse método pertence à própria classe, sem depender de uma instância de data específica. Ele fica em `Date`, em vez de ser exposto como uma função global `DateNow()`, porque sua principal utilidade é no trabalho com instâncias de datas.

> **Observação.** Agrupar métodos utilitários sob um prefixo que indique com o que eles trabalham é uma boa prática conhecida como _namespacing_. Por exemplo, além da função mais antiga [`parseInt()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseInt), sem prefixo, o JavaScript ganhou mais tarde o método [`Number.parseInt()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/parseInt). O prefixo deixa claro que ele lida com números.

As [_propriedades estáticas_](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static) são recursos definidos na própria classe, independentes das instâncias individuais. Fazem parte desse grupo os seguintes recursos.

- Métodos estáticos.
- Campos estáticos.
- Getters e setters estáticos.

Todos eles também têm versões privadas. Por exemplo, na classe `Color`, podemos criar um método estático que verifica se três números formam um valor RGB válido.

```js
class Color {
  static isValid(r, g, b) {
    return r >= 0 && r <= 255 && g >= 0 && g <= 255 && b >= 0 && b <= 255;
  }
}

Color.isValid(255, 0, 0); // true
Color.isValid(1000, 0, 0); // false
```

<!-- fala: Chamamos isValid diretamente em Color. O método verifica se cada componente está entre zero e duzentos e cinquenta e cinco. O vermelho puro passa no teste. Uma cor com mil no primeiro componente falha. -->

As propriedades estáticas se parecem muito com as de instância, com duas diferenças.

- Todas têm o prefixo `static`.
- Você não consegue acessá-las por meio das instâncias.

```js
console.log(new Color(0, 0, 0).isValid); // undefined
```

<!-- fala: Criamos uma instância com os três componentes zerados e tentamos ler isValid nela. O resultado é undefined. O método está na classe. -->

Existe também uma estrutura especial chamada [_bloco de inicialização estática_](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Static_initialization_blocks). É um bloco de código que roda quando a classe é carregada pela primeira vez.

```js
class MyClass {
  static {
    MyClass.myStaticProperty = "foo";
  }
}

console.log(MyClass.myStaticProperty); // 'foo'
```

<!-- fala: O bloco static define uma propriedade da classe com a string foo. Logo depois da declaração, já podemos ler esse valor diretamente em MyClass. -->

Os blocos de inicialização estática são quase equivalentes a executar um trecho de código logo depois de declarar a classe. A diferença é que os blocos têm acesso aos elementos privados estáticos.

<a name="extends_and_inheritance"></a>
## Extends e herança

Além de facilitar o encapsulamento com campos privados, as classes trazem outro recurso essencial, a _herança_. Com ela, um objeto pode aproveitar boa parte do comportamento de outro e usar sua própria lógica para substituir ou ampliar algumas partes.

Imagine que agora a classe `Color` precise oferecer suporte à transparência. Talvez a primeira ideia seja acrescentar um campo para indicar o nível de transparência.

```js
class Color {
  #values;
  constructor(r, g, b, a = 1) {
    this.#values = [r, g, b, a];
  }
  get alpha() {
    return this.#values[3];
  }
  set alpha(value) {
    if (value < 0 || value > 1) {
      throw new RangeError("Alpha value must be between 0 and 1");
    }
    this.#values[3] = value;
  }
}
```

<!-- fala: Um quarto componente, alfa, começa em um por padrão. O getter lê a quarta posição do array. O setter verifica se o valor está entre zero e um e lança um RangeError se estiver fora desse intervalo. -->

Com essa solução, toda instância teria de guardar o valor extra de alfa. Até a grande maioria das cores, que são opacas e têm alfa igual a 1, teria esse custo. A solução fica pouco elegante e, à medida que os recursos se acumulam, a classe `Color` cresce demais e fica difícil de manter.

Em programação orientada a objetos, uma alternativa é criar uma _classe derivada_. A classe derivada tem acesso a todas as propriedades públicas da classe base. No JavaScript, declaramos uma classe derivada com a cláusula [`extends`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends), que indica qual classe ela estende.

```js
class ColorWithAlpha extends Color {
  #alpha;
  constructor(r, g, b, a) {
    super(r, g, b);
    this.#alpha = a;
  }
  get alpha() {
    return this.#alpha;
  }
  set alpha(value) {
    if (value < 0 || value > 1) {
      throw new RangeError("Alpha value must be between 0 and 1");
    }
    this.#alpha = value;
  }
}
```

<!-- fala: A nova classe ColorWithAlpha estende Color. Ela repassa vermelho, verde e azul ao construtor original e guarda o alfa em um campo privado próprio. O getter lê esse campo, e o setter continua verificando os limites de zero a um. -->

Alguns detalhes chamam a atenção logo de início. O primeiro é a chamada `super(r, g, b)` dentro do construtor. A linguagem exige que você chame [`super()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super) antes de acessar `this`. A chamada de `super()` executa o construtor da classe base para inicializar `this`. Aqui, é como se fizéssemos algo próximo de `this = new Color(r, g, b)`. Você pode escrever código antes de `super()`, mas ainda não pode usar `this`. A linguagem impede o acesso enquanto ele não estiver inicializado.

Quando a classe base termina de modificar `this`, a classe derivada pode executar sua própria lógica. Aqui, adicionamos o campo privado `#alpha` e um par de getter e setter para interagir com ele.

A classe derivada herda os métodos públicos da classe base. Pense no acessor `get red()` que acrescentamos a `Color` na seção [Campos com getters e setters](#accessor_fields). Mesmo sem declarar esse acessor em `ColorWithAlpha`, podemos ler `red` porque a classe base definiu esse comportamento.

```js
const color = new ColorWithAlpha(255, 0, 0, 0.5);
console.log(color.red); // 255
```

<!-- fala: Criamos um vermelho com alfa de zero vírgula cinco. O getter herdado continua disponível e devolve duzentos e cinquenta e cinco para o componente vermelho. -->

Classes derivadas também podem sobrescrever métodos da classe base. Por padrão, as classes herdam implicitamente de [`Object`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object), que define alguns métodos básicos, como [`toString()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/toString). A versão padrão de `toString()` costuma ser pouco útil porque, na maioria dos casos de objetos comuns, imprime `[object Object]`.

```js
console.log(red.toString()); // [object Object]
```

<!-- fala: Chamamos toString na cor e recebemos apenas a indicação genérica de um objeto. Ela não nos conta quais são os componentes da cor. -->

Podemos sobrescrever esse método na nossa classe para mostrar os valores RGB.

```js
class Color {
  #values;
  // …
  toString() {
    return this.#values.join(", ");
  }
}

console.log(new Color(255, 0, 0).toString()); // '255, 0, 0'
```

<!-- fala: O novo toString une os componentes com vírgula e espaço. Para o vermelho puro, o resultado é uma string com duzentos e cinquenta e cinco, zero e zero, nessa ordem. -->

Dentro das classes derivadas, `super` dá acesso aos métodos da classe base. Isso permite ampliar o comportamento de um método sem duplicar código.

```js
class ColorWithAlpha extends Color {
  #alpha;
  // …
  toString() {
    // Call the parent class's toString() and build on the return value
    return `${super.toString()}, ${this.#alpha}`;
  }
}

console.log(new ColorWithAlpha(255, 0, 0, 0.5).toString()); // '255, 0, 0, 0.5'
```

<!-- fala: Em ColorWithAlpha, chamamos o toString da classe base para obter os três componentes RGB e acrescentamos o alfa no fim. Agora a string também mostra zero vírgula cinco. -->

Ao usar `extends`, os métodos estáticos também são herdados. Portanto, você pode sobrescrevê-los ou ampliar o que eles fazem.

```js
class ColorWithAlpha extends Color {
  // …
  static isValid(r, g, b, a) {
    // Call the parent class's isValid() and build on the return value
    return super.isValid(r, g, b) && a >= 0 && a <= 1;
  }
}

console.log(ColorWithAlpha.isValid(255, 0, 0, -1)); // false
```

<!-- fala: O método isValid da classe base confere os três componentes RGB. A versão da classe derivada também exige alfa entre zero e um. Com alfa igual a menos um, o resultado é falso. -->

Classes derivadas não têm acesso aos campos privados da classe base. Esse é outro aspecto fundamental da privacidade garantida pelo JavaScript. O escopo dos campos privados é o corpo da classe que os declara. _Nenhum_ código de fora desse corpo recebe acesso a eles.

```js
class ColorWithAlpha extends Color {
  log() {
    console.log(this.#values); // SyntaxError: Private field '#values' must be declared in an enclosing class
  }
}
```

<!-- fala: O método log da classe derivada tenta ler o campo privado values declarado na classe base. Mesmo com herança, esse nome privado está fora do escopo e o trecho causa erro de sintaxe. -->

Uma classe só pode estender uma classe por vez. Isso evita conflitos de herança múltipla, como o [problema do diamante](https://en.wikipedia.org/wiki/Multiple_inheritance#The_diamond_problem). Ainda assim, graças à natureza dinâmica do JavaScript, você pode obter o efeito de herança múltipla com composição de classes e [mixins](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends#mix-ins).

As instâncias de classes derivadas são também [instâncias](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/instanceof) da classe base.

```js
const color = new ColorWithAlpha(255, 0, 0, 0.5);
console.log(color instanceof Color); // true
console.log(color instanceof ColorWithAlpha); // true
```

<!-- fala: Criamos uma cor com alfa e usamos instanceof duas vezes. Tanto o teste com Color quanto o teste com ColorWithAlpha devolvem verdadeiro. -->

<a name="why_classes"></a>
## Por que usar classes?

Até aqui, seguimos uma abordagem prática e nos concentramos em _como_ usar classes. Ainda falta responder a uma pergunta. _Por que_ usar uma classe? Depende.

As classes introduzem um _paradigma_, ou seja, uma maneira de organizar o código. São a base da programação orientada a objetos, construída sobre conceitos como [herança](https://en.wikipedia.org/wiki/Inheritance_(object-oriented_programming)) e [polimorfismo](https://en.wikipedia.org/wiki/Polymorphism_(computer_science)), em especial o _polimorfismo de subtipo_. Muita gente, porém, discorda por princípio de certas práticas da programação orientada a objetos e por isso evita classes.

Um exemplo é uma característica que dá má fama aos objetos `Date`. Eles são _mutáveis_.

```js
function incrementDay(date) {
  return new Date(date.setDate(date.getDate() + 1));
}
const date = new Date(); // 2019-06-19
const newDay = incrementDay(date);
console.log(newDay); // 2019-06-20
// The old date is modified as well!?
console.log(date); // 2019-06-20
```

<!-- fala: A função recebe uma data, soma um dia com setDate e cria uma nova data a partir do resultado. Se a original marcava dezenove de junho, a nova marca vinte. A surpresa vem ao consultar a original. Ela também passou para o dia vinte, porque setDate alterou o objeto recebido. -->

A mutabilidade e o estado interno são aspectos importantes da programação orientada a objetos, mas muitas vezes dificultam entender o que o código faz. Uma operação aparentemente inofensiva pode ter efeitos colaterais inesperados e mudar o comportamento de outras partes do programa.

Para reutilizar código, é comum recorrer à extensão de classes. Com isso, podem surgir grandes hierarquias de herança.

![Uma árvore típica de herança na programação orientada a objetos, com cinco classes e três níveis](./biblioteca/javascript/figure8.1.png)

Nem sempre é fácil representar a herança com clareza quando cada classe só pode estender uma outra. Muitas vezes queremos reunir o comportamento de várias classes. Em Java, isso se faz com interfaces. No JavaScript, podemos usar mixins. Mesmo assim, na prática, a solução ainda pode ser pouco conveniente.

Por outro lado, as classes são uma ferramenta poderosa para organizar o código em um nível mais alto. Por exemplo, sem a classe `Color`, talvez precisássemos criar uma dúzia de funções utilitárias.

```js
function isRed(color) {
  return color.red === 255;
}
function isValidColor(color) {
  return (
    color.red >= 0 &&
    color.red <= 255 &&
    color.green >= 0 &&
    color.green <= 255 &&
    color.blue >= 0 &&
    color.blue <= 255
  );
}
// …
```

<!-- fala: Uma função verifica se o componente vermelho da cor vale duzentos e cinquenta e cinco. Outra confere os limites dos três componentes. Conforme surgem novas operações, cresce a lista de funções que recebem uma cor. -->

Com classes, podemos reunir tudo no namespace `Color`, o que facilita a leitura. Além disso, os campos privados permitem esconder certos dados de quem usa o código e oferecer uma API mais simples.

Em geral, vale a pena considerar classes quando você quer criar objetos que guardam dados internos próprios e oferecem muitos comportamentos. Veja exemplos das classes nativas do JavaScript.

- [`Map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map) e [`Set`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set) guardam coleções de elementos. Em `Map`, você usa chaves com métodos como `get()`, `set()` e `has()`. Em `Set`, o próprio valor serve de chave para operações como `has()`.
- [`Date`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date) armazena uma data como um timestamp Unix, um número, e permite formatar, atualizar e ler os componentes da data um a um.
- [`Error`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error) guarda informações sobre uma exceção específica, como a mensagem de erro, o stack trace e a causa. É uma das poucas classes nativas com uma estrutura de herança extensa. Várias classes, como [`TypeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError) e [`ReferenceError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ReferenceError), estendem `Error`. Aqui, a herança ajuda a expressar com precisão o significado de cada erro. Cada classe representa um tipo específico, fácil de identificar com [`instanceof`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/instanceof).

O JavaScript oferece os mecanismos para organizar seu código da forma clássica da programação orientada a objetos. Cabe inteiramente a você decidir se vai usá-los e de que maneira.
