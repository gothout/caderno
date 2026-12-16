Todas as linguagens de programação oferecem estruturas de dados nativas, mas as estruturas disponíveis costumam variar de uma linguagem para outra. Este artigo procura listar as estruturas nativas do JavaScript e as propriedades de cada uma. Você pode usá-las para construir outras estruturas de dados.

A [visão geral da linguagem](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Language_overview) também apresenta os tipos de dados mais comuns, com mais comparações com outras linguagens.

<a name="dynamic_and_weak_typing"></a>
## Tipagem dinâmica e fraca

JavaScript é uma linguagem [dinâmica](https://en.wikipedia.org/wiki/Dynamic_programming_language) com [tipagem dinâmica](https://en.wikipedia.org/wiki/Type_system#DYNAMIC). Uma variável JavaScript não fica diretamente associada a um tipo específico de valor. Ela pode receber valores de qualquer tipo, tanto na primeira atribuição quanto nas seguintes.

```js
let foo = 42; // foo is now a number
foo = "bar"; // foo is now a string
foo = true; // foo is now a boolean
```

<!-- fala: A variável foo começa com o número quarenta e dois. Depois recebe a string bar e, por último, o booleano verdadeiro. A variável continua sendo a mesma, mas o tipo do valor muda a cada atribuição. -->

O JavaScript também tem [tipagem fraca](https://en.wikipedia.org/wiki/Strong_and_weak_typing). Isso significa que, quando uma operação envolve tipos diferentes, a linguagem permite converter os tipos implicitamente em vez de lançar um erro de tipo.

```js
const foo = 42; // foo is a number
const result = foo + "1"; // JavaScript coerces foo to a string, so it can be concatenated with the other operand
console.log(result); // 421
```

<!-- fala: Foo é o número quarenta e dois, mas o um entre aspas é uma string. O operador de adição converte o número em texto e junta as duas partes. O console mostra quatro, dois e um, nessa ordem, formando uma string. -->

Coerções implícitas são muito práticas, mas podem causar erros sutis se ocorrerem onde você não esperava ou na direção contrária à esperada. Por exemplo, talvez você quisesse converter uma string em número e acabasse convertendo o número em string. Para [símbolos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#symbol_type) e [BigInts](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#bigint_type), a linguagem proíbe deliberadamente certas conversões implícitas.

<a name="primitive_values"></a>
## Valores primitivos

Todos os tipos, exceto [Object](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#objects), definem valores [imutáveis](https://developer.mozilla.org/en-US/docs/Glossary/Immutable) representados diretamente no nível mais básico da linguagem. Chamamos os valores desses tipos de *valores primitivos*.

Você pode testar todos os tipos primitivos, com exceção de [`null`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/null), usando o operador [`typeof`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof). Como `typeof null` devolve `"object"`, para testar se um valor é `null` use `=== null`.

Todos os tipos primitivos, exceto [`null`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/null) e [`undefined`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/undefined), têm um tipo de objeto correspondente, chamado de *wrapper*, que oferece métodos úteis para trabalhar com os valores primitivos. O objeto [`Number`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number), por exemplo, oferece métodos como [`toExponential()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toExponential). Quando você acessa uma propriedade de um valor primitivo, o JavaScript envolve automaticamente esse valor no objeto correspondente e acessa a propriedade no objeto. Já o acesso a uma propriedade de `null` ou `undefined` lança uma exceção `TypeError`. Daí surgiu a necessidade do operador de [encadeamento opcional](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining).

| Tipo | Retorno de `typeof` | Objeto wrapper |
| --- | --- | --- |
| [Null](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#null_type) | `"object"` | Não se aplica |
| [Undefined](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#undefined_type) | `"undefined"` | Não se aplica |
| [Boolean](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#boolean_type) | `"boolean"` | [`Boolean`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Boolean) |
| [Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#number_type) | `"number"` | [`Number`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number) |
| [BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#bigint_type) | `"bigint"` | [`BigInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt) |
| [String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#string_type) | `"string"` | [`String`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String) |
| [Symbol](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#symbol_type) | `"symbol"` | [`Symbol`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol) |

As páginas de referência das classes desses objetos trazem mais informações sobre os métodos e propriedades disponíveis para cada tipo, além de uma descrição detalhada da semântica dos próprios tipos primitivos.

<a name="null_type"></a>
### Tipo Null

O tipo Null tem exatamente um valor, [`null`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/null).

<a name="undefined_type"></a>
### Tipo Undefined

O tipo Undefined tem exatamente um valor, [`undefined`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/undefined).

Conceitualmente, `undefined` indica a ausência de um *valor*, enquanto `null` indica a ausência de um *objeto*. Isso até poderia servir de justificativa para [`typeof null === "object"`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof#typeof_null). Quando algo não tem valor, a linguagem costuma usar `undefined` por padrão.

- Uma instrução [`return`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/return) sem valor (`return;`) devolve `undefined` implicitamente.
- Acessar uma propriedade inexistente de um [objeto](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object) (`obj.iDontExist`) devolve `undefined`.
- Declarar uma variável sem inicializador (`let x;`) faz com que ela receba `undefined` implicitamente.
- Muitos métodos, como [`Array.prototype.find()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/find) e [`Map.prototype.get()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/get), devolvem `undefined` quando não encontram nenhum elemento.

O núcleo da linguagem usa `null` com bem menos frequência. Seu principal uso é marcar o fim da [cadeia de protótipos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain). Por isso, métodos que trabalham com protótipos, como [`Object.getPrototypeOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getPrototypeOf) e [`Object.create()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/create), aceitam ou devolvem `null` em vez de `undefined`.

O termo `null` é uma [palavra-chave](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#keywords). Já `undefined` é um [identificador](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#identifiers) comum que também é uma propriedade global. Na prática, a diferença é pequena, pois você deve evitar redefinir `undefined` ou escondê-lo com uma declaração local de mesmo nome.

<a name="boolean_type"></a>
### Tipo Boolean

O tipo [`Boolean`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Boolean) representa uma entidade lógica e admite dois valores, `true` e `false`.

Em geral, valores booleanos são usados em operações condicionais, como [operadores ternários](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Conditional_operator), [`if...else`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else) e [`while`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/while).

<a name="number_type"></a>
### Tipo Number

O tipo [`Number`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number) representa um [valor no formato binário IEEE 754 de 64 bits com precisão dupla](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number#number_encoding). Pode armazenar números positivos de ponto flutuante entre 2⁻¹⁰⁷⁴ ([`Number.MIN_VALUE`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MIN_VALUE)) e 2¹⁰²³ × (2 − 2⁻⁵²) ([`Number.MAX_VALUE`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_VALUE)), além dos números negativos de mesma magnitude. No entanto, só é seguro armazenar inteiros de −(2⁵³ − 1) ([`Number.MIN_SAFE_INTEGER`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MIN_SAFE_INTEGER)) até 2⁵³ − 1 ([`Number.MAX_SAFE_INTEGER`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER)). Fora desse intervalo, o JavaScript perde a garantia de representar inteiros com exatidão e usa uma aproximação de ponto flutuante com precisão dupla. Para verificar se um número é um inteiro dentro do intervalo seguro, use [`Number.isSafeInteger()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isSafeInteger).

Valores fora do intervalo representável passam por conversão automática.

- Valores positivos maiores que [`Number.MAX_VALUE`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_VALUE) se convertem em `Infinity`.
- Valores positivos menores que [`Number.MIN_VALUE`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MIN_VALUE) se convertem em `0`.
- Valores negativos menores que −[`Number.MAX_VALUE`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_VALUE) se convertem em `-Infinity`.
- Valores negativos maiores que −[`Number.MIN_VALUE`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MIN_VALUE) se convertem em `-0`.

O comportamento de `Infinity` e `-Infinity` se aproxima do infinito matemático, com pequenas diferenças. Consulte [`Number.POSITIVE_INFINITY`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/POSITIVE_INFINITY) e [`Number.NEGATIVE_INFINITY`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/NEGATIVE_INFINITY) para mais detalhes.

No tipo Number, há um valor que pode ser representado de duas formas. O zero pode ser `-0` ou `+0`, e `0` é outra forma de escrever `+0`. Na prática, quase não há diferença entre as representações. Por exemplo, `+0 === -0` é `true`. A diferença aparece quando dividimos por zero.

```js
console.log(42 / +0); // Infinity
console.log(42 / -0); // -Infinity
```

<!-- fala: Quarenta e dois dividido por zero positivo produz infinito positivo. Com o mesmo numerador e zero negativo no denominador, o resultado é infinito negativo. -->

O valor [`NaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/NaN), abreviação de “**N**ot **a** **N**umber”, é um valor numérico especial. Normalmente aparece quando o resultado de uma operação aritmética não pode ser expresso como número. É também o único valor do JavaScript que não é igual a si mesmo.

Embora um número represente conceitualmente um “valor matemático” e sempre tenha codificação implícita em ponto flutuante, o JavaScript oferece [operadores bit a bit](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Expressions_and_operators#bitwise_operators). Antes de aplicar esses operadores, a linguagem converte o número em um inteiro de 32 bits.

> [!NOTE]
> É *possível* usar operadores bit a bit e [máscaras de bits](https://en.wikipedia.org/wiki/Mask_%28computing%29) para representar vários valores booleanos em um único número. Em geral, porém, isso é considerado uma prática ruim. O JavaScript oferece outras maneiras de representar um conjunto de booleanos, como um array de booleanos ou um objeto com valores booleanos atribuídos a propriedades nomeadas. As máscaras de bits também costumam dificultar a leitura, a compreensão e a manutenção do código.

Essas técnicas podem ser necessárias em ambientes muito restritos, por exemplo para contornar limitações de armazenamento local, ou em casos extremos em que cada bit transmitido pela rede conta. Considere essa técnica apenas como último recurso para reduzir o tamanho dos dados.

<a name="bigint_type"></a>
### Tipo BigInt

O tipo [`BigInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt) é um primitivo numérico do JavaScript que representa inteiros de magnitude arbitrária. Com BigInts, você pode armazenar e manipular inteiros grandes com segurança, mesmo além do limite de inteiros seguros de Number ([`Number.MAX_SAFE_INTEGER`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER)).

Para criar um BigInt, acrescente `n` ao final de um inteiro ou chame a função [`BigInt()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt/BigInt).

O exemplo mostra em que situação incrementar [`Number.MAX_SAFE_INTEGER`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER) produz o resultado esperado.

```js
// BigInt
const x = BigInt(Number.MAX_SAFE_INTEGER); // 9007199254740991n
x + 1n === x + 2n; // false because 9007199254740992n and 9007199254740993n are unequal

// Number
Number.MAX_SAFE_INTEGER + 1 === Number.MAX_SAFE_INTEGER + 2; // true because both are 9007199254740992
```

<!-- fala: Começamos no maior inteiro seguro do tipo Number. Quando o convertemos para BigInt, somar um ou somar dois produz inteiros diferentes, como seria de esperar. Ao repetir as contas com Number, os dois resultados acabam representados pelo mesmo número. A primeira comparação é falsa e a segunda, verdadeira. -->

Você pode usar a maioria dos operadores com BigInts, como `+`, `*`, `-`, `**` e `%`. Entre os operadores binários bit a bit, a exceção é [`>>>`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Unsigned_right_shift). Um BigInt e um Number com o mesmo valor matemático não são iguais na [comparação estrita](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality), mas são iguais na [comparação simples](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Equality).

Os BigInts nem sempre têm mais ou menos precisão que os valores Number. Eles não representam frações, mas representam grandes inteiros com mais exatidão. Nenhum dos tipos abrange completamente o outro e eles não são intercambiáveis. Misturar BigInts com números comuns em expressões aritméticas ou tentar [convertê-los implicitamente](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number#number_coercion) de um tipo para o outro nessas operações lança um [`TypeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError).

<a name="string_type"></a>
### Tipo String

O tipo [`String`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String) representa texto e usa uma sequência de inteiros de 16 bits sem sinal que representam [unidades de código UTF-16](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String#utf-16_characters_unicode_code_points_and_grapheme_clusters). Cada elemento ocupa uma posição na string. O primeiro fica no índice `0`, o segundo no índice `1` e assim por diante. O [comprimento](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length) de uma string é a quantidade de unidades de código UTF-16 que ela contém. Essa quantidade pode ser diferente do número real de caracteres Unicode. Saiba mais na referência de [`String`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String#utf-16_characters_unicode_code_points_and_grapheme_clusters).

Strings JavaScript são imutáveis. Depois que uma string é criada, não dá para modificá-la. Os métodos de string criam novas strings a partir do conteúdo da atual. Por exemplo, você pode obter os resultados abaixo.

- Um trecho da string original com [`substring()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/substring).
- A concatenação de duas strings com o operador de concatenação (`+`) ou com [`concat()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/concat).

<a name="beware_of_stringly-typing_your_code"></a>
#### Cuidado para não representar tudo como string

Pode ser tentador usar strings para representar dados complexos. Isso traz algumas vantagens a curto prazo.

- É fácil montar strings complexas por concatenação.
- É fácil depurá-las, já que o que aparece na impressão é o conteúdo da string.
- Muitas APIs têm as strings como denominador comum. É o caso dos [campos de entrada](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement), dos valores do [armazenamento local](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API) e das respostas de [`fetch()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch) quando você usa [`Response.text()`](https://developer.mozilla.org/en-US/docs/Web/API/Response/text), entre outros. Por isso, pode dar vontade de trabalhar só com strings.

Com algumas convenções, é possível representar qualquer estrutura de dados em uma string. Isso, por si só, não torna a ideia boa. Por exemplo, um separador permitiria simular uma lista, embora um array JavaScript fosse mais adequado. O problema aparece quando o separador faz parte de um dos elementos da “lista”. A divisão deixa de funcionar. Você poderia escolher um caractere de escape e assim por diante. Tudo isso exige convenções e aumenta o trabalho de manutenção sem necessidade.

Use strings para dados textuais. Para representar dados complexos, faça o *parsing* das strings e use uma abstração adequada.

<a name="symbol_type"></a>
### Tipo Symbol

Um [`Symbol`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol) é um valor primitivo **único** e **imutável** que pode servir de chave para uma propriedade de objeto, como veremos a seguir. Em algumas linguagens de programação, os símbolos são chamados de “átomos”. A finalidade dos símbolos é criar chaves de propriedade únicas, com a garantia de que não entrarão em conflito com as chaves de outros trechos de código.

<a name="objects"></a>
## Objetos

Na ciência da computação, um objeto é um valor na memória que pode ser referenciado por um [identificador](https://developer.mozilla.org/en-US/docs/Glossary/Identifier). No JavaScript, os objetos são os únicos valores [mutáveis](https://developer.mozilla.org/en-US/docs/Glossary/Mutable). As [funções](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions) também são objetos, com a capacidade adicional de aceitar *chamadas*.

<a name="properties"></a>
### Propriedades

Em JavaScript, podemos pensar nos objetos como coleções de propriedades. A [sintaxe literal de objeto](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types#object_literals) inicializa um conjunto limitado de propriedades. Depois, é possível acrescentar e remover propriedades. Cada propriedade equivale a um par de chave e valor. A chave é uma [string](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#string_type) ou um [símbolo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#symbol_type). Quando usamos outros tipos para indexar objetos, como números, os valores são convertidos implicitamente em strings. O valor de uma propriedade pode ser de qualquer tipo, inclusive outro objeto. Isso permite construir estruturas de dados complexas.

Há dois tipos de propriedade de objeto, a [propriedade de *dados*](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#data_property) e a [propriedade *acessora*](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#accessor_property). Cada propriedade tem seus próprios *atributos*. O motor JavaScript acessa cada atributo internamente, mas você pode defini-los com [`Object.defineProperty()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty) ou lê-los com [`Object.getOwnPropertyDescriptor()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertyDescriptor). A página de [`Object.defineProperty()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty) explica as particularidades desse processo.

<a name="data_property"></a>
#### Propriedade de dados

Uma propriedade de dados associa uma chave a um valor. Os atributos abaixo descrevem essa propriedade.

- `value` é o valor obtido ao ler a propriedade. Pode ser qualquer valor JavaScript.
- `writable` é um booleano que indica se é possível alterar o valor da propriedade por atribuição.
- `enumerable` é um booleano que indica se um laço [`for...in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in) pode enumerar a propriedade. Para entender como esse atributo interage com outras funções e sintaxes, consulte [enumerabilidade e origem das propriedades](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Enumerability_and_ownership_of_properties).
- `configurable` é um booleano que indica se é possível excluir a propriedade, transformá-la em propriedade acessora e alterar seus atributos.

<a name="accessor_property"></a>
#### Propriedade acessora

Uma propriedade acessora associa uma chave a funções de acesso (`get` e `set`) para obter ou armazenar um valor.

> [!NOTE]
> É importante entender que se trata de uma *propriedade* acessora, e não de um *método* de acesso. Usar uma função como valor permite dar a um objeto JavaScript recursos de acesso semelhantes aos das classes, mas o objeto continua sendo um objeto comum.

Uma propriedade acessora tem os atributos a seguir.

- `get` é uma função chamada sem argumentos para obter o valor da propriedade toda vez que alguém tenta lê-la. Consulte também [getters](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/get). Pode ser `undefined`.
- `set` é uma função chamada com um argumento que contém o valor atribuído. Ela roda toda vez que alguém tenta modificar a propriedade em questão. Consulte também [setters](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/set). Pode ser `undefined`.
- `enumerable` é um booleano que indica se um laço [`for...in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in) pode enumerar a propriedade. Para entender como esse atributo interage com outras funções e sintaxes, consulte [enumerabilidade e origem das propriedades](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Enumerability_and_ownership_of_properties).
- `configurable` é um booleano que indica se é possível excluir a propriedade, transformá-la em propriedade de dados e alterar seus atributos.

O [protótipo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain) de um objeto aponta para outro objeto ou para `null`. Conceitualmente, é uma propriedade oculta do objeto, representada em geral por `[[Prototype]]`. As propriedades de `[[Prototype]]` também podem ser acessadas diretamente no próprio objeto.

Como os objetos permitem criar pares de chave e valor conforme a necessidade, é comum usá-los como mapas. Isso pode trazer problemas de praticidade, segurança e desempenho. Para armazenar dados arbitrários, prefira um [`Map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map). A [referência de `Map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map#objects_vs._maps) compara em detalhes as vantagens e desvantagens de objetos comuns e mapas para armazenar associações de chave e valor.

<a name="dates"></a>
### Datas

O JavaScript oferece dois conjuntos de APIs para representar datas, o objeto legado [`Date`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date) e o moderno [`Temporal`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal). O projeto de `Date` tem várias características indesejáveis. Se possível, evite usá-lo em código novo.

<a name="indexed_collections_arrays_and_typed_arrays"></a>
### Coleções indexadas com arrays e typed arrays

[Arrays](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array) são objetos comuns com uma relação especial entre as propriedades cujas chaves são índices inteiros e a propriedade `length`.

Além disso, os arrays herdam de `Array.prototype`, que oferece vários métodos práticos para manipulá-los. Por exemplo, [`indexOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/indexOf) procura um valor no array e [`push()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/push) acrescenta um elemento ao final. Isso torna os arrays uma ótima escolha para representar listas ordenadas.

Os [*typed arrays*](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Typed_arrays) oferecem uma visão semelhante à de um array sobre um *buffer* de dados binários. Muitos de seus métodos têm comportamento parecido com os métodos correspondentes dos arrays. O termo “typed array” abrange várias estruturas de dados, como `Int8Array` e `Float32Array`. Consulte a página de [typed arrays](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Typed_arrays) para saber mais. É comum usar typed arrays em conjunto com [`ArrayBuffer`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer) e [`DataView`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DataView).

<a name="keyed_collections_maps_sets_weakmaps_weaksets"></a>
### Coleções com chaves em Map, Set, WeakMap e WeakSet

Essas estruturas de dados aceitam referências a objetos como chaves. [`Set`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set) e [`WeakSet`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakSet) representam coleções de valores únicos. [`Map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map) e [`WeakMap`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap) representam coleções de associações de chave e valor.

Você poderia implementar seus próprios mapas e conjuntos. Porém, os objetos não têm uma ordem natural que permita compará-los, por exemplo com `<` (“menor que”), e o motor não expõe a função de hash que usa para objetos. Assim, o tempo de busca teria de crescer linearmente. Nas implementações nativas, inclusive em `WeakMap`, o tempo de busca pode variar de aproximadamente logarítmico a constante.

Para associar dados a um nó do DOM, normalmente você poderia definir propriedades diretamente no objeto ou usar atributos `data-*`. A desvantagem é que qualquer script que rode no mesmo contexto terá acesso aos dados. Com `Map` e `WeakMap` fica fácil associar dados a um objeto de forma *privada*.

As chaves de `WeakMap` e `WeakSet` só podem ser valores sujeitos à coleta de lixo, ou seja, objetos ou [símbolos não registrados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol#shared_symbols_in_the_global_symbol_registry). O coletor pode recuperar essas chaves mesmo enquanto fazem parte da coleção. Essas estruturas têm uso específico na [otimização do uso de memória](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management#data_structures_aiding_memory_management).

<a name="structured_data_json"></a>
### Dados estruturados com JSON

JSON (**J**ava**S**cript **O**bject **N**otation) é um formato leve de intercâmbio de dados derivado do JavaScript e usado por muitas linguagens de programação. Com JSON, você cria estruturas de dados universais que podem passar de um ambiente para outro e até de uma linguagem para outra. Para saber mais, consulte [`JSON`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON).

<a name="more_objects_in_the_standard_library"></a>
### Outros objetos da biblioteca padrão

O JavaScript tem uma biblioteca padrão de objetos nativos. Consulte a [referência](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects) para conhecê-los melhor.

<a name="type_coercion"></a>
## Coerção de tipos

Como vimos, JavaScript é uma linguagem de [tipagem fraca](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#dynamic_and_weak_typing). Muitas vezes você pode fornecer um valor de um tipo onde se espera outro e deixar que a linguagem faça a conversão. Para isso, o JavaScript define algumas regras de coerção.

<a name="primitive_coercion"></a>
### Coerção para valor primitivo

A [coerção para valor primitivo](https://tc39.es/ecma262/multipage/abstract-operations.html#sec-toprimitive) entra em cena quando se espera um valor primitivo sem uma preferência forte por um tipo específico. Em geral, isso acontece quando uma [string](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#string_type), um [número](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#number_type) e um [BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#bigint_type) são igualmente aceitáveis. Veja alguns exemplos.

- O construtor [`Date()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/Date), ao receber um único argumento que não seja uma instância de `Date`, interpreta strings como datas por escrito e números como *timestamps*.
- O operador [`+`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Addition) faz uma concatenação se um dos operandos for uma string. Caso contrário, faz uma soma numérica.
- O operador [`==`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Equality), ao receber um valor primitivo e um objeto, converte o objeto em um valor primitivo sem preferência de tipo.

Se o valor já é primitivo, essa operação não o converte. Para converter um objeto em valor primitivo, o JavaScript tenta chamar, na ordem, os métodos [`[Symbol.toPrimitive]()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/toPrimitive) com a indicação `"default"`, `valueOf()` e `toString()`. Observe que a conversão para primitivo chama `valueOf()` antes de `toString()`. A ordem é semelhante à da [coerção para Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number#number_coercion) e diferente da [coerção para String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String#string_coercion).

Se o método `[Symbol.toPrimitive]()` existir, ele precisa devolver um valor primitivo. Devolver um objeto causa um [`TypeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError). No caso de `valueOf()` e `toString()`, se um deles devolver um objeto, esse resultado será ignorado e o outro método poderá fornecer o valor. Se ambos estiverem ausentes ou nenhum deles devolver um primitivo, o JavaScript lança um [`TypeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError). Considere o exemplo a seguir.

```js
console.log({} + []); // "[object Object]"
```

<!-- fala: O sinal de mais aparece entre um objeto vazio e um array vazio. O resultado que aparece no console é a string padrão de um objeto, com as palavras object e Object entre colchetes. -->

Nem `{}` nem `[]` têm um método `[Symbol.toPrimitive]()`. Ambos herdam `valueOf()` de [`Object.prototype.valueOf`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/valueOf), que devolve o próprio objeto. Como o resultado é um objeto, ele é ignorado. Em seguida o JavaScript chama `toString()`. A chamada [`{}.toString()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/toString) devolve `"[object Object]"`, enquanto [`[].toString()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toString) devolve `""`. A concatenação das duas produz `"[object Object]"`.

Ao converter para qualquer tipo primitivo, o método `[Symbol.toPrimitive]()` sempre tem prioridade. Em geral, a conversão para primitivo se comporta como a conversão para número, porque `valueOf()` é chamado primeiro. Objetos com um método `[Symbol.toPrimitive]()` personalizado, porém, podem escolher devolver qualquer primitivo. Os objetos [`Date`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date) e [`Symbol`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol) são os objetos nativos que sobrescrevem `[Symbol.toPrimitive]()` descritos aqui. O método [`Date.prototype[Symbol.toPrimitive]()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/Symbol.toPrimitive) trata a indicação `"default"` como `"string"`, enquanto [`Symbol.prototype[Symbol.toPrimitive]()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/Symbol.toPrimitive) ignora a indicação e sempre devolve um símbolo.

<a name="numeric_coercion"></a>
### Coerção numérica

Há dois tipos numéricos, [Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#number_type) e [BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#bigint_type). Às vezes a linguagem exige especificamente um Number ou um BigInt. É o caso de [`Array.prototype.slice()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/slice), em que o índice precisa ser um Number. Em outros casos, ela aceita qualquer um dos dois e executa operações diferentes conforme o tipo do operando. Para conhecer os processos estritos que impedem a conversão implícita do outro tipo, veja [coerção para Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number#number_coercion) e [coerção para BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt#bigint_coercion).

A coerção numérica é quase igual à [coerção para Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number#number_coercion), com uma diferença. BigInts são devolvidos sem alteração em vez de provocar um [`TypeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError). Os operadores aritméticos usam a coerção numérica porque trabalham tanto com Numbers quanto com BigInts. A única exceção é o [operador unário de adição](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Unary_plus), que sempre faz a coerção para Number.

<a name="other_coercions"></a>
### Outras coerções

Cada tipo de dado tem seu próprio processo de coerção, com exceção de Null, Undefined e Symbol. Para saber mais, veja [coerção para String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String#string_coercion), [coerção para Boolean](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Boolean#boolean_coercion) e [coerção para Object](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object#object_coercion).

Como você talvez tenha percebido, há três caminhos diferentes pelos quais os objetos podem se converter em valores primitivos.

- [Coerção para primitivo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#primitive_coercion) segue `[Symbol.toPrimitive]("default")` → `valueOf()` → `toString()`.
- [Coerção numérica](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#numeric_coercion), [coerção para Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number#number_coercion) e [coerção para BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt#bigint_coercion) seguem `[Symbol.toPrimitive]("number")` → `valueOf()` → `toString()`.
- [Coerção para String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String#string_coercion) segue `[Symbol.toPrimitive]("string")` → `toString()` → `valueOf()`.

Em todos os casos, se `[Symbol.toPrimitive]()` estiver presente, ele precisa ser uma função que possa ser chamada e que devolva um valor primitivo. Já `valueOf` ou `toString` serão ignorados se não puderem ser chamados ou se devolverem um objeto. Se o processo terminar com sucesso, há a garantia de que o resultado é um valor primitivo. Dependendo do contexto, esse valor ainda poderá passar por outras coerções.

<a name="see_also"></a>
## Veja também

- [Estruturas de dados e algoritmos em JavaScript](https://github.com/trekhleb/javascript-algorithms), de Oleksii Trekhleb
- [Ciência da computação em JavaScript](https://github.com/humanwhocodes/computer-science-in-javascript), de Nicholas C. Zakas
