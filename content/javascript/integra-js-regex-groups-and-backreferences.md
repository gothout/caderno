Grupos permitem tratar vários padrões como uma unidade. Quando você usa uma expressão regular para procurar um padrão em uma string, os grupos de captura trazem informações adicionais sobre os trechos encontrados dentro da correspondência. As *backreferences* fazem referência a um grupo já capturado na mesma expressão regular.

**Demonstração em JavaScript de grupos e backreferences com RegExp**

```js
// Groups
const imageDescription = "This image has a resolution of 1440×900 pixels.";
const regexpSize = /(\d+)×(\d+)/;
const match = imageDescription.match(regexpSize);
console.log(`Width: ${match[1]} / Height: ${match[2]}.`);
// Expected output: "Width: 1440 / Height: 900."

// Backreferences
const findDuplicates = "foo foo bar";
const regex = /\b(\w+)\s+\1\b/g;
console.log(findDuplicates.match(regex));
// Expected output: Array ["foo foo"]
```

<!-- fala: O primeiro padrão captura duas sequências de dígitos separadas pelo sinal de multiplicação. O primeiro grupo guarda a largura, mil quatrocentos e quarenta. O segundo guarda a altura, novecentos. Depois, outra expressão captura uma palavra, encontra um ou mais espaços e usa a primeira captura para exigir a repetição da mesma palavra. Em foo foo bar, a busca encontra foo foo. -->

<a name="types"></a>
## Tipos

| Caracteres | Significado |
| --- | --- |
| `(x)` | Um [grupo de captura](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Capturing_group) encontra **x** e guarda a correspondência. Por exemplo, `/(foo)/` encontra e guarda “foo” em “foo bar”. Uma expressão regular pode ter vários grupos de captura. Em geral, o resultado traz as capturas em um array, na ordem em que aparecem os parênteses de abertura dos grupos. Essa ordem é importante quando há grupos aninhados. Você acessa as capturas pelos índices do resultado (`[1]` até `[n]`) ou pelas propriedades predefinidas do objeto `RegExp` (`$1` até `$9`). Capturar grupos tem um custo de desempenho. Quando não precisar recuperar o trecho encontrado, prefira os parênteses sem captura explicados a seguir. Com a flag global `/.../g`, [`String.prototype.match()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/match) não devolve os grupos. Você ainda pode usar [`String.prototype.matchAll()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/matchAll) para obter todas as correspondências com as capturas. |
| `(?<Name>x)` | Um [grupo de captura nomeado](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Named_capturing_group) encontra “x” e guarda o trecho na propriedade `groups` do resultado, com o nome especificado em `<Name>`. Os sinais `<` e `>` ao redor do nome são obrigatórios. Para extrair o código de área de um telefone dos Estados Unidos, por exemplo, podemos usar `/\((?<area>\d\d\d)\)/`. O número encontrado fica disponível em `matches.groups.area`. |
| `(?:x)` | Um [grupo sem captura](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Non-capturing_group) encontra “x” sem guardar a correspondência. O trecho não pode ser recuperado pelos elementos do array de resultado (`[1]` até `[n]`) nem pelas propriedades predefinidas de `RegExp` (`$1` até `$9`). |
| `(?flags:x)`, `(?flags-flags:x)` | Um [modificador](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Modifier) ativa ou desativa as flags especificadas apenas no padrão que está entre os parênteses. Só as flags `i`, `m` e `s` podem aparecer em um modificador. |
| `\n` | Em uma [backreference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Backreference), “n” é um inteiro positivo. A referência procura o mesmo trecho que o enésimo grupo de captura da expressão regular encontrou. Conte os parênteses de abertura dos grupos de captura. Por exemplo, `/apple(,)\sorange\1/` encontra “apple, orange,” em “apple, orange, cherry, peach”. |
| `\k<Name>` | Uma [backreference nomeada](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Named_backreference) faz referência ao último trecho encontrado pelo **grupo de captura nomeado** indicado em `<Name>`. Por exemplo, `/(?<title>\w+), yes \k<title>/` encontra “Sir, yes Sir” em “Do you copy? Sir, yes Sir!”. **Observação.** Escreva `\k` literalmente para indicar o início de uma referência a um grupo de captura nomeado. |

<a name="examples"></a>
## Exemplos

<a name="using_groups"></a>
### Como usar grupos

Neste exemplo, procuramos duas palavras em um formato estruturado e usamos grupos de captura para guardá-las. O padrão `\w+` encontra um ou mais caracteres de palavra. Os parênteses `()` criam o grupo de captura. A flag `g` permite encontrar todas as ocorrências.

