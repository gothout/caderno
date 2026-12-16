[Anterior · Como representar datas e horários](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Representing_dates_times) · [Próximo · Coleções indexadas](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections)

Expressões regulares são padrões usados para encontrar combinações de caracteres em strings. Em JavaScript, expressões regulares também são objetos. Você pode usar esses padrões com os métodos [`exec()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/exec) e [`test()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/test) de [`RegExp`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp) e com os métodos [`match()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/match), [`matchAll()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/matchAll), [`replace()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replace), [`replaceAll()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replaceAll), [`search()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/search) e [`split()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/split) de [`String`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String).

Este capítulo apresenta as expressões regulares de JavaScript e dá uma visão geral de cada elemento da sintaxe. Para entender em detalhes o significado de cada elemento, consulte a [referência de expressões regulares](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions).

<a name="creating_a_regular_expression"></a>
## Como criar uma expressão regular

Você pode construir uma expressão regular de duas maneiras.

- A primeira é usar um literal de expressão regular, ou seja, escrever o padrão entre barras.

  ```js
  const re = /ab+c/;
  ```

  <!-- fala: A constante erre e recebe um padrão entre barras. Ele procura a letra a, seguida de uma ou mais letras bê e depois de uma letra cê. -->

  A sintaxe do literal é verificada durante a análise do script. Quando a expressão regular permanece constante, essa forma é mais curta e permite análise estática.

- A segunda é chamar a função construtora do objeto [`RegExp`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp).

  ```js
  const re = new RegExp("ab+c");
  ```

  <!-- fala: A palavra new cria uma instância de RegExp a partir da string que contém a, bê, o sinal de mais e cê. Ela procura exatamente a mesma sequência do exemplo anterior. -->

  O construtor verifica o padrão quando é chamado. Use essa forma quando parte do padrão depende de uma fonte externa, como uma informação digitada pelo usuário, e por isso você não consegue escrever o padrão inteiro diretamente no código-fonte.

<a name="writing_a_regular_expression_pattern"></a>
## Como escrever o padrão de uma expressão regular

Um padrão pode conter apenas caracteres simples, como `/abc/`, ou combinar caracteres simples e especiais, como `/ab*c/` e `/Chapter (\d+)\.\d*/`.

<a name="using_simple_patterns"></a>
### Como usar padrões simples

Um padrão simples contém os caracteres que você quer encontrar exatamente como foram escritos. Por exemplo, `/abc/` só encontra uma combinação de caracteres se a sequência exata `"abc"` aparecer na string, com as três letras juntas e nessa ordem.

A busca teria sucesso nas strings `"Hi, do you know your abc's?"` e `"The latest airplane designs evolved from slabcraft."`. Nos dois casos, o trecho encontrado é `"abc"`. A string `"Grab crab"` contém o trecho `"ab c"`, com um espaço. Como a sequência exata `"abc"` não aparece, a busca falha.

