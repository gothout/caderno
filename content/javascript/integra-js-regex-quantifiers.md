Os quantificadores indicam quantos caracteres ou expressões o padrão deve encontrar.

**Demonstração em JavaScript dos quantificadores de RegExp**

```js
const ghostSpeak = "booh boooooooh";
const regexpSpooky = /bo{3,}h/;
console.log(ghostSpeak.match(regexpSpooky));
// Expected output: Array ["boooooooh"]

const modifiedQuote = "[He] ha[s] to go read this novel [Alice in Wonderland].";
const regexpModifications = /\[.*?\]/g;
console.log(modifiedQuote.match(regexpModifications));
// Expected output: Array ["[He]", "[s]", "[Alice in Wonderland]"]

const regexpTooGreedy = /\[.*\]/g;
console.log(modifiedQuote.match(regexpTooGreedy));
// Expected output: Array ["[He] ha[s] to go read this novel [Alice in Wonderland]"]
```

<!-- fala: A primeira busca exige pelo menos três letras ó entre o bê e o agá. Só a segunda palavra satisfaz a condição. Depois, procuramos trechos entre colchetes em uma frase sobre Alice no País das Maravilhas. Com a repetição mínima, a busca encontra separadamente He, a letra ésse e o título do livro, todos com os colchetes. Com a repetição máxima, o resultado começa no primeiro colchete e vai até o último, incluindo o texto entre eles. -->

<a name="types"></a>
## Tipos

> [!NOTE]
> Nas descrições abaixo, um *item* pode ser um único caractere, uma [classe de caracteres](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Character_classes), um [grupo ou uma backreference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Groups_and_backreferences).

| Caracteres | Significado |
| --- | --- |
| `x*` | Aceita o item anterior, “x”, zero ou mais vezes. Por exemplo, `/bo*/` encontra “boooo” em “A ghost booooed” e “b” em “A bird warbled”. Em “A goat grunted”, não encontra nada. |
| `x+` | Exige uma ou mais ocorrências do item anterior, “x”. Equivale a `{1,}`. Por exemplo, `/a+/` encontra o “a” de “candy” e todos os “a” de “caaaaaaandy”. |
| `x?` | Aceita zero ou uma ocorrência do item anterior, “x”. Por exemplo, `/e?le?/` encontra “el” em “angel” e “le” em “angle.”. Quando aparece logo depois de um quantificador como `*`, `+`, `?` ou `{}`, o ponto de interrogação torna o quantificador *non-greedy*. Assim, ele procura o número mínimo de ocorrências, enquanto o comportamento padrão, *greedy*, procura o máximo possível. |
| `x{n}` | Com “n” inteiro não negativo, exige exatamente “n” ocorrências do item anterior, “x”. Por exemplo, `/a{2}/` não encontra o “a” de “candy”, encontra os dois “a” de “caandy” e os dois primeiros de “caaandy”. |
| `x{n,}` | Com “n” inteiro não negativo, exige pelo menos “n” ocorrências do item anterior, “x”. Por exemplo, `/a{2,}/` não encontra o “a” de “candy”, mas encontra todos os “a” de “caandy” e de “caaaaaaandy”. |
| `x{n,m}` | Com “n” e “m” inteiros não negativos e `m >= n`, aceita de “n” a “m” ocorrências do item anterior, “x”. Por exemplo, `/a{1,3}/` não encontra nada em “cndy”. Encontra o “a” de “candy”, os dois “a” de “caandy” e os três primeiros “a” de “caaaaaaandy”. Observe que, no último caso, o trecho encontrado é “aaa”, embora a string original tenha mais letras “a”. |
| `x*?`, `x+?`, `x??`, `x{n}?`, `x{n,}?`, `x{n,m}?` | Por padrão, quantificadores como `*` e `+` são *greedy*. Tentam encontrar o maior número possível de ocorrências. Acrescentar `?` ao quantificador torna o comportamento *non-greedy*. A busca para assim que encontra o mínimo necessário. Na string `"some <foo> <bar> new </bar> </foo> thing"`, por exemplo, `/<.*>/` encontra `"<foo> <bar> new </bar> </foo>"`. Já `/<.*?>/` encontra `"<foo>"`. **Observação.** A sintaxe permite acrescentar `?` depois de `{n}`, mas isso não tem efeito prático. Como `{n}` sempre exige exatamente n ocorrências, `x{n}?` se comporta como `x{n}`. |