```js
const personList = `First_Name: John, Last_Name: Doe
First_Name: Jane, Last_Name: Smith`;

const regexpNames = /First_Name: (\w+), Last_Name: (\w+)/g;
for (const match of personList.matchAll(regexpNames)) {
  console.log(`Hello ${match[1]} ${match[2]}`);
}
```

<!-- fala: A lista tem uma linha para John Doe e outra para Jane Smith. O padrão captura o primeiro nome e o sobrenome depois de seus respectivos rótulos. O laço percorre os resultados de matchAll e usa os índices um e dois para escrever Hello John Doe e Hello Jane Smith. -->

Veja outros exemplos na [referência de grupos de captura](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Capturing_group).

<a name="using_named_groups"></a>
### Como usar grupos nomeados

O exemplo repete o anterior, mas desta vez usamos grupos de captura nomeados para guardar as palavras encontradas. Assim, podemos acessar as palavras pelo significado de cada uma.

```js
const personList = `First_Name: John, Last_Name: Doe
First_Name: Jane, Last_Name: Smith`;

const regexpNames =
  /First_Name: (?<firstName>\w+), Last_Name: (?<lastName>\w+)/g;
for (const match of personList.matchAll(regexpNames)) {
  console.log(`Hello ${match.groups.firstName} ${match.groups.lastName}`);
}
```

<!-- fala: Os grupos recebem os nomes firstName e lastName. O laço acessa esses nomes na propriedade groups de cada resultado. As duas saudações continuam iguais às do exemplo anterior. -->

Veja outros exemplos na [referência de grupos de captura nomeados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Named_capturing_group).

<a name="using_groups_and_back_references"></a>
### Como usar grupos e backreferences

Primeiro, `['"]` procura uma aspa simples ou dupla e o grupo guarda esse caractere. Depois, `.*?` procura uma quantidade qualquer de caracteres. A parte `*?` é um [quantificador non-greedy](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Quantifiers). A busca continua até encontrar a mesma aspa guardada anteriormente, com `\1`. Essa backreference aponta para o primeiro grupo de captura e, por isso, exige o mesmo tipo de aspa. O resultado são duas strings, `"'"` e `'"'`.

```js
const quote = `Single quote "'" and double quote '"'`;
const regexpQuotes = /(['"]).*?\1/g;
for (const match of quote.matchAll(regexpQuotes)) {
  console.log(match[0]);
}
```

<!-- fala: O laço percorre todas as correspondências e imprime o trecho inteiro no índice zero. Primeiro aparece uma aspa simples entre aspas duplas. Depois, uma aspa dupla entre aspas simples. A referência ao primeiro grupo garante que o delimitador de fechamento seja igual ao de abertura. -->

Veja outros exemplos na [referência de backreferences](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Backreference).

<a name="using_groups_and_match_indices"></a>
### Como usar grupos e índices das correspondências

Com a flag `d`, o resultado inclui os índices de cada grupo de captura. Isso é especialmente útil para relacionar os grupos ao texto original, por exemplo, ao exibir diagnósticos do compilador.

```js
const code = `function add(x, y) {
  return x + y;
}`;
const functionRegexp =
  /(function\s+)(?<name>[$_\p{ID_Start}][$\p{ID_Continue}]*)/du;
const match = functionRegexp.exec(code);
const lines = code.split("\n");
lines.splice(
  1,
  0,
  " ".repeat(match.indices[1][1] - match.indices[1][0]) +
    "^".repeat(match.indices.groups.name[1] - match.indices.groups.name[0]),
);
console.log(lines.join("\n"));
// function add(x, y) {
//          ^^^
//   return x + y;
// }
```

<!-- fala: O texto contém uma função chamada add. A expressão captura a palavra function com os espaços seguintes e guarda o identificador em um grupo chamado name. A flag dê fornece os índices. A flag u permite usar as propriedades de Unicode para identificar o início e a continuação do nome. O programa separa o código em linhas e insere uma linha com espaços e três acentos circunflexos exatamente embaixo de add. A quantidade de espaços vem do comprimento do primeiro grupo. A quantidade de acentos vem do comprimento do nome. -->

<a name="see_also"></a>
## Veja também

- [Guia de expressões regulares](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)
- [Guia de classes de caracteres](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Character_classes)
- [Guia de assertions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Assertions)
- [Guia de quantificadores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Quantifiers)
- [`RegExp`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp)
- [Referência de expressões regulares](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions)
- [Backreferences `\1` e `\2`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Backreference)
- [Grupo de captura `(...)`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Capturing_group)
- [Backreference nomeada `\k<name>`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Named_backreference)
- [Grupo de captura nomeado `(?<name>...)`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Named_capturing_group)
- [Grupo sem captura `(?:...)`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Non-capturing_group)
