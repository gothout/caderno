JavaScript é uma linguagem dinâmica e multiparadigma, com tipos, operadores, objetos nativos padronizados e métodos. Sua sintaxe se baseia nas linguagens Java e C. Muitas estruturas dessas linguagens também valem em JavaScript. A linguagem permite programar com orientação a objetos usando [protótipos de objetos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain) e classes. Também dá suporte à programação funcional, já que as funções são objetos de [primeira classe](https://developer.mozilla.org/en-US/docs/Glossary/First-class_Function). É fácil criá-las por meio de expressões e passá-las de um lugar para outro como qualquer objeto.

Esta página apresenta uma visão geral rápida de vários recursos do JavaScript para quem já tem experiência com outras linguagens, como C ou Java.

<a name="data_types"></a>
## Tipos de dados

Vamos começar por um dos fundamentos de qualquer linguagem, os tipos. Os programas em JavaScript manipulam valores e cada valor pertence a um tipo. A linguagem oferece sete *tipos primitivos*.

- [Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#number_type) representa todos os valores numéricos, inteiros ou de ponto flutuante, com exceção dos inteiros *muito* grandes.
- [BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#bigint_type) representa inteiros de tamanho arbitrário.
- [String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#string_type) armazena texto.
- [Boolean](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#boolean_type) inclui `true` e `false`, usados normalmente na lógica condicional.
- [Symbol](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#symbol_type) permite criar identificadores únicos que não entram em conflito entre si.
- [Undefined](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#undefined_type) indica que uma variável ainda não recebeu um valor.
- [Null](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#null_type) representa a ausência deliberada de valor.

Todo o restante pertence ao tipo [Object](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#objects). Alguns tipos comuns de objeto são os seguintes.

- [`Function`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function)
- [`Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)
- [`Map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)
- [`RegExp`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp)
- [`Error`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error)

As funções em JavaScript são um tipo especial de objeto que aceita chamadas, sem precisar de uma estrutura de dados à parte.

<a name="numbers"></a>
### Números

O JavaScript tem dois tipos numéricos nativos, Number e BigInt.

O tipo Number representa um [valor de ponto flutuante de 64 bits com precisão dupla, de acordo com o padrão IEEE 754](https://en.wikipedia.org/wiki/Double_precision_floating-point_format). Isso significa que podemos representar com segurança os inteiros entre [−(2⁵³ − 1)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MIN_SAFE_INTEGER) e [2⁵³ − 1](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER) sem perder precisão e armazenar números de ponto flutuante até [1,79 × 10³⁰⁸](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_VALUE). Dentro do tipo Number, o JavaScript trata inteiros e números de ponto flutuante da mesma forma.

```js
console.log(3 / 2); // 1.5, not 1
```

<!-- fala: Divida três por dois. Embora os dois valores pareçam inteiros, o resultado é um e meio. A parte decimal permanece na resposta. -->

Assim, o que *parece um inteiro* é, implicitamente, *um valor de ponto flutuante*. Por causa da codificação IEEE 754, a aritmética de ponto flutuante às vezes produz resultados imprecisos.

```js
console.log(0.1 + 0.2); // 0.30000000000000004
```

<!-- fala: Ao somar um décimo e dois décimos, esperamos três décimos. O console mostra zero vírgula três, uma série de zeros e um quatro no final, uma pequena diferença de precisão. -->

Em operações que exigem inteiros, como as operações bit a bit, o número passa por uma conversão para inteiro de 32 bits.

Os [literais numéricos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#numeric_literals) também aceitam prefixos que indicam a base (binária, octal, decimal ou hexadecimal) ou um sufixo que indica o expoente.

```js
console.log(0b111110111); // 503
console.log(0o767); // 503
console.log(0x1f7); // 503
console.log(5.03e2); // 503
```

<!-- fala: Quatro escritas diferentes representam o mesmo número. Temos um literal binário, outro octal, outro hexadecimal e, por último, cinco vírgula zero três vezes dez ao quadrado. As quatro linhas imprimem quinhentos e três. -->

O tipo [BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt) representa um inteiro com tamanho arbitrário. Ele se comporta de maneira parecida com os tipos inteiros de C. A divisão, por exemplo, trunca o resultado em direção a zero. A diferença é que o BigInt pode crescer indefinidamente. Para criar um BigInt, acrescente o sufixo `n` a um literal numérico.

```js
console.log(-3n / 2n); // -1n
```

<!-- fala: Agora a divisão é entre dois BigInts, menos três e dois. Ao descartar a parte fracionária em direção a zero, obtemos o BigInt menos um. -->

A linguagem oferece os [operadores aritméticos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators#arithmetic_operators) usuais, como soma, subtração e resto da divisão. Não se pode misturar BigInts e valores Number na mesma operação aritmética.

O objeto [`Math`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math) fornece constantes e funções matemáticas padrão.

```js
Math.sin(3.5);
const circumference = 2 * Math.PI * r;
```

<!-- fala: A primeira expressão calcula o seno de três vírgula cinco radianos. A segunda usa a constante pi para calcular o comprimento da circunferência, multiplicando dois por pi e pelo raio. -->

Há três formas de converter uma string em número.

- [`parseInt()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseInt) interpreta a string em busca de um inteiro.
- [`parseFloat()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseFloat) interpreta a string em busca de um número de ponto flutuante.
- A função [`Number()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/Number) interpreta a string como se fosse um literal numérico e aceita várias representações de números.

Também dá para usar o [operador unário de adição `+`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Unary_plus) como atalho para `Number()`.

Os valores do tipo Number também incluem [`NaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/NaN), abreviação de *Not a Number* (“não é um número”), e [`Infinity`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Infinity). Muitas operações matemáticas inválidas devolvem `NaN`. Isso acontece, por exemplo, ao tentar interpretar uma string sem conteúdo numérico ou ao chamar [`Math.log()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/log) com um número negativo. Uma divisão por zero pode produzir `Infinity` positivo ou negativo.

O valor `NaN` se propaga. Se você usá-lo como operando em uma operação matemática, em geral o resultado também será `NaN`. De acordo com a especificação IEEE 754, `NaN` é o único valor do JavaScript que não é igual a si mesmo.

<a name="strings"></a>
### Strings

Em JavaScript, as strings são sequências de caracteres Unicode. É uma boa notícia para quem já precisou lidar com internacionalização. Mais precisamente, elas são [codificadas em UTF-16](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String#utf-16_characters_unicode_code_points_and_grapheme_clusters).

```js
console.log("Hello, world");
console.log("你好，世界！"); // Nearly all Unicode characters can be written literally in string literals
```

<!-- fala: Primeiro o console exibe uma saudação em inglês e depois uma em chinês. Você pode escrever quase todos os caracteres Unicode diretamente em um literal de string. -->

Você pode escrever strings entre aspas simples ou duplas. O JavaScript não distingue caracteres de strings. Para representar um único caractere, use uma string composta apenas por ele.

```js
console.log("Hello"[1] === "e"); // true
```

<!-- fala: A posição um de Hello corresponde à segunda letra, porque a contagem começa em zero. Essa letra é uma string com o caractere e. A comparação estrita com a string e resulta em verdadeiro. -->

Para saber o comprimento de uma string em [unidades de código](https://developer.mozilla.org/en-US/docs/Glossary/Code_unit), consulte a propriedade [`length`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length).

As strings oferecem [métodos utilitários](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String#instance_methods) para manipular o texto e consultar informações sobre ele. Como todos os valores primitivos são imutáveis por definição, esses métodos produzem novas strings quando alteram o texto.

O operador `+` tem uma função adicional para strings. Se um dos operandos é uma string, ele concatena os textos em vez de somar números. A sintaxe especial de [template literal](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals) permite escrever strings com expressões embutidas de forma mais concisa. Diferentemente das *f-strings* do Python e das strings interpoladas do C#, os *template literals* usam crases em vez de aspas simples ou duplas.

```js
const age = 25;
console.log("I am " + age + " years old."); // String concatenation
console.log(`I am ${age} years old.`); // Template literal
```

<!-- fala: A idade é vinte e cinco. Na primeira linha de saída, o sinal de mais junta os pedaços da frase com a idade. Na segunda, a expressão entre cifrão e chaves coloca a idade dentro do texto. As duas formas dizem em inglês que a pessoa tem vinte e cinco anos. -->

<a name="other_types"></a>
### Outros tipos

O JavaScript faz uma distinção entre [`null`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/null), que representa a ausência deliberada de valor e só pode ser acessado pela palavra-chave `null`, e [`undefined`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/undefined), que indica a falta de um valor. Há várias formas de obter `undefined`.

- Uma instrução [`return`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/return) sem valor (`return;`) devolve `undefined` implicitamente.
- Acessar uma propriedade inexistente de um [objeto](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object) (`obj.iDontExist`) devolve `undefined`.
- Uma declaração de variável sem inicialização (`let x;`) inicializa a variável implicitamente com `undefined`.

O tipo Boolean admite dois valores, `true` e `false`. Ambos são palavras-chave. Para converter qualquer valor em booleano, o JavaScript segue estas regras gerais.

1. `false`, `0`, strings vazias (`""`), `NaN`, `null` e `undefined` se convertem em `false`.
2. Os demais valores se convertem em `true`.

Você pode fazer a conversão explicitamente com a função [`Boolean()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Boolean/Boolean).

```js
Boolean(""); // false
Boolean(234); // true
```

<!-- fala: Ao receber uma string vazia, a função Boolean devolve falso. Ao receber o número duzentos e trinta e quatro, devolve verdadeiro. -->

Isso raramente é necessário. O JavaScript faz a conversão de forma implícita quando espera um booleano, por exemplo em um `if` (consulte [estruturas de controle](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Language_overview#control_structures)). É por isso que às vezes usamos os termos [truthy](https://developer.mozilla.org/en-US/docs/Glossary/Truthy) e [falsy](https://developer.mozilla.org/en-US/docs/Glossary/Falsy) para falar de valores que se tornam `true` e `false`, respectivamente, em contextos booleanos.

A linguagem oferece operações booleanas como `&&` (*E* lógico), `||` (*OU* lógico) e `!` (*NÃO* lógico). Veja a seção [operadores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Language_overview#operators).

O tipo Symbol é muito usado para criar identificadores únicos. Cada símbolo criado pela função [`Symbol()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol) tem garantia de ser único. Também existem os símbolos registrados, que são constantes compartilhadas, e os *well-known symbols*, que a linguagem usa como “protocolos” para certas operações. Saiba mais na [referência de Symbol](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol).

<a name="variables"></a>
## Variáveis

Em JavaScript, declaramos variáveis com uma de três palavras-chave, [`let`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let), [`const`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const) ou [`var`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var).

Com `let`, você declara variáveis com escopo de bloco. A variável fica disponível dentro do *bloco* que a contém.

```js
let a;
let name = "Simon";

// myLetVariable is *not* visible out here

for (let myLetVariable = 0; myLetVariable < 5; myLetVariable++) {
  // myLetVariable is only visible in here
}

// myLetVariable is *not* visible out here
```

<!-- fala: Declaramos a variável a sem valor inicial e atribuímos o nome Simon a outra variável. Depois, o laço usa um contador que vai de zero a quatro. Esse contador declarado com let só fica visível dentro do próprio laço. -->

A palavra-chave `const` permite declarar variáveis que devem conservar o valor atribuído a elas. A variável fica disponível no *bloco* em que foi declarada.

```js
const Pi = 3.14; // Declare variable Pi
console.log(Pi); // 3.14
```

<!-- fala: A constante Pi recebe três vírgula quatorze. Ao consultar o valor, o console imprime esse mesmo número. -->

Uma variável declarada com `const` não aceita outra atribuição.

```js-nolint
const Pi = 3.14;
Pi = 1; // will throw an error because you cannot change a constant variable.
```

<!-- fala: Ao tentar substituir o valor de Pi por um, o JavaScript lança um erro. Já houve uma atribuição à constante quando ela foi declarada. -->

Uma declaração `const` impede apenas *novas atribuições*. Se o valor for um objeto, ele ainda pode sofrer *mutações*.

```js
const obj = {};
obj.a = 1; // no error
console.log(obj); // { a: 1 }
```

<!-- fala: O objeto começa vazio. Acrescentamos a ele uma propriedade a com valor um. Isso funciona porque a constante continua apontando para o mesmo objeto. O que mudou foi o conteúdo dele. -->

As declarações com `var` podem apresentar comportamentos surpreendentes. Elas não têm escopo de bloco, por exemplo. Por isso, seu uso é desaconselhado em código JavaScript moderno.

Quando uma variável é declarada sem receber um valor, ela vale `undefined`. Uma declaração `const` exige um inicializador, já que não há como atribuir um valor mais tarde.

Variáveis declaradas com `let` e `const` ocupam todo o escopo em que são definidas. Antes da linha da declaração, ficam em uma região conhecida como [temporal dead zone](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let#temporal_dead_zone_tdz), ou zona morta temporal. Isso produz efeitos interessantes quando uma variável local esconde outra de mesmo nome (*shadowing*), algo que funciona de outra forma em outras linguagens.

```js
function foo(x, condition) {
  if (condition) {
    console.log(x);
    const x = 2;
    console.log(x);
  }
}

foo(1, true);
```

<!-- fala: A função recebe um parâmetro xis com valor um e uma condição verdadeira. Dentro do bloco do if, uma constante também chamada xis vai receber dois. A primeira tentativa de mostrar xis acontece antes dessa inicialização. -->

Na maioria das outras linguagens, o código exibiria “1” e “2”. Antes da linha `const x = 2`, o nome `x` ainda se referiria ao parâmetro `x` do escopo externo. No JavaScript, como cada declaração ocupa todo o escopo, o primeiro `console.log` lança o erro “Cannot access 'x' before initialization” (“Não é possível acessar 'x' antes da inicialização”). Veja mais detalhes na referência de [`let`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let).

O JavaScript tem *tipagem dinâmica*. Os tipos descritos na [seção anterior](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Language_overview#data_types) pertencem aos valores, não às variáveis. Uma variável declarada com `let` sempre pode receber um novo valor de outro tipo.

```js
let a = 1;
a = "foo";
```

<!-- fala: A variável a começa com o número um e depois recebe a string foo. As duas atribuições são válidas. -->

<a name="operators"></a>
## Operadores

Os operadores numéricos do JavaScript incluem `+`, `-`, `*`, `/`, `%` (resto da divisão) e `**` (exponenciação). O operador `=` atribui valores. Para cada operador binário, há uma forma de atribuição composta, como `+=` e `-=`. Ao expandi-la, obtemos `x = x operador y`.

```js
x += 5;
x = x + 5;
```

<!-- fala: Somar cinco a xis com a atribuição composta tem o mesmo efeito de calcular xis mais cinco e guardar o resultado de volta em xis. As linhas mostram duas formas de escrever a operação. -->

Você pode usar `++` para incrementar e `--` para decrementar. Os dois operadores podem aparecer como prefixo ou sufixo.

O [operador `+`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Addition) também concatena strings.

```js
"hello" + " world"; // "hello world"
```

<!-- fala: O primeiro texto contém a palavra hello. O segundo começa com um espaço e traz a palavra world. Ao juntar os dois, o espaço separa as palavras na saudação. -->

Quando você soma uma string a um número ou a outro valor, primeiro ocorre uma conversão para string. Isso pode causar confusão.

```js
"3" + 4 + 5; // "345"
3 + 4 + "5"; // "75"
```

<!-- fala: Na primeira expressão, o três já é texto. Ao juntar quatro e depois cinco, formamos a string três quatro cinco. Na segunda, três e quatro ainda são números e a soma dá sete. Só então aparece o cinco em forma de texto. O resultado é a string sete cinco. -->

Somar uma string vazia a um valor é uma maneira prática de convertê-lo em string.

Para fazer [comparações](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators#relational_operators) em JavaScript, use `<`, `>`, `<=` e `>=`, que funcionam tanto com strings quanto com números. Para testar igualdade, o [operador com dois sinais de igual](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Equality) faz a coerção de tipos quando os operandos têm tipos diferentes, às vezes com resultados curiosos. Já o [operador com três sinais de igual](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality) não tenta converter os tipos e costuma ser a escolha preferida.

```js
123 == "123"; // true
1 == true; // true

123 === "123"; // false
1 === true; // false
```

<!-- fala: Com a igualdade simples, cento e vinte e três equivale ao texto com os mesmos dígitos, e um equivale a verdadeiro. Quando a comparação é estrita, os tipos diferentes fazem as duas comparações retornarem falso. -->

As duas formas de igualdade têm operadores de desigualdade correspondentes, `!=` e `!==`.

O JavaScript também oferece [operadores bit a bit](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators#bitwise_shift_operators) e [operadores lógicos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators#binary_logical_operators). Os operadores lógicos aceitam outros valores além dos booleanos. O que importa é como o valor se comporta em um contexto booleano, sua *truthiness*.

```js
const a = 0 && "Hello"; // 0 because 0 is "falsy"
const b = "Hello" || "world"; // "Hello" because both "Hello" and "world" are "truthy"
```

<!-- fala: Na expressão com E lógico, o zero é falsy e o resultado é o próprio zero. Com OU lógico, tanto Hello quanto world são truthy. O primeiro já satisfaz a condição e o resultado é Hello. -->

Os operadores `&&` e `||` usam avaliação de curto-circuito. O valor do primeiro operando determina se o segundo será avaliado. Isso é útil para conferir se um objeto é nulo antes de acessar seus atributos.

```js
const name = o && o.getName();
```

<!-- fala: Se o objeto tiver um valor falsy, a expressão devolve esse valor imediatamente. Caso contrário, ela chama o método que obtém o nome. -->

Também é útil para armazenar valores em cache quando os valores falsy são considerados inválidos.

```js
const name = cachedName || (cachedName = getName());
```

<!-- fala: Se já houver um nome válido no cache, usamos esse nome. Caso contrário, chamamos a função que busca o nome e guardamos o resultado no cache para a próxima consulta. -->

Para conhecer a lista completa de operadores, consulte a [página do guia](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Expressions_and_operators) ou a [seção de referência](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators). A [precedência dos operadores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence) merece atenção especial.

<a name="grammar"></a>
## Gramática

A gramática do JavaScript se parece muito com a das linguagens da família C. Alguns pontos merecem destaque.

- Os [identificadores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#identifiers) podem conter caracteres Unicode, mas não podem ser uma das [palavras reservadas](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#keywords).
- Em geral, os [comentários](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#comments) usam `//` ou `/* */`. Muitas outras linguagens de script, como Perl, Python e Bash, usam `#`.
- Em JavaScript, os pontos e vírgulas são opcionais. A linguagem [insere esses sinais automaticamente](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#automatic_semicolon_insertion) quando necessário. Há, porém, alguns cuidados a tomar, já que os pontos e vírgulas continuam fazendo parte da sintaxe, ao contrário do que ocorre em Python.

Para conhecer a gramática do JavaScript em detalhes, consulte a [referência de gramática léxica](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar).

<a name="control_structures"></a>
## Estruturas de controle

O JavaScript tem estruturas de controle parecidas com as de outras linguagens da família C. As instruções [`if` e `else`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else) permitem escrever condições e encadeá-las.

```js
let name = "kittens";
if (name === "puppies") {
  name += " woof";
} else if (name === "kittens") {
  name += " meow";
} else {
  name += "!";
}
name === "kittens meow";
```

<!-- fala: O nome começa com a palavra inglesa para gatinhos. A primeira condição procura cachorrinhos e falha. A segunda encontra os gatinhos e acrescenta o som de um miado ao nome. A comparação no fim é verdadeira. -->

O JavaScript não tem `elif`. O que chamamos de `else if` é simplesmente um ramo `else` que contém uma única instrução `if`.

A linguagem oferece os laços [`while`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/while) e [`do...while`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/do...while). O primeiro atende às repetições básicas. O segundo é útil quando você quer garantir que o corpo do laço rode pelo menos uma vez.

```js
while (true) {
  // an infinite loop!
}

let input;
do {
  input = get_input();
} while (inputIsNotValid(input));
```

<!-- fala: O primeiro trecho mostra um laço infinito, porque a condição é sempre verdadeira. Considere o segundo trecho separadamente. Ele pede uma entrada antes de verificar a condição e volta a pedi-la enquanto o valor for inválido. -->

O [laço `for`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for) do JavaScript funciona como em C e Java. Todas as informações que controlam a repetição podem ficar em uma só linha.

```js
for (let i = 0; i < 5; i++) {
  // Will execute 5 times
}
```

<!-- fala: O contador começa em zero e aumenta de um em um enquanto for menor que cinco. O corpo roda cinco vezes. -->

Há outras duas variantes importantes. O [`for...of`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of) percorre [iteráveis](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols), em especial arrays, e o [`for...in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in) visita as propriedades [enumeráveis](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Enumerability_and_ownership_of_properties) de um objeto.

```js
for (const value of array) {
  // do something with value
}

for (const property in object) {
  // do something with object property
}
```

<!-- fala: O primeiro laço recebe um valor do array a cada volta. O segundo recebe o nome de uma propriedade do objeto. Dentro de cada laço, você escolhe o que fazer com esse dado. -->

A instrução `switch` permite escolher entre vários caminhos por meio de um teste de igualdade.

```js
switch (action) {
  case "draw":
    drawIt();
    break;
  case "eat":
    eatIt();
    break;
  default:
    doNothing();
}
```

<!-- fala: Se a ação for desenhar, o programa chama a função de desenho. Se for comer, chama a função correspondente. Nos demais casos, cai no ramo padrão, cuja função não faz nada. Cada break evita que a execução continue no caso seguinte. -->

Como em C, as cláusulas `case` funcionam conceitualmente como [rótulos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/label). Sem uma instrução `break`, a execução passa direto para o caso seguinte, comportamento chamado de *fall-through*. Na prática, porém, o `switch` não se limita a uma tabela de saltos. Cada `case` pode conter qualquer expressão, além de literais de string ou número. As expressões são avaliadas uma de cada vez até que uma delas seja igual ao valor procurado. A comparação usa o operador `===`.

Diferentemente de linguagens como Rust, em JavaScript as estruturas de controle de fluxo são instruções. Por isso, não dá para atribuí-las a uma variável, como em `const a = if (x) { 1 } else { 2 }`.

O tratamento de erros em JavaScript usa a instrução [`try...catch`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch).

```js
try {
  buildMySite("./website");
} catch (e) {
  console.error("Building site failed:", e);
}
```

<!-- fala: Tentamos gerar o site a partir do diretório website. Se ocorrer um erro, o bloco catch o recebe e mostra no console uma mensagem de falha junto com o erro capturado. -->

A instrução [`throw`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/throw) permite lançar erros. Muitas operações nativas também podem lançar erros.

```js
function buildMySite(siteDirectory) {
  if (!pathExists(siteDirectory)) {
    throw new Error("Site directory does not exist");
  }
}
```

<!-- fala: A função que gera o site começa conferindo se o diretório existe. Se não existir, lança uma nova instância de Error com uma mensagem que explica o problema. -->

Em geral, não dá para saber de antemão o tipo do erro capturado, pois `throw` pode lançar qualquer valor. Ainda assim, na maioria dos casos você pode esperar uma instância de [`Error`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error), como no exemplo anterior. Algumas subclasses nativas de `Error`, como [`TypeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError) e [`RangeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RangeError), ajudam a especificar o significado do erro. O JavaScript não tem `catch` condicional. Para tratar apenas um tipo de erro, capture todos, identifique o tipo com [`instanceof`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/instanceof) e lance os demais novamente.

```js
try {
  buildMySite("./website");
} catch (e) {
  if (e instanceof RangeError) {
    console.error("Seems like a parameter is out of range:", e);
    console.log("Retrying...");
    buildMySite("./website");
  } else {
    // Don't know how to handle other error types; throw them so
    // something else up in the call stack may catch and handle it
    throw e;
  }
}
```

<!-- fala: Agora, se a geração do site falhar por causa de um RangeError, o código avisa que um parâmetro pode estar fora do intervalo e tenta de novo. Qualquer outro erro volta a ser lançado, para que outra parte da pilha de chamadas possa tratá-lo. -->

Se nenhum `try...catch` na pilha de chamadas capturar o erro, a execução do programa termina.

Para consultar a lista completa das instruções de controle de fluxo, veja a [seção de referência](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements).

<a name="objects"></a>
## Objetos

Uma forma de pensar nos objetos JavaScript é vê-los como coleções de pares de chave e valor. Nesse aspecto, eles se parecem com as estruturas abaixo.

- Dicionários do Python.
- Hashes do Perl e do Ruby.
- Tabelas hash de C e C++.
- HashMaps do Java.
- Arrays associativos do PHP.

Os objetos JavaScript são *hashes*. Diferentemente dos objetos de linguagens com tipagem estática, eles não têm uma estrutura fixa. Você pode adicionar, remover, reordenar, modificar ou consultar propriedades dinamicamente a qualquer momento. As chaves dos objetos são sempre [strings](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String) ou [símbolos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol). Até os índices dos arrays, normalmente representados por inteiros, são strings internamente.

A forma mais comum de criar objetos é a sintaxe literal.

```js
const obj = {
  name: "Carrot",
  for: "Max",
  details: {
    color: "orange",
    size: 12,
  },
};
```

<!-- fala: O objeto descreve uma cenoura para Max. Ele contém um nome, a informação de para quem é a cenoura e outro objeto com os detalhes. A cor é laranja e o tamanho é doze. -->

Você pode [acessar](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Property_accessors) as propriedades de um objeto com ponto (`.`) ou colchetes (`[]`). Na notação com ponto, a chave precisa ser um [identificador](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#identifiers) válido. Os colchetes também permitem usar como chave um valor definido dinamicamente.

```js
// Dot notation
obj.name = "Simon";
const name = obj.name;

// Bracket notation
obj["name"] = "Simon";
const name = obj["name"];

// Can use a variable to define a key
const userName = prompt("what is your key?");
obj[userName] = prompt("what is its value?");
```

<!-- fala: Veja as duas primeiras formas como alternativas. Com ponto ou com o nome da propriedade entre colchetes, gravamos Simon e depois lemos o nome. No fim, duas caixas de diálogo pedem uma chave e um valor. Os colchetes usam a chave escolhida pela própria pessoa. -->

Também é possível encadear os acessos às propriedades.

```js
obj.details.color; // orange
obj["details"]["size"]; // 12
```

<!-- fala: Acessamos primeiro o objeto de detalhes. Pelo ponto, chegamos à cor laranja. Com dois pares de colchetes, chegamos ao tamanho doze. -->

Os objetos são manipulados por referência. A menos que se faça uma cópia explícita, as alterações em um objeto ficam visíveis fora do trecho que as fez.

```js
const obj = {};
function doSomething(o) {
  o.x = 1;
}
doSomething(obj);
console.log(obj.x); // 1
```

<!-- fala: A função recebe um objeto inicialmente vazio e atribui um à propriedade xis. Depois da chamada, o código externo consulta essa mesma propriedade e encontra o número um. -->

Isso também significa que dois objetos criados separadamente sempre serão diferentes (`!==`), pois as referências são distintas. Se você tiver duas referências para o mesmo objeto, uma alteração feita por uma delas será visível pela outra.

```js
const me = {};
const stillMe = me;
me.x = 1;
console.log(stillMe.x); // 1
```

<!-- fala: A segunda constante recebe a referência guardada na primeira. Ao gravar um na propriedade xis por meio da primeira constante e ler pela segunda, o console mostra um. -->

Para saber mais sobre objetos e protótipos, veja a [referência de `Object`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object). Para conhecer a sintaxe de inicialização de objetos em detalhes, consulte a [página de referência correspondente](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer).

Deixamos de lado os detalhes de protótipos de objetos e herança nesta página. Em geral, você consegue usar herança com [classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Language_overview#classes) sem mexer no mecanismo por trás dela, que talvez já tenha ouvido dizer que é complicado. Para conhecê-lo, veja [herança e a cadeia de protótipos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain).

<a name="arrays"></a>
## Arrays

Em JavaScript, arrays são um tipo especial de objeto. Funcionam de maneira bem parecida com os objetos comuns. Naturalmente, só é possível acessar propriedades numéricas com a sintaxe `[]`. Os arrays têm ainda uma propriedade “mágica” chamada `length`. Em um array preenchido até o fim, ela vale um a mais que o maior índice.

Normalmente, criamos arrays com a sintaxe literal de array.

```js
const a = ["dog", "cat", "hen"];
a.length; // 3
```

<!-- fala: O array começa com as palavras em inglês para cachorro, gato e galinha. São três itens, então a propriedade length vale três. -->

Como os arrays continuam sendo objetos, você pode atribuir a eles qualquer propriedade, inclusive índices numéricos arbitrários. A única “mágica” está na atualização automática de `length` ao definir um índice específico.

```js
const a = ["dog", "cat", "hen"];
a[100] = "fox";
console.log(a.length); // 101
console.log(a); // ['dog', 'cat', 'hen', empty × 97, 'fox']
```

<!-- fala: Agora gravamos a palavra para raposa na posição cem. O comprimento passa a cento e um. Entre a galinha, no índice dois, e a raposa, no índice cem, ficam noventa e sete posições vazias. -->

O resultado é um [*array esparso*](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections#sparse_arrays), pois há posições sem elementos no meio. Isso pode levar o motor a abandonar a otimização de array e representá-lo como uma tabela hash. Procure manter o array preenchido sem lacunas.

Usar um índice fora dos limites não lança erro. Ao consultar um índice inexistente, você recebe `undefined`.

```js
const a = ["dog", "cat", "hen"];
console.log(typeof a[90]); // undefined
```

<!-- fala: O array tem apenas três elementos. Ao consultar o tipo do valor no índice noventa, o console informa undefined. -->

Os arrays aceitam elementos de qualquer tipo e podem crescer ou encolher livremente.

```js
const arr = [1, "foo", true];
arr.push({});
// arr = [1, "foo", true, {}]
```

<!-- fala: O array começa com um número, uma string e um booleano. O método push acrescenta um objeto vazio no final, totalizando quatro elementos. -->

Você pode percorrer um array com o laço `for`, como em outras linguagens parecidas com C.

```js
for (let i = 0; i < a.length; i++) {
  // Do something with a[i]
}
```

<!-- fala: Começamos no índice zero e continuamos enquanto o índice for menor que o comprimento do array. Dentro do laço, usamos esse índice entre colchetes para acessar cada elemento. -->

Como os arrays são iteráveis, você também pode usar o laço [`for...of`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of), equivalente à sintaxe `for (int x : arr)` de C++ e Java.

```js
for (const currentValue of a) {
  // Do something with currentValue
}
```

<!-- fala: A cada volta, a variável recebe diretamente o valor atual do array. Aqui não é preciso controlar o índice. -->

Os arrays dispõem de muitos [métodos próprios](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array). Vários deles percorrem o array. O método [`map()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map), por exemplo, aplica uma função de *callback* a cada elemento e devolve um novo array.

```js
const babies = ["dog", "cat", "hen"].map((name) => `baby ${name}`);
// babies = ['baby dog', 'baby cat', 'baby hen']
```

<!-- fala: A função recebe o nome de cada animal e acrescenta a palavra baby na frente dele. O novo array contém baby dog, baby cat e baby hen. -->

<a name="functions"></a>
## Funções

Junto com os objetos, as funções são fundamentais para entender o JavaScript. A declaração de função mais básica tem esta forma.

```js
function add(x, y) {
  const total = x + y;
  return total;
}
```

<!-- fala: A função add recebe xis e ípsilon, guarda a soma dos dois em uma constante local chamada total e devolve esse total. -->

Uma função JavaScript pode receber zero ou mais parâmetros. Seu corpo pode conter quantas instruções você quiser e declarar variáveis próprias, locais à função. A instrução [`return`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/return) permite devolver um valor a qualquer momento e encerrar a função. Sem `return`, ou com um `return` vazio, o JavaScript devolve `undefined`.

Você pode chamar uma função com mais ou menos argumentos que o número de parâmetros declarados. Quando faltam argumentos, os parâmetros correspondentes recebem `undefined`. Quando sobram, a função pode ignorar os argumentos extras.

```js
add(); // NaN
// Equivalent to add(undefined, undefined)

add(2, 3, 4); // 5
// added the first two; 4 was ignored
```

<!-- fala: Sem argumentos, a função tenta somar dois valores undefined e devolve NaN. Com os argumentos dois, três e quatro, ela soma os dois primeiros, ignora o quatro e devolve cinco. -->

Existem várias outras sintaxes para os parâmetros. A [sintaxe de parâmetros *rest*](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/rest_parameters), por exemplo, permite reunir em um array todos os argumentos extras fornecidos por quem fez a chamada, de modo semelhante ao `*args` de Python. Como o JavaScript não oferece parâmetros nomeados no nível da linguagem, não há equivalente a `**kwargs`.

```js
function avg(...args) {
  let sum = 0;
  for (const item of args) {
    sum += item;
  }
  return sum / args.length;
}

avg(2, 3, 4, 5); // 3.5
```

<!-- fala: A função de média recebe todos os argumentos em um array. Ela percorre os valores dois, três, quatro e cinco, soma tudo e divide pela quantidade de itens. O resultado é três e meio. -->

No código acima, a variável `args` contém todos os valores passados à função.

O parâmetro *rest* guarda todos os argumentos a partir da posição em que foi declarado, deixando de fora os anteriores. Em outras palavras, `function avg(firstValue, ...args)` guarda o primeiro valor recebido na variável `firstValue` e os demais em `args`.

Se uma função recebe uma lista de argumentos e você já os tem em um array, use a [sintaxe de *spread*](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax) na chamada para *espalhar* os elementos do array em uma lista. Por exemplo, `avg(...numbers)`.

Já mencionamos que o JavaScript não oferece parâmetros nomeados. Ainda assim, você pode reproduzir esse comportamento com a [desestruturação de objetos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring), que facilita reunir valores em objetos e depois extraí-los.

```js
// Note the { } braces: this is destructuring an object
function area({ width, height }) {
  return width * height;
}

// The { } braces here create a new object
console.log(area({ width: 2, height: 3 }));
```

<!-- fala: Na chamada, as chaves criam um objeto com largura dois e altura três. Na declaração da função, as chaves extraem esses dois valores. Ao multiplicar largura por altura, a função devolve a área seis. -->

Há ainda a sintaxe de [*parâmetros com valor padrão*](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters). Ela fornece um valor quando um argumento é omitido ou passado como `undefined`.

```js
function avg(firstValue, secondValue, thirdValue = 0) {
  return (firstValue + secondValue + thirdValue) / 3;
}

avg(1, 2); // 1, instead of NaN
```

<!-- fala: A função calcula a média de três valores, mas o terceiro tem zero como padrão. Ao passar só um e dois, a soma dá três. Dividida por três, a média dá um, evitando NaN. -->

<a name="anonymous_functions"></a>
### Funções anônimas

O JavaScript permite criar funções anônimas, ou seja, funções sem nome. Na prática, elas costumam ser passadas como argumento para outra função, atribuídas logo de início a uma variável que permite chamá-las ou devolvidas por outra função.

```js
// Note that there's no function name before the parentheses
const avg = function (...args) {
  let sum = 0;
  for (const item of args) {
    sum += item;
  }
  return sum / args.length;
};
```

<!-- fala: A função que calcula a média aparece sem nome antes dos parênteses. Ela soma os itens que recebeu e divide pela quantidade de argumentos. A constante avg guarda a função para que seja possível chamá-la depois. -->

Com isso, podemos chamar a função anônima passando argumentos para `avg()`. Nesse sentido, o resultado equivale a declarar a função com a sintaxe `function avg() {}`.

Outra forma de definir uma função anônima é usar uma [expressão de *arrow function*](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions).

```js
// Note that there's no function name before the parentheses
const avg = (...args) => {
  let sum = 0;
  for (const item of args) {
    sum += item;
  }
  return sum / args.length;
};

// You can omit the `return` when simply returning an expression
const sum = (a, b, c) => a + b + c;
```

<!-- fala: A seta separa os parâmetros do corpo da função que calcula a média. Logo abaixo há uma versão mais curta para somar três valores. Como o corpo é uma única expressão, a função já devolve a soma, sem precisar da palavra return. -->

As *arrow functions* têm diferenças de comportamento em relação às expressões de função tradicionais. Para saber mais, veja a [página de referência](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions).

Outra utilidade das funções anônimas é poder declará-las e chamá-las em uma única expressão. É a chamada [*Immediately Invoked Function Expression* (IIFE)](https://developer.mozilla.org/en-US/docs/Glossary/IIFE), uma expressão de função invocada imediatamente.

```js
(function () {
  // …
})();
```

<!-- fala: Os primeiros parênteses envolvem a definição da função. O segundo par, logo em seguida, executa a função na hora, sem passar argumentos. -->

Para ver aplicações de IIFEs, leia [como simular métodos privados com closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures#emulating_private_methods_with_closures).

<a name="recursive_functions"></a>
### Funções recursivas

O JavaScript permite que uma função chame a si mesma recursivamente. Isso é especialmente útil para lidar com estruturas em árvore, como as encontradas no DOM do navegador.

```js
function countChars(elm) {
  if (elm.nodeType === 3) {
    // TEXT_NODE
    return elm.nodeValue.length;
  }
  let count = 0;
  for (let i = 0, child; (child = elm.childNodes[i]); i++) {
    count += countChars(child);
  }
  return count;
}
```

<!-- fala: A função conta caracteres. Ao chegar a um nó de texto, ela devolve o comprimento do conteúdo. Nos outros nós, percorre os filhos, chama a si mesma para cada um e soma os resultados. Assim, a contagem inclui todos os textos da árvore. -->

Também é possível dar um nome a uma expressão de função, o que permite fazer chamadas recursivas.

```js
const charsInBody = (function counter(elm) {
  if (elm.nodeType === 3) {
    // TEXT_NODE
    return elm.nodeValue.length;
  }
  let count = 0;
  for (let i = 0, child; (child = elm.childNodes[i]); i++) {
    count += counter(child);
  }
  return count;
})(document.body);
```

<!-- fala: A expressão recebe o nome counter e é chamada imediatamente com o corpo da página. A cada filho, usa esse nome para repetir a contagem. O total de caracteres do corpo fica guardado em uma constante. -->

O nome dado à expressão de função, como no exemplo acima, só fica disponível no escopo da própria função. Isso permite mais otimizações pelo motor e deixa o código mais legível. O nome também aparece no depurador e em alguns *stack traces*, o que pode poupar tempo na depuração.

Se você vem da programação funcional, preste atenção ao impacto da recursão no desempenho do JavaScript. Embora a especificação da linguagem preveja a [otimização de chamadas de cauda](https://en.wikipedia.org/wiki/Tail_call), apenas o JavaScriptCore, usado pelo Safari, a implementou. Entre as dificuldades estão recuperar os *stack traces* e preservar a capacidade de depuração. Para recursões profundas, considere usar uma solução iterativa para evitar o estouro da pilha (*stack overflow*).

<a name="functions_are_first-class_objects"></a>
### Funções são objetos de primeira classe

As funções em JavaScript são objetos de primeira classe. Isso significa que você pode atribuí-las a variáveis, passá-las como argumentos para outras funções e devolvê-las de outras funções. O JavaScript também oferece [closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures) nativamente, sem exigir a captura explícita de variáveis. Isso facilita o uso de estilos de programação funcional.

```js
// Function returning function
const add = (x) => (y) => x + y;
// Function accepting function
const babies = ["dog", "cat", "hen"].map((name) => `baby ${name}`);
```

<!-- fala: A primeira função recebe xis e devolve uma nova função, que espera ípsilon e faz a soma. Já o método map faz o caminho inverso. Ele recebe uma função como argumento e a usa para acrescentar baby ao nome de cada animal. -->

Lembre que as próprias funções JavaScript são objetos. Você pode acrescentar ou alterar propriedades nelas da mesma forma que vimos na seção sobre objetos.

<a name="inner_functions"></a>
### Funções internas

No JavaScript, você pode declarar uma função dentro de outra. Um detalhe importante dessas funções aninhadas é que elas têm acesso às variáveis do escopo da função externa.

```js
function parentFunc() {
  const a = 1;

  function nestedFunc() {
    const b = 4; // parentFunc can't use this
    return a + b;
  }
  return nestedFunc(); // 5
}
```

<!-- fala: A função externa declara a com valor um. A interna declara bê com valor quatro e pode somar as duas, chegando a cinco. A função externa recebe esse resultado, embora não tenha acesso direto à variável bê. -->

Esse recurso ajuda bastante a escrever código fácil de manter. Se uma função depende de uma ou duas funções auxiliares que não têm utilidade em outras partes do código, você pode declará-las dentro dela. Assim, diminui a quantidade de funções no escopo global.

Também fica mais fácil resistir à tentação de usar variáveis globais. Ao escrever código complexo, pode parecer conveniente compartilhar valores entre várias funções por meio de variáveis globais, mas isso dificulta a manutenção. Funções aninhadas podem compartilhar variáveis da função externa. Você pode usar esse mecanismo para relacionar as funções sem encher o espaço global de nomes.

<a name="classes"></a>
## Classes

O JavaScript oferece a sintaxe de [class](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes), muito parecida com a de linguagens como Java.

```js
class Person {
  constructor(name) {
    this.name = name;
  }
  sayHello() {
    return `Hello, I'm ${this.name}!`;
  }
}

const p = new Person("Maria");
console.log(p.sayHello());
```

<!-- fala: A classe Person recebe um nome no construtor e o guarda na instância. O método de saudação usa esse nome dentro da frase. Ao criar uma pessoa chamada Maria e chamar o método, o console exibe uma saudação em que ela se apresenta. -->

As classes JavaScript são funções que precisam ser instanciadas com o operador [`new`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new). Cada vez que uma classe é instanciada, o resultado é um objeto com acesso aos métodos e às propriedades definidos pela classe. Classes não impõem uma forma de organizar o código. Você pode ter funções que devolvem classes ou várias classes no mesmo arquivo, por exemplo. Veja como é possível criar uma classe sob medida, usando apenas uma expressão devolvida por uma *arrow function*. Esse padrão se chama [mixin](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends#mix-ins).

```js
const withAuthentication = (cls) =>
  class extends cls {
    authenticate() {
      // …
    }
  };

class Admin extends withAuthentication(Person) {
  // …
}
```

<!-- fala: A função recebe uma classe e devolve uma subclasse que acrescenta um método de autenticação. Para criar Admin, aplicamos essa função a Person e usamos a classe resultante como base. Assim, o administrador herda as características de uma pessoa e também pode se autenticar. -->

Para criar propriedades estáticas, coloque `static` antes da declaração. Para criar campos e métodos privados, escreva `#` antes do nome, em vez de `private`. O sinal faz parte do nome do elemento e o diferencia de uma propriedade comum com chave do tipo string. Pense no `#` como o `_` em Python. Diferentemente do que acontece na maioria das outras linguagens, não há como ler um elemento privado fora do corpo da classe, nem mesmo em classes derivadas.

Para conhecer os vários recursos das classes em detalhes, consulte a [página do guia](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_classes).

<a name="asynchronous_programming"></a>
## Programação assíncrona

Por natureza, o JavaScript executa o código de um agente em uma única *thread*. Nesse contexto há [concorrência](https://en.wikipedia.org/wiki/Concurrent_computing), sem [paralelismo](https://en.wikipedia.org/wiki/Parallel_computing). A programação assíncrona se apoia em um [event loop](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model), que permite colocar tarefas em fila e acompanhar sua conclusão.

Há três formas comuns de escrever código assíncrono em JavaScript.

- Com *callbacks*, como em [`setTimeout()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout).
- Com [`Promise`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise).
- Com [`async`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function) e [`await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await), uma sintaxe que simplifica o uso de promises.

Veja, por exemplo, como pode ser uma operação de leitura de arquivo em JavaScript.

```js
// Callback-based
fs.readFile(filename, (err, content) => {
  // This callback is invoked when the file is read, which could be after a while
  if (err) {
    throw err;
  }
  console.log(content);
});
// Code here will be executed while the file is waiting to be read

// Promise-based
fs.readFile(filename)
  .then((content) => {
    // What to do when the file is read
    console.log(content);
  })
  .catch((err) => {
    throw err;
  });
// Code here will be executed while the file is waiting to be read

// Async/await
async function readFile(filename) {
  const content = await fs.readFile(filename);
  console.log(content);
}
```

<!-- fala: Na primeira versão, a leitura chama um callback quando termina. Ele lança o erro, se houver, ou mostra o conteúdo no console. Na segunda, a operação devolve uma promise. O método then recebe o conteúdo e o catch trata a falha lançando o erro novamente. Nas duas versões, o código que vem depois pode rodar durante a espera. Na terceira, uma função assíncrona usa await para aguardar a leitura antes de imprimir o conteúdo. -->

O núcleo da linguagem não define por si só as operações assíncronas do ambiente externo. Elas são fundamentais para interagir com esse ambiente, desde [pedir permissão à pessoa que usa o sistema](https://developer.mozilla.org/en-US/docs/Web/API/Permissions_API) até [buscar dados](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch) e [ler arquivos](https://nodejs.org/api/fs.html). Manter assíncronas as operações que podem demorar permite que outros processos continuem rodando durante a espera. O navegador, por exemplo, não fica travado enquanto espera que alguém clique no botão para conceder uma permissão.

Quando você tem um valor assíncrono, não consegue obter o resultado dele de modo síncrono. Com uma promise, por exemplo, você acessa o resultado futuro por meio de [`then()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/then). Da mesma forma, [`await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await) só pode ser usado em um contexto assíncrono, normalmente uma função assíncrona ou um módulo. Promises *nunca bloqueiam* a execução. Apenas a lógica que depende do resultado da promise fica para depois. O resto continua rodando. Se você conhece programação funcional, talvez reconheça nas promises a ideia de [mônadas](<https://en.wikipedia.org/wiki/Monad_(functional_programming)>) que podem ser mapeadas com `then()`. A rigor, elas não são mônadas *propriamente ditas*, porque o aninhamento se desfaz automaticamente. Ou seja, não dá para ter uma `Promise<Promise<T>>`.

O modelo de uma só thread ajudou a tornar o Node.js uma escolha popular para programação no servidor. A entrada e saída sem bloqueio permite lidar com muitas solicitações ao banco de dados ou ao sistema de arquivos com bom desempenho. No entanto, tarefas em JavaScript puro que exigem muito processamento (*CPU-bound*) ainda bloqueiam a thread principal. Para obter paralelismo de fato, talvez você precise usar [workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers).

Para saber mais sobre programação assíncrona, leia sobre [como usar promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises) ou acompanhe o tutorial de [JavaScript assíncrono](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS).

<a name="modules"></a>
## Módulos

O JavaScript também especifica um sistema de módulos compatível com a maioria dos ambientes de execução. Um módulo costuma ser um arquivo identificado por seu caminho ou URL. Use as instruções [`import`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import) e [`export`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export) para trocar dados entre módulos.

```js
import { foo } from "./foo.js";

// Unexported variables are local to the module
const b = 2;

export const a = 1;
```

<!-- fala: Importamos foo de um arquivo vizinho. A constante bê recebe dois e fica restrita a este módulo, porque não foi exportada. Já a constante a, com valor um, é exportada e fica disponível para outros módulos. -->

Diferentemente de Haskell, Python, Java e outras linguagens, em JavaScript a resolução de módulos fica inteiramente por conta do ambiente hospedeiro. Em geral, ela se baseia em URLs ou caminhos de arquivos. Assim, caminhos relativos funcionam diretamente e têm como ponto de partida o caminho do módulo atual, em vez de alguma pasta raiz do projeto.

A linguagem JavaScript, porém, não oferece módulos de biblioteca padrão. Os recursos centrais ficam disponíveis por meio de variáveis globais como [`Math`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math) e [`Intl`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl). Isso se deve ao longo período em que o JavaScript não tinha um sistema de módulos e ao fato de que adotar o sistema de módulos envolve algumas mudanças na configuração do ambiente de execução.

Ambientes diferentes podem usar sistemas de módulos distintos. O [Node.js](https://nodejs.org/en/), por exemplo, usa o gerenciador de pacotes [npm](https://www.npmjs.com/) e se baseia principalmente no sistema de arquivos. Já o [Deno](https://deno.com/) e os navegadores se baseiam em URLs e podem resolver módulos a partir de URLs HTTP.

Para saber mais, consulte a [página do guia sobre módulos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules).

<a name="language_and_runtime"></a>
## Linguagem e ambiente de execução

Ao longo desta página, mencionamos várias vezes que alguns recursos pertencem à *linguagem* e outros ao *ambiente de execução*, ou *runtime*.

JavaScript é uma linguagem de script de uso geral. A [especificação do núcleo da linguagem](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/JavaScript_technologies_overview#javascript_the_core_language_ecmascript) se concentra na lógica computacional pura. Ela não trata de entrada e saída. Sem as APIs adicionais do ambiente de execução, em especial [`console.log()`](https://developer.mozilla.org/en-US/docs/Web/API/console/log_static), seria impossível observar o comportamento de um programa JavaScript.

Um ambiente de execução, ou *host*, fornece dados ao motor JavaScript (o interpretador), oferece propriedades globais adicionais e disponibiliza pontos de integração para o motor interagir com o mundo externo. Resolver módulos, ler dados, imprimir mensagens e enviar requisições pela rede são operações do ambiente de execução. Desde o início, o JavaScript foi adotado em vários ambientes, como os navegadores, que oferecem APIs como o [DOM](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model), e o Node.js, que oferece APIs como a de [acesso ao sistema de arquivos](https://nodejs.org/api/fs.html). A integração do JavaScript deu certo na web, seu propósito original, em aplicativos para celular e desktop, em aplicações de servidor, em ambientes *serverless*, em sistemas embarcados e em muitos outros cenários. Ao estudar os recursos centrais do JavaScript, é importante entender também os recursos do ambiente para colocar o conhecimento em prática. Você pode, por exemplo, conhecer todas as [APIs da plataforma web](https://developer.mozilla.org/en-US/docs/Web/API), implementadas nos navegadores e, às vezes, fora deles.

<a name="further_exploration"></a>
## Para se aprofundar

Esta página apresentou uma comparação bem básica de vários recursos do JavaScript com os de outras linguagens. Para entender melhor a própria linguagem e as particularidades de cada recurso, leia o [guia de JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide) e a [referência de JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference).

Por questões de espaço e complexidade, algumas partes essenciais da linguagem ficaram de fora. Você pode explorá-las por conta própria.

- [Herança e a cadeia de protótipos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain)
- [Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures)
- [Expressões regulares](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)
- [Iteração](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_generators)