> [!NOTE]
> Na maioria das vezes, você pode trocar o código que usa uma regex simples por métodos de string como [`String.prototype.includes()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/includes) ou [`String.prototype.startsWith()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/startsWith). Esses métodos recebem strings diretamente. Assim, você não precisa se preocupar com o [escape](#escaping) de caracteres especiais.

<a name="using_special_characters"></a>
### Como usar caracteres especiais

Se a busca exige algo além de uma correspondência direta, como encontrar uma ou mais letras b ou procurar espaços em branco, você pode incluir caracteres especiais no padrão.

Por exemplo, para encontrar *um único `"a"` seguido de zero ou mais letras `"b"` e, em seguida, de um `"c"`*, use `/ab*c/`. O asterisco `*` depois de `"b"` significa “zero ou mais ocorrências do item anterior”. Na string `"cbbabbbbcdebc"`, esse padrão encontra `"abbbbc"`.

As páginas a seguir listam os caracteres especiais de cada categoria, com descrições e exemplos.

- O guia de [assertions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Assertions) apresenta limites que indicam o início e o fim da entrada, de linhas e de palavras. Também cobre as verificações *lookahead* e *lookbehind*, que examinam o texto ao redor da posição atual.
- O guia de [classes de caracteres](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Character_classes) mostra como distinguir tipos de caracteres, por exemplo, letras e dígitos.
- O guia de [grupos e backreferences](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Groups_and_backreferences) explica como reunir vários padrões em uma unidade. Os grupos de captura dão informações adicionais sobre os trechos encontrados dentro de uma correspondência. As backreferences fazem referência a um grupo já capturado na mesma expressão regular.
- O guia de [quantificadores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Quantifiers) mostra como indicar quantos caracteres ou expressões a busca deve encontrar.

A tabela reúne a sintaxe de cada guia.

**Caracteres especiais em expressões regulares**

| Caracteres ou construções | Artigo correspondente |
| --- | --- |
| `[xyz]`, `[^xyz]`, `.`, `\d`, `\D`, `\w`, `\W`, `\s`, `\S`, `\t`, `\r`, `\n`, `\v`, `\f`, `[\b]`, `\0`, `\cX`, `\xHH`, `\uHHHH`, `\u{H…H}`, `x\|y` | [Classes de caracteres](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Character_classes) |
| `^`, `$`, `\b`, `\B`, `x(?=y)`, `x(?!y)`, `(?<=y)x`, `(?<!y)x` | [Assertions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Assertions) |
| `(x)`, `(?<Name>x)`, `(?:x)`, `\n`, `\k<Name>` | [Grupos e backreferences](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Groups_and_backreferences) |
| `x*`, `x+`, `x?`, `x{n}`, `x{n,}`, `x{n,m}` | [Quantificadores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Quantifiers) |

> [!NOTE]
> Também há uma [tabela de consulta mais ampla](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Cheatsheet), que reúne partes desses artigos individuais.

<a name="escaping"></a>
### Escape de caracteres

Para procurar literalmente um caractere especial, como o próprio asterisco `"*"`, faça o escape dele colocando uma barra invertida antes. Para procurar um `"a"`, seguido de um `"*"` e de um `"b"`, use `/a\*b/`. A barra invertida faz o escape do asterisco, que passa a representar o próprio caractere e perde a função especial.

> [!NOTE]
> Em muitos casos, outra forma de buscar um caractere especial é colocá-lo em uma [classe de caracteres](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Character_classes), como em `/a[*]b/`.

Da mesma forma, em um literal de expressão regular, faça o escape de uma barra comum (`/`) se quiser encontrá-la fora de uma classe de caracteres. Sem o escape, a barra encerra o padrão. Para procurar a string `"/example/"` seguida de uma ou mais letras, por exemplo, use `/\/example\/[a-z]+/i`. As barras invertidas antes de cada barra comum fazem com que elas sejam interpretadas literalmente.

Para encontrar uma barra invertida literal, faça o escape da própria barra invertida. Para procurar a string `C:\`, em que o C pode ser qualquer letra ASCII maiúscula, use `/[A-Z]:\\/`. A primeira barra invertida faz o escape da seguinte. Assim, a expressão procura uma única barra invertida literal.

Se você usar o construtor `RegExp` com um literal de string, lembre-se de que a barra invertida também é um caractere de escape em strings. Para que a expressão regular receba a barra invertida, faça o escape dela no próprio literal de string. Tanto `/a\*b/` quanto `new RegExp("a\\*b")` criam a mesma expressão, que procura um “a” seguido de um asterisco literal e de um “b”.

A função [`RegExp.escape()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/escape) devolve uma string nova, com escape para todos os caracteres especiais da sintaxe de regex. Assim, `new RegExp(RegExp.escape("a*b"))` cria uma expressão regular que procura o trecho literal `"a*b"`.

<a name="using_regular_expressions_in_javascript"></a>
## Como usar expressões regulares em JavaScript

