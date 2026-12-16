As classes de caracteres permitem distinguir tipos diferentes de caracteres. Você pode, por exemplo, separar letras de dígitos.

**Demonstração em JavaScript de classes de caracteres com RegExp**

```js
const chessStory = "He played the King in a8 and she moved her Queen in c2.";
const regexpCoordinates = /\w\d/g;
console.log(chessStory.match(regexpCoordinates));
// Expected output: Array ["a8", "c2"]

const moods = "happy 🙂, confused 😕, sad 😢";
const regexpEmoticons = /[\u{1F600}-\u{1F64F}]/gu;
console.log(moods.match(regexpEmoticons));
// Expected output: Array ["🙂", "😕", "😢"]
```

<!-- fala: No relato da partida de xadrez, procuramos um caractere de palavra seguido de um dígito. O resultado traz duas casas do tabuleiro, a oito e cê dois. Já na lista de emoções, a classe usa um intervalo de pontos de código Unicode. A busca global devolve três carinhas, uma feliz, uma confusa e uma triste. -->

<a name="types"></a>
## Tipos

| Caracteres | Significado |
| --- | --- |
| `[xyz]`, `[a-c]` | Uma [classe de caracteres](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_class) aceita qualquer **um** dos caracteres entre os colchetes. O hífen permite indicar um intervalo. Se vier na primeira ou na última posição entre os colchetes, ele passa a fazer parte da classe como um hífen literal, um caractere comum. Por exemplo, `[abcd]` e `[a-d]` são equivalentes. Ambos encontram o “b” de “brisket” e o “c” de “chop”. Tanto `[abcd-]` quanto `[-abcd]` encontram o “b” de “brisket”, o “c” de “chop” e o “-” (hífen) de “non-profit”. Da mesma forma, `[\w-]` equivale a `[A-Za-z0-9_-]`. Os dois padrões encontram o “b” de “brisket”, o “c” de “chop” e o “n” de “non-profit”. A flag [`unicodeSets`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/unicodeSets) (`v`) habilita recursos adicionais. Saiba mais na referência sobre [classes de caracteres](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_class). |
| `[^xyz]`, `[^a-c]` | Uma [classe de caracteres negada](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_class) aceita qualquer caractere que esteja fora do conjunto entre os colchetes. O hífen permite indicar um intervalo. Se vier imediatamente depois de `^` ou na última posição entre os colchetes, passa a fazer parte da classe como um hífen literal, um caractere comum. Por exemplo, `[^abc]` e `[^a-c]` são equivalentes. A primeira correspondência dos dois padrões é o “o” de “bacon” e o “h” de “chop”. **Observação.** O caractere `^` também pode indicar o [início da entrada](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Assertions). |
| `.` | O [curinga](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Wildcard) aceita qualquer caractere individual, exceto os terminadores de linha `\n`, `\r`, `\u2028` e `\u2029`. Por exemplo, em “yes make my day”, o padrão `/.y/` encontra “my” e “ay”. O “yes” fica de fora porque não há caractere antes do “y”. Com a flag [`dotAll`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/dotAll) (`s`), o curinga também aceita terminadores de linha. Dentro de uma classe de caracteres, o ponto perde o significado especial e representa um ponto literal. |
| `\d` | O [escape para dígitos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_class_escape) aceita qualquer dígito ASCII. Equivale a `[0-9]`. Por exemplo, `/\d/` e `/[0-9]/` encontram o “2” de “B2 is the suite number”. |
| `\D` | O [escape para caracteres que não são dígitos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_class_escape) aceita qualquer caractere que não seja um dígito ASCII. Equivale a `[^0-9]`. Por exemplo, `/\D/` e `/[^0-9]/` encontram o “B” de “B2 is the suite number”. |
| `\w` | O [escape para caracteres de palavra](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_class_escape) aceita qualquer letra ASCII, dígito ASCII ou sublinhado. Quando a busca ignora maiúsculas e minúsculas no modo com reconhecimento de Unicode, também entram os caracteres que se convertem em uma dessas letras por *case folding*. A forma equivalente é `[A-Za-z0-9_]`. Por exemplo, `/\w/` encontra o “a” de “apple”, o “5” de “$5.28”, o “3” de “3D” e o “m” de “Émanuel”. |
| `\W` | O [escape para caracteres fora da categoria de palavra](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_class_escape) aceita qualquer caractere que `\w` não aceite. Equivale a `[^A-Za-z0-9_]`. Por exemplo, `/\W/` e `/[^A-Za-z0-9_]/` encontram o “%” de “50%” e o “É” de “Émanuel”. |
| `\s` | O [escape para espaços em branco](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_class_escape) aceita um caractere de espaço em branco, como espaço, tabulação, avanço de página, avanço de linha e outros espaços Unicode. Equivale a `[\f\n\r\t\v\u0020\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]`. Por exemplo, `/\s\w*/` encontra “ bar” em “foo bar”, incluindo o espaço inicial. |
| `\S` | O [escape para caracteres que não são espaços em branco](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_class_escape) aceita um único caractere que não seja um espaço em branco. Equivale a `[^\f\n\r\t\v\u0020\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]`. Por exemplo, `/\S\w*/` encontra “foo” em “foo bar”. |
| `\t` | Corresponde a uma tabulação horizontal. |
| `\r` | Corresponde a um retorno de carro. |
| `\n` | Corresponde a um avanço de linha. |
| `\v` | Corresponde a uma tabulação vertical. |
| `\f` | Corresponde a um avanço de página. |
| `[\b]` | Corresponde ao caractere de retrocesso, ou *backspace*. Se você procura a assertion de limite de palavra (`\b`), consulte [assertions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Assertions). |
| `\0` | Corresponde ao caractere NUL. Não coloque outro dígito em seguida. |
| `\cX` | Corresponde a um caractere de controle em [notação com circunflexo](https://en.wikipedia.org/wiki/Caret_notation), em que “X” é uma letra de A a Z ou de a a z. Os pontos de código correspondentes vão de U+0001 a U+001A. Por exemplo, `/\cM\cJ/` encontra `"\r\n"`. |
| `\xhh` | O [escape hexadecimal](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_escape) corresponde ao caractere de código `hh`, representado por dois dígitos hexadecimais. |
| `\uHHHH` | O [escape Unicode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_escape) corresponde à unidade de código UTF-16 com o valor `HHHH`, representado por quatro dígitos hexadecimais. |
| `\u{H…H}` | O [escape de ponto de código Unicode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_escape) corresponde ao caractere com valor Unicode `U+H…H`, representado por um ou mais dígitos hexadecimais até o valor máximo `0x10FFFF`. Só vale no [modo com reconhecimento de Unicode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/unicode#unicode-aware_mode). |
| `\p{UnicodeProperty}`, `\P{UnicodeProperty}` | O [escape de classe de caracteres Unicode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Unicode_character_class_escape) identifica um caractere pelas propriedades Unicode, como ser um emoji ou pertencer ao sistema de escrita katakana. Com a flag `v`, `\p` também pode identificar uma sequência finita de caracteres por meio de uma propriedade Unicode de strings. Só vale no [modo com reconhecimento de Unicode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/unicode#unicode-aware_mode). |
| `\` | A barra invertida indica que o próximo caractere deve receber um tratamento especial, chamado *escape*. Há dois casos. Se o caractere costuma ser literal, a barra o torna especial. Por exemplo, `/b/` encontra a letra “b”. Com a barra antes de “b”, o padrão `/\b/` passa a indicar um limite de palavra. Se o caractere costuma ser especial, a barra o torna literal. Por exemplo, “*” indica zero ou mais ocorrências do caractere anterior. Assim, `/a*/` encontra zero ou mais letras “a”. Para procurar o próprio asterisco, coloque uma barra invertida antes dele. O padrão `/a\*/` encontra “a*”. **Observação.** Para procurar uma barra invertida literal, use a própria barra como escape. Em outras palavras, para encontrar `\`, use `/\\/`. |
| `x\|y` | Uma [disjunção](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Disjunction) aceita “x” ou “y”. Cada parte separada por uma barra vertical (`\|`) se chama *alternativa*. Por exemplo, `/green\|red/` encontra “green” em “green apple” e “red” em “red apple”. **Observação.** A disjunção também expressa um conjunto de opções, mas é diferente de uma classe de caracteres. Disjunções não são átomos. Para incluir uma disjunção em um padrão maior, use um [grupo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Groups_and_backreferences). Na prática, `[abc]` equivale a `(?:a\|b\|c)`. |

<a name="examples"></a>
## Exemplos

<a name="looking_for_a_series_of_digits"></a>
### Como encontrar uma sequência de dígitos

Neste exemplo, procuramos uma sequência de quatro dígitos com `\d{4}`. O trecho `\b` indica um [limite de palavra](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Assertions). Assim, a correspondência não pode começar nem terminar no meio de uma sequência de números.

```js
const randomData = "015 354 8787 687351 3512 8735";
const regexpFourDigits = /\b\d{4}\b/g;

console.table(randomData.match(regexpFourDigits));
// ['8787', '3512', '8735']
```

<!-- fala: Repare na sequência de seis dígitos bem no meio da string. Embora seja possível tirar quatro dígitos dali, o limite de palavra em cada ponta impede esse recorte. Sobram três sequências completas. Oito sete oito sete, três cinco um dois e oito sete três cinco. -->

Veja outros exemplos na referência sobre [escapes de classes de caracteres](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_class_escape).

<a name="looking_for_a_word_from_the_latin_alphabet_starting_with_a"></a>
### Como encontrar uma palavra do alfabeto latino que comece com A

Neste exemplo, procuramos uma palavra que comece com a letra A. O `\b` indica um [limite de palavra](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Assertions) para que a busca não comece no meio de uma palavra. O padrão `[aA]` aceita a letra “a” ou “A”. A sequência `\w*` aceita zero ou mais caracteres de palavra, ou seja, letras ASCII, dígitos ou sublinhados. Por causa do [quantificador](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Quantifiers) `*`, o padrão também aceita “a” ou “A” sozinhos. Como a busca já continua até esgotar os caracteres de palavra, podemos dispensar o limite `\b` no fim.

```js
const aliceExcerpt =
  "I'm sure I'm not Ada,' she said, 'for her hair goes in such long ringlets, and mine doesn't go in ringlets at all.";
const regexpWordStartingWithA = /\b[aA]\w*/g;

console.table(aliceExcerpt.match(regexpWordStartingWithA));
// ['Ada', 'and', 'at', 'all']
```

<!-- fala: No trecho de Alice, o padrão encontra o nome Ada e as palavras inglesas and, at e all. A letra a no meio de hair fica de fora porque a busca precisa começar no limite de uma palavra. -->

Veja outros exemplos na referência sobre [escapes de classes de caracteres](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_class_escape).

<a name="looking_for_a_word_from_unicode_characters"></a>
### Como encontrar uma palavra com caracteres Unicode

Em vez de nos limitarmos ao alfabeto latino, podemos usar um intervalo de caracteres Unicode para identificar uma palavra. Isso permite trabalhar com textos em outros idiomas, como russo ou árabe. O Plano Multilíngue Básico do Unicode, chamado de *Basic Multilingual Plane* ou BMP, reúne a maior parte dos caracteres usados no mundo. Classes e intervalos permitem encontrar palavras escritas com esses caracteres.

```js
const nonEnglishText = "Приключения Алисы в Стране чудес";
const regexpBMPWord = /([\u0000-\u0019\u0021-\uFFFF])+/gu;
// BMP goes through U+0000 to U+FFFF but space is U+0020

console.table(nonEnglishText.match(regexpBMPWord));
// ["Приключения", "Алисы", "в", "Стране", "чудес"]
```

<!-- fala: Neste caso, o título de Alice no País das Maravilhas está em russo. Os dois intervalos cobrem as letras cirílicas do título e deixam o espaço comum de fora. O sinal de mais mantém os caracteres seguidos no mesmo resultado. O console mostra as cinco palavras separadas. -->

Veja mais exemplos na referência sobre [escapes de classes de caracteres Unicode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Unicode_character_class_escape).

<a name="counting_vowels"></a>
### Como contar vogais

Neste exemplo, contamos quantas vogais há em um texto, considerando as letras A, E, I, O, U e Y. A flag `g` encontra todas as ocorrências do padrão no texto. A flag `i` faz a busca ignorar a diferença entre maiúsculas e minúsculas, de modo que as vogais nas duas formas entram na contagem.

```js
const aliceExcerpt =
  "There was a long silence after this, and Alice could only hear whispers now and then.";
const regexpVowels = /[aeiouy]/gi;

console.log("Number of vowels:", aliceExcerpt.match(regexpVowels).length);
// Number of vowels: 26
```

<!-- fala: Cada letra que pertence à classe ocupa uma posição no array de resultados. Ao consultar o tamanho desse array, encontramos vinte e seis vogais na frase em inglês sobre Alice. -->

<a name="see_also"></a>
## Veja também

- Guia de [expressões regulares](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)
- Guia de [assertions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Assertions)
- Guia de [quantificadores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Quantifiers)
- Guia de [grupos e backreferences](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Groups_and_backreferences)
- [`RegExp`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp)
- Referência de [expressões regulares](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions)
- [Classes de caracteres `[...]` e `[^...]`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_class)
- [Escapes de classes de caracteres `\d`, `\D`, `\w`, `\W`, `\s` e `\S`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_class_escape)
- [Escapes de caracteres `\n` e `\u{...}`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_escape)
- [Disjunção `|`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Disjunction)
- [Escapes de classes de caracteres Unicode `\p{...}` e `\P{...}`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Unicode_character_class_escape)
- [Curinga `.`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Wildcard)
