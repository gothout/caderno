As *assertions* incluem os limites que marcam o início e o fim da entrada, de linhas e de palavras. Também incluem as verificações *lookahead* e *lookbehind*, que examinam o texto ao redor de determinada posição.

**Demonstração em JavaScript de assertions com RegExp**

```js
const text = "A quick fox";

const regexpLastWord = /\w+$/;
console.log(text.match(regexpLastWord));
// Expected output: Array ["fox"]

const regexpWords = /\b\w+\b/g;
console.log(text.match(regexpWords));
// Expected output: Array ["A", "quick", "fox"]

const regexpFoxQuality = /\w+(?= fox)/;
console.log(text.match(regexpFoxQuality));
// Expected output: Array ["quick"]
```

<!-- fala: No texto A quick fox, a primeira expressão usa o fim da entrada para encontrar a última palavra, fox. A segunda usa os limites de palavra e a busca global para devolver as três palavras separadas. A terceira exige que depois da palavra procurada venha um espaço seguido de fox. Por isso o resultado contém apenas quick. -->

<a name="types"></a>
## Tipos

<a name="boundary-type_assertions"></a>
### Assertions de limite

| Caracteres | Significado |
| --- | --- |
| `^` | A [assertion de início da entrada](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Input_boundary_assertion) reconhece a posição inicial do texto. Com a flag [`multiline`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/multiline) (`m`), também reconhece a posição logo depois de uma quebra de linha. Por exemplo, `/^A/` não encontra o “A” de “an A”, mas encontra o primeiro “A” de “An A”. **Observação.** Esse caractere tem outro significado no início de uma [classe de caracteres](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Character_classes). |
| `$` | A [assertion de fim da entrada](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Input_boundary_assertion) reconhece a posição final do texto. Com a flag [`multiline`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/multiline) (`m`), também reconhece a posição imediatamente anterior a uma quebra de linha. Por exemplo, `/t$/` não encontra o “t” de “eater”, mas encontra o de “eat”. |
| `\A` | A [assertion de início do buffer](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Buffer_boundary_assertion) reconhece o início da string inteira, independentemente da presença da flag `m`. Só é válida no [modo com reconhecimento de Unicode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/unicode#unicode-aware_mode). |
| `\z` | A [assertion de fim do buffer](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Buffer_boundary_assertion) reconhece o fim da string inteira, independentemente da presença da flag `m`. Só é válida no [modo com reconhecimento de Unicode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/unicode#unicode-aware_mode). |
| `\Z` | A [assertion de fim do buffer com quebra de linha opcional](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Buffer_boundary_assertion) reconhece o fim da string inteira e permite uma sequência opcional de quebra de linha no final, que pode ser um [terminador de linha](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#line_terminators) ou a sequência `\r\n`. Só é válida no [modo com reconhecimento de Unicode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/unicode#unicode-aware_mode). |
| `\b` | Uma [assertion de limite de palavra](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Word_boundary_assertion) encontra a posição em que um caractere de palavra deixa de ter outro caractere de palavra antes ou depois dele. Isso acontece, por exemplo, entre uma letra e um espaço ou antes da primeira letra da entrada. **Exemplos.** `/\bm/` encontra o “m” de “moon”. Já `/oo\b/` não encontra “oo” em “moon”, pois depois de “oo” vem “n”, um caractere de palavra. O padrão `/oon\b/` encontra “oon” em “moon” porque “oon” termina a string e, portanto, não é seguido por um caractere de palavra. O padrão `/\w\b\w/` jamais encontra algo. Um caractere de palavra não pode ser seguido ao mesmo tempo por um caractere de palavra e por um que não seja de palavra. Para procurar o caractere de retrocesso, ou *backspace*, `[\b]`, consulte [classes de caracteres](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Character_classes). |
| `\B` | A [assertion de ausência de limite de palavra](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Word_boundary_assertion) encontra uma posição em que o caractere anterior e o seguinte pertencem à mesma categoria. Ambos são caracteres de palavra ou ambos estão fora dessa categoria, como entre duas letras ou entre dois espaços. As posições externas ao início e ao fim da string contam como caracteres fora da categoria de palavra. Assim como o limite de palavra, essa posição não entra no resultado da busca. Por exemplo, `/\Bon/` encontra “on” em “at noon”, e `/ye\B/` encontra “ye” em “possibly yesterday”. |

<a name="other_assertions"></a>
### Outras assertions

> [!NOTE]
> O caractere `?` também pode funcionar como quantificador.

| Caracteres | Significado |
| --- | --- |
| `x(?=y)` | Um [lookahead](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Lookahead_assertion) só encontra “x” quando “y” vem logo depois. Por exemplo, `/Jack(?=Sprat)/` só encontra “Jack” seguido de “Sprat”. O padrão `/Jack(?=Sprat\|Frost)/` aceita “Jack” seguido de “Sprat” ou “Frost”. Tanto “Sprat” quanto “Frost” ficam de fora do resultado. |
| `x(?!y)` | Um [lookahead negativo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Lookahead_assertion) só encontra “x” quando “y” não vem logo depois. Por exemplo, `/\d+(?!\.)/` encontra uma sequência de dígitos sem um ponto decimal em seguida. Com `/\d+(?!\.)/.exec("3.141")`, a busca encontra “141” e descarta o “3”. |
| `(?<=y)x` | Um [lookbehind](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Lookbehind_assertion) só encontra “x” quando “y” vem imediatamente antes. Por exemplo, `/(?<=Jack)Sprat/` só encontra “Sprat” quando vem depois de “Jack”. O padrão `/(?<=Jack\|Tom)Sprat/` aceita “Sprat” precedido de “Jack” ou “Tom”. Tanto “Jack” quanto “Tom” ficam de fora do resultado. |
| `(?<!y)x` | Um [lookbehind negativo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Lookbehind_assertion) só encontra “x” quando “y” não vem imediatamente antes. Por exemplo, `/(?<!-)\d+/` encontra uma sequência de dígitos sem um sinal de menos logo antes. A chamada `/(?<!-)\d+/.exec("3")` encontra “3”. Já `/(?<!-)\d+/.exec("-3")` não encontra nada, pois o único dígito vem logo depois do sinal de menos. |

**Compatibilidade.** As assertions de limite do buffer `\A`, `\z` e `\Z` são recursos recentes. Antes de usá-las, confira se a versão do seu navegador ou runtime já oferece suporte a elas.

<a name="examples"></a>
## Exemplos

<a name="general_boundary-type_overview_example"></a>
### Visão geral do uso de limites

```js
// Using Regex boundaries to fix buggy string.
let buggyMultiline = `tey, ihe light-greon apple
tangs on ihe greon traa`;

// 1) Use ^ to fix the matching at the beginning of the string, and right after newline.
buggyMultiline = buggyMultiline.replace(/^t/gim, "h");
console.log(1, buggyMultiline); // fix 'tey' => 'hey' and 'tangs' => 'hangs' but do not touch 'traa'.

// 2) Use $ to fix matching at the end of the text.
buggyMultiline = buggyMultiline.replace(/aa$/gim, "ee.");
console.log(2, buggyMultiline); // fix 'traa' => 'tree.'.

// 3) Use \b to match "i" at the start of a word.
buggyMultiline = buggyMultiline.replace(/\bi/gim, "t");
console.log(3, buggyMultiline); // fix 'ihe' => 'the' but do not touch 'light'.

// 4) Use \B to match "o" inside a word.
const fixedMultiline = buggyMultiline.replace(/\Bo/gim, "e");
console.log(4, fixedMultiline); // fix 'greon' => 'green' but do not touch 'on'.
```

<!-- fala: O texto em inglês tem erros em duas linhas. A primeira troca só altera a letra tê no início de cada linha. Tey vira hey e tangs vira hangs, sem alterar a palavra traa. Depois, o final com duas letras a é substituído por dois és seguidos de ponto, transformando traa em tree. No terceiro passo, o i no começo das palavras vira tê. Assim, ihe vira the, sem alterar light. Por fim, a letra ó dentro das palavras vira e. Greon vira green, enquanto on permanece como estava. -->

<a name="matching_the_beginning_of_input_using"></a>
### Como encontrar o início da entrada com `^`

Use `^` para verificar o início da entrada. Neste exemplo, encontramos os nomes de frutas que começam com “A” usando a regex `/^A/`. Para selecionar as frutas que satisfazem a condição, podemos usar o método [`filter`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter) com uma [arrow function](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions).

```js
const fruits = ["Apple", "Watermelon", "Orange", "Avocado", "Strawberry"];

// Select fruits that start with 'A'. Here '^' matches the beginning of input.

const fruitsStartsWithA = fruits.filter((fruit) => /^A/.test(fruit));
console.log(fruitsStartsWithA); // [ 'Apple', 'Avocado' ]
```

<!-- fala: Para cada fruta do array, a função testa se o nome começa com a letra a maiúscula. O método filter guarda as que passaram no teste. O resultado contém Apple e Avocado. -->

No segundo exemplo, `^` serve tanto para verificar o começo da entrada quanto para criar uma [classe de caracteres negada](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Character_classes).

```js
const fruits = ["Apple", "Watermelon", "Orange", "Avocado", "Strawberry"];

// Select fruits that do not start with 'A' using /^[^A]/.
// In this example, '^' has two meanings:
// 1) Matching the beginning of input
// 2) A negated or complemented character class: [^A]
// That is, it matches anything that is not enclosed in the square brackets.

const fruitsStartsWithNotA = fruits.filter((fruit) => /^[^A]/.test(fruit));

console.log(fruitsStartsWithNotA); // [ 'Watermelon', 'Orange', 'Strawberry' ]
```

<!-- fala: O primeiro acento circunflexo marca o início da entrada. O segundo, dentro dos colchetes, exclui a letra a maiúscula da classe de caracteres. A busca conserva os nomes que começam com outro caractere. O resultado contém Watermelon, Orange e Strawberry. -->

Veja mais exemplos na [referência de limites da entrada](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Input_boundary_assertion).

<a name="matching_a_word_boundary"></a>
### Como encontrar um limite de palavra

Neste exemplo, procuramos nomes de frutas cuja descrição contém uma palavra terminada em “en” ou “ed”.

```js
const fruitsWithDescription = ["Red apple", "Orange orange", "Green Avocado"];

// Select descriptions that contain a word ending in 'en' or 'ed'
const enEdSelection = fruitsWithDescription.filter((description) =>
  /(?:en|ed)\b/.test(description),
);

console.log(enEdSelection); // [ 'Red apple', 'Green Avocado' ]
```

<!-- fala: Um grupo sem captura oferece duas terminações possíveis, en e ed. O limite de palavra logo depois do grupo garante que sejam terminações de fato. O filtro devolve Red apple, por causa de Red, e Green Avocado, por causa de Green. -->

Veja mais exemplos na [referência de limite de palavra](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Word_boundary_assertion).

<a name="lookahead_assertion"></a>
### Lookahead

Neste exemplo, procuramos a palavra “First” apenas quando é seguida de “test”. A palavra “test” fica fora da correspondência.

```js
const regex = /First(?= test)/g;

console.log("First test".match(regex)); // [ 'First' ]
console.log("First peach".match(regex)); // null
console.log("This is a First test in a year.".match(regex)); // [ 'First' ]
console.log("This is a First peach in a month.".match(regex)); // null
```

<!-- fala: A regex procura First e verifica se em seguida há um espaço e a palavra test. O primeiro e o terceiro textos devolvem First. No segundo e no quarto, a palavra seguinte é peach. Nesses casos, a busca devolve null. -->

Veja mais exemplos na [referência de lookahead](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Lookahead_assertion).

<a name="basic_negative_lookahead_assertion"></a>
### Lookahead negativo básico

Por exemplo, `/\d+(?!\.)/` procura uma sequência de dígitos sem um ponto decimal em seguida. Em `"3.141"`, encontra `"141"`. Em `"12.34"`, encontra `"1"` porque o caractere seguinte é `"2"`.

```js
console.log(/\d+(?!\.)/g.exec("3.141")); // [ '141', index: 2, input: '3.141' ]
```

<!-- fala: A chamada de exec ignora o três, pois ele vem imediatamente antes do ponto. A sequência cento e quarenta e um começa no índice dois. O resultado traz os três dígitos encontrados, a posição e a entrada original. -->

Veja mais exemplos na [referência de lookahead](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Lookahead_assertion).

<a name="different_meaning_of_combination_usage_in_assertions_and_character_classes"></a>
### Os diferentes sentidos de `?!` em assertions e classes de caracteres

A combinação `?!` tem significados diferentes em assertions como `/x(?!y)/` e em [classes de caracteres](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Character_classes) como `[^?!]`.

```js
const orangeNotLemon =
  "Do you want to have an orange? Yes, I do not want to have a lemon!";

// Different meaning of '?!' combination usage in Assertions /x(?!y)/ and Ranges /[^?!]/
const selectNotLemonRegex = /[^?!]+have(?! a lemon)[^?!]+[?!]/gi;
console.log(orangeNotLemon.match(selectNotLemonRegex)); // [ 'Do you want to have an orange?' ]

const selectNotOrangeRegex = /[^?!]+have(?! an orange)[^?!]+[?!]/gi;
console.log(orangeNotLemon.match(selectNotOrangeRegex)); // [ ' Yes, I do not want to have a lemon!' ]
```

<!-- fala: O texto contém uma pergunta sobre uma laranja e uma resposta sobre um limão. Na classe negada, os dois sinais de pontuação ficam excluídos. Na classe final, qualquer um dos dois serve para terminar a frase. Já dentro dos parênteses, os sinais formam um lookahead negativo. A primeira expressão exclui have seguido de a lemon e conserva a pergunta sobre a laranja. A segunda exclui have seguido de an orange e conserva a resposta sobre o limão, inclusive o espaço inicial. -->

<a name="lookbehind_assertion"></a>
### Lookbehind

Neste exemplo, substituímos “orange” por “apple” somente quando a palavra “ripe” aparece logo antes.

```js
const oranges = ["ripe orange A", "green orange B", "ripe orange C"];

const newFruits = oranges.map((fruit) =>
  fruit.replace(/(?<=ripe )orange/, "apple"),
);
console.log(newFruits); // ['ripe apple A', 'green orange B', 'ripe apple C']
```

<!-- fala: O método map percorre três descrições e replace troca orange por apple se antes houver ripe e um espaço. Com isso, as frutas a e cê viram maçãs maduras e a fruta bê continua sendo uma laranja verde. -->

Veja mais exemplos na [referência de lookbehind](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Lookbehind_assertion).

<a name="see_also"></a>
## Veja também

- [Guia de expressões regulares](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)
- [Guia de classes de caracteres](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Character_classes)
- [Guia de quantificadores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Quantifiers)
- [Guia de grupos e backreferences](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Groups_and_backreferences)
- [`RegExp`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp)
- [Referência de expressões regulares](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions)
- [Limites de entrada `^` e `$`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Input_boundary_assertion)
- [Lookahead `(?=...)` e `(?!...)`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Lookahead_assertion)
- [Lookbehind `(?<=...)` e `(?<!...)`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Lookbehind_assertion)
- [Limites de palavra `\b` e `\B`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Word_boundary_assertion)