As expressões regulares funcionam com os métodos [`test()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/test) e [`exec()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/exec) de [`RegExp`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp) e com os métodos [`match()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/match), [`matchAll()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/matchAll), [`replace()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replace), [`replaceAll()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replaceAll), [`search()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/search) e [`split()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/split) de [`String`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String).

| Método | Descrição |
| --- | --- |
| [`exec()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/exec) | Procura uma ocorrência na string e devolve um array com informações sobre ela. Se não encontrar nada, devolve `null`. |
| [`test()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/test) | Verifica se há uma correspondência na string e devolve `true` ou `false`. |
| [`match()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/match) | Devolve um array com os resultados da busca ou `null` se o padrão não aparecer. Sem a flag global, o resultado inclui os grupos de captura da primeira ocorrência. Com a busca global, o array reúne os trechos completos encontrados. |
| [`matchAll()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/matchAll) | Devolve um iterador com todas as correspondências, incluindo os grupos de captura. |
| [`search()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/search) | Procura o padrão em uma string. Devolve o índice da correspondência ou `-1` se a busca falhar. |
| [`replace()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replace) | Procura uma correspondência e troca o trecho encontrado pelo texto de substituição. |
| [`replaceAll()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replaceAll) | Procura todas as ocorrências e troca os trechos encontrados pelo texto de substituição. |
| [`split()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/split) | Usa uma expressão regular ou uma string fixa para dividir a string em um array de substrings. |

