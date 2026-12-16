Este capítulo apresenta a gramática básica de JavaScript, a declaração de variáveis, os tipos de dados e os literais.

<a name="basics"></a>
## Fundamentos

A maior parte da sintaxe de JavaScript vem de Java, C e C++. A linguagem também recebeu influências de Awk, Perl e Python.

JavaScript **diferencia maiúsculas de minúsculas** e usa o conjunto de caracteres **Unicode**. Por exemplo, a palavra Früh, que significa “cedo” em alemão, pode servir de nome para uma variável.

```js
const Früh = "foobar";
```

<!-- fala: Declaramos uma constante chamada Früh, com a letra F maiúscula e um trema sobre o u. O valor dela é a string foobar. -->

Como a linguagem diferencia maiúsculas de minúsculas, `früh` e `Früh` identificam variáveis diferentes.

Em JavaScript, as instruções recebem o nome de [`statements`](https://developer.mozilla.org/en-US/docs/Glossary/Statement). O ponto e vírgula (`;`) separa uma instrução da outra.

Quando uma instrução ocupa uma linha só para ela, é possível dispensar o ponto e vírgula no fim. Se quiser incluir várias instruções na mesma linha, você _precisa_ separá-las com pontos e vírgulas.

> [!NOTE]
> ECMAScript também tem regras de inserção automática de pontos e vírgulas ([ASI](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#automatic_semicolon_insertion), de _automatic semicolon insertion_) para encerrar instruções. A referência sobre a [gramática léxica](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar) de JavaScript explica os detalhes.

Ainda assim, considera-se boa prática colocar um ponto e vírgula ao fim de cada instrução, mesmo quando ele é opcional. Esse hábito reduz a chance de introduzir bugs no código.

O texto-fonte de um script em JavaScript é lido da esquerda para a direita e convertido em uma sequência de elementos de entrada. Esses elementos podem ser _tokens_, _caracteres de controle_, _terminadores de linha_, _comentários_ ou espaços em branco ([`whitespace`](https://developer.mozilla.org/en-US/docs/Glossary/whitespace)). Espaços, tabulações e quebras de linha entram nessa última categoria.

<a name="comments"></a>
## Comentários

A sintaxe dos **comentários** é a mesma de C++ e de muitas outras linguagens.

```js
// a one line comment

/* this is a longer,
 * multi-line comment
 */
```

<!-- fala: Duas barras seguidas iniciam um comentário que vai até o fim da linha. Para um comentário que ocupa várias linhas, abra com barra e asterisco e feche com asterisco e barra. -->

Comentários de bloco não podem ficar aninhados. Um erro comum é incluir sem querer a sequência `*/` dentro do comentário, o que o encerra antes da hora.

```js
/* You can't, however, /* nest comments */ SyntaxError */
```

<!-- fala: Neste exemplo inválido, o primeiro asterisco seguido de barra já fecha o comentário. O restante acaba sendo lido como código e provoca um erro de sintaxe. -->

Nesse caso, você precisa interromper a sequência `*/`. Uma opção é inserir uma barra invertida entre os dois caracteres.

```js
/* You can /* nest comments *\/ by escaping slashes */
```

<!-- fala: Com a barra invertida entre o asterisco e a barra, o trecho continua sendo um comentário até o fechamento que está no final. -->

Os comentários se comportam como espaços em branco e são descartados na execução do script.

> [!NOTE]
> No início de alguns arquivos JavaScript, você pode encontrar uma terceira sintaxe de comentário, parecida com esta linha, `#!/usr/bin/env node`.
>
> É o **comentário hashbang**. Esse comentário especial informa o caminho do motor de JavaScript que deve executar o script. Consulte [Comentários hashbang](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#hashbang_comments) para saber mais.

<a name="declarations"></a>
## Declarações

JavaScript oferece cinco formas de declarar variáveis.

- [`var`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var) declara uma variável e permite atribuir um valor inicial a ela.
- [`let`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let) declara uma variável com escopo de bloco e também permite atribuir um valor inicial.
- [`const`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const) declara uma variável com escopo de bloco que precisa receber um valor na declaração e não aceita reatribuição.
- [`using`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/using) declara uma variável como `const` e prevê o descarte _síncrono_ do recurso associado.
- [`await using`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/await_using) declara uma variável como `const` e prevê o descarte _assíncrono_ do recurso associado.

Neste artigo, vamos tratar das três primeiras formas, `var`, `let` e `const`. As declarações `using` e `await using` serão apresentadas em [Gerenciamento de recursos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Resource_management).

<a name="variables"></a>
### Variáveis

Você usa variáveis como nomes simbólicos para valores da aplicação. Esses nomes, chamados de [identificadores](https://developer.mozilla.org/en-US/docs/Glossary/Identifier), seguem algumas regras.

Em geral, um identificador em JavaScript começa com uma letra, um sublinhado (`_`) ou um cifrão (`$`). Da segunda posição em diante, também pode conter algarismos de `0` a `9`. Como JavaScript diferencia maiúsculas de minúsculas, tanto as letras de `A` a `Z` quanto as de `a` a `z` contam como caracteres distintos.

A maioria das letras Unicode, como `å` e `ü`, pode aparecer em identificadores. A referência sobre a [gramática léxica](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#identifiers) traz os detalhes. Também é possível usar [sequências de escape Unicode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#string_literals) para representar caracteres nos identificadores.

Alguns exemplos de nomes válidos são `Number_hits`, `temp99`, `$credit` e `_name`.

<a name="declaring_variables"></a>
### Como declarar variáveis

Há duas formas de declarar uma variável entre as opções que vamos estudar.

- Com a palavra-chave [`var`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var), como em `var x = 42`. Conforme o _contexto de execução_, essa sintaxe pode declarar variáveis **locais** ou **globais**.
- Com a palavra-chave [`const`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const) ou [`let`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let), como em `let y = 13`. Essa sintaxe permite declarar uma variável local com escopo de bloco. Veja [Escopo de variáveis](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types#variable_scope) mais adiante.

Você também pode declarar variáveis ao extrair valores com a sintaxe de [desestruturação](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring), conhecida como _destructuring_. Por exemplo, `const { bar } = foo` cria uma variável chamada `bar` e atribui a ela o valor associado à chave de mesmo nome no objeto `foo`.

Declare sempre as variáveis antes de usá-las. Tradicionalmente, JavaScript permitia atribuir um valor a um nome sem declará-lo, o que criava uma **[variável global não declarada](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var#description)**. Em [strict mode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode#assigning_to_undeclared_variables), essa prática causa um erro. Evite-a em qualquer modo.

<a name="declaration_and_initialization"></a>
### Declaração e inicialização

Na instrução `let x = 42`, o trecho `let x` é a _declaração_ e `= 42` é o _inicializador_. A declaração permite acessar a variável mais adiante sem provocar um [`ReferenceError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ReferenceError). O inicializador atribui um valor à variável. Nas declarações com `var` e `let`, ele é opcional. Quando você declara uma variável sem inicializador, ela recebe o valor [`undefined`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/undefined).

```js
let x;
console.log(x); // logs "undefined"
```

<!-- fala: Primeiro declaramos x com let sem informar um valor. Quando pedimos ao console para mostrar x, aparece undefined. -->

Na prática, `let x = 42` equivale a `let x; x = 42`.

Declarações com `const` sempre exigem um inicializador. Como a variável não aceita atribuições depois da declaração, iniciá-la implicitamente com `undefined` provavelmente seria um engano de quem escreveu o código.

```js
const x; // SyntaxError: Missing initializer in const declaration
```

<!-- fala: A declaração const x, sem um valor inicial, provoca um erro de sintaxe. A mensagem informa que está faltando um inicializador na declaração da constante. -->

<a name="variable_scope"></a>
### Escopo de variáveis

Uma variável pode pertencer a um dos seguintes [escopos](https://developer.mozilla.org/en-US/docs/Glossary/Scope).

- **Escopo global** é o escopo padrão de todo o código que roda no modo script.
- **Escopo de módulo** é o escopo do código que roda no modo módulo.
- **Escopo de função** é o escopo criado por uma [função](https://developer.mozilla.org/en-US/docs/Glossary/Function).

As variáveis declaradas com [`let`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let) ou [`const`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const) também podem pertencer a outro tipo de escopo.

- **Escopo de bloco** é o escopo criado por um par de chaves, ou seja, por um [bloco](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/block).

No nível superior de um script, fora de qualquer função, a variável é chamada de _global_, porque fica disponível para os demais trechos de código no documento atual. Dentro de uma função, a variável é chamada de _local_, porque só fica disponível naquela função.

O alcance das declarações com `let` e `const` também pode ficar restrito ao [bloco](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling#block_statement) em que elas aparecem.

```js
if (Math.random() > 0.5) {
  const y = 5;
}
console.log(y); // ReferenceError: y is not defined
```

<!-- fala: Se o sorteio de Math ponto random der um número maior que meio, declaramos a constante y com valor cinco dentro do bloco. Fora do bloco, o console tenta acessar y e recebe um erro de referência. Essa constante está fora de alcance. -->

Variáveis criadas com `var` têm como limite a _função ou o escopo global_ em que o bloco está inserido. O bloco sozinho não restringe seu alcance.

Por exemplo, o código a seguir exibe `5`. O escopo de `x` é o contexto global ou, se o trecho fizer parte de uma função, o contexto dessa função. O alcance de `x` vai além do bloco do `if` em que ela foi declarada.

```js
if (true) {
  var x = 5;
}
console.log(x); // x is 5
```

<!-- fala: A condição do if é verdadeira. Dentro dele, usamos var para declarar x com valor cinco. Ao sair das chaves, ainda podemos ler x. O console exibe cinco. -->

<a name="variable_hoisting"></a>
### Hoisting de variáveis

As variáveis declaradas com `var` passam por [hoisting](https://developer.mozilla.org/en-US/docs/Glossary/Hoisting). Isso significa que você pode fazer referência à variável em qualquer ponto do escopo, mesmo antes de a execução chegar à declaração. Imagine que a declaração com `var` é “içada” até o início da função ou do escopo global. Ao acessar a variável antes da declaração, porém, o valor é sempre `undefined`. Só a _declaração_ e a _inicialização padrão com `undefined`_ passam pelo hoisting. A _atribuição do valor_ escrito no código permanece onde estava.

```js
console.log(x === undefined); // true
var x = 3;

(function () {
  console.log(x); // undefined
  var x = "local value";
})();
```

<!-- fala: O primeiro teste pergunta se x é estritamente igual a undefined e retorna verdadeiro. Só depois x recebe três. Dentro de uma função, há outra declaração de x. O console mostra undefined porque ainda não chegamos à atribuição do texto local. -->

O exemplo anterior é interpretado como se estivesse escrito desta forma.

```js
var x;
console.log(x === undefined); // true
x = 3;

(function () {
  var x;
  console.log(x); // undefined
  x = "local value";
})();
```

<!-- fala: Agora vemos as duas declarações no início dos respectivos escopos. Primeiro vem var x, depois a verificação e só então a atribuição. O teste continua dando verdadeiro fora da função, e dentro dela o console continua mostrando undefined. -->

Por causa do hoisting, procure colocar todas as declarações com `var` o mais perto possível do início da função. Essa prática ajuda a deixar o código mais claro.

Dizer se `let` e `const` também passam por hoisting depende da definição adotada e é tema de debate. Acessar a variável dentro do bloco antes de sua declaração sempre provoca um [`ReferenceError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ReferenceError). Do início do bloco até o processamento da declaração, a variável fica na chamada [zona morta temporal](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let#temporal_dead_zone_tdz), ou _temporal dead zone_.

```js
console.log(x); // ReferenceError
const x = 3;

console.log(y); // ReferenceError
let y = 3;
```

<!-- fala: Tentar ler x antes de const x igual a três causa um erro de referência. Se você testar o segundo caso separadamente, ler y antes de let y igual a três provoca o mesmo erro. -->

Com `var`, o hoisting deixa a atribuição do valor no lugar original. Já as [declarações de função](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions#function_hoisting) passam por hoisting por inteiro. Você pode chamar a função com segurança em qualquer ponto do seu escopo. Veja mais detalhes no verbete [hoisting](https://developer.mozilla.org/en-US/docs/Glossary/Hoisting) do glossário.

<a name="global_variables"></a>
### Variáveis globais

As variáveis globais criadas com `var` em um script são, na prática, propriedades do _objeto global_.

Em páginas da web, o objeto global é [`window`](https://developer.mozilla.org/en-US/docs/Web/API/Window). Você pode ler e definir essas variáveis usando a sintaxe `window.variavel`. Em qualquer ambiente, dá para fazer isso com [`globalThis`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/globalThis), que também é uma variável global. A ideia é oferecer uma interface consistente entre os diferentes ambientes de execução de JavaScript.

Assim, quando as regras de acesso entre documentos permitem, uma janela ou frame pode acessar as variáveis globais declaradas em outra janela ou frame. Para isso, especifique o nome de `window` ou do `frame`. Se um documento declara uma variável chamada `phoneNumber`, por exemplo, um `iframe` dentro dele pode fazer referência a ela com `parent.phoneNumber`.

<a name="constants"></a>
### Constantes

A palavra-chave [`const`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const) permite criar uma constante nomeada, somente para leitura. O identificador segue a mesma sintaxe do nome de uma variável. Começa com letra, sublinhado ou cifrão (`$`) e pode incluir letras, algarismos e sublinhados.

```js
const PI = 3.14;
```

<!-- fala: A constante chamada PI é inicializada com o número três vírgula catorze. -->

Você não pode reatribuir um valor a uma constante nem declará-la de novo no mesmo escopo enquanto o script estiver em execução. É obrigatório inicializá-la com um valor. As regras de escopo são as mesmas das variáveis de bloco declaradas com `let`.

Uma constante também não pode ter o mesmo nome de uma função ou variável declarada no mesmo escopo. Veja dois exemplos.

```js
// THIS WILL CAUSE AN ERROR
function f() {}
const f = 5;

// THIS WILL CAUSE AN ERROR TOO
function f() {
  const g = 5;
  var g;
}
```

<!-- fala: No primeiro caso, já existe uma função chamada f e tentamos declarar uma constante f com valor cinco. No segundo, dentro de uma função, declaramos a constante g com valor cinco e depois usamos var com o mesmo nome. As duas colisões provocam erro. -->

A restrição de `const` vale para _reatribuições_. Ela ainda permite _mutações_. As propriedades de um objeto atribuído a uma constante continuam podendo mudar. Por isso, o próximo código funciona sem problemas.

```js
const MY_OBJECT = { key: "value" };
MY_OBJECT.key = "otherValue";
```

<!-- fala: A constante MY OBJECT guarda um objeto com uma propriedade chamada key. Trocamos o valor dessa propriedade de value para otherValue. A constante continua apontando para o mesmo objeto. -->

O conteúdo de um array também pode mudar. Por isso, o trecho abaixo funciona normalmente.

```js
const MY_ARRAY = ["HTML", "CSS"];
MY_ARRAY.push("JAVASCRIPT");
console.log(MY_ARRAY); // ['HTML', 'CSS', 'JAVASCRIPT'];
```

<!-- fala: O array começa com HTML e CSS. Com push, acrescentamos JavaScript ao final. O console exibe os três textos na ordem em que entraram. -->

<a name="data_structures_and_types"></a>
## Estruturas e tipos de dados

<a name="data_types"></a>
### Tipos de dados

A versão mais recente do padrão ECMAScript define oito tipos de dados.

- Sete são tipos [primitivos](https://developer.mozilla.org/en-US/docs/Glossary/Primitive).
  1. [`Boolean`](https://developer.mozilla.org/en-US/docs/Glossary/Boolean) tem dois valores, `true` e `false`.
  2. [`null`](https://developer.mozilla.org/en-US/docs/Glossary/null) é uma palavra-chave especial que representa um valor nulo. Como JavaScript distingue maiúsculas de minúsculas, `null` é diferente de `Null`, `NULL` e qualquer outra variante.
  3. [`undefined`](https://developer.mozilla.org/en-US/docs/Glossary/undefined) é uma propriedade de nível global que representa a ausência de um valor definido.
  4. [`Number`](https://developer.mozilla.org/en-US/docs/Glossary/Number) representa um número inteiro ou de ponto flutuante, como `42` ou `3.14159`.
  5. [`BigInt`](https://developer.mozilla.org/en-US/docs/Glossary/BigInt) representa um inteiro de precisão arbitrária, como `9007199254740992n`.
  6. [`String`](https://developer.mozilla.org/en-US/docs/Glossary/String) representa uma sequência de caracteres que forma um texto, como `"Howdy"`.
  7. [Symbol](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol) é um tipo de dado cujas instâncias são únicas e imutáveis.

- O oitavo tipo é [`Object`](https://developer.mozilla.org/en-US/docs/Glossary/Object).

Mesmo em número relativamente pequeno, esses tipos permitem realizar operações úteis nas aplicações. As [funções](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions) são outro elemento fundamental da linguagem. Tecnicamente, funções são uma espécie de objeto. Para facilitar o raciocínio, pense nos objetos como recipientes com nomes para guardar valores e nas funções como procedimentos que o script pode executar.

<a name="data_type_conversion"></a>
### Conversão de tipos de dados

JavaScript é uma linguagem de _tipagem dinâmica_. Ao declarar uma variável, você não precisa especificar o tipo de dado. Durante a execução do script, a linguagem converte os tipos automaticamente quando necessário.

Você pode, por exemplo, definir uma variável desta maneira.

```js
let answer = 42;
```

<!-- fala: Usamos let para declarar a variável answer com o número quarenta e dois. -->

Mais tarde, pode atribuir um texto à mesma variável.

```js
answer = "Thanks for all the fish!";
```

<!-- fala: Agora answer recebe a frase em inglês que agradece por todos os peixes. A mesma variável que guardava um número passou a guardar uma string. -->

Graças à tipagem dinâmica de JavaScript, essa atribuição ocorre sem mensagem de erro.

<a name="numbers_and_the__operator"></a>
### Números e o operador de adição

Em expressões que combinam números e strings com o operador `+`, JavaScript converte os valores numéricos em strings. Observe as instruções a seguir.

```js
x = "The answer is " + 42; // "The answer is 42"
y = 42 + " is the answer"; // "42 is the answer"
z = "37" + 7; // "377"
```

<!-- fala: Ao juntar a frase com o número quarenta e dois, o número vira parte do texto, esteja ele antes ou depois da frase. No último caso, o texto trinta e sete recebe o algarismo sete no fim. A string resultante contém três, sete, sete. -->

Com os outros operadores aritméticos, JavaScript não converte os números em strings. Veja dois exemplos.

```js
"37" - 7; // 30
"37" * 7; // 259
```

<!-- fala: Na subtração, o texto trinta e sete vira o número trinta e sete. Menos sete dá trinta. Na multiplicação pelo mesmo sete, o resultado é duzentos e cinquenta e nove. -->

<a name="converting_strings_to_numbers"></a>
### Como converter strings em números

Quando um número está armazenado na memória como string, há algumas formas de fazer a conversão.

- [`parseInt()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseInt)
- [`parseFloat()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseFloat)
- [`Number()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/Number)

Como `parseInt` só retorna números inteiros, sua utilidade é limitada para números com parte decimal.

> [!NOTE]
> Ao usar `parseInt`, uma boa prática é informar sempre o parâmetro _radix_. Ele indica a base do sistema de numeração que a função deve usar.

```js
parseInt("101", 2); // 5
```

<!-- fala: Chamamos parse Int com o texto um, zero, um e passamos dois como base. O número binário um zero um corresponde a cinco em decimal. -->

Outra maneira de obter um número a partir de uma string é usar o operador unário `+`. Ele realiza implicitamente a [conversão numérica](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number#number_coercion) pelo mesmo processo usado pela função [`Number()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/Number).

```js
"1.1" + "1.1"; // '1.11.1'
(+"1.1") + (+"1.1"); // 2.2
// Note: the parentheses are added for clarity, not required.
```

<!-- fala: Sem a conversão, duas cópias do texto um ponto um se juntam em uma sequência só. Ao colocar um sinal de mais antes de cada string, cada uma vira o número um vírgula um. Somando, chegamos a dois vírgula dois. Os parênteses só facilitam a leitura. -->

<a name="literals"></a>
## Literais

Em JavaScript, _literais_ representam valores. São valores fixos que você escreve _literalmente_ no script, em vez de indicá-los por meio de variáveis. Nesta seção, vamos estudar os seguintes tipos de literal.

- [Literais de array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types#array_literals)
- [Literais booleanos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types#boolean_literals)
- [Literais numéricos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types#numeric_literals)
- [Literais de objeto](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types#object_literals)
- [Literais de expressão regular](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types#regexp_literals)
- [Literais de string](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types#string_literals)

<a name="array_literals"></a>
### Literais de array

Um literal de array é uma lista com zero ou mais expressões entre colchetes (`[]`). Cada expressão representa um elemento do array. Quando você cria um array com essa sintaxe, ele começa com os valores indicados como elementos. A propriedade `length` recebe a quantidade de argumentos especificados.

O exemplo a seguir cria o array `coffees` com três elementos e `length` igual a três.

```js
const coffees = ["French Roast", "Colombian", "Kona"];
```

<!-- fala: No array coffees, entre colchetes, temos os nomes de três cafés. O primeiro é French Roast, o segundo Colombian e o terceiro Kona. -->

Cada avaliação do literal cria um novo objeto de array. Por exemplo, um array definido por um literal no escopo global é criado uma vez, quando o script é carregado. Se o literal estiver dentro de uma função, um novo array será criado a cada chamada dessa função.

> [!NOTE]
> Os literais de array criam objetos `Array`. Consulte [`Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array) e [Coleções indexadas](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections) para saber mais sobre eles.

<a name="extra_commas_in_array_literals"></a>
#### Vírgulas extras em literais de array

Se você colocar duas vírgulas seguidas em um literal de array, fica uma posição vazia no lugar do elemento que não foi especificado. Este exemplo cria o array `fish`.

```js
const fish = ["Lion", , "Angel"];
```

<!-- fala: A primeira posição recebe Lion, a segunda fica sem elemento entre as duas vírgulas e a terceira recebe Angel. -->

Ao exibir esse array no console, você verá algo assim.

```js
console.log(fish);
// [ 'Lion', <1 empty item>, 'Angel' ]
```

<!-- fala: O console mostra Lion, um aviso de que há uma posição vazia e, por fim, Angel. -->

Observe que o segundo item está “vazio”. Isso é diferente de guardar de fato o valor `undefined` nessa posição. Métodos que percorrem o array, como [`Array.prototype.map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map), pulam as posições vazias. Mesmo assim, ao acessar diretamente o índice com `fish[1]`, você obtém `undefined`.

Se você colocar uma vírgula no fim da lista de elementos, essa vírgula final será ignorada.

No próximo exemplo, o `length` do array é três. Não existe uma posição `myList[3]` e `myList[1]` está vazia. Cada uma das demais vírgulas na lista indica um novo elemento.

```js
const myList = ["home", , "school"];
```

<!-- fala: A lista começa com home no índice zero. O índice um fica vazio e school ocupa o índice dois. O comprimento é três. -->

No exemplo seguinte, `length` vale quatro. Faltam os elementos `myList[0]` e `myList[2]`.

```js
const myList = [, "home", , "school"];
```

<!-- fala: A vírgula inicial reserva uma posição vazia antes de home. Há outra posição vazia antes de school. Agora home e school estão nos índices um e três. -->

Neste outro exemplo, `length` também vale quatro e faltam os elementos `myList[1]` e `myList[3]`. **Só a última vírgula é ignorada.**

```js
const myList = ["home", , "school", ,];
```

<!-- fala: Temos home, uma posição vazia, school e mais uma posição vazia. Das duas vírgulas depois de school, a primeira indica outra posição e a última é ignorada. -->

> [!NOTE]
> A [vírgula final](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Trailing_commas), ou _trailing comma_, deixa mais fácil ler o diff do Git em arrays escritos em várias linhas. Quando você inclui um item no fim, só aparece uma linha nova no diff. A linha anterior continua igual.

```diff
const myList = [
  "home",
  "school",
+ "hospital",
];
```

<!-- fala: No diff, a linha nova aparece com o sinal de mais e inclui hospital depois de home e school. Como school já vinha com vírgula, essa linha fica intacta. -->

Entender como as vírgulas extras funcionam é importante para compreender a própria linguagem JavaScript.

Ao escrever seu código, porém, indique explicitamente os elementos ausentes com `undefined` ou, pelo menos, inclua um comentário para chamar a atenção para a ausência. Assim fica mais fácil entender e manter o código.

```js
const myList = ["home", /* empty */, "school", /* empty */, ];
```

<!-- fala: Desta vez, há um comentário com a palavra empty em cada posição deixada vazia. Fica claro que os espaços depois de home e de school foram deixados de propósito. -->

<a name="boolean_literals"></a>
### Literais booleanos

O tipo Boolean tem dois valores literais, `true` e `false`.

> [!NOTE]
> Tome cuidado para distinguir os valores booleanos primitivos `true` e `false` dos valores verdadeiro e falso encapsulados em objetos [`Boolean`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Boolean).
>
> O objeto Boolean funciona como um invólucro, ou _wrapper_, em torno do tipo de dado booleano primitivo. Consulte [`Boolean`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Boolean) para saber mais.

<a name="numeric_literals"></a>
### Literais numéricos

Os literais numéricos de JavaScript incluem inteiros escritos em várias bases e números de ponto flutuante na base dez.

A especificação da linguagem exige literais numéricos sem sinal. Mesmo assim, trechos como `-123.4` são válidos. A linguagem interpreta o trecho como a aplicação do operador unário `-` ao literal numérico `123.4`.

<a name="integer_literals"></a>
#### Literais inteiros

Você pode escrever literais inteiros e de [`BigInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt) em decimal (base 10), hexadecimal (base 16), octal (base 8) e binário (base 2).

- Um literal inteiro _decimal_ é uma sequência de algarismos sem um `0` à esquerda.
- Um `0` à esquerda, na sintaxe antiga, ou o prefixo `0o` ou `0O` indica um número _octal_. Literais inteiros em octal aceitam apenas algarismos de `0` a `7`.
- O prefixo `0x` ou `0X` indica um inteiro _hexadecimal_. Nessa base, você pode usar os algarismos de `0` a `9` e as letras de `a` a `f` ou de `A` a `F`. A letra maiúscula ou minúscula tem o mesmo valor. Assim, `0xa` = `0xA` = `10` e `0xf` = `0xF` = `15`.
- O prefixo `0b` ou `0B` indica um inteiro _binário_. Literais inteiros em binário só podem conter os algarismos `0` e `1`.
- O sufixo `n` no final de um inteiro indica um literal [`BigInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt). Literais [`BigInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt) aceitam todas as bases acima. A sintaxe octal antiga com um zero inicial, como `0123n`, é proibida nesse caso. Já `0o123n` é válido.

Veja alguns exemplos de literais inteiros.

```plain
0, 117, 123456789123456789n             (decimal, base 10)
015, 0001, 0o777777777777n              (octal, base 8)
0x1123, 0x00111, 0x123456789ABCDEFn     (hexadecimal, "hex" or base 16)
0b11, 0b0011, 0b11101001010101010101n   (binary, base 2)
```

<!-- fala: A primeira linha mostra números decimais, como zero e cento e dezessete. A segunda usa a base oito, a terceira usa o prefixo zero x para a base dezesseis e a quarta usa zero b para a base dois. O último valor de cada linha termina com a letra n para indicar um BigInt. -->

Para saber mais, consulte [Literais numéricos na referência de gramática léxica](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#numeric_literals).

<a name="floating-point_literals"></a>
#### Literais de ponto flutuante

Um literal de ponto flutuante pode ter as seguintes partes.

- Um inteiro decimal sem sinal.
- Um ponto decimal (`.`).
- Uma fração, ou seja, outro número decimal.
- Um expoente.

A parte do expoente começa com `e` ou `E`, seguida de um inteiro que pode ter sinal, indicado por `+` ou `-` antes dos algarismos. Um literal de ponto flutuante deve ter pelo menos um algarismo e incluir um ponto decimal ou a letra `e` ou `E`.

Uma forma compacta de representar a sintaxe é esta.

```plain
[digits].[digits][(E|e)[(+|-)]digits]
```

<!-- fala: Podem aparecer algarismos antes e depois do ponto. A parte opcional do expoente começa com a letra e, maiúscula ou minúscula, pode ter sinal de mais ou de menos e termina com os algarismos do expoente. -->

Veja alguns exemplos.

```js
3.1415926
.123456789
3.1E+12
.1e-23
```

<!-- fala: O primeiro número é uma aproximação de pi. O segundo começa direto pelo ponto decimal. Os próximos usam notação científica, primeiro três vírgula um vezes dez elevado a doze e depois zero vírgula um vezes dez elevado a menos vinte e três. -->

<a name="object_literals"></a>
### Literais de objeto

Um literal de objeto é uma lista entre chaves (`{}`) com zero ou mais pares. Cada par reúne o nome de uma propriedade do objeto e o valor associado a ela.

> [!WARNING]
> Evite começar uma instrução com um literal de objeto. O JavaScript vai interpretar a chave de abertura `{` como início de um bloco. Isso pode causar erro ou produzir um resultado diferente do que você espera.

No exemplo abaixo, o primeiro item do objeto `car` define a propriedade `myCar` e atribui a ela a nova string `"Saturn"`. O segundo item, a propriedade `getCar`, recebe de imediato o resultado da chamada à função `carTypes("Honda")`. O terceiro item, a propriedade `special`, usa uma variável que já existe, `sales`.

```js
const sales = "Toyota";

function carTypes(name) {
  return name === "Honda" ? name : `Sorry, we don't sell ${name}.`;
}

const car = { myCar: "Saturn", getCar: carTypes("Honda"), special: sales };

console.log(car.myCar); // Saturn
console.log(car.getCar); // Honda
console.log(car.special); // Toyota
```

<!-- fala: A variável sales guarda Toyota. A função car Types recebe o nome de uma marca. Se for Honda, devolve o nome. Para outra marca, devolve uma mensagem dizendo que a loja não a vende. Depois de criar o objeto, consultamos as três propriedades. O console mostra Saturn, Honda e Toyota, nessa ordem. -->

Você também pode usar um literal numérico ou uma string como nome de propriedade e aninhar um objeto dentro de outro. O próximo exemplo combina essas possibilidades.

```js
const car = { manyCars: { a: "Saab", b: "Jeep" }, 7: "Mazda" };

console.log(car.manyCars.b); // Jeep
console.log(car[7]); // Mazda
```

<!-- fala: Dentro de car, a propriedade many Cars contém um objeto com as marcas Saab e Jeep. Ao ler a propriedade b desse objeto, vemos Jeep. Ao acessar car com o número sete entre colchetes, vemos Mazda. -->

Qualquer string, até uma string vazia, pode ser o nome de uma propriedade de objeto. Se o nome não for um [identificador](https://developer.mozilla.org/en-US/docs/Glossary/Identifier) válido em JavaScript nem um número, coloque-o entre aspas.

Quando o nome da propriedade não é um identificador válido, você não pode acessá-la com a notação de ponto (`.`).

```js
const unusualPropertyNames = {
  "": "An empty string",
  "!": "Bang!",
};
console.log(unusualPropertyNames.""); // SyntaxError: Unexpected string
console.log(unusualPropertyNames.!); // SyntaxError: Unexpected token !
```

<!-- fala: O objeto usa como chaves uma string vazia e um ponto de exclamação. Tentar acessar a primeira escrevendo as aspas depois do ponto gera um erro de sintaxe. O mesmo acontece com o ponto de exclamação. -->

Nesses casos, use a notação de colchetes (`[]`).

```js
console.log(unusualPropertyNames[""]); // An empty string
console.log(unusualPropertyNames["!"]); // Bang!
```

<!-- fala: Entre colchetes, a string vazia dá acesso ao texto An empty string. A string com o ponto de exclamação dá acesso ao texto Bang, com uma exclamação no fim. -->

<a name="enhanced_object_literals"></a>
#### Recursos avançados dos literais de objeto

Literais de objeto aceitam várias formas abreviadas de sintaxe. Você pode definir o protótipo durante a construção, abreviar uma atribuição como `foo: foo`, definir métodos, fazer chamadas a `super` e calcular nomes de propriedades com expressões.

Em conjunto, essas formas aproximam os literais de objeto das declarações de classe. Assim, um projeto baseado em objetos aproveita algumas das mesmas facilidades.

```js
const theProtoObj = {};
const handler = {};
const obj = {
  // __proto__
  __proto__: theProtoObj,
  // Shorthand for 'handler: handler'
  handler,
  // Methods
  toString() {
    // Super calls
    return `d ${super.toString()}`;
  },
  // Computed (dynamic) property names
  ["prop_" + (() => 42)()]: 42,
};
```

<!-- fala: Criamos dois objetos vazios, um para o protótipo e outro para o handler. No novo objeto, definimos o protótipo, usamos o nome handler como abreviação e declaramos o método toString. Dentro dele, super chama o método do protótipo. Para a última chave, juntamos o prefixo prop, seguido de sublinhado, ao número quarenta e dois devolvido por uma função. A propriedade recebe o valor quarenta e dois. -->

<a name="regexp_literals"></a>
### Literais de RegExp

Um literal de expressão regular, ou _regex_, é um padrão entre barras. Vamos estudar o assunto em detalhes [mais adiante](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions). Veja um exemplo desse tipo de literal.

```js
const re = /ab+c/;
```

<!-- fala: Guardamos o padrão na constante re. A expressão procura a letra a, seguida de uma ou mais letras b e, por último, a letra c. -->

<a name="string_literals"></a>
### Literais de string

Um literal de string consiste em zero ou mais caracteres entre aspas duplas (`"`) ou simples (`'`). Use sempre o mesmo tipo de aspas para abrir e fechar a string. Ou as duas são simples, ou as duas são duplas.

Veja exemplos de literais de string.

```js
'foo'
"bar"
'1234'
'one line \n another line'
"Joyo's cat"
```

<!-- fala: Os literais incluem os textos foo e bar, os algarismos de um a quatro escritos como texto, uma string que contém uma quebra de linha e outra com o apóstrofo do nome Joyo dentro de aspas duplas. -->

Prefira literais de string, a menos que precise especificamente de um objeto `String`. Saiba mais sobre esses objetos na referência de [`String`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String).

Você pode chamar qualquer método do objeto [`String`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String) em um literal de string. JavaScript converte o literal automaticamente em um objeto String temporário, chama o método e descarta esse objeto. Também é possível acessar a propriedade `length` de um literal de string.

```js
// Will print the number of symbols in the string including whitespace.
console.log("Joyo's cat".length); // In this case, 10.
```

<!-- fala: O console exibe o comprimento do texto Joyo's cat. Contando o apóstrofo e o espaço, são dez unidades nesse exemplo. -->

Outra possibilidade são os [template literals](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals). Para delimitar um template literal, use a crase (`` ` ``), o sinal de [acento grave](https://en.wikipedia.org/wiki/Grave_accent), no lugar das aspas simples ou duplas.

Os template literals oferecem uma sintaxe mais conveniente para construir strings, o que se costuma chamar de _açúcar sintático_. O recurso lembra a interpolação de strings de Perl, Python e outras linguagens.

```js
// Basic literal string creation
`In JavaScript '\n' is a line-feed.`;

// Multiline strings
`In JavaScript, template strings can run
 over multiple lines, but double and single
 quoted strings cannot.`;

// String interpolation
const name = "Lev",
  time = "today";
`Hello ${name}, how are you ${time}?`;
```

<!-- fala: No primeiro template, barra invertida seguida de n insere uma quebra de linha. No segundo, o texto se estende por várias linhas do próprio código. No terceiro, as variáveis name e time guardam o nome Lev e a palavra today. O cifrão seguido de chaves insere os dois valores na saudação, que pergunta a Lev como ele está hoje. -->

Os [tagged templates](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals#tagged_templates) permitem escrever de forma compacta um template literal junto com uma chamada à função que vai interpretá-lo, chamada de _tag_. Um tagged template é uma forma mais concisa e expressiva de chamar uma função que processa uma string e os valores correspondentes. O nome da função tag vem antes do template literal. No exemplo a seguir, a função se chama `print`. Ela interpola os argumentos e serializa os objetos ou arrays que encontrar. Assim você evita aquele incômodo `[object Object]`.

```js
const formatArg = (arg) => {
  if (Array.isArray(arg)) {
    // Print a bulleted list
    return arg.map((part) => `- ${part}`).join("\n");
  }
  if (arg.toString === Object.prototype.toString) {
    // This object will be serialized to "[object Object]".
    // Let's print something nicer.
    return JSON.stringify(arg);
  }
  return arg;
};

const print = (segments, ...args) => {
  // For any well-formed template literal, there will always be N args and
  // (N+1) string segments.
  let message = segments[0];
  segments.slice(1).forEach((segment, index) => {
    message += formatArg(args[index]) + segment;
  });
  console.log(message);
};

const todos = [
  "Learn JavaScript",
  "Learn Web APIs",
  "Set up my website",
  "Profit!",
];

const progress = { javascript: 20, html: 50, css: 10 };

print`I need to do:
${todos}
My current progress is: ${progress}
`;

// I need to do:
// - Learn JavaScript
// - Learn Web APIs
// - Set up my website
// - Profit!
// My current progress is: {"javascript":20,"html":50,"css":10}
```

<!-- fala: A função format Arg transforma cada item de um array em uma linha com marcador. Se o objeto usa o método toString padrão, a função devolve sua representação em JSON. Nos demais casos, devolve o argumento. A função print recebe os trechos de texto e os argumentos. Há sempre um trecho a mais que a quantidade de argumentos. Ela começa pelo primeiro trecho, intercala os valores formatados com os demais trechos e imprime a mensagem. O exemplo lista quatro tarefas. Aprender JavaScript, estudar as APIs da web, preparar o site e lucrar. O progresso aparece em JSON, com vinte em JavaScript, cinquenta em HTML e dez em CSS. -->

Como a sintaxe de tagged templates é uma maneira abreviada de chamar uma função, você pode reescrever a última chamada do exemplo de forma equivalente.

```js
print(["I need to do:\n", "\nMy current progress is: ", "\n"], todos, progress);
```

<!-- fala: Agora passamos diretamente a print um array com os três trechos do texto, seguido dos dois argumentos, a lista de tarefas e o objeto com o progresso. -->

Talvez isso lembre a interpolação no estilo de `console.log`.

```js
console.log("I need to do:\n%o\nMy current progress is: %o\n", todos, progress);
```

<!-- fala: Nesse formato, cada sinal de porcentagem seguido da letra o indica onde o console deve mostrar um objeto. O primeiro recebe as tarefas e o segundo, o progresso. -->

Dá para perceber como o tagged template fica mais natural de ler do que uma função tradicional de formatação, em que é preciso informar separadamente as variáveis e o próprio modelo de texto.

<a name="using_special_characters_in_strings"></a>
#### Como usar caracteres especiais em strings

Além dos caracteres comuns, você pode incluir caracteres especiais em strings. Veja o exemplo a seguir.

```js
"one line \n another line";
```

<!-- fala: No meio da frase em inglês, barra invertida seguida da letra n encerra uma linha e leva a parte seguinte do texto para a outra. -->

Esta tabela reúne os caracteres especiais disponíveis em strings de JavaScript.

| Caractere | Significado |
| --- | --- |
| `\0` | Byte nulo. |
| `\b` | Retrocesso, ou backspace. |
| `\f` | Avanço de página, ou form feed. |
| `\n` | Nova linha. |
| `\r` | Retorno de carro, que leva ao começo da linha. |
| `\t` | Tabulação horizontal. |
| `\v` | Tabulação vertical. |
| `\'` | Apóstrofo ou aspa simples. |
| `\"` | Aspa dupla. |
| `\\` | Uma barra invertida. |
| `\XXX` | Caractere da codificação Latin-1 indicado por até três algarismos octais `XXX`, de `0` a `377`. Por exemplo, `\251` é a sequência octal do símbolo de copyright. |
| `\xXX` | Caractere da codificação Latin-1 indicado pelos dois algarismos hexadecimais `XX`, de `00` a `FF`. Por exemplo, `\xA9` é a sequência hexadecimal do símbolo de copyright. |
| `\uXXXX` | Caractere Unicode indicado pelos quatro algarismos hexadecimais `XXXX`. Por exemplo, `\u00A9` é a sequência Unicode do símbolo de copyright. Veja [Sequências de escape Unicode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#string_literals). |
| `\u{XXXXX}` | Escape que indica um ponto de código Unicode. Por exemplo, `\u{2F804}` equivale à combinação dos escapes Unicode `\uD87E\uDC04`. |

<a name="escaping_characters"></a>
#### Como escapar caracteres

Se você colocar uma barra invertida antes de um caractere que não aparece na tabela, a barra será ignorada. Esse uso está obsoleto e deve ser evitado.

Para inserir uma aspa em uma string delimitada pelo mesmo tipo de aspa, coloque uma barra invertida antes dela. Essa técnica é chamada de _escape_ da aspa. Veja um exemplo.

```js
const quote = "He read \"The Cremation of Sam McGee\" by R.W. Service.";
console.log(quote);
```

<!-- fala: A constante quote guarda uma frase sobre a leitura de um poema de Robert William Service. A frase usa aspas duplas. Para colocar o título do poema também entre aspas duplas, o exemplo escapa cada aspa interna com uma barra invertida. -->

O resultado é o seguinte.

```plain
He read "The Cremation of Sam McGee" by R.W. Service.
```

<!-- fala: No console, o título The Cremation of Sam McGee aparece entre aspas na frase. As barras invertidas que protegiam essas aspas não aparecem. -->

Para incluir uma barra invertida literal na string, escape a própria barra invertida. Para guardar o caminho de arquivo `c:\temp` em uma string, por exemplo, escreva o seguinte.

```js
const home = "c:\\temp";
```

<!-- fala: Na constante home, depois da letra c e dos dois pontos, digitamos duas barras invertidas seguidas e depois a palavra temp. A string resultante contém uma só barra invertida. -->

Também é possível escapar uma quebra de linha colocando uma barra invertida antes dela. Tanto a barra invertida quanto a quebra de linha são removidas do valor da string.

```js
const str =
  "this string \
is broken \
across multiple \
lines.";
console.log(str); // this string is broken across multiple lines.
```

<!-- fala: A string foi escrita em quatro linhas do código. Cada uma das três primeiras termina com uma barra invertida. Quando o console exibe o resultado, toda a frase aparece em uma única linha. Os espaços antes das barras ficam preservados. -->

<a name="more_information"></a>
## Mais informações

Este capítulo tratou da sintaxe básica de declarações e tipos. Para aprender mais sobre as construções de JavaScript, consulte também os próximos capítulos do guia.

- [Fluxo de controle e tratamento de erros](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling)
- [Laços e iterações](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Loops_and_iteration)
- [Funções](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions)
- [Expressões e operadores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Expressions_and_operators)

No próximo capítulo, vamos estudar as estruturas de controle de fluxo e o tratamento de erros.
