JavaScript tem um conjunto pequeno de instruções que permite incorporar bastante interatividade à sua aplicação. Vamos conhecer aqui as instruções que controlam o fluxo de execução do programa.

A [referência de JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements) traz todos os detalhes das instruções deste capítulo. No código JavaScript, você usa o ponto e vírgula (`;`) para separar instruções.

Uma expressão de JavaScript também pode servir de instrução. Para conhecer as expressões em detalhes, consulte [Expressões e operadores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Expressions_and_operators).

<a name="block_statement"></a>
## Instrução de bloco

A instrução mais básica é o _bloco_, usado para agrupar várias instruções. Um par de chaves delimita o bloco.

```js
{
  statement1;
  statement2;
  // …
  statementN;
}
```

<!-- fala: Abrimos uma chave, escrevemos a primeira instrução, a segunda e tantas outras quantas forem necessárias. Uma chave de fechamento marca o fim do grupo. -->

<a name="example"></a>
### Exemplo

É comum usar blocos com instruções de controle de fluxo, como `if`, `for` e `while`.

```js
while (x < 10) {
  x++;
}
```

<!-- fala: Enquanto x for menor que dez, o corpo do laço aumenta x em uma unidade a cada passagem. -->

Nesse exemplo, `{ x++; }` é a instrução de bloco.

> [!NOTE]
> Para variáveis declaradas com [`var`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var), o escopo é a função ou o script que contém o bloco. A atribuição de um valor a elas continua fazendo efeito mesmo depois que o bloco termina. Veja o exemplo.

```js
var x = 1;
{
  var x = 2;
}
console.log(x); // 2
```

<!-- fala: Primeiro declaramos x com valor um. Dentro de um par de chaves, voltamos a usar var x e atribuímos dois. Saímos das chaves e pedimos para o console mostrar x. -->

> A saída é `2`, porque a declaração `var x` dentro do bloco está no mesmo escopo da declaração `var x` anterior ao bloco. Em C ou Java, o código equivalente exibiria `1`.
>
> Você pode evitar esse efeito de escopo com [`let`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let) ou [`const`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const).

<a name="conditional_statements"></a>
## Instruções condicionais

Uma instrução condicional é um conjunto de comandos que entra em execução quando determinada condição é verdadeira. JavaScript oferece duas instruções condicionais, `if...else` e `switch`.

<a name="if...else_statement"></a>
### Instrução if...else

Use `if` para executar uma instrução se o resultado de uma condição lógica for `true`. Com a cláusula opcional `else`, você pode escolher uma instrução para executar quando a condição for `false`.

A estrutura de um `if` é a seguinte.

```js
if (condition) {
  statement1;
} else {
  statement2;
}
```

<!-- fala: O if recebe uma condição entre parênteses. O primeiro bloco reúne o que deve acontecer se a condição for verdadeira. O bloco do else cobre o outro caso. -->