Para saber se um padrão aparece em uma string, use `test()`. Para descobrir a posição dele, use `search()`. Para obter o texto encontrado, use `exec()` ou `match()`. Quando a busca tem sucesso, `exec()` e `match()` devolvem um array e podem atualizar as [propriedades estáticas legadas de `RegExp`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp#static_properties). Quando a busca falha, `exec()` devolve `null`, que se converte em `false` em um contexto booleano.

No próximo exemplo, o script usa `exec()` para procurar uma correspondência na string.

```js
const myRe = /d(b+)d/g;
const myArray = myRe.exec("cdbbdbsbz");
```

<!-- fala: A expressão procura a letra dê, uma ou mais letras bê e outra letra dê. Os parênteses capturam a sequência de letras bê. A flag gê ativa a busca global. A primeira execução encontra dê, bê, bê, dê no índice um e captura os dois bês. -->

Se você não precisa acessar as propriedades da expressão regular, também pode criar `myArray` da seguinte forma.

```js
const myArray = /d(b+)d/g.exec("cdbbdbsbz");
// similar to 'cdbbdbsbz'.match(/d(b+)d/g); however,
// 'cdbbdbsbz'.match(/d(b+)d/g) outputs [ "dbbd" ]
// while /d(b+)d/g.exec('cdbbdbsbz') outputs [ 'dbbd', 'bb', index: 1, input: 'cdbbdbsbz' ]
```

<!-- fala: Agora a chamada de exec aparece logo depois do literal. O resultado inclui o trecho inteiro, os dois bês capturados, o índice um e o texto original. Se você usar match com a mesma busca global, o array contém apenas a correspondência completa. -->

Veja mais detalhes sobre essa diferença em [Como usar a busca global com exec()](#using_the_global_search_flag_with_exec).

Se quiser construir a expressão regular a partir de uma string, há ainda esta opção.

```js
const myRe = new RegExp("d(b+)d", "g");
const myArray = myRe.exec("cdbbdbsbz");
```

<!-- fala: O construtor RegExp recebe a string com o padrão e a flag gê como segundo argumento. A chamada de exec sobre o mesmo texto encontra o mesmo trecho e o mesmo grupo de captura. -->

Nos scripts acima, a busca tem sucesso, devolve o array e atualiza as propriedades indicadas na tabela.

**Resultados da execução de uma expressão regular**

| Objeto | Propriedade ou índice | Descrição | Valor neste exemplo |
| --- | --- | --- | --- |
| `myArray` | | A string encontrada e todos os trechos capturados. | `['dbbd', 'bb', index: 1, input: 'cdbbdbsbz']` |
| `myArray` | `index` | Índice do início da correspondência na string de entrada, contando a partir de zero. | `1` |
| `myArray` | `input` | A string original. | `'cdbbdbsbz'` |
| `myArray` | `[0]` | A sequência completa de caracteres da última correspondência. | `'dbbd'` |
| `myRe` | `lastIndex` | Índice de onde deve partir a próxima busca. O método `exec()` só atualiza essa propriedade quando a expressão usa a flag `g` ou `y`, descritas em [Busca avançada com flags](#advanced_searching_with_flags). | `5` |
| `myRe` | `source` | O texto do padrão. A propriedade recebe esse valor na criação da expressão regular, antes da execução. | `'d(b+)d'` |

Como você viu na segunda forma do exemplo, é possível usar um literal de expressão regular sem atribuí-lo a uma variável. Nesse caso, cada ocorrência do literal cria uma nova expressão regular. Por isso, se não guardar a expressão em uma variável, você perde a possibilidade de acessar depois as propriedades daquele objeto.

Imagine o seguinte script.

```js
const myRe = /d(b+)d/g;
const myArray = myRe.exec("cdbbdbsbz");
console.log(`The value of lastIndex is ${myRe.lastIndex}`);

// "The value of lastIndex is 5"
```

<!-- fala: A expressão fica guardada na variável myRe. Depois da chamada de exec, o programa consulta a propriedade lastIndex do mesmo objeto. Ela vale cinco, logo depois do trecho encontrado. -->

Agora compare com este outro script.

```js
const myArray = /d(b+)d/g.exec("cdbbdbsbz");
console.log(`The value of lastIndex is ${/d(b+)d/g.lastIndex}`);

// "The value of lastIndex is 0"
```

<!-- fala: O padrão aparece de novo na hora de consultar lastIndex. Isso cria outro objeto. A propriedade vale zero porque esse segundo objeto ainda não participou de nenhuma busca. -->

As duas ocorrências de `/d(b+)d/g` nessas instruções são objetos de expressão regular distintos. Por isso, cada um tem seu próprio valor para `lastIndex`. Se você precisa consultar depois as propriedades da mesma expressão regular, primeiro atribua o objeto a uma variável.

<a name="advanced_searching_with_flags"></a>
### Busca avançada com flags

As expressões regulares aceitam flags opcionais para ativar recursos como busca global e busca sem distinção entre maiúsculas e minúsculas. Cada flag pode aparecer uma única vez. A ordem é livre. As flags `u` e `v` são mutuamente exclusivas.

| Flag | Descrição | Propriedade correspondente |
| --- | --- | --- |
| `d` | Gera índices para os trechos encontrados. | [`hasIndices`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/hasIndices) |
| `g` | Faz uma busca global. | [`global`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/global) |
| `i` | Ignora a diferença entre maiúsculas e minúsculas. | [`ignoreCase`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/ignoreCase) |
| `m` | Faz `^` e `$` corresponderem ao início e ao fim de cada linha, em vez de considerar somente os extremos da string inteira. | [`multiline`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/multiline) |
| `s` | Permite que o ponto `.` corresponda também a caracteres de quebra de linha. | [`dotAll`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/dotAll) |
| `u` | Ativa o modo Unicode, que interpreta o padrão como uma sequência de pontos de código Unicode. | [`unicode`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/unicode) |
| `v` | Amplia o modo `u` com mais recursos de Unicode. | [`unicodeSets`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/unicodeSets) |
| `y` | Faz uma busca *sticky*, em que a correspondência precisa começar na posição atual da string de destino. | [`sticky`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/sticky) |

Para incluir flags, use uma das duas formas de sintaxe abaixo. Aqui, `pattern` representa o padrão e `flags` representa as letras escolhidas.

```js
const re = /pattern/flags;
```

<!-- fala: No literal, escreva o padrão entre as barras e as letras das flags logo após a barra de fechamento. -->

Ou use o construtor.

```js
const re = new RegExp("pattern", "flags");
```

<!-- fala: No construtor, passe o padrão como primeira string e as flags como segunda string. -->

As flags fazem parte da própria expressão regular. Depois de criá-la, você não pode acrescentar nem retirar flags.

Por exemplo, `re = /\w+\s/g` cria uma expressão regular que procura um ou mais caracteres de palavra seguidos por um caractere de espaço em branco. A busca por essa combinação percorre a string inteira.

```js
const re = /\w+\s/g;
const str = "fee fi fo fum";
const myArray = str.match(re);
console.log(myArray);

// ["fee ", "fi ", "fo "]
```

<!-- fala: No texto fee fi fo fum, a chamada de match encontra os três primeiros termos, cada um com o espaço seguinte. O último, fum, fica de fora porque a string termina sem um espaço depois dele. -->

Você pode trocar esta linha...

```js
const re = /\w+\s/g;
```

<!-- fala: O literal usa barra invertida e dáblio, sinal de mais, barra invertida e ésse, seguidos da flag global. -->

... por esta outra e obter o mesmo resultado.

```js
const re = new RegExp("\\w+\\s", "g");
```

<!-- fala: No construtor, cada uma das duas barras invertidas precisa ser escrita duas vezes na string. A flag global vai no segundo argumento. -->

A flag `m` indica que uma string de entrada com várias linhas deve ser tratada linha a linha. Quando você usa `m`, `^` e `$` correspondem ao início ou ao fim de qualquer linha dentro da string, em vez de considerar apenas o começo e o fim da string inteira.

A sintaxe de [modificadores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Modifier) permite ativar ou desativar as flags `i`, `m` e `s` em partes específicas de uma regex.

<a name="using_the_global_search_flag_with_exec"></a>
#### Como usar a busca global com exec()

Com a flag `g`, o método [`RegExp.prototype.exec()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/exec) devolve uma correspondência por vez, junto com a posição de cada uma.

```js
const str = "fee fi fo fum";
const re = /\w+\s/g;

console.log(re.exec(str)); // ["fee ", index: 0, input: "fee fi fo fum"]
console.log(re.exec(str)); // ["fi ", index: 4, input: "fee fi fo fum"]
console.log(re.exec(str)); // ["fo ", index: 7, input: "fee fi fo fum"]
console.log(re.exec(str)); // null
```

<!-- fala: Usando o mesmo objeto de expressão regular em todas as chamadas, a primeira execução encontra fee e o espaço no índice zero. A segunda encontra fi e o espaço no índice quatro. A terceira encontra fo e o espaço no índice sete. A quarta devolve null. -->

Já [`String.prototype.match()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/match) devolve todas as correspondências de uma vez, sem informar as posições.

```js
console.log(str.match(re)); // ["fee ", "fi ", "fo "]
```

<!-- fala: Com match e busca global, um único array reúne fee, fi e fo, cada um com seu espaço final. -->

<a name="using_unicode_regular_expressions"></a>
#### Como usar expressões regulares Unicode

As flags `u` e `v` ativam o modo que reconhece Unicode. Nesse modo, a entrada é tratada como uma sequência de pontos de código Unicode e você pode usar [escapes de propriedades Unicode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Unicode_character_class_escape). A expressão abaixo, por exemplo, pode servir para procurar uma “palavra” qualquer composta de letras Unicode.

```js
/\p{L}+/u;
```

<!-- fala: A barra invertida seguida de pê minúsculo e da letra ele maiúscula entre chaves identifica a propriedade Unicode de letra. O sinal de mais pede uma ou mais letras consecutivas. A flag u ativa o modo Unicode. -->

As expressões regulares Unicode também têm diferenças no comportamento durante a execução. A página [`RegExp.prototype.unicode`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/unicode) explica esse assunto em mais detalhes.

<a name="examples"></a>
## Exemplos

> [!NOTE]
> Você também encontra vários exemplos nestes materiais.
>
> - Nas páginas de referência de [`exec()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/exec), [`test()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/test), [`match()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/match), [`matchAll()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/matchAll), [`search()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/search), [`replace()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replace) e [`split()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/split).
> - Nos artigos do guia sobre [classes de caracteres](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Character_classes), [assertions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Assertions), [grupos e backreferences](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Groups_and_backreferences) e [quantificadores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Quantifiers).

<a name="using_special_characters_to_verify_input"></a>
### Como usar caracteres especiais para validar uma entrada

Neste exemplo, a pessoa deve digitar um número de telefone. Ao pressionar o botão **Check** (“Verificar”), o script confere se o número é válido. Se ele seguir a sequência de caracteres definida pela expressão regular, o script mostra uma mensagem de agradecimento e confirma o número. Se a entrada for inválida, o script avisa que aquele número de telefone não é válido.

A expressão procura, nesta ordem, os seguintes componentes.

1. O início da linha de dados, indicado por `^`.
2. Três dígitos (`\d{3}`) ou, pela alternativa `|`, um parêntese de abertura (`\(`), três dígitos (`\d{3}`) e um parêntese de fechamento (`\)`). As duas alternativas ficam em um grupo sem captura, `(?:)`.
3. Um hífen, uma barra comum ou um ponto, dentro de um grupo de captura `()`.
4. Três dígitos, indicados por `\d{3}`.
5. O mesmo separador guardado no primeiro grupo de captura, recuperado com `\1`.
6. Quatro dígitos, indicados por `\d{4}`.
7. O fim da linha de dados, indicado por `$`.

<a name="html"></a>
#### HTML

```html
<p>
  Enter your phone number (with area code) and then click "Check".
  <br />
  The expected format is like ###-###-####.
</p>
<form id="form">
  <input id="phone" />
  <button type="submit">Check</button>
</form>
<p id="output"></p>
```

<!-- fala: A página orienta a pessoa a informar o telefone com o código de área e clicar em Check. O formato esperado é de três dígitos, um hífen, mais três dígitos, outro hífen e quatro dígitos. O formulário contém o campo de telefone e o botão de envio. Um parágrafo vazio recebe a mensagem de resultado. -->

<a name="javascript"></a>
#### JavaScript

```js
const form = document.querySelector("#form");
const input = document.querySelector("#phone");
const output = document.querySelector("#output");

const re = /^(?:\d{3}|\(\d{3}\))([-/.])\d{3}\1\d{4}$/;

function testInfo(phoneInput) {
  const ok = re.exec(phoneInput.value);

  output.textContent = ok
    ? `Thanks, your phone number is ${ok[0]}`
    : `${phoneInput.value} isn't a phone number with area code!`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  testInfo(input);
});
```

<!-- fala: O script localiza o formulário, o campo de telefone e o parágrafo de saída. Ao enviar o formulário, ele impede a navegação padrão e chama a função de verificação. O método exec testa o valor digitado com o padrão de sete partes. Em caso de sucesso, o texto agradece e exibe o número encontrado. Se a verificação falhar, a mensagem informa que a entrada não é um telefone com código de área. -->

<a name="result"></a>
#### Resultado

[Abra a demonstração original na MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions?exemplo=telefone#result). O formato usado no exemplo é o norte-americano. Digite `123-456-7890` e clique em **Check**. O resultado, `Thanks, your phone number is 123-456-7890`, agradece e confirma o telefone. Agora experimente `123-456.7890`. Os dois separadores são diferentes e a mensagem avisa que a entrada não é um telefone com código de área.

<a name="tools"></a>
## Ferramentas

- [RegExr](https://regexr.com/) é uma ferramenta online para aprender a escrever, construir e testar expressões regulares.
- [Regex tester](https://regex101.com/) permite criar e depurar regex online.
- [Regex interactive tutorial](https://regexlearn.com/) oferece tutoriais interativos online, uma tabela de consulta e um playground.
- [Regex visualizer](https://extendsclass.com/regex-tester.html) é uma ferramenta visual online para testar regex.

[Anterior · Como representar datas e horários](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Representing_dates_times) · [Próximo · Coleções indexadas](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections)