<a name="examples"></a>
## Exemplos

<a name="repeated_pattern"></a>
### Padrão repetido

Neste exemplo, `\w+` encontra um ou mais caracteres de palavra. Depois, `a+` encontra uma ou mais letras “a”. Por fim, `\b` exige um limite de palavra.

```js
const wordEndingWithAs = /\w+a+\b/;
const delicateMessage = "This is Spartaaaaaaa";

console.table(delicateMessage.match(wordEndingWithAs)); // [ "Spartaaaaaaa" ]
```

<!-- fala: No texto This is Spartaaaaaaa, a expressão encontra a última palavra, Sparta com uma sequência de letras a no final. O sinal de mais exige que pelo menos um a apareça antes do fim da palavra. -->

<a name="counting_characters"></a>
### Contagem de caracteres

Neste exemplo, procuramos palavras de uma única letra, palavras com duas a seis letras e palavras com treze letras ou mais.

```js
const singleLetterWord = /\b\w\b/g;
const notSoLongWord = /\b\w{2,6}\b/g;
const longWord = /\b\w{13,}\b/g;

const sentence = "Why do I have to learn multiplication table?";

console.table(sentence.match(singleLetterWord)); // ["I"]
console.table(sentence.match(notSoLongWord)); // [ "Why", "do", "have", "to", "learn", "table" ]
console.table(sentence.match(longWord)); // ["multiplication"]
```

<!-- fala: As três expressões procuram palavras inteiras entre dois limites de palavra. Na pergunta em inglês sobre aprender a tabuada, só a letra i maiúscula forma uma palavra de um caractere. Com duas a seis letras, aparecem Why, do, have, to, learn e table. A palavra multiplication tem pelo menos treze letras e entra no último resultado. -->

<a name="optional_character"></a>
### Caractere opcional

Neste exemplo, procuramos palavras terminadas em “our” ou “or”.

```js
const britishText = "He asked his neighbour a favour.";
const americanText = "He asked his neighbor a favor.";

const regexpEnding = /\b\w*ou?r\b/g;
// \b  Start at a word boundary
// \w* match zero or more word characters,
// o   followed by an "o",
// u?  optionally followed by a "u"
// r   followed by an "r"
// \b  at the end of the word

console.table(britishText.match(regexpEnding));
// ["neighbour", "favour"]

console.table(americanText.match(regexpEnding));
// ["neighbor", "favor"]
```

<!-- fala: O padrão começa no limite de uma palavra, permite qualquer quantidade de caracteres de palavra e termina com ó, um u opcional e erre. No texto britânico, encontra neighbour e favour. No americano, encontra neighbor e favor, com as mesmas terminações sem o u. -->

<a name="greedy_versus_non-greedy"></a>
### Greedy e non-greedy

Neste exemplo, `[\w ]+` e `[\w ]+?` encontram um ou mais caracteres de palavra ou espaços. A primeira expressão é *greedy* e a segunda é *non-greedy*. Observe como a segunda para assim que atende à condição mínima.

```js
const text = "I must be getting somewhere near the center of the earth.";
const greedyRegexp = /[\w ]+/;

console.log(text.match(greedyRegexp)[0]);
// "I must be getting somewhere near the center of the earth"
// almost all of the text matches (leaves out the dot character)

const nonGreedyRegexp = /[\w ]+?/; // Notice the question mark
console.log(text.match(nonGreedyRegexp)[0]);
// "I"
// The match is the smallest one possible
```

<!-- fala: A frase em inglês termina com um ponto. A versão greedy seleciona todas as palavras e os espaços até chegar ao ponto, que fica de fora. Ao acrescentar o ponto de interrogação depois do sinal de mais, a primeira letra, i maiúscula, já basta e a busca termina ali. -->

<a name="see_also"></a>
## Veja também

- [Guia de expressões regulares](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)
- [Guia de classes de caracteres](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Character_classes)
- [Guia de assertions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Assertions)
- [Guia de grupos e backreferences](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Groups_and_backreferences)
- [`RegExp`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp)
- [Referência de expressões regulares](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions)
- [Quantificadores `*`, `+`, `?`, `{n}`, `{n,}` e `{n,m}`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Quantifier)