Aqui, `condition` pode ser qualquer expressão que, como condição, seja avaliada como `true` ou `false`. Consulte [Boolean](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Boolean#description) para entender quais valores são interpretados como verdadeiros ou falsos.

Se `condition` resultar em `true`, o programa executa `statement1`. Caso contrário, executa `statement2`. Tanto `statement1` quanto `statement2` podem ser quaisquer instruções, inclusive outros `if` aninhados.

Você também pode combinar as instruções com `else if` para testar várias condições em sequência.

```js
if (condition1) {
  statement1;
} else if (condition2) {
  statement2;
} else if (conditionN) {
  statementN;
} else {
  statementLast;
}
```

<!-- fala: Primeiro testamos a condição um. Se for falsa, seguimos para a condição dois, e assim por diante. Depois do último teste há um else para o caso em que nenhuma condição foi atendida. -->

Quando há várias condições, só é executado o trecho correspondente à primeira que resultar em `true`. Para executar várias instruções nesse trecho, reúna-as em um bloco (`{ /* … */ }`).

<a name="best_practice"></a>
#### Boas práticas

Em geral, use sempre blocos com chaves, _principalmente_ quando um `if` estiver dentro de outro.

```js
if (condition) {
  // Statements for when condition is true
  // …
} else {
  // Statements for when condition is false
  // …
}
```

<!-- fala: No exemplo, há um par de chaves em volta das instruções para a condição verdadeira e outro em volta das instruções para a condição falsa. Assim, fica claro o que pertence a cada caminho. -->

Outra boa prática é evitar uma atribuição como `x = y` na condição de um `if...else`.

```js
if (x = y) {
  // statements here
}
```

<!-- fala: Com um único sinal de igual, o código guarda o valor de y em x e usa o resultado da atribuição como condição. Se a intenção era comparar x com y, esse código faz outra coisa. -->

Nos casos raros em que você realmente quiser usar uma atribuição como condição, consulte a seção [Como usar uma atribuição como condição](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/while#using_an_assignment_as_a_condition) da documentação de [`while`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/while). Ela explica uma convenção de sintaxe que é bom conhecer e seguir nessas situações.

<a name="falsy_values"></a>
#### Valores falsy

Os valores a seguir são avaliados como `false` em uma condição. São conhecidos como valores [falsy](https://developer.mozilla.org/en-US/docs/Glossary/Falsy).

- `false`
- `undefined`
- `null`
- `0`
- `NaN`
- A string vazia (`""`)

Os demais valores, inclusive os objetos, são avaliados como `true` quando usados em uma instrução condicional.

> [!NOTE]
> Tome cuidado para distinguir os valores booleanos primitivos `true` e `false` dos valores verdadeiro e falso que ficam dentro de um objeto [`Boolean`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Boolean).
>
> Veja um exemplo.

```js
const b = new Boolean(false);
if (b) {
  // this condition evaluates to true
}
if (b == true) {
  // this condition evaluates to false
}
```

<!-- fala: Criamos b com new Boolean e passamos false. Testar b diretamente no if dá verdadeiro porque b é um objeto. Já comparar b com true usando dois sinais de igual dá falso. O objeto envolve o valor primitivo falso. -->

<a name="example"></a>
#### Exemplo

No exemplo a seguir, a função `checkData` retorna `true` se o texto de um objeto `Text` tiver três caracteres. Caso contrário, mostra um alerta e retorna `false`.

```js
function checkData() {
  if (document.form1.threeChar.value.length === 3) {
    return true;
  }
  alert(
    `Enter exactly three characters. ${document.form1.threeChar.value} is not valid.`,
  );
  return false;
}
```

<!-- fala: A função acessa o valor do campo three Char no formulário form um e verifica se o comprimento é exatamente três. Se for, retorna verdadeiro. Nos demais casos, o alerta pede que a pessoa digite exatamente três caracteres e informa qual valor foi rejeitado. A função retorna falso. -->

<a name="switch_statement"></a>
### Instrução switch

A instrução `switch` permite que o programa avalie uma expressão e tente combinar o resultado com o rótulo de uma cláusula `case`. Quando encontra uma correspondência, o programa executa a instrução associada a ela.

Esta é a estrutura de um `switch`.

```js
switch (expression) {
  case label1:
    statements1;
    break;
  case label2:
    statements2;
    break;
  // …
  default:
    statementsDefault;
}
```

<!-- fala: O switch recebe uma expressão. Cada case indica um valor possível, seguido de dois pontos e das instruções desse caso. O break permite encerrar o switch. No fim, default reúne o comportamento padrão. -->

O JavaScript avalia o `switch` acima da seguinte forma.

- Primeiro, o programa procura uma cláusula `case` cujo rótulo coincida com o valor da expressão. Ao encontrá-la, transfere o controle para essa cláusula e executa as instruções correspondentes.
- Se nenhum rótulo corresponder ao valor, o programa procura a cláusula opcional `default`.
  - Se houver um `default`, o programa transfere o controle para ele e executa as instruções correspondentes.
  - Se não houver um `default`, o programa retoma a execução na primeira instrução depois do fim do `switch`.
  - Por convenção, costuma-se deixar o `default` por último, mas essa posição é opcional.

<a name="break_statements"></a>
#### Instruções break

O `break` é opcional em cada `case`. Com ele, o programa sai do `switch` assim que executa o trecho correspondente e continua na instrução que vem depois do `switch`. Se você omitir o `break`, a execução segue dentro do `switch` e passa pelas instruções do próximo `case`, depois do seguinte e assim por diante.

<a name="example"></a>
##### Exemplo

No exemplo a seguir, se o valor de `fruitType` for `"Bananas"`, o programa encontra a correspondência em `case "Bananas"` e executa a instrução associada. Quando chega ao `break`, sai do `switch` e retoma a execução na instrução seguinte. Se esse `break` fosse omitido, o programa também executaria a instrução de `case "Cherries"`.

```js
switch (fruitType) {
  case "Oranges":
    console.log("Oranges are $0.59 a pound.");
    break;
  case "Apples":
    console.log("Apples are $0.32 a pound.");
    break;
  case "Bananas":
    console.log("Bananas are $0.48 a pound.");
    break;
  case "Cherries":
    console.log("Cherries are $3.00 a pound.");
    break;
  case "Mangoes":
    console.log("Mangoes are $0.56 a pound.");
    break;
  case "Papayas":
    console.log("Papayas are $2.79 a pound.");
    break;
  default:
    console.log(`Sorry, we are out of ${fruitType}.`);
}
console.log("Is there anything else you'd like?");
```

<!-- fala: A loja informa os preços em dólares por libra. Laranjas custam cinquenta e nove centavos, maçãs trinta e dois, bananas quarenta e oito, cerejas três dólares, mangas cinquenta e seis centavos e mamões dois dólares e setenta e nove. Com bananas, só aparece o preço das bananas porque há um break. Se a fruta não estiver na lista, o caso padrão informa que acabou. Fora do switch, o programa pergunta se você gostaria de mais alguma coisa. -->

<a name="exception_handling_statements"></a>
## Instruções de tratamento de exceções

Você pode lançar exceções com a instrução `throw` e tratá-las com `try...catch`.

- [Instrução `throw`](#throw_statement)
- [Instrução `try...catch`](#try...catch_statement)

<a name="exception_types"></a>
### Tipos de exceção

Em JavaScript, é possível lançar praticamente qualquer objeto. Mas o resultado de lançar um objeto pode ser bem diferente do de lançar outro. É comum usar números ou strings como erros. Em muitos casos, porém, é mais eficaz optar por um dos tipos de exceção criados para essa finalidade.

- [Exceções de ECMAScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error#error_types)
- [`DOMException`](https://developer.mozilla.org/en-US/docs/Web/API/DOMException)

<a name="throw_statement"></a>
### Instrução throw

Use `throw` para lançar uma exceção. Essa instrução indica o valor a lançar.

```js
throw expression;
```

<!-- fala: Escreva a palavra throw seguida da expressão que fornece o valor da exceção. -->

Você pode lançar o resultado de qualquer expressão, sem restrição a um tipo específico. O trecho abaixo apresenta vários lançamentos de exceção com tipos diferentes.

```js
throw "Error2"; // String type
throw 42; // Number type
throw true; // Boolean type
throw {
  toString() {
    return "I'm an object!";
  },
};
```

<!-- fala: Considere cada lançamento separadamente. O primeiro usa a string Error dois, o segundo usa o número quarenta e dois e o terceiro usa o booleano verdadeiro. O último lança um objeto que define um método toString. Quando convertido em texto, ele diz em inglês que é um objeto. -->

<a name="try...catch_statement"></a>
### Instrução try...catch

Com `try...catch`, você delimita um bloco de instruções que quer tentar executar e indica uma ou mais ações a tomar se uma exceção for lançada. Se houver uma exceção, o `try...catch` a captura.

A estrutura inclui um bloco `try` com uma ou mais instruções e um bloco `catch` com as instruções que definem o que fazer se o código no `try` lançar uma exceção.

Em outras palavras, você espera que o `try` termine com sucesso. Se algo der errado, quer que o controle passe para o `catch`. Quando uma instrução dentro do `try` ou uma função chamada de dentro dele lança uma exceção, o controle passa _imediatamente_ para o `catch`. Se o `try` terminar sem lançar exceções, o programa pula o `catch`. O bloco `finally` é executado depois do `try` e do eventual `catch`, antes das instruções que vêm depois do `try...catch`.

O exemplo a seguir usa `try...catch` para chamar uma função que consulta o nome de um mês em um array com base no valor recebido. Se o valor estiver fora do intervalo de meses de `1` a `12`, a função lança uma exceção com a mensagem `'Invalid month code'`, ou seja, “código de mês inválido”. No bloco `catch`, a variável `monthName` recebe `'unknown'`, que significa “desconhecido”.

```js
function getMonthName(mo) {
  mo--; // Adjust month number for array index (so that 0 = Jan, 11 = Dec)
  // prettier-ignore
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  if (!months[mo]) {
    throw new Error("Invalid month code"); // throw keyword is used here
  }
  return months[mo];
}

try {
  // statements to try
  monthName = getMonthName(myMonth); // function could throw exception
} catch (e) {
  monthName = "unknown";
  logMyErrors(e); // pass exception object to error handler (i.e. your own function)
}
```

<!-- fala: A função get Month Name diminui em um o número do mês, já que janeiro está no índice zero e dezembro no onze. Ela procura no array a abreviação em inglês. Se não encontrar, lança um novo Error com a mensagem de mês inválido. Se encontrar, devolve a abreviação. No try, chamamos a função com o mês escolhido e guardamos o resultado. Se ela lançar o erro, o catch marca o mês como desconhecido e encaminha o erro à função log My Errors. -->

<a name="the_catch_block"></a>
#### O bloco catch

Você pode usar um bloco `catch` para tratar todas as exceções que possam ser geradas no bloco `try`.

```js
catch (exception) {
  statements
}
```

<!-- fala: Depois de catch, colocamos o identificador da exceção entre parênteses e escrevemos o tratamento dentro das chaves. -->

O `catch` especifica um identificador, chamado `exception` na sintaxe acima, que guarda o valor indicado na instrução `throw`. Esse identificador permite consultar informações sobre a exceção lançada.

JavaScript cria o identificador ao entrar no bloco `catch`. Ele só existe durante a execução desse bloco. Quando o `catch` termina, o identificador deixa de existir.

No exemplo abaixo, o código lança uma exceção. No momento em que ela ocorre, o controle passa para o `catch`.

```js
try {
  throw "myException"; // generates an exception
} catch (err) {
  // statements to handle any exceptions
  logMyErrors(err); // pass exception object to error handler
}
```

<!-- fala: O try lança a string my Exception. O catch recebe essa string com o nome err e a passa para a função log My Errors, encarregada de registrar o erro. -->

> [!NOTE]
> Para facilitar a depuração, ao registrar erros no console dentro de um `catch`, prefira `console.error()` a `console.log()`. A primeira opção formata a mensagem como erro e a inclui na lista de mensagens de erro geradas pela página.

<a name="the_finally_block"></a>
#### O bloco finally

O bloco `finally` contém instruções executadas _depois_ dos blocos `try` e `catch`. Ele também é executado _antes_ do código que segue a estrutura `try...catch...finally`.

É importante lembrar que o `finally` é executado _com ou sem_ uma exceção. Se houver uma exceção, as instruções de `finally` serão executadas mesmo que nenhum bloco `catch` trate a exceção lançada.

Você pode usar `finally` para que o script termine de forma controlada em caso de erro. Talvez seja preciso, por exemplo, liberar um recurso que o script manteve ocupado.

O próximo exemplo abre um arquivo e executa instruções que o utilizam. JavaScript no servidor permite acessar arquivos. Se uma exceção for lançada enquanto o arquivo estiver aberto, o `finally` fecha o arquivo antes que o script falhe. Assim, o `finally` _garante_ que o arquivo não fique aberto, mesmo em caso de erro.

```js
openMyFile();
try {
  writeMyFile(theData); // This may throw an error
} catch (e) {
  handleError(e); // If an error occurred, handle it
} finally {
  closeMyFile(); // Always close the resource
}
```

<!-- fala: Primeiro a função open My File abre o arquivo. Dentro do try, write My File tenta gravar os dados. Se houver um erro, o catch entrega o problema a handle Error. Haja erro ou não, o finally chama close My File para fechar o recurso. -->

Se o bloco `finally` retornar um valor, esse será o valor de retorno de toda a construção `try...catch...finally`, independentemente dos comandos `return` presentes nos blocos `try` e `catch`.

```js
function f() {
  try {
    console.log(0);
    throw "bogus";
  } catch (e) {
    console.log(1);
    // This return statement is suspended
    // until finally block has completed
    return true;
    console.log(2); // not reachable
  } finally {
    console.log(3);
    return false; // overwrites the previous "return"
    // `f` exits here
    console.log(4); // not reachable
  }
  console.log(5); // not reachable
}
console.log(f()); // 0, 1, 3, false
```

<!-- fala: O try exibe zero e lança uma exceção. O catch exibe um e tenta retornar verdadeiro. Esse retorno fica em espera enquanto o finally é executado. O finally mostra três e retorna falso, substituindo o retorno anterior. Os comandos que mostrariam dois, quatro e cinco nunca são alcançados. A saída completa é zero, um, três e falso. -->

Um retorno do bloco `finally` também se sobrepõe a exceções lançadas ou relançadas dentro do `catch`.

```js
function f() {
  try {
    throw "bogus";
  } catch (e) {
    console.log('caught inner "bogus"');
    // This throw statement is suspended until
    // finally block has completed
    throw e;
  } finally {
    return false; // overwrites the previous "throw"
    // `f` exits here
  }
}

try {
  console.log(f());
} catch (e) {
  // this is never reached!
  // while f() executes, the `finally` block returns false,
  // which overwrites the `throw` inside the above `catch`
  console.log('caught outer "bogus"');
}

// Logs:
// caught inner "bogus"
// false
```

<!-- fala: A função lança uma exceção com o texto bogus. O catch interno avisa que a capturou e tenta relançá-la. O finally, porém, retorna falso. Esse retorno substitui o lançamento pendente e a exceção não chega ao catch externo. Vemos o aviso da captura interna e, em seguida, o valor falso. -->

<a name="nesting_try...catch_statements"></a>
#### Como aninhar instruções try...catch

Você pode colocar uma ou mais instruções `try...catch` dentro de outra.

Se um bloco `try` interno estiver _sem_ o `catch` correspondente, duas regras se aplicam.

1. É _obrigatório_ incluir um bloco `finally`.
2. Se houver uma exceção a tratar, o programa verifica o bloco `catch` da estrutura `try...catch` externa.

Para saber mais, consulte a seção [Blocos try aninhados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch#nested_try_blocks) na referência de [`try...catch`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch).

<a name="utilizing_error_objects"></a>
### Como usar objetos Error

Dependendo do tipo de erro, você pode aproveitar as propriedades `name` e `message` para obter uma mensagem mais precisa.

A propriedade `name` informa a classe geral do erro, como `DOMException` ou `Error`. Já `message` costuma oferecer uma mensagem mais concisa do que a que você obteria convertendo o objeto de erro em uma string.

Ao lançar suas próprias exceções, use o construtor `Error` para aproveitar essas propriedades. Isso é útil, por exemplo, quando o bloco `catch` trata da mesma maneira as suas exceções e as geradas pelo sistema.

Veja um exemplo.

```js
function doSomethingErrorProne() {
  if (ourCodeMakesAMistake()) {
    throw new Error("The message");
  }
  doSomethingToGetAJavaScriptError();
}

try {
  doSomethingErrorProne();
} catch (e) {
  // Now, we actually use `console.error()`
  console.error(e.name); // 'Error'
  console.error(e.message); // 'The message', or a JavaScript error message
}
```

<!-- fala: A função do Something Error Prone verifica se o nosso código cometeu um engano. Se sim, lança um novo Error com uma mensagem própria. Caso contrário, executa algo que pode causar um erro do JavaScript. O catch usa o console de erros para exibir primeiro o nome do erro e depois a mensagem. Essa mensagem pode ser o texto que fornecemos ou uma descrição gerada pelo JavaScript. -->
