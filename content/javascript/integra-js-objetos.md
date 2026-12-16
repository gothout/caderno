O JavaScript segue um modelo de programação baseado em objetos. Um objeto é uma coleção de [propriedades](https://developer.mozilla.org/en-US/docs/Glossary/Property/JavaScript). Cada propriedade associa um nome, ou _chave_, a um valor. Esse valor pode ser uma função. Nesse caso, a propriedade recebe o nome de [método](https://developer.mozilla.org/en-US/docs/Glossary/Method).

Assim como em muitas outras linguagens, você pode comparar os objetos do JavaScript aos do dia a dia. Em JavaScript, um objeto é uma entidade independente, com propriedades e um tipo. Pense em uma xícara. Ela é um objeto com propriedades. Tem uma cor, um desenho, um peso, um material de que é feita e assim por diante. Da mesma forma, as propriedades de um objeto do JavaScript definem suas características.

Além dos objetos que o navegador já oferece, você pode definir os seus. Neste capítulo, você vai aprender a usar objetos, propriedades e métodos e a criar seus próprios objetos.

<a name="creating_new_objects"></a>
## Como criar objetos

Uma maneira de criar um objeto é usar um [inicializador de objeto](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer). Outra é definir primeiro uma função construtora e depois criar uma instância do objeto chamando essa função com o operador `new`.

<a name="using_object_initializers"></a>
### Como usar inicializadores de objeto

Os inicializadores de objeto também são chamados de _literais de objeto_. O nome “inicializador de objeto” segue a terminologia do C++.

Veja a sintaxe para criar um objeto com um inicializador.

```js
const obj = {
  property1: value1, // property name may be an identifier
  2: value2, // or a number
  "property n": value3, // or a string
};
```

<!-- fala: Abrimos as chaves e definimos três propriedades. A primeira usa um identificador como nome. A segunda usa o número dois e a terceira usa uma string com espaço. Depois de cada nome vem o valor correspondente. -->

Antes dos dois-pontos, cada nome de propriedade pode ser um identificador, um literal numérico ou um literal de string. Cada `valueN` é uma expressão cujo valor é atribuído à propriedade correspondente. O próprio nome da propriedade também pode ser uma expressão. Nesse caso, coloque a chave calculada entre colchetes. A referência do [inicializador de objeto](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer) explica a sintaxe em mais detalhes.

No exemplo, atribuímos o objeto recém-criado à variável `obj`. Esse passo é opcional. Se você não precisar se referir ao objeto em outro ponto do código, pode dispensar a variável. Se o objeto aparecer em uma posição em que o JavaScript espera uma instrução, talvez seja preciso colocar o literal entre parênteses. Isso evita que as chaves sejam interpretadas como um bloco de instruções.

Inicializadores de objeto são expressões. Sempre que a instrução que contém o inicializador é executada, ele cria um objeto novo. Dois inicializadores idênticos criam objetos distintos, que dão resultado falso em uma comparação de igualdade entre eles.

A instrução a seguir cria um objeto e o atribui à variável `x` se, e somente se, a expressão `cond` for verdadeira.

```js
let x;
if (cond) {
  x = { greeting: "hi there" };
}
```

<!-- fala: Primeiro declaramos x. Se a condição for satisfeita, x recebe um objeto com a saudação hi there na propriedade greeting. Caso contrário, a variável continua com o valor undefined. -->

O próximo exemplo cria `myHonda` com três propriedades. Repare que a propriedade `engine` também é um objeto, com propriedades próprias.

```js
const myHonda = {
  color: "red",
  wheels: 4,
  engine: { cylinders: 4, size: 2.2 },
};
```

<!-- fala: A Honda é vermelha e tem quatro rodas. No terceiro campo, o motor tem dois dados próprios, quatro cilindros e cilindrada de dois vírgula dois litros. -->

Os objetos criados com esses inicializadores são chamados de _plain objects_, ou objetos simples, porque são instâncias de [`Object`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object) sem pertencer a um tipo de objeto mais específico. Alguns tipos de objeto têm uma sintaxe especial de inicialização. É o caso dos [inicializadores de array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Array_initializer) e dos [literais de expressões regulares](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions#creating_a_regular_expression).

<a name="using_a_constructor_function"></a>
### Como usar uma função construtora

Outra opção é criar o objeto em duas etapas.

1. Defina o tipo de objeto escrevendo uma função construtora. Há bons motivos para seguir a convenção bastante difundida de começar o nome dela com uma letra maiúscula.
2. Crie uma instância do objeto com [`new`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new).

Para definir um tipo de objeto, crie uma função que especifique o nome, as propriedades e os métodos desse tipo. Digamos que você queira representar carros. O tipo vai se chamar `Car` e terá propriedades para marca, modelo e ano. Para isso, escreva a função a seguir.

```js
function Car(make, model, year) {
  this.make = make;
  this.model = model;
  this.year = year;
}
```

<!-- fala: A função Car recebe marca, modelo e ano, nessa ordem. Para cada argumento, ela cria uma propriedade com o mesmo nome no carro em construção e guarda o valor recebido. -->

Observe o uso de `this` para atribuir valores às propriedades do objeto com base nos valores passados à função.

Agora você pode criar um objeto chamado `myCar` assim.

```js
const myCar = new Car("Eagle", "Talon TSi", 1993);
```

<!-- fala: Chamamos new Car com a marca Eagle, o modelo Talon TSi e o ano de mil novecentos e noventa e três. A variável myCar recebe a nova instância. -->

Essa instrução cria `myCar` e atribui os valores indicados às propriedades. Assim, `myCar.make` vale a string `"Eagle"`, `myCar.model` vale a string `"Talon TSi"` e `myCar.year` vale o inteiro `1993`. A ordem dos argumentos deve acompanhar a dos parâmetros.

Você pode usar `new` para criar quantos objetos `Car` quiser. Veja outros dois.

```js
const randCar = new Car("Nissan", "300ZX", 1992);
const kenCar = new Car("Mazda", "Miata", 1990);
```

<!-- fala: Uma chamada cria o Nissan trezentos ZX de mil novecentos e noventa e dois. A outra cria o Mazda Miata de mil novecentos e noventa. Cada variável guarda uma instância diferente. -->

Uma propriedade de um objeto pode ter outro objeto como valor. Por exemplo, suponha que você defina um tipo de objeto chamado `Person` desta forma.

```js
function Person(name, age, sex) {
  this.name = name;
  this.age = age;
  this.sex = sex;
}
```

<!-- fala: A função construtora Person recebe nome, idade e sexo. Cada dado vai para uma propriedade da pessoa que está sendo criada. -->

Em seguida, crie duas instâncias de `Person`.

```js
const rand = new Person("Rand McKinnon", 33, "M");
const ken = new Person("Ken Jones", 39, "M");
```

<!-- fala: A variável rand recebe o objeto que representa Rand McKinnon, de trinta e três anos. A variável ken recebe o de Ken Jones, de trinta e nove. -->

Agora você pode reescrever a definição de `Car` para incluir uma propriedade `owner` que recebe um objeto `Person`.

```js
function Car(make, model, year, owner) {
  this.make = make;
  this.model = model;
  this.year = year;
  this.owner = owner;
}
```

<!-- fala: Na nova definição, o quarto parâmetro representa o dono do carro. A propriedade owner guarda a referência ao objeto que recebemos nesse parâmetro. -->

Para criar as novas instâncias, faça o seguinte.

```js
const car1 = new Car("Eagle", "Talon TSi", 1993, rand);
const car2 = new Car("Nissan", "300ZX", 1992, ken);
```

<!-- fala: Ao criar o primeiro carro, passamos rand como quarto argumento. Ao criar o segundo, passamos ken. Agora cada carro sabe quem é o dono. -->

Observe que as instruções anteriores passam os objetos `rand` e `ken` nos argumentos que representam os proprietários, em vez de uma string literal ou um valor inteiro. Se quiser descobrir o nome do dono de `car2`, basta acessar a propriedade a seguir.

```js
car2.owner.name;
```

<!-- fala: Partimos do segundo carro. Com owner, chegamos ao objeto que representa o proprietário. Com name, lemos o nome dele, Ken Jones. -->

Você sempre pode acrescentar uma propriedade a um objeto já definido. Veja esta instrução.

```js
car1.color = "black";
```

<!-- fala: Atribuímos a string black à propriedade color do primeiro carro. -->

Ela acrescenta a propriedade `color` a `car1` e dá a ela o valor `"black"`. Os outros objetos continuam como estavam. Para que todos os objetos do mesmo tipo tenham a nova propriedade, inclua-a na definição do tipo `Car`.

Também dá para definir um construtor com a sintaxe de [`class`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes) no lugar da de `function`. Para saber mais, consulte o [guia de classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_classes).

<a name="using_the_object.create_method"></a>
### Como usar o método Object.create()

Você também pode criar objetos com o método [`Object.create()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/create). Ele é especialmente útil porque permite escolher qual objeto servirá de [protótipo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain) para o novo objeto sem precisar definir uma função construtora.

```js
// Animal properties and method encapsulation
const animalProto = {
  type: "Invertebrates", // Default value of properties
  displayType() {
    // Method which will display the type of animal
    console.log(this.type);
  },
};

// Create a new animal type called `animal`
const animal = Object.create(animalProto);
animal.displayType(); // Logs: Invertebrates

// Create a new animal type called fish
const fish = Object.create(animalProto);
fish.type = "Fishes";
fish.displayType(); // Logs: Fishes
```

<!-- fala: O protótipo dos animais tem um tipo padrão e um método que mostra o tipo no console. O primeiro animal herda o valor padrão, invertebrados. O peixe recebe um tipo próprio, peixes. O mesmo método mostra o valor correspondente em cada chamada. -->

<a name="objects_and_properties"></a>
## Objetos e propriedades

Cada objeto do JavaScript tem propriedades associadas a ele. Elas funcionam de maneira parecida com variáveis. A diferença é que as propriedades estão associadas a objetos e as variáveis a [escopos](https://developer.mozilla.org/en-US/docs/Glossary/Scope). As propriedades definem as características do objeto.

No exemplo a seguir, criamos um objeto chamado `myCar` com as propriedades `make`, `model` e `year`. Seus valores são, respectivamente, `"Ford"`, `"Mustang"` e `1969`.

```js
const myCar = {
  make: "Ford",
  model: "Mustang",
  year: 1969,
};
```

<!-- fala: O literal descreve um carro. A marca é Ford, o modelo é Mustang e o ano é mil novecentos e sessenta e nove. -->

Como os nomes das variáveis em JavaScript, os nomes das propriedades diferenciam maiúsculas de minúsculas. Eles só podem ser strings ou valores do tipo `Symbol`. Todas as chaves que não forem símbolos serão [convertidas em strings](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String#string_coercion). Até os [índices de arrays](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array#array_indices) são, na prática, propriedades cujas chaves são strings que representam inteiros.

<a name="accessing_properties"></a>
### Como acessar propriedades

Você acessa uma propriedade de um objeto pelo nome dela. Os [operadores de acesso a propriedades](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Property_accessors) oferecem duas sintaxes, a _notação de ponto_ e a _notação de colchetes_. Veja, por exemplo, como acessar as propriedades de `myCar`.

```js
// Dot notation
myCar.make = "Ford";
myCar.model = "Mustang";
myCar.year = 1969;

// Bracket notation
myCar["make"] = "Ford";
myCar["model"] = "Mustang";
myCar["year"] = 1969;
```

<!-- fala: Primeiro escrevemos o nome de cada propriedade depois do ponto. Depois, repetimos as mesmas três atribuições usando o nome entre aspas dentro dos colchetes. As duas formas acessam os mesmos campos. -->

Qualquer string do JavaScript, até mesmo uma string vazia, ou um [símbolo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol) pode servir como nome de propriedade. Para usar a notação de ponto, porém, o nome precisa ser um identificador válido do JavaScript. Se o nome tiver espaço ou hífen, começar com um número ou estiver guardado em uma variável, use colchetes. Essa notação também é muito útil quando o nome da propriedade é dinâmico e você só vai conhecê-lo durante a execução. Veja alguns exemplos.

```js
const myObj = {};
const str = "myString";
const rand = Math.random();
const anotherObj = {};

// Create additional properties on myObj
myObj.type = "Dot syntax for a key named type";
myObj["date created"] = "This key has a space";
myObj[str] = "This key is in variable str";
myObj[rand] = "A random number is the key here";
myObj[anotherObj] = "This key is object anotherObj";
myObj[""] = "This key is an empty string";

console.log(myObj);
// {
//   type: 'Dot syntax for a key named type',
//   'date created': 'This key has a space',
//   myString: 'This key is in variable str',
//   '0.6398914448618778': 'A random number is the key here',
//   '[object Object]': 'This key is object anotherObj',
//   '': 'This key is an empty string'
// }
console.log(myObj.myString); // 'This key is in variable str'
```

<!-- fala: Com o ponto, criamos uma chave chamada type. Com colchetes, usamos um nome com espaço, o conteúdo de uma variável, um número aleatório, um objeto e até uma string vazia. Veja que o número e o objeto aparecem como strings nas chaves do resultado. -->

No exemplo, a chave `anotherObj` é um objeto, portanto não é uma string nem um símbolo. Ao adicioná-la a `myObj`, o JavaScript chama o método [`toString()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/toString) de `anotherObj` e usa a string resultante como a nova chave.

Você também pode acessar uma propriedade por meio de uma string armazenada em uma variável. Para isso, coloque a variável entre colchetes. No exemplo anterior, a variável `str` continha `"myString"`. O nome da propriedade é `"myString"`. Por isso, `myObj.str` devolve `undefined`.

```js
str = "myString";
myObj[str] = "This key is in variable str";

console.log(myObj.str); // undefined

console.log(myObj[str]); // 'This key is in variable str'
console.log(myObj.myString); // 'This key is in variable str'
```

<!-- fala: Depois do ponto, str é lido como o nome literal da propriedade, que não existe. Entre colchetes, str é uma variável com o valor myString. Por isso, os colchetes e o acesso direto pelo nome myString devolvem o mesmo texto. -->

Com isso, dá para escolher qual propriedade acessar durante a execução.

```js
let propertyName = "make";
myCar[propertyName] = "Ford";

// access different properties by changing the contents of the variable
propertyName = "model";
myCar[propertyName] = "Mustang";

console.log(myCar); // { make: 'Ford', model: 'Mustang' }
```

<!-- fala: A variável propertyName começa com make e depois passa a conter model. Com os mesmos colchetes, gravamos Ford na marca e Mustang no modelo. -->

Tome cuidado ao usar colchetes para acessar propriedades cujos nomes vêm de uma entrada externa. Seu código pode ficar vulnerável a [ataques de injeção de objetos](https://github.com/eslint-community/eslint-plugin-security/blob/main/docs/the-dangers-of-square-bracket-notation.md).

Ao acessar uma propriedade inexistente de um objeto, você recebe [`undefined`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/undefined), e não [`null`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/null).

```js
myCar.nonexistentProperty; // undefined
```

<!-- fala: Como o carro não tem a propriedade chamada nonexistentProperty, a leitura devolve undefined. -->

<a name="enumerating_properties"></a>
### Como enumerar propriedades

Há três maneiras nativas de listar ou percorrer propriedades de objetos.

- O laço [`for...in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in) percorre todas as propriedades enumeráveis com chaves do tipo string, tanto no objeto quanto na cadeia de protótipos.
- O método [`Object.keys()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/keys) devolve um array com os nomes, ou chaves, das propriedades enumeráveis do próprio objeto `myObj` que têm chave do tipo string. Ele exclui as da cadeia de protótipos.
- O método [`Object.getOwnPropertyNames()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertyNames) devolve um array com os nomes de todas as propriedades do próprio objeto `myObj` que têm chave do tipo string, sejam elas enumeráveis ou não.

Você pode combinar os colchetes com [`for...in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in) para percorrer todas as propriedades enumeráveis com chave do tipo string. Para entender como isso funciona, passe um objeto e o nome dele como argumentos à função a seguir. Ela vai mostrar as propriedades do objeto.

```js
function showProps(obj, objName) {
  let result = "";
  for (const i in obj) {
    // Object.hasOwn() is used to exclude properties from the object's
    // prototype chain and only show "own properties"
    if (Object.hasOwn(obj, i)) {
      result += `${objName}.${i} = ${obj[i]}\n`;
    }
  }
  console.log(result);
}
```

<!-- fala: A função showProps percorre as chaves com for in. A cada volta, Object ponto hasOwn verifica se a propriedade pertence ao próprio objeto. Se pertencer, a função acrescenta o nome e o valor à string que será impressa no fim. -->

O termo “propriedade própria” indica que a propriedade pertence ao objeto em si. As propriedades herdadas da cadeia de protótipos ficam de fora. Assim, a chamada `showProps(myCar, 'myCar')` imprime as linhas a seguir.

```plain
myCar.make = Ford
myCar.model = Mustang
myCar.year = 1969
```

<!-- fala: O console exibe três linhas. A propriedade make contém Ford, model contém Mustang e year contém mil novecentos e sessenta e nove. -->

A função anterior equivale a esta outra versão.

```js
function showProps(obj, objName) {
  let result = "";
  Object.keys(obj).forEach((i) => {
    result += `${objName}.${i} = ${obj[i]}\n`;
  });
  console.log(result);
}
```

<!-- fala: Agora, Object ponto keys já separa as chaves próprias enumeráveis. O forEach percorre essa lista para montar as mesmas três linhas. -->

Não há um único recurso nativo que liste todas as propriedades herdadas, inclusive as não enumeráveis. Para obter esses nomes de propriedades com chaves do tipo string, você pode usar a função a seguir.

```js
function listAllProperties(myObj) {
  let objectToInspect = myObj;
  let result = [];

  while (objectToInspect !== null) {
    result = result.concat(Object.getOwnPropertyNames(objectToInspect));
    objectToInspect = Object.getPrototypeOf(objectToInspect);
  }

  return result;
}
```

<!-- fala: Começamos pelo próprio objeto. Guardamos os nomes das propriedades e subimos um nível com Object ponto getPrototypeOf. Repetimos a operação até chegar a null. A função devolve a lista acumulada ao longo da cadeia inteira. -->

Para saber mais, consulte [Enumerabilidade e propriedades próprias](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Enumerability_and_ownership_of_properties).

<a name="deleting_properties"></a>
### Como excluir propriedades

Você pode remover uma propriedade que não seja herdada com o operador [`delete`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/delete). Veja como fazer isso.

```js
// Creates a new object, myObj, with two properties, a and b.
const myObj = { a: 5, b: 12 };

// Removes the a property, leaving myObj with only the b property.
delete myObj.a;
console.log("a" in myObj); // false
```

<!-- fala: O objeto começa com a valendo cinco e b valendo doze. Depois de excluir a, a consulta com o operador in dá falso. Só resta a propriedade b. -->

<a name="inheritance"></a>
## Herança

Em JavaScript, os objetos normalmente herdam de pelo menos um outro objeto. A exceção são os que têm protótipo `null`. O objeto de quem se herda é chamado de protótipo. Em instâncias criadas por um construtor, você encontra as propriedades herdadas no objeto `prototype` do construtor e na cadeia acima dele. Para saber mais, consulte [Herança e cadeia de protótipos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain).

<a name="defining_properties_for_all_objects_of_one_type"></a>
### Como definir uma propriedade para todos os objetos de um tipo

Com a propriedade [`prototype`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/prototype), você pode acrescentar uma propriedade a todos os objetos criados por determinado [construtor](#using_a_constructor_function). A propriedade é compartilhada entre todas as instâncias daquele tipo, em vez de ficar restrita a uma delas. O código a seguir acrescenta `color` aos objetos do tipo `Car` e depois lê seu valor na instância `car1`.

```js
Car.prototype.color = "red";
console.log(car1.color); // "red"
```

<!-- fala: Definimos vermelho como cor no protótipo de Car. Uma instância que não tenha sua própria cor passa a mostrar vermelho. Se você manteve o preto atribuído antes ao primeiro carro, essa cor própria continua tendo prioridade. -->

<a name="defining_methods"></a>
## Como definir métodos

Um _método_ é uma função associada a um objeto. Em outras palavras, é uma propriedade de objeto cujo valor é uma função. Você define métodos como definiria funções comuns, com o detalhe de que precisa atribuí-los a propriedades de objetos. Consulte também [Definições de métodos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Method_definitions) para saber mais. Veja um exemplo.

```js
objectName.methodName = functionName;

const myObj = {
  myMethod: function (params) {
    // do something
  },

  // this works too!
  myOtherMethod(params) {
    // do something else
  },
};
```

<!-- fala: Você pode atribuir uma função já existente a uma propriedade. Dentro de um literal, pode escrever uma função como valor da propriedade ou usar a forma curta, com o nome do método seguido dos parâmetros e do corpo. -->

Aqui, `objectName` é um objeto que já existe, `methodName` é o nome que você dá ao método e `functionName` é o nome da função.

Em seguida, você pode chamar o método no contexto do objeto desta maneira.

```js
objectName.methodName(params);
```

<!-- fala: Escreva o nome do objeto, um ponto e o nome do método. Passe os argumentos entre parênteses. -->

É comum definir os métodos no objeto `prototype` do construtor para que todas as instâncias do mesmo tipo compartilhem o mesmo método. Por exemplo, você pode definir uma função que formate e exiba as propriedades dos objetos `Car` definidos anteriormente.

```js
Car.prototype.displayCar = function () {
  const result = `A Beautiful ${this.year} ${this.make} ${this.model}`;
  console.log(result);
};
```

<!-- fala: Adicionamos o método displayCar ao protótipo. Ele monta uma descrição com o ano, a marca e o modelo do carro e mostra a frase no console. -->

Repare que `this` faz referência ao objeto no qual o método foi chamado. Agora você pode chamar `displayCar` em cada um dos objetos.

```js
car1.displayCar();
car2.displayCar();
```

<!-- fala: A primeira chamada usa os dados do primeiro carro. A segunda usa os do segundo. O código do método é o mesmo nas duas chamadas. -->

<a name="using_this_for_object_references"></a>
### Como usar this para se referir a um objeto

O JavaScript tem uma palavra-chave especial, [`this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this), que você pode usar em um método para fazer referência ao objeto atual. Imagine dois objetos, `manager` e `intern`. Cada um tem nome (`name`), idade (`age`) e cargo (`job`) próprios. Repare no uso de `this.name` dentro de `sayHi()`. Quando você adiciona a mesma função aos dois objetos e a chama como método de cada um, a mensagem mostra o nome da pessoa correspondente.

```js
const manager = {
  name: "Karina",
  age: 27,
  job: "Software Engineer",
};
const intern = {
  name: "Tyrone",
  age: 21,
  job: "Software Engineer Intern",
};

function sayHi() {
  console.log(`Hello, my name is ${this.name}`);
}

// Add sayHi function to both objects
manager.sayHi = sayHi;
intern.sayHi = sayHi;

manager.sayHi(); // Hello, my name is Karina
intern.sayHi(); // Hello, my name is Tyrone
```

<!-- fala: A gerente se chama Karina e o estagiário se chama Tyrone. Os dois recebem a função sayHi. Quando a gerente chama o método, a saudação usa Karina. Na chamada do estagiário, usa Tyrone. -->

O `this` funciona como um “parâmetro oculto” da chamada de função. Você o informa ao escrever o objeto antes da função chamada. Em `manager.sayHi()`, por exemplo, `this` é o objeto `manager` porque `manager` vem antes de `sayHi()`. Se você chamar a mesma função por meio de outro objeto, `this` também muda. Outras formas de chamar a função, como [`Function.prototype.call()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/call) ou [`Reflect.apply()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/apply), permitem passar o valor de `this` explicitamente como argumento.

<a name="defining_getters_and_setters"></a>
## Como definir getters e setters

Um [getter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/get) é uma função associada a uma propriedade que obtém o valor dela. Um [setter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/set) é uma função associada a uma propriedade que define o valor dela. Juntos, eles permitem representar o valor de uma propriedade de maneira indireta.

Há duas maneiras de criar getters e setters.

- Defini-los dentro dos [inicializadores de objeto](#using_object_initializers).
- Adicioná-los mais tarde a qualquer objeto existente.

Dentro dos [inicializadores de objeto](#using_object_initializers), você define getters e setters como [métodos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Method_definitions) comuns, mas com as palavras-chave `get` ou `set` na frente. O método getter não deve receber parâmetros. O setter recebe exatamente um, o novo valor a ser atribuído. Veja um exemplo.

```js
const myObj = {
  a: 7,
  get b() {
    return this.a + 1;
  },
  set c(x) {
    this.a = x / 2;
  },
};

console.log(myObj.a); // 7
console.log(myObj.b); // 8, returned from the get b() method
myObj.c = 50; // Calls the set c(x) method
console.log(myObj.a); // 25
```

<!-- fala: A propriedade a começa valendo sete. Ler b chama o getter e devolve oito. Ao atribuir cinquenta a c, o setter divide o valor por dois e guarda vinte e cinco em a. -->

O objeto `myObj` tem as seguintes propriedades.

- `myObj.a` é um número.
- `myObj.b` é um getter que devolve `myObj.a` mais 1.
- `myObj.c` é um setter que atribui a `myObj.a` a metade do valor atribuído a `myObj.c`.

Você também pode acrescentar getters e setters a qualquer momento depois da criação do objeto com o método [`Object.defineProperties()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperties). O primeiro parâmetro é o objeto no qual você quer definir o getter ou setter. O segundo é um objeto cujas propriedades têm os nomes dos getters ou setters. O valor de cada propriedade é outro objeto no qual você define as funções de leitura ou escrita. Veja como definir o mesmo getter e o mesmo setter do exemplo anterior.

```js
const myObj = { a: 0 };

Object.defineProperties(myObj, {
  b: {
    get() {
      return this.a + 1;
    },
  },
  c: {
    set(x) {
      this.a = x / 2;
    },
  },
});

myObj.c = 10; // Runs the setter, which assigns 10 / 2 (5) to the 'a' property
console.log(myObj.b); // Runs the getter, which yields a + 1 or 6
```

<!-- fala: O objeto começa só com a propriedade a, que vale zero. Com Object ponto defineProperties, adicionamos o getter de b e o setter de c. Ao atribuir dez a c, a passa a valer cinco. Ao ler b, obtemos seis. -->

A escolha entre as duas formas depende do seu estilo de programação e da tarefa em questão. Se puder alterar a definição do objeto original, provavelmente você vai definir os getters e setters no próprio inicializador. É a forma mais compacta e natural. Se precisar acrescentá-los depois, talvez porque outra pessoa tenha escrito o objeto, só a segunda das duas opções serve. Ela representa melhor a natureza dinâmica do JavaScript, mas pode dificultar a leitura e a compreensão do código.

<a name="comparing_objects"></a>
## Como comparar objetos

Em JavaScript, objetos são um tipo de referência. Dois objetos distintos nunca são iguais, mesmo que tenham as mesmas propriedades. Para uma comparação de igualdade entre objetos dar verdadeiro, as duas referências precisam apontar para o mesmo objeto.

```js
// Two variables, two distinct objects with the same properties
const fruit = { name: "apple" };
const anotherFruit = { name: "apple" };

fruit == anotherFruit; // return false
fruit === anotherFruit; // return false
```

<!-- fala: Aqui criamos dois objetos, cada um com a propriedade name valendo apple. Tanto a comparação com dois sinais de igual quanto a com três dá falso. Os objetos foram criados separadamente. -->

```js
// Two variables, a single object
const fruit = { name: "apple" };
const anotherFruit = fruit; // Assign fruit object reference to anotherFruit

// Here fruit and anotherFruit are pointing to same object
fruit == anotherFruit; // return true
fruit === anotherFruit; // return true

fruit.name = "grape";
console.log(anotherFruit); // { name: "grape" }; not { name: "apple" }
```

<!-- fala: Desta vez a segunda variável recebe a referência da primeira. As duas comparações dão verdadeiro. Trocamos o nome da fruta de maçã para uva por uma variável e vemos a mudança pela outra. As duas apontam para o mesmo objeto. -->

Para saber mais sobre os operadores de comparação, consulte [Operadores de igualdade](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators#equality_operators).

<a name="see_also"></a>
## Veja também

- [Herança e cadeia de protótipos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain)
- [Classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes)
