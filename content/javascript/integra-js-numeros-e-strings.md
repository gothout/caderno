Neste capítulo, vamos conhecer dois dos tipos de dados mais fundamentais de JavaScript, os números e as strings. Você verá como esses dados são representados internamente e quais funções permitem manipulá-los e fazer cálculos com eles.

<a name="numbers"></a>
## Números

JavaScript implementa os números no [formato binário de precisão dupla de 64 bits do padrão IEEE 754](https://en.wikipedia.org/wiki/Double-precision_floating-point_format). Para os números normalizados, a ordem de grandeza vai de ±2⁻¹⁰²² a ±2¹⁰²³, aproximadamente de ±10⁻³⁰⁸ a ±10³⁰⁸, com uma precisão numérica de 53 bits. É possível representar com exatidão todos os inteiros de −(2⁵³ − 1) a +(2⁵³ − 1).

Além dos números de ponto flutuante, o tipo numérico admite três valores simbólicos, [`Infinity`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Infinity), `-Infinity` e [`NaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/NaN), abreviação de _not a number_, ou “não é um número”.

Veja também [Tipos e estruturas de dados em JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures) para entender a relação com os outros tipos primitivos da linguagem.

Você pode usar quatro formas de literal numérico, decimal, binária, octal e hexadecimal.

<a name="decimal_numbers"></a>
### Números decimais

```js
1234567890
42
```

<!-- fala: Na primeira linha temos os algarismos de um a nove seguidos de zero, formando um número decimal. Na segunda linha, vemos o número quarenta e dois. -->

Em código antigo, literais decimais podem começar com zero (`0`) seguido de outro algarismo decimal. Se todos os algarismos depois do `0` inicial forem menores que 8, o número será interpretado como octal. Essa sintaxe é um legado da linguagem. Literais com um `0` antes dos demais algarismos causam erro de sintaxe em [strict mode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode#legacy_octal_literals), sejam interpretados como octais ou decimais. Para octais, use o prefixo `0o`.

```js
0888 // 888 parsed as decimal
0777 // parsed as octal, 511 in decimal
```

<!-- fala: Fora do modo estrito, zero oito oito oito é lido como o decimal oitocentos e oitenta e oito. Já zero sete sete sete é interpretado em octal e vale quinhentos e onze em decimal. -->

<a name="binary_numbers"></a>
### Números binários

A sintaxe binária começa com um zero seguido da letra B do alfabeto latino, em minúscula ou maiúscula (`0b` ou `0B`). Se faltarem dígitos binários válidos, 0 ou 1, depois de `0b`, o JavaScript lança um [`SyntaxError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SyntaxError) com uma mensagem como “Missing binary digits after 0b”, indicando que faltam dígitos binários depois do prefixo.

```js
0b10000000000000000000000000000000 // 2147483648
0b01111111100000000000000000000000 // 2139095040
0B00000000011111111111111111111111 // 8388607
```

<!-- fala: Os três exemplos usam números binários de trinta e dois dígitos. O primeiro, com um seguido de trinta e um zeros, vale dois bilhões, cento e quarenta e sete milhões, quatrocentos e oitenta e três mil, seiscentos e quarenta e oito. O segundo vale dois bilhões, cento e trinta e nove milhões, noventa e cinco mil e quarenta. O terceiro usa a letra B maiúscula e vale oito milhões, trezentos e oitenta e oito mil, seiscentos e sete. -->

<a name="octal_numbers"></a>
### Números octais

A sintaxe padrão dos números octais usa o prefixo `0o`. Veja dois exemplos.

```js
0O755 // 493
0o644 // 420
```

<!-- fala: O prefixo zero seguido da letra O maiúscula e dos algarismos sete, cinco, cinco representa quatrocentos e noventa e três. Com a letra o minúscula e os algarismos seis, quatro, quatro, obtemos quatrocentos e vinte. -->

Existe também uma sintaxe antiga que usa apenas um zero antes do número octal. Nessa forma, `0644 === 420` e `"\045" === "%"`. Se houver algarismos fora do intervalo de 0 a 7 depois do zero inicial, o número será interpretado como decimal.

```js
const n = 0755; // 493
const m = 0644; // 420
```

<!-- fala: Nesse código antigo, a constante n recebe zero sete cinco cinco e fica com o valor decimal quatrocentos e noventa e três. A constante m recebe zero seis quatro quatro e fica com o valor quatrocentos e vinte. -->

O [strict mode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode) proíbe essa sintaxe octal antiga.

<a name="hexadecimal_numbers"></a>
### Números hexadecimais

A sintaxe hexadecimal começa com um zero seguido da letra X do alfabeto latino, minúscula ou maiúscula (`0x` ou `0X`). Se os caracteres depois do prefixo ficarem fora do conjunto `0123456789ABCDEF`, que também admite letras minúsculas, pode ocorrer um [`SyntaxError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SyntaxError) com a mensagem “Identifier starts immediately after numeric literal”, indicando que um identificador começa logo depois do literal numérico.

```js
0xFFFFFFFFFFFFF // 4503599627370495
0xabcdef123456  // 188900967593046
0XA             // 10
```

<!-- fala: No primeiro caso, o prefixo zero x e treze letras F representam quatro quadrilhões, quinhentos e três trilhões, quinhentos e noventa e nove bilhões, seiscentos e vinte e sete milhões, trezentos e setenta mil, quatrocentos e noventa e cinco. No segundo, as letras de a até f seguidas dos algarismos de um a seis representam cento e oitenta e oito trilhões, novecentos bilhões, novecentos e sessenta e sete milhões, quinhentos e noventa e três mil e quarenta e seis. No último exemplo, zero X maiúsculo seguido de A vale dez. -->

<a name="exponentiation"></a>
### Notação exponencial

```js
0e-5   // 0
0e+5   // 0
5e1    // 50
175e-2 // 1.75
1e3    // 1000
1e-3   // 0.001
1E3    // 1000
```

<!-- fala: A letra e indica uma potência de dez. Zero vezes dez elevado a menos cinco ou a mais cinco continua zero. Cinco vezes dez elevado a um dá cinquenta. Cento e setenta e cinco vezes dez elevado a menos dois dá um vírgula setenta e cinco. Um com expoente três vale mil. Com expoente menos três, vale um milésimo. Usar a letra E maiúscula no expoente três produz os mesmos mil. -->

<a name="numeric_separators"></a>
### Separadores numéricos

Em todas as sintaxes de literal apresentadas acima, você pode colocar um sublinhado (`_`) entre os algarismos para facilitar a leitura.

```js
1_000_000_000_000
1_050.95
0b1010_0001_1000_0101
0o2_2_5_6
0xA0_B0_C0
1_000_000_000_000_000_000_000n
```

<!-- fala: Podemos separar os grupos de três algarismos de um trilhão ou da parte inteira de mil e cinquenta vírgula noventa e cinco. No exemplo binário, o sublinhado separa grupos de quatro bits. No octal, separa os algarismos individualmente. No hexadecimal, organiza os dígitos em pares. O último número tem grupos de três dígitos e termina com n para indicar um BigInt. -->

Para conhecer melhor os literais numéricos, consulte a referência sobre [gramática léxica](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#numeric_literals).

<a name="number_object"></a>
## Objeto Number

O objeto [`Number`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number), disponível na própria linguagem, tem propriedades que guardam constantes numéricas, como o maior valor representável, o valor “não é um número” e o infinito. Essas propriedades têm valores fixos. Veja como usá-las.

```js
const biggestNum = Number.MAX_VALUE;
const smallestNum = Number.MIN_VALUE;
const infiniteNum = Number.POSITIVE_INFINITY;
const negInfiniteNum = Number.NEGATIVE_INFINITY;
const notANum = Number.NaN;
```

<!-- fala: As cinco constantes do exemplo recebem, na ordem, o maior número positivo finito, o menor número positivo, o infinito positivo, o infinito negativo e o valor NaN. Em todos os casos, acessamos a propriedade diretamente em Number. -->

Consulte sempre essas propriedades no próprio objeto predefinido `Number`, como no exemplo acima. Elas não são propriedades das instâncias de `Number` que você cria.

A tabela apresenta as propriedades do objeto `Number`.

| Propriedade | Descrição |
| --- | --- |
| [`Number.MAX_VALUE`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_VALUE) | Maior número positivo finito representável (`1.7976931348623157e+308`). |
| [`Number.MIN_VALUE`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MIN_VALUE) | Menor número positivo representável (`5e-324`). |
| [`Number.NaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/NaN) | Valor especial que significa “não é um número”. |
| [`Number.NEGATIVE_INFINITY`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/NEGATIVE_INFINITY) | Valor especial de infinito negativo, retornado quando ocorre um _overflow_ na direção negativa. |
| [`Number.POSITIVE_INFINITY`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/POSITIVE_INFINITY) | Valor especial de infinito positivo, retornado quando ocorre um _overflow_ na direção positiva. |
| [`Number.EPSILON`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/EPSILON) | Diferença entre `1` e o menor valor acima de `1` que pode ser representado como [`Number`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number) (`2.220446049250313e-16`). |
| [`Number.MIN_SAFE_INTEGER`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MIN_SAFE_INTEGER) | Menor inteiro seguro em JavaScript, −2⁵³ + 1, ou `−9007199254740991`. |
| [`Number.MAX_SAFE_INTEGER`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER) | Maior inteiro seguro em JavaScript, +2⁵³ − 1, ou `+9007199254740991`. |

| Método | Descrição |
| --- | --- |
| [`Number.parseFloat()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/parseFloat) | Analisa uma string recebida como argumento e retorna um número de ponto flutuante. Equivale à função global [`parseFloat()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseFloat). |
| [`Number.parseInt()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/parseInt) | Analisa uma string e retorna o inteiro correspondente na base, ou _radix_, especificada. Equivale à função global [`parseInt()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseInt). |
| [`Number.isFinite()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isFinite) | Verifica se o valor recebido é um número finito. |
| [`Number.isInteger()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isInteger) | Verifica se o valor recebido é um inteiro. |
| [`Number.isNaN()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isNaN) | Verifica se o valor recebido é [`NaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/NaN). É uma versão mais robusta da função global original [`isNaN()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/isNaN). |
| [`Number.isSafeInteger()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isSafeInteger) | Verifica se o valor recebido é um número que representa um _inteiro seguro_. |

O protótipo de `Number` tem métodos que permitem obter informações de objetos `Number` em vários formatos. A tabela a seguir apresenta os métodos de `Number.prototype`.

| Método | Descrição |
| --- | --- |
| [`toExponential()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toExponential) | Retorna uma string que representa o número em notação exponencial. |
| [`toFixed()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toFixed) | Retorna uma string que representa o número em notação de ponto fixo. |
| [`toPrecision()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toPrecision) | Retorna uma string que representa o número com a precisão indicada, em notação de ponto fixo ou exponencial conforme a ordem de grandeza. |

<a name="math_object"></a>
## Objeto Math

O objeto nativo [`Math`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math) oferece propriedades e métodos para constantes e funções matemáticas. Por exemplo, a propriedade `PI` de `Math` guarda o valor de pi (3,141…). Você pode usá-la em uma aplicação desta forma.

```js
Math.PI;
```

<!-- fala: Para obter o valor de pi, escreva Math, um ponto e as letras P e I maiúsculas. -->

Da mesma forma, as funções matemáticas usuais são métodos de `Math`. Entre elas estão funções trigonométricas, logarítmicas e exponenciais. Para calcular o seno de um ângulo, por exemplo, escreva o seguinte.

```js
Math.sin(1.56);
```

<!-- fala: Chamamos o método sin de Math com o argumento um vírgula cinquenta e seis. A função calcula o seno desse ângulo em radianos. -->

Observe que os métodos trigonométricos de `Math` que recebem ângulos esperam valores em radianos.

A tabela a seguir apresenta os métodos do objeto `Math`.

**Métodos de Math**

| Método | Descrição |
| --- | --- |
| [`abs()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/abs) | Valor absoluto. |
| [`sin()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/sin), [`cos()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/cos), [`tan()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/tan) | Funções trigonométricas usuais, com o argumento em radianos. |
| [`asin()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/asin), [`acos()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/acos), [`atan()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/atan), [`atan2()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/atan2) | Funções trigonométricas inversas. Devolvem ângulos em radianos. |
| [`sinh()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/sinh), [`cosh()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/cosh), [`tanh()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/tanh) | Funções hiperbólicas. Recebem um ângulo hiperbólico como argumento. |
| [`asinh()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/asinh), [`acosh()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/acosh), [`atanh()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/atanh) | Funções hiperbólicas inversas. Retornam um ângulo hiperbólico. |
| [`pow()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/pow), [`exp()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/exp), [`expm1()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/expm1), [`log()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/log), [`log10()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/log10), [`log1p()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/log1p), [`log2()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/log2) | Funções exponenciais e logarítmicas. |
| [`floor()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/floor), [`ceil()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/ceil) | `floor` devolve o maior inteiro menor ou igual ao argumento. `ceil` devolve o menor inteiro maior ou igual a ele. |
| [`min()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/min), [`max()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/max) | Devolvem, respectivamente, o menor ou o maior valor entre os números passados como argumentos separados por vírgulas. |
| [`random()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/random) | Retorna um número aleatório a partir de zero e menor que um. |
| [`round()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/round), [`fround()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/fround), [`trunc()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/trunc) | Funções de arredondamento e truncamento. |
| [`sqrt()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/sqrt), [`cbrt()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/cbrt), [`hypot()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/hypot) | Calculam, respectivamente, a raiz quadrada, a raiz cúbica e a raiz quadrada da soma dos quadrados dos argumentos. |
| [`sign()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/sign) | Indica o sinal de um número, informando se ele é positivo, negativo ou zero. |
| [`clz32()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/clz32), [`imul()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/imul) | `clz32` conta os zeros à esquerda na representação binária de 32 bits. `imul` calcula a multiplicação de 32 bits dos dois argumentos com o comportamento da linguagem C. |

Ao trabalhar com `Math`, você usa sempre o objeto que já vem com a linguagem. Diferentemente de muitos outros objetos, ele dispensa a criação de uma instância própria.

<a name="bigints"></a>
## BigInts

Uma limitação do tipo Number é ter apenas 64 bits. Na prática, por causa da codificação IEEE 754, não há garantia de representação exata para todos os inteiros acima de [`Number.MAX_SAFE_INTEGER`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER), que vale 2⁵³ − 1. Para permitir a codificação de dados binários e a interoperabilidade com linguagens que oferecem inteiros largos como `i64`, de 64 bits, e `i128`, de 128 bits, JavaScript oferece outro tipo de dado, capaz de representar _inteiros de tamanho arbitrário_, o [`BigInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt).

Para definir um BigInt, você pode acrescentar o sufixo `n` a um literal inteiro.

```js
const b1 = 123n;
// Can be arbitrarily large.
const b2 = -1234567890987654321n;
```

<!-- fala: O primeiro literal é cento e vinte e três seguido da letra n. O segundo é um inteiro negativo de dezenove dígitos, também com o sufixo n. O tipo permite representar inteiros bem maiores. -->

Também é possível criar BigInts a partir de números ou strings usando o construtor [`BigInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt/BigInt).

```js
const b1 = BigInt(123);
// Using a string prevents loss of precision, since long number
// literals don't represent what they seem like.
const b2 = BigInt("-1234567890987654321");
```

<!-- fala: Na primeira chamada, BigInt recebe o número cento e vinte e três. Na segunda, recebe o inteiro negativo de dezenove dígitos entre aspas. Usar uma string evita que a leitura do número como Number já perca precisão antes da conversão. -->

Conceitualmente, um BigInt é uma sequência de bits de comprimento arbitrário que codifica um inteiro. Isso permite realizar operações aritméticas com inteiros sem perder precisão por causa de uma largura fixa e sem estourar os limites superior ou inferior dessa largura, o que se chama _overflow_ e _underflow_.

```js
const integer = 12 ** 34; // 4.9222352429520264e+36; only has limited precision
const bigint = 12n ** 34n; // 4922235242952026704037113243122008064n
```

<!-- fala: Calculamos doze elevado a trinta e quatro primeiro com Number e depois com BigInt. No primeiro caso, a representação é aproximada, por volta de quatro vírgula nove vezes dez elevado a trinta e seis. No segundo, todos os trinta e sete algarismos do resultado inteiro ficam preservados. -->

BigInt oferece maior precisão para representar _inteiros_ grandes, mas não representa _números de ponto flutuante_. Por exemplo, uma divisão descarta a parte fracionária, arredondando em direção a zero.

```js
const bigintDiv = 5n / 2n; // 2n, because there's no 2.5 in BigInt
```

<!-- fala: O BigInt cinco dividido pelo BigInt dois dá o BigInt dois. O tipo não permite representar dois e meio. -->

As funções de `Math` só trabalham com valores do tipo Number. Elas não aceitam BigInts.

A escolha entre BigInt e Number depende do uso e do intervalo dos dados de entrada. A precisão de Number deve atender à maioria das tarefas do dia a dia. BigInts são especialmente úteis ao trabalhar com dados binários.

Para explorar o que você pode fazer com BigInts, leia o trecho sobre esse tipo em [Expressões e operadores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Expressions_and_operators#bigint_operators) ou consulte a [referência de BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt).

<a name="strings"></a>
## Strings

O tipo [String](https://developer.mozilla.org/en-US/docs/Glossary/String) de JavaScript representa dados textuais. Uma string é uma sequência de elementos cujos valores são inteiros de 16 bits sem sinal, as unidades de código UTF-16. Cada elemento ocupa uma posição. O primeiro fica no índice 0, o seguinte no índice 1 e assim por diante. O comprimento da string é a quantidade de elementos que ela contém. Você pode criar strings usando literais ou objetos de string.

<a name="string_literals"></a>
### Literais de string

Você pode declarar strings diretamente no código-fonte usando aspas simples ou duplas.

```js
'foo'
"bar"
```

<!-- fala: No exemplo, o texto foo aparece entre aspas simples e bar aparece entre aspas duplas. -->

Dentro de uma string literal, a maioria dos caracteres pode ser digitada diretamente. As exceções são a barra invertida (`\`), que inicia uma sequência de escape, a aspa usada como delimitador, que encerra a string, e a quebra de linha, que causa erro de sintaxe se não vier depois de uma barra invertida.

Sequências de escape permitem criar strings mais elaboradas.

<a name="hexadecimal_escape_sequences"></a>
#### Sequências de escape hexadecimais

O número depois de `\x` é interpretado como um número [hexadecimal](https://en.wikipedia.org/wiki/Hexadecimal).

```js
"\xA9" // "©"
```

<!-- fala: A sequência barra invertida, x, A, nove representa o símbolo de copyright. -->

<a name="unicode_escape_sequences"></a>
#### Sequências de escape Unicode

Na forma tradicional de escape Unicode, você precisa escrever quatro algarismos hexadecimais depois de `\u`.

```js
"\u00A9" // "©"
```

<!-- fala: Para o mesmo símbolo de copyright, usamos barra invertida, u, zero, zero, A, nove. -->

<a name="unicode_code_point_escapes"></a>
#### Escapes de ponto de código Unicode

Com os escapes de ponto de código Unicode, você pode representar qualquer caractere por meio de números hexadecimais, até o ponto de código `0x10FFFF`. Com os escapes Unicode de quatro algarismos, muitas vezes é preciso escrever separadamente as duas metades de um par substituto, ou _surrogate pair_, para obter o mesmo resultado.

Veja também [`String.fromCodePoint()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/fromCodePoint) e [`String.prototype.codePointAt()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/codePointAt).

```js
"\u{2F804}"

// the same with simple Unicode escapes
"\uD87E\uDC04"
```

<!-- fala: No primeiro literal, escrevemos barra invertida e u, com dois, F, oito, zero, quatro entre chaves. O mesmo ponto de código pode ser representado por dois escapes tradicionais, o primeiro com D, oito, sete, E e o segundo com D, C, zero, quatro. -->

<a name="string_object"></a>
## Objeto String

Você pode chamar métodos diretamente em um valor de string.

```js
console.log("hello".toUpperCase()); // HELLO
```

<!-- fala: Chamamos o método to Upper Case diretamente sobre a palavra hello em minúsculas. O console exibe HELLO em maiúsculas. -->

Valores do tipo [`String`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String) oferecem os seguintes métodos.

- Para **consultar** o caractere ou o código do caractere em determinado índice, você pode usar [`at()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/at), [`charAt()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/charAt), [`charCodeAt()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/charCodeAt) e [`codePointAt()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/codePointAt).
- Para **buscar** informações sobre uma parte do texto que segue determinado padrão ou verificar se uma substring existe, use [`indexOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/indexOf), [`lastIndexOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/lastIndexOf), [`startsWith()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/startsWith), [`endsWith()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/endsWith), [`includes()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/includes), [`match()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/match), [`matchAll()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/matchAll) e [`search()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/search).
- Para **combinar** strings em uma string maior, use [`padStart()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/padStart), [`padEnd()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/padEnd), [`concat()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/concat) e [`repeat()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/repeat).
- Para **separar** o texto em strings menores ou extrair uma parte dele, use [`split()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/split), [`slice()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/slice), [`substring()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/substring), [`substr()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/substr), [`trim()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/trim), [`trimStart()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/trimStart) e [`trimEnd()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/trimEnd).
- Para **transformar** o conteúdo atual em uma nova string, use [`toLowerCase()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLowerCase), [`toUpperCase()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toUpperCase), [`toLocaleLowerCase()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLocaleLowerCase), [`toLocaleUpperCase()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLocaleUpperCase), [`normalize()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/normalize) e [`toWellFormed()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toWellFormed).

Dois outros objetos oferecem recursos importantes para manipular strings, [`RegExp`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp) e [`Intl`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl). Eles são apresentados nos capítulos sobre [expressões regulares](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions) e [internacionalização](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Internationalization), respectivamente.

<a name="template_literals"></a>
## Template literals

[Template literals](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals) são literais de string que permitem incorporar expressões. Com eles, você pode escrever strings em várias linhas e usar interpolação de texto.

Os delimitadores de um template literal são crases, o sinal de [acento grave](https://en.wikipedia.org/wiki/Grave_accent) (`` ` ``), em vez das aspas simples ou duplas. Esses literais podem conter espaços reservados para substituição. Um cifrão e um par de chaves indicam onde entra a expressão (`${expression}`).

<a name="multi-lines"></a>
### Várias linhas

Cada quebra de linha escrita no código-fonte faz parte do template literal. Com strings comuns, você teria de usar a sintaxe abaixo para obter uma string com várias linhas.

```js
console.log(
  "string text line 1\n\
string text line 2",
);
// "string text line 1
// string text line 2"
```

<!-- fala: Na primeira linha de texto, a sequência barra invertida e n insere uma quebra na string. Outra barra invertida no fim da linha permite continuar o código na próxima. O console exibe as duas linhas de texto. -->

Com um template literal, você pode escrever assim para obter o mesmo efeito.

```js
console.log(`string text line 1
string text line 2`);
// "string text line 1
// string text line 2"
```

<!-- fala: Entre as crases, basta pular para a linha seguinte ao escrever. O console volta a mostrar as duas linhas, sem precisar de nenhuma sequência de escape. -->

<a name="embedded_expressions"></a>
### Expressões incorporadas

Para inserir o resultado de expressões em strings comuns, você usaria uma sintaxe como esta.

```js
const five = 5;
const ten = 10;
console.log(
  "Fifteen is " + (five + ten) + " and not " + (2 * five + ten) + ".",
);
// "Fifteen is 15 and not 20."
```

<!-- fala: As constantes five e ten valem cinco e dez. Por meio da concatenação, juntamos os trechos da frase com o resultado de cinco mais dez e, depois, com o resultado de duas vezes cinco mais dez. A mensagem em inglês diz que quinze é quinze e não vinte. -->

Com template literals, o açúcar sintático permite escrever as mesmas substituições de um jeito mais fácil de ler.

```js
const five = 5;
const ten = 10;
console.log(`Fifteen is ${five + ten} and not ${2 * five + ten}.`);
// "Fifteen is 15 and not 20."
```

<!-- fala: Agora a frase inteira fica entre crases. Colocamos cada expressão no ponto desejado do texto usando cifrão e chaves. O resultado da soma é quinze, o da segunda expressão é vinte, e a frase exibida é idêntica à anterior. -->

Para saber mais, leia a seção [Template literals](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals) da [referência de JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference).
