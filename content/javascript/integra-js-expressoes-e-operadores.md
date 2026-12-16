Este capítulo apresenta as expressões e os operadores de JavaScript. Vamos estudar atribuição, comparação, aritmética, operações bit a bit, lógica, manipulação de strings, o operador ternário e outros recursos.

De modo geral, uma _expressão_ é uma unidade válida de código cuja avaliação produz um valor. Há dois tipos de expressão. Algumas produzem efeitos colaterais, como atribuir valores. Outras servem exclusivamente para _calcular_ um resultado.

A expressão `x = 7` pertence ao primeiro tipo. Ela usa o _operador_ `=` para atribuir o valor sete à variável `x`. A própria expressão também tem como resultado o valor `7`.

Já a expressão `3 + 4` pertence ao segundo tipo. Ela usa o operador `+` para somar `3` a `4` e produz o valor `7`. Se essa expressão ficar fora de uma construção maior, como uma [declaração de variável](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types#declarations) do tipo `const z = 3 + 4`, o resultado será descartado imediatamente. Em geral, isso indica um engano de quem programou, já que a avaliação por si só não produz nenhum efeito.

Como mostram esses exemplos, _operadores_ como `=` e `+` conectam as partes das expressões complexas. Vamos conhecer os seguintes operadores.

- [Operadores de atribuição](#assignment_operators)
- [Operadores de comparação](#comparison_operators)
- [Operadores aritméticos](#arithmetic_operators)
- [Operadores bit a bit](#bitwise_operators)
- [Operadores lógicos](#logical_operators)
- [Operadores de BigInt](#bigint_operators)
- [Operadores de strings](#string_operators)
- [Operador condicional ou ternário](#conditional_ternary_operator)
- [Operador vírgula](#comma_operator)
- [Operadores unários](#unary_operators)
- [Operadores relacionais](#relational_operators)

Esses operadores ligam operandos. Cada operando pode ser o resultado de operadores com precedência maior ou uma das [expressões básicas](#basic_expressions). A [referência](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators) traz a lista completa e detalhada de operadores e expressões.

A _precedência_ dos operadores determina em que ordem eles são aplicados durante a avaliação de uma expressão. Veja este exemplo.

```js
const x = 1 + 2 * 3;
const y = 2 * 3 + 1;
```

<!-- fala: Na constante x, escrevemos um mais dois vezes três. Na constante y, dois vezes três mais um. Nos dois casos, a multiplicação vem primeiro no cálculo. -->

Mesmo que `*` e `+` apareçam em ordens diferentes, o resultado das duas expressões é `7`. Como `*` tem precedência sobre `+`, nos dois casos a expressão ligada por `*` é avaliada primeiro. Você pode mudar a ordem indicada pela precedência usando parênteses, que criam uma [expressão agrupada](#grouping_operator), um tipo de expressão básica. A [referência de precedência dos operadores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence#table) traz uma tabela completa e várias ressalvas.

JavaScript conta com operadores _binários_ e _unários_, além de um operador ternário especial, o condicional.
Um operador binário exige dois operandos, um antes do operador e outro depois.

```plain
operand1 operator operand2
```

<!-- fala: A estrutura tem o primeiro operando à esquerda, o operador no centro e o segundo operando à direita. -->

Alguns exemplos são `3 + 4` e `x * y`. Essa forma recebe o nome de operador binário _infixo_, porque o operador fica entre os dois operandos. Todos os operadores binários em JavaScript são infixos.

Um operador unário exige um único operando, que pode vir antes ou depois do operador.

```plain
operator operand
operand operator
```

<!-- fala: Na primeira forma, lemos o operador e depois o operando. Na segunda, lemos o operando e depois o operador. -->

É o caso de `x++` e `++x`. Na forma `operador operando`, chamamos o operador unário de _prefixo_. Na forma `operando operador`, dizemos que ele é _pós-fixo_. Em JavaScript, só `++` e `--` podem aparecer depois do operando. Todos os outros, como `!` e `typeof`, são prefixos.

<a name="assignment_operators"></a>
## Operadores de atribuição

Um operador de atribuição coloca um valor no operando à esquerda com base no valor do operando à direita. O operador de atribuição simples é o sinal de igual (`=`), que atribui o valor do operando da direita ao operando da esquerda. Assim, `x = f()` é uma expressão de atribuição que guarda em `x` o valor de `f()`.

Também existem operadores de atribuição composta. A tabela mostra a operação que cada forma abreviada representa.

| Nome | Forma abreviada | Significado |
| --- | --- | --- |
| [Atribuição](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Assignment) | `x = f()` | `x = f()` |
| [Atribuição com adição](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Addition_assignment) | `x += f()` | `x = x + f()` |
| [Atribuição com subtração](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Subtraction_assignment) | `x -= f()` | `x = x - f()` |
| [Atribuição com multiplicação](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Multiplication_assignment) | `x *= f()` | `x = x * f()` |
| [Atribuição com divisão](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Division_assignment) | `x /= f()` | `x = x / f()` |
| [Atribuição com resto da divisão](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Remainder_assignment) | `x %= f()` | `x = x % f()` |
| [Atribuição com exponenciação](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Exponentiation_assignment) | `x **= f()` | `x = x ** f()` |
| [Atribuição com deslocamento à esquerda](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Left_shift_assignment) | `x <<= f()` | `x = x << f()` |
| [Atribuição com deslocamento à direita](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Right_shift_assignment) | `x >>= f()` | `x = x >> f()` |
| [Atribuição com deslocamento à direita sem sinal](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Unsigned_right_shift_assignment) | `x >>>= f()` | `x = x >>> f()` |
| [Atribuição com AND bit a bit](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_AND_assignment) | `x &= f()` | `x = x & f()` |
| [Atribuição com XOR bit a bit](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_XOR_assignment) | `x ^= f()` | `x = x ^ f()` |
| [Atribuição com OR bit a bit](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_OR_assignment) | `x \|= f()` | `x = x \| f()` |
| [Atribuição com AND lógico](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_AND_assignment) | `x &&= f()` | `x && (x = f())` |
| [Atribuição com OR lógico](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_OR_assignment) | `x \|\|= f()` | `x \|\| (x = f())` |
| [Atribuição com nullish coalescing](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing_assignment) | `x ??= f()` | `x ?? (x = f())` |

<a name="assigning_to_properties"></a>
### Como atribuir valores a propriedades

Se uma expressão produz um [objeto](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects), você pode usar o acesso às propriedades desse objeto do lado esquerdo de uma atribuição. Veja um exemplo.

```js
const obj = {};

obj.x = 3;
console.log(obj.x); // Prints 3.
console.log(obj); // Prints { x: 3 }.

const key = "y";
obj[key] = 5;
console.log(obj[key]); // Prints 5.
console.log(obj); // Prints { x: 3, y: 5 }.
```

<!-- fala: Criamos um objeto vazio e atribuímos três à propriedade x usando um ponto. O console mostra três e, ao exibir o objeto, mostra a chave x com esse valor. Depois guardamos a letra y em uma variável chamada key. Usando essa variável entre colchetes, atribuímos cinco à propriedade y. O console mostra cinco e depois o objeto com x valendo três e y valendo cinco. -->

Para conhecer melhor os objetos, leia [Como trabalhar com objetos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects).

Se o valor produzido pela expressão for um primitivo, a tentativa de atribuir valores a propriedades dele não terá o efeito desejado.

```js
const val = 0;
val.x = 3;

console.log(val.x); // Prints undefined.
console.log(val); // Prints 0.
```

<!-- fala: No exemplo fora do modo estrito, val guarda o número zero. Tentamos atribuir três à propriedade x de val. A consulta à propriedade resulta em undefined e o valor de val continua sendo zero. -->

Em [strict mode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode#converting_mistakes_into_errors), o trecho acima lança uma exceção, porque não é possível atribuir propriedades a valores primitivos.

É um erro tentar atribuir um valor a uma propriedade que não admite alterações ou a uma propriedade de uma expressão cujo resultado não tem propriedades, como `null` ou `undefined`.

<a name="destructuring"></a>
### Desestruturação

Para atribuições mais complexas, JavaScript oferece a sintaxe de [desestruturação](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring), ou _destructuring_. Com essa expressão, você pode extrair dados de arrays ou objetos usando uma sintaxe que espelha a construção de literais de array ou de objeto.

Sem desestruturação, você precisa de várias instruções para extrair valores de arrays e objetos.

```js
const foo = ["one", "two", "three"];

const one = foo[0];
const two = foo[1];
const three = foo[2];
```

<!-- fala: O array foo tem os nomes em inglês dos números um, dois e três. Para extrair cada valor, declaramos uma constante por vez. A primeira lê o índice zero, a segunda o índice um e a terceira o índice dois. -->

Com a desestruturação, você extrai vários valores e os guarda em variáveis distintas com uma única instrução.

```js
const [one, two, three] = foo;
```

<!-- fala: Agora os nomes one, two e three aparecem entre colchetes na declaração. Ao atribuir foo a esse padrão, cada constante recebe o elemento que ocupa a posição correspondente. -->

<a name="evaluation_and_nesting"></a>
### Avaliação e aninhamento

Em geral, usamos atribuições em declarações de variáveis com [`const`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const), [`let`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let) ou [`var`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var), ou em instruções independentes.

```js
// Declares a variable x and initializes it to the result of f().
// The result of the x = f() assignment expression is discarded.
let x = f();

x = g(); // Reassigns the variable x to the result of g().
```

<!-- fala: Declaramos x com let e usamos o resultado da função f como valor inicial. Não fazemos outro uso do resultado da atribuição. Depois, em uma linha separada, atribuímos a x o resultado da função g. -->

Como acontece com outras expressões, avaliar uma atribuição como `x = f()` produz um valor. Normalmente deixamos esse resultado de lado, mas podemos usá-lo em outra expressão.

Encadear atribuições ou colocá-las dentro de outras expressões pode causar comportamentos inesperados. Por isso, alguns guias de estilo de JavaScript [desaconselham encadear ou aninhar atribuições](https://github.com/airbnb/javascript/blob/master/README.md#variables--no-chain-assignment). Ainda assim, você pode encontrar esses padrões de vez em quando. É importante entender como funcionam.

Ao encadear ou aninhar uma atribuição, você pode atribuir o próprio resultado dela a outra variável. Também pode exibi-lo no console, usá-lo em um literal de array, passá-lo em uma chamada de função e assim por diante.

```js
let x;
const y = (x = f()); // Or equivalently: const y = x = f();
console.log(y); // Logs the return value of the assignment x = f().

console.log(x = f()); // Logs the return value directly.

// An assignment expression can be nested in any place
// where expressions are generally allowed,
// such as array literals' elements or as function calls' arguments.
console.log([0, x = f(), 0]);
console.log(f(0, x = f(), 0));
```

<!-- fala: Declaramos x e usamos a atribuição de f a x para inicializar y. Podemos exibir y ou exibir diretamente o resultado da atribuição dentro de console ponto log. O exemplo também coloca essa atribuição entre dois zeros em um array e, por último, como segundo argumento de outra chamada de f. -->

O resultado da avaliação corresponde à expressão à direita do sinal `=` na coluna “Significado” da tabela acima. Assim, `x = f()` produz o resultado de `f()`, `x += f()` produz a soma `x + f()` e `x **= f()` produz a potência `x ** f()`. O mesmo raciocínio vale para as demais operações desse tipo.

Para as atribuições lógicas `x &&= f()`, `x ||= f()` e `x ??= f()`, o valor de retorno é o da operação lógica sem a atribuição, ou seja, `x && f()`, `x || f()` e `x ?? f()`, respectivamente.

Quando você encadeia essas expressões sem parênteses nem outros mecanismos de agrupamento, como literais de array, as atribuições são **agrupadas da direita para a esquerda**. Dizemos que têm [associatividade à direita](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence#precedence_and_associativity). Já a **avaliação acontece da esquerda para a direita**.

Para todos os operadores de atribuição, com exceção do próprio `=`, o resultado se baseia nos valores dos operandos _antes_ da operação.

Imagine que as funções `f` e `g` e as variáveis `x` e `y` já tenham sido declaradas assim.

```js
function f() {
  console.log("F!");
  return 2;
}
function g() {
  console.log("G!");
  return 3;
}
let x, y;
```

<!-- fala: A função f escreve a letra F com ponto de exclamação no console e devolve dois. A função g escreve a letra G com ponto de exclamação e devolve três. As variáveis x e y estão declaradas com let. -->

Considere estes três exemplos.

```js
y = x = f();
y = [f(), x = g()];
x[f()] = g();
```

<!-- fala: No primeiro, encadeamos as atribuições de f a x e a y. No segundo, guardamos em y um array com a chamada de f e a atribuição do resultado de g a x. No terceiro, usamos o resultado de f como chave de uma propriedade de x e o de g como valor. -->

<a name="evaluation_example_1"></a>
#### Exemplo de avaliação 1

A expressão `y = x = f()` equivale a `y = (x = f())` porque o operador de atribuição `=` tem [associatividade à direita](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence#precedence_and_associativity). Mesmo assim, a avaliação começa pela esquerda.

1. Começa a avaliação da expressão de atribuição `y = x = f()`.
   1. O `y` à esquerda da atribuição é resolvido como uma referência à variável chamada `y`.
   2. Começa a avaliação de `x = f()`.
      1. O `x` à esquerda dessa atribuição é resolvido como uma referência à variável chamada `x`.
      2. A chamada `f()` exibe “F!” no console e produz o número `2`.
      3. O resultado `2` de `f()` é atribuído a `x`.
   3. Termina a avaliação da expressão `x = f()`. O resultado é o novo valor de `x`, ou seja, `2`.
   4. Esse mesmo `2` é atribuído a `y`.
2. Termina a avaliação de `y = x = f()`. O resultado é o novo valor de `y`, que é `2`. Tanto `x` quanto `y` receberam `2` e o console exibiu “F!”.

<a name="evaluation_example_2"></a>
#### Exemplo de avaliação 2

A avaliação de `y = [ f(), x = g() ]` também segue da esquerda para a direita.

1. Começa a avaliação da expressão de atribuição `y = [ f(), x = g() ]`.
   1. O `y` do lado esquerdo é resolvido como uma referência à variável chamada `y`.
   2. Começa a avaliação do literal de array interno `[ f(), x = g() ]`.
      1. A chamada `f()` exibe “F!” no console e produz o número `2`.
      2. Começa a avaliação da atribuição `x = g()`.
         1. O `x` à esquerda dessa atribuição é resolvido como uma referência à variável chamada `x`.
         2. A chamada `g()` exibe “G!” no console e produz o número `3`.
         3. O resultado `3` de `g()` é atribuído a `x`.
      3. Termina a avaliação de `x = g()`. O resultado é o novo valor de `x`, ou seja, `3`. Esse `3` torna-se o próximo elemento do literal de array, depois do `2` obtido com `f()`.
   3. Termina a avaliação do literal de array interno `[ f(), x = g() ]`. O resultado é um array com dois valores, `[ 2, 3 ]`.
   4. Esse array `[ 2, 3 ]` é atribuído a `y`.
2. Termina a avaliação de `y = [ f(), x = g() ]`. O resultado é o novo valor de `y`, que é `[ 2, 3 ]`. Agora `x` vale `3`, `y` contém `[ 2, 3 ]` e o console exibiu “F!” seguido de “G!”.

<a name="evaluation_example_3"></a>
#### Exemplo de avaliação 3

O JavaScript também avalia `x[f()] = g()` da esquerda para a direita. Neste exemplo, partimos do princípio de que `x` já contém um objeto. Para saber mais, leia [Como trabalhar com objetos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects).

1. Começa a avaliação da expressão de atribuição `x[f()] = g()`.
   1. Começa a avaliação do acesso à propriedade `x[f()]` do lado esquerdo.
      1. Nesse acesso, `x` é resolvido como uma referência à variável chamada `x`.
      2. Em seguida, a chamada `f()` exibe “F!” no console e produz o número `2`.
   2. Termina a avaliação do acesso à propriedade `x[f()]`. O resultado é uma referência à propriedade `x[2]`.
   3. A chamada `g()` exibe “G!” no console e produz o número `3`.
   4. Esse `3` é atribuído a `x[2]`. Este passo só funciona se `x` contiver um [objeto](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects).
2. Termina a avaliação de `x[f()] = g()`. O resultado é o novo valor de `x[2]`, ou seja, `3`. A propriedade `x[2]` recebeu `3` e o console exibiu “F!” seguido de “G!”.

<a name="avoid_assignment_chains"></a>
### Evite encadear atribuições

Encadear atribuições ou aninhá-las em outras expressões pode gerar comportamentos inesperados. Por isso, [evite encadear atribuições na mesma instrução](https://github.com/airbnb/javascript/blob/master/README.md#variables--no-chain-assignment).

Em especial, encadear variáveis em uma instrução com [`const`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const), [`let`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let) ou [`var`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var) muitas vezes dá errado. Só a variável mais externa, à esquerda de todas as outras, é declarada. As demais variáveis da cadeia ficam fora da declaração com `const`, `let` ou `var`. Observe.

```js
const z = y = x = f();
```

<!-- fala: A linha começa com const z, depois vem igual a y, igual a x, igual ao resultado de f. A leitura rápida pode dar a impressão de que há três constantes novas. -->

À primeira vista, parece que a instrução declara as variáveis `x`, `y` e `z`. Porém, ela declara apenas `z`. Se `x` e `y` ainda não existirem, o código faz referências inválidas a variáveis inexistentes em [strict mode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode). Pior ainda, em [sloppy mode](https://developer.mozilla.org/en-US/docs/Glossary/Sloppy_mode), pode criar implicitamente [variáveis globais](https://developer.mozilla.org/en-US/docs/Glossary/Global_variable) para `x` e `y`.

<a name="comparison_operators"></a>
## Operadores de comparação

Um operador de comparação compara os operandos e devolve um valor lógico conforme a comparação seja verdadeira ou falsa. Os operandos podem ser números, strings, valores lógicos ou [objetos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects). A comparação entre strings segue a ordem lexicográfica padrão, com base nos valores Unicode. Na maioria dos casos, se os tipos dos operandos forem diferentes, JavaScript tenta convertê-los para um tipo adequado à comparação. Em geral, isso leva a uma comparação numérica. As exceções a essa conversão de tipos são os operadores `===` e `!==`, que verificam a igualdade e a desigualdade estritas. Eles fazem a verificação sem tentar converter os operandos para tipos compatíveis. A tabela abaixo apresenta os operadores de comparação com base neste código.

```js
const var1 = 3;
const var2 = 4;
```

<!-- fala: As constantes var um e var dois têm os valores três e quatro, respectivamente. Vamos comparar esses números entre si e com textos. -->

**Operadores de comparação**

| Operador | Descrição | Exemplos que retornam true |
| --- | --- | --- |
| [Igualdade](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Equality) (`==`) | Retorna `true` se os operandos forem iguais. | `3 == var1`, `"3" == var1` e `3 == '3'` |
| [Desigualdade](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Inequality) (`!=`) | Retorna `true` se os operandos forem diferentes. | `var1 != 4` e `var2 != "3"` |
| [Igualdade estrita](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality) (`===`) | Retorna `true` se os operandos forem iguais e do mesmo tipo. Veja também [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) e [igualdade e identidade em JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness). | `3 === var1` |
| [Desigualdade estrita](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_inequality) (`!==`) | Retorna `true` se os operandos forem do mesmo tipo com valores diferentes ou se forem de tipos diferentes. | `var1 !== "3"` e `3 !== '3'` |
| [Maior que](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Greater_than) (`>`) | Retorna `true` se o operando da esquerda for maior que o da direita. | `var2 > var1` e `"12" > 2` |
| [Maior ou igual](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Greater_than_or_equal) (`>=`) | Retorna `true` se o operando da esquerda for maior ou igual ao da direita. | `var2 >= var1` e `var1 >= 3` |
| [Menor que](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Less_than) (`<`) | Retorna `true` se o operando da esquerda for menor que o da direita. | `var1 < var2` e `"2" < 12` |
| [Menor ou igual](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Less_than_or_equal) (`<=`) | Retorna `true` se o operando da esquerda for menor ou igual ao da direita. | `var1 <= var2` e `var2 <= 5` |

> [!NOTE]
> O símbolo `=>` faz parte da sintaxe de [arrow functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions). Ele não serve para fazer comparações.

<a name="arithmetic_operators"></a>
## Operadores aritméticos

Um operador aritmético recebe valores numéricos como operandos, sejam eles literais ou variáveis, e devolve um único valor numérico. As operações aritméticas padrão são adição (`+`), subtração (`-`), multiplicação (`*`) e divisão (`/`). Com números de ponto flutuante, esses operadores se comportam como na maioria das outras linguagens. Observe, em particular, que dividir um número positivo por zero pode resultar em [`Infinity`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Infinity). Veja um exemplo de divisão.

```js
1 / 2; // 0.5
1 / 2 === 1.0 / 2.0; // this is true
```

<!-- fala: Um dividido por dois resulta em zero vírgula cinco. Uma comparação estrita entre esse resultado e o de um ponto zero dividido por dois ponto zero retorna verdadeiro. -->

Além das operações aritméticas padrão (`+`, `-`, `*`, `/`), JavaScript oferece os operadores da tabela a seguir.

**Operadores aritméticos**

| Operador | Descrição | Exemplo |
| --- | --- | --- |
| [Resto](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Remainder) (`%`) | Operador binário. Retorna o resto da divisão dos dois operandos. | `12 % 5` retorna `2`. |
| [Incremento](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Increment) (`++`) | Operador unário. Soma uma unidade ao operando. Como prefixo (`++x`), retorna o valor depois de somar um. Como pós-fixo (`x++`), retorna o valor anterior à soma. | Se `x` vale `3`, `++x` muda `x` para `4` e retorna `4`. Partindo do mesmo `3`, `x++` retorna `3` e deixa `x` com valor `4`. |
| [Decremento](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Decrement) (`--`) | Operador unário. Subtrai uma unidade do operando. O retorno segue a mesma regra do incremento. | Se `x` vale `3`, `--x` muda `x` para `2` e retorna `2`. Partindo de `3`, `x--` retorna `3` e deixa `x` com valor `2`. |
| [Negação unária](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Unary_negation) (`-`) | Operador unário. Retorna o oposto do operando. | Se `x` vale `3`, `-x` retorna `-3`. |
| [Mais unário](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Unary_plus) (`+`) | Operador unário. Se o operando ainda não for um número, tenta [convertê-lo em número](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number#number_coercion). | `+"3"` retorna `3`. `+true` retorna `1`. |
| [Exponenciação](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Exponentiation) (`**`) | Calcula a potência da `base` elevada ao `expoente`, representada matematicamente por `base^expoente`. | `2 ** 3` retorna `8`. `10 ** -1` retorna `0.1`. |

<a name="bitwise_operators"></a>
## Operadores bit a bit

Ao trabalhar com valores do tipo Number, um operador bit a bit, ou _bitwise_, trata os operandos como conjuntos de 32 bits, zeros e uns, independentemente de terem sido escritos em decimal, hexadecimal ou octal. Por exemplo, o número nove em decimal tem a representação binária 1001. Os operadores bit a bit trabalham com essas representações binárias e devolvem valores numéricos comuns de JavaScript.

A tabela reúne os operadores bit a bit da linguagem.

| Operador | Uso | Descrição |
| --- | --- | --- |
| [AND bit a bit](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_AND) | `a & b` | Produz um bit 1 em cada posição em que os bits correspondentes dos dois operandos valem 1. |
| [OR bit a bit](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_OR) | `a \| b` | Produz um bit 0 em cada posição em que os bits correspondentes dos dois operandos valem 0. |
| [XOR bit a bit](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_XOR) | `a ^ b` | Produz 0 onde os bits correspondentes são iguais e 1 onde são diferentes. |
| [NOT bit a bit](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_NOT) | `~ a` | Inverte os bits do operando. |
| [Deslocamento à esquerda](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Left_shift) | `a << b` | Desloca a representação binária de `a` por `b` posições para a esquerda, inserindo zeros pela direita. |
| [Deslocamento à direita com propagação do sinal](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Right_shift) | `a >> b` | Desloca a representação binária de `a` por `b` posições para a direita e descarta os bits que saem. |
| [Deslocamento à direita com preenchimento por zeros](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Unsigned_right_shift) | `a >>> b` | Desloca a representação binária de `a` por `b` posições para a direita, descarta os bits que saem e insere zeros pela esquerda. |

<a name="bitwise_logical_operators"></a>
### Operadores lógicos bit a bit

Para entender como funcionam os operadores lógicos bit a bit, imagine os seguintes passos.

- Os operandos do tipo Number são convertidos em inteiros de 32 bits, representados por sequências de zeros e uns. Nos números com mais de 32 bits, os bits mais significativos são descartados. Por exemplo, o inteiro a seguir tem mais de 32 bits e passa por essa conversão.

  ```plain
  Before: 1110 0110 1111 1010 0000 0000 0000 0110 0000 0000 0001
  After:                 1010 0000 0000 0000 0110 0000 0000 0001
  ```

<!-- fala: O número de entrada tem onze grupos de quatro bits. Para chegar a trinta e dois bits, são descartados os três grupos da esquerda. Restam oito grupos de quatro, começando por um, zero, um, zero e terminando em zero, zero, zero, um. -->

- Cada bit do primeiro operando forma um par com o bit da mesma posição do segundo operando. Primeiro com primeiro, segundo com segundo, e assim por diante.
- O operador é aplicado a cada par e o resultado é construído bit a bit.

Por exemplo, nove em binário é 1001 e quinze é 1111. Ao aplicar os operadores bit a bit a esses valores, obtemos os resultados da tabela.

| Expressão | Resultado | Operação em binário |
| --- | --- | --- |
| `15 & 9` | `9` | `1111 & 1001 = 1001` |
| `15 \| 9` | `15` | `1111 \| 1001 = 1111` |
| `15 ^ 9` | `6` | `1111 ^ 1001 = 0110` |
| `~15` | `-16` | `~ 0000 0000 … 0000 1111 = 1111 1111 … 1111 0000` |
| `~9` | `-10` | `~ 0000 0000 … 0000 1001 = 1111 1111 … 1111 0110` |

Observe que o operador NOT bit a bit inverte todos os 32 bits. Na representação em complemento de dois, valores cujo bit mais significativo, o da extremidade esquerda, é 1 representam números negativos. A expressão `~x` produz o mesmo valor que `-x - 1` para esses inteiros.

<a name="bitwise_shift_operators"></a>
### Operadores de deslocamento de bits

Os operadores de deslocamento recebem dois operandos. O primeiro é o valor a deslocar e o segundo indica por quantas posições de bit ele vai se mover. O operador escolhido determina a direção do deslocamento.

Para números comuns, os operadores de deslocamento convertem os operandos em inteiros de 32 bits. O tipo do resultado pode ser [`Number`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number) ou [`BigInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt). Nas operações compatíveis, se o operando da esquerda for do tipo [`BigInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt), o resultado será [`BigInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt). Nos demais casos, o resultado será [`Number`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number).

A tabela a seguir apresenta os operadores de deslocamento.

**Operadores de deslocamento de bits**

| Operador | Descrição | Exemplo |
| --- | --- | --- |
| [Deslocamento à esquerda](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Left_shift) (`<<`) | Move o primeiro operando para a esquerda pelo número de bits indicado. Descarta os bits que ultrapassam o limite esquerdo e preenche com zeros pela direita. | `9 << 2` resulta em `36`. Deslocar `1001` dois bits à esquerda produz `100100`, que corresponde a 36. |
| [Deslocamento à direita com propagação do sinal](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Right_shift) (`>>`) | Move o primeiro operando para a direita pelo número de bits indicado. Descarta os bits que ultrapassam o limite direito e preenche a esquerda com cópias do bit mais à esquerda. | `9 >> 2` resulta em `2`. Deslocar `1001` dois bits à direita produz `10`, que corresponde a 2. Da mesma maneira, `-9 >> 2` resulta em `-3`, pois o sinal é preservado. |
| [Deslocamento à direita com preenchimento por zeros](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Unsigned_right_shift) (`>>>`) | Move o primeiro operando para a direita pelo número de bits indicado. Descarta os bits que ultrapassam o limite direito e preenche a esquerda com zeros. | `19 >>> 2` resulta em `4`. Deslocar `10011` dois bits à direita produz `100`, que corresponde a 4. Para inteiros não negativos na faixa com sinal, preencher com zeros ou propagar o sinal dá o mesmo resultado. |

<a name="logical_operators"></a>
## Operadores lógicos

É comum usar operadores lógicos com valores booleanos. Nesse caso, o resultado também é booleano. No entanto, `&&`, `||` e `??` devolvem o valor de um dos operandos fornecidos. Se você usar valores de outro tipo, o resultado também poderá ser de outro tipo. Por isso, uma descrição mais precisa para esses três seria “operadores de seleção de valor”. A tabela a seguir explica os operadores lógicos.

**Operadores lógicos**

| Operador | Uso | Descrição |
| --- | --- | --- |
| [AND lógico](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_AND) (`&&`) | `expr1 && expr2` | Retorna `expr1` se esse valor puder ser convertido em `false`. Caso contrário, retorna `expr2`. Com booleanos, `&&` retorna `true` se os dois operandos forem verdadeiros. Nos demais casos, retorna `false`. |
| [OR lógico](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_OR) (`\|\|`) | `expr1 \|\| expr2` | Retorna `expr1` se esse valor puder ser convertido em `true`. Caso contrário, retorna `expr2`. Com booleanos, `\|\|` retorna `true` se pelo menos um dos operandos for verdadeiro. Se ambos forem falsos, retorna `false`. |
| [Nullish coalescing](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing) (`??`) | `expr1 ?? expr2` | Retorna `expr1` se o valor for diferente de `null` e de `undefined`. Caso contrário, retorna `expr2`. |
| [NOT lógico](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_NOT) (`!`) | `!expr` | Retorna `false` se o único operando puder ser convertido em `true`. Caso contrário, retorna `true`. |

Alguns exemplos de expressões que podem ser convertidas em `false` são as que produzem `null`, `0`, `0n`, `NaN`, a string vazia (`""`) ou `undefined`.

Veja exemplos com o operador `&&`, o AND lógico.

```js
const a1 = true && true; // t && t returns true
const a2 = true && false; // t && f returns false
const a3 = false && true; // f && t returns false
const a4 = false && 3 === 4; // f && f returns false
const a5 = "Cat" && "Dog"; // t && t returns Dog
const a6 = false && "Cat"; // f && t returns false
const a7 = "Cat" && false; // t && f returns false
```

<!-- fala: Verdadeiro e verdadeiro resulta em verdadeiro. Nas outras três combinações booleanas do exemplo, há pelo menos um falso e o resultado é falso. Com os textos Cat e Dog, o AND devolve Dog. Ao combinar falso com Cat, o resultado é falso em qualquer das ordens. -->

Veja exemplos com o operador `||`, o OR lógico.

```js
const o1 = true || true; // t || t returns true
const o2 = false || true; // f || t returns true
const o3 = true || false; // t || f returns true
const o4 = false || 3 === 4; // f || f returns false
const o5 = "Cat" || "Dog"; // t || t returns Cat
const o6 = false || "Cat"; // f || t returns Cat
const o7 = "Cat" || false; // t || f returns Cat
```

<!-- fala: Nas três primeiras combinações, há pelo menos um verdadeiro e o resultado é verdadeiro. Com dois falsos, o resultado é falso. Com os textos Cat e Dog, o OR devolve Cat. Ao combinar falso com Cat, o resultado é a string Cat nas duas ordens. -->

Veja exemplos com o operador `??`, chamado de _nullish coalescing_.

```js
const n1 = null ?? 1; // 1
const n2 = undefined ?? 2; // 2
const n3 = false ?? 3; // false
const n4 = 0 ?? 4; // 0
```

<!-- fala: Quando o primeiro valor é null, usamos a alternativa um. Com undefined, usamos a alternativa dois. Já o valor falso é mantido, mesmo com a alternativa três. E o zero é mantido, mesmo com a alternativa quatro. -->

Observe que `??` funciona de maneira parecida com `||`, mas só devolve a segunda expressão quando a primeira tem um valor [nullish](https://developer.mozilla.org/en-US/docs/Glossary/Nullish), ou seja, [`null`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/null) ou [`undefined`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/undefined). Para fornecer um valor padrão quando o que recebemos pode ser `null` ou `undefined`, `??` é uma alternativa melhor que `||`. Isso vale especialmente quando `''` ou `0` são valores válidos que precisam ser preservados.

Veja exemplos com o operador `!`, o NOT lógico.

```js
const n1 = !true; // !t returns false
const n2 = !false; // !f returns true
const n3 = !"Cat"; // !t returns false
```

<!-- fala: Negar verdadeiro produz falso. Negar falso produz verdadeiro. A string Cat tem conteúdo e seria convertida em verdadeiro. A negação dela retorna falso. -->

<a name="short-circuit_evaluation"></a>
### Avaliação por curto-circuito

Ao avaliar expressões lógicas da esquerda para a direita, o JavaScript verifica se pode encerrar a avaliação por “curto-circuito”. Estas são as regras.

- `falsy && qualquerCoisa` encerra a avaliação e devolve o valor falsy.
- `truthy || qualquerCoisa` encerra a avaliação e devolve o valor truthy.
- `nonNullish ?? qualquerCoisa` encerra a avaliação e devolve o valor que não é nullish.

As regras da lógica garantem que essas avaliações sempre estejam corretas. Observe que a parte _qualquerCoisa_ das expressões acima fica sem ser avaliada. Com isso, qualquer efeito colateral que ela causaria também deixa de ocorrer.

<a name="bigint_operators"></a>
## Operadores de BigInt

A maioria dos operadores que podem ser usados entre números também funciona entre valores do tipo [`BigInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt).

```js
// BigInt addition
const a = 1n + 2n; // 3n
// Division with BigInts round towards zero
const b = 1n / 2n; // 0n
// Bitwise operations with BigInts do not truncate either side
const c = 40000000000000000n >> 2n; // 10000000000000000n
```

<!-- fala: A soma de um e dois como BigInt produz três como BigInt. Na divisão de um por dois, o resultado é arredondado em direção a zero, então obtemos zero. Por fim, deslocamos quarenta quadrilhões dois bits para a direita. Obtemos dez quadrilhões, sem limitar os operandos a trinta e dois bits. -->

Uma exceção é o [deslocamento à direita sem sinal (`>>>`)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Unsigned_right_shift), que não está definido para BigInt. Um BigInt tem largura variável. Por isso, tecnicamente, não há um “bit mais alto” fixo.

```js
const d = 8n >>> 2n; // TypeError: BigInts have no unsigned right shift, use >> instead
```

<!-- fala: Tentar deslocar o BigInt oito duas posições à direita usando três sinais de maior que gera um TypeError. A mensagem sugere usar dois sinais de maior que, que preservam o sinal. -->

BigInts e números comuns não são intercambiáveis. Você não pode misturá-los no mesmo cálculo.

```js
const a = 1n + 2; // TypeError: Cannot mix BigInt and other types
```

<!-- fala: Somar o BigInt um, escrito com a letra n no fim, ao número comum dois produz um TypeError por misturar os tipos. -->

Isso acontece porque BigInt não é nem um subconjunto nem um superconjunto dos números comuns. Com BigInt, é possível representar inteiros grandes com precisão maior do que com Number. Já as partes fracionárias ficam fora do que BigInt pode representar. Uma conversão implícita em qualquer das direções poderia perder precisão. Faça uma conversão explícita para indicar se você quer uma operação com Number ou com BigInt.

```js
const a = Number(1n) + 2; // 3
const b = 1n + BigInt(2); // 3n
```

<!-- fala: Na primeira soma, a função Number converte o BigInt um para número comum. Somando dois, obtemos o número três. Na segunda, a função BigInt converte o dois. Agora a soma dos dois BigInts resulta no BigInt três. -->

Você pode comparar BigInts com números comuns.

```js
const a = 1n > 2; // false
const b = 3 > 2n; // true
```

<!-- fala: O BigInt um é maior que o número dois? Falso. O número três é maior que o BigInt dois? Verdadeiro. -->

<a name="string_operators"></a>
## Operadores de strings

Além dos operadores de comparação, que também funcionam com strings, você pode usar o operador de concatenação (`+`). Ele junta duas strings e devolve outra formada pela união dos textos dos dois operandos.

Veja um exemplo.

```js
console.log("my " + "string"); // console logs the string "my string".
```

<!-- fala: A primeira string contém a palavra my seguida de espaço. A segunda contém a palavra string. O console mostra as duas palavras juntas, com o espaço entre elas. -->

O operador de atribuição abreviada `+=` também permite concatenar strings.

Veja outro exemplo.

```js
let myString = "alpha";
myString += "bet"; // evaluates to "alphabet" and assigns this value to myString.
```

<!-- fala: A variável my String começa com o texto alpha. Com mais igual, acrescentamos o texto bet ao fim. O resultado é a palavra alphabet, que fica guardada na própria variável. -->

<a name="conditional_ternary_operator"></a>
## Operador condicional ou ternário

O [operador condicional](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Conditional_operator) é o único operador de JavaScript que recebe três operandos. Conforme a condição, ele assume um de dois valores possíveis. A sintaxe é a seguinte.

```js
condition ? val1 : val2
```

<!-- fala: Escrevemos uma condição, um ponto de interrogação, o primeiro valor, dois pontos e o segundo valor. -->

Se `condition` for verdadeira, o resultado do operador será `val1`. Caso contrário, será `val2`. Você pode usar o operador condicional em qualquer lugar onde usaria um operador comum.

Veja um exemplo.

```js
const status = age >= 18 ? "adult" : "minor";
```

<!-- fala: A expressão verifica se a idade é maior ou igual a dezoito. Depois do ponto de interrogação vem a string adult. Depois dos dois pontos vem a string minor. -->

Essa instrução atribui o valor `"adult"` à variável `status` se `age` for igual ou superior a dezoito. Caso contrário, atribui `"minor"` a `status`.

<a name="comma_operator"></a>
## Operador vírgula

O [operador vírgula](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Comma_operator) (`,`) avalia os dois operandos e retorna o valor do último. Seu principal uso é no laço `for`, em que permite atualizar várias variáveis a cada passagem. Em outros lugares, o uso desnecessário costuma ser considerado uma prática ruim. Muitas vezes você pode e deve escrever duas instruções separadas.

Por exemplo, se `a` for um array bidimensional com dez elementos de um lado, o código a seguir usa o operador vírgula para atualizar duas variáveis de uma vez. Ele exibe os valores dos elementos na diagonal do array.

```js
const x = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const a = [x, x, x, x, x];

for (let i = 0, j = 9; i <= j; i++, j--) {
  //                              ^
  console.log(`a[${i}][${j}]= ${a[i][j]}`);
}
```

<!-- fala: Criamos uma linha x com os números de zero a nove e colocamos cinco referências a essa linha no array a. No for, i começa em zero e j em nove. Enquanto i for menor ou igual a j, mostramos a posição e o valor. A vírgula separa o incremento de i e o decremento de j. Assim, lemos os valores nove, oito, sete, seis e cinco na diagonal. -->

<a name="unary_operators"></a>
## Operadores unários

Uma operação unária tem um só operando.

<a name="delete"></a>
### delete

O operador [`delete`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/delete) remove uma propriedade de um objeto. Veja a sintaxe.

```js
delete object.property;
delete object[propertyKey];
delete objectName[index];
```

<!-- fala: Você pode escrever delete seguido do objeto e da propriedade separada por um ponto, usar a chave entre colchetes ou informar entre colchetes o índice de um elemento. -->

Aqui, `object` é o nome de um objeto, `property` é uma propriedade existente e `propertyKey` é uma string ou um símbolo que identifica uma propriedade existente.

Quando o operador `delete` tem sucesso, ele remove a propriedade do objeto. Em um caso simples, uma tentativa posterior de acessá-la produz `undefined`. O operador retorna `true` se a operação for possível e `false` se não for possível.

```js
delete Math.PI; // returns false (cannot delete non-configurable properties)

const myObj = { h: 4 };
delete myObj.h; // returns true (can delete user-defined properties)
```

<!-- fala: A propriedade PI de Math não é configurável. Tentar removê-la fora do modo estrito devolve falso. Depois criamos um objeto com uma propriedade h de valor quatro. Essa propriedade pode ser removida e o resultado de delete é verdadeiro. -->

<a name="deleting_array_elements"></a>
#### Como remover elementos de um array

Arrays são objetos, portanto é tecnicamente possível remover elementos com `delete`. Entretanto, isso é considerado má prática. Procure evitar esse uso. Ao remover uma propriedade de um array, o comprimento dele permanece igual e os outros elementos mantêm os índices originais. Se a intenção for manter o comprimento e os índices, prefira sobrescrever o elemento com `undefined`. Para manipular o array de fato, use os vários métodos disponíveis, como [`splice`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/splice).

<a name="typeof"></a>
### typeof

O operador [`typeof`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof) devolve uma string que indica o tipo do operando fornecido. Na sintaxe, `operand` é a string, a variável, a palavra-chave ou o objeto cujo tipo queremos descobrir. Os parênteses são opcionais.

Imagine que você tenha definido as variáveis abaixo.

```js
const myFun = () => 5 + 2;
const shape = "round";
const size = 1;
const foo = ["Apple", "Mango", "Orange"];
const today = new Date();
```

<!-- fala: My Fun é uma função que soma cinco e dois. Shape guarda a palavra round e size guarda o número um. Foo contém um array com os nomes de três frutas. Today contém um novo objeto Date. -->

O operador `typeof` fornece os seguintes resultados para essas variáveis.

```js
typeof myFun; // returns "function"
typeof shape; // returns "string"
typeof size; // returns "number"
typeof foo; // returns "object"
typeof today; // returns "object"
typeof doesntExist; // returns "undefined"
```

<!-- fala: Para my Fun, obtemos function. Para shape, string. Para size, number. Tanto o array foo quanto a data today produzem object. Ao testar o identificador que nunca foi declarado, o resultado é a string undefined. -->

Para as palavras-chave `true` e `null`, os resultados de `typeof` são estes.

```js
typeof true; // returns "boolean"
typeof null; // returns "object"
```

<!-- fala: O tipo de true é boolean. Um detalhe histórico da linguagem é que typeof aplicado a null devolve a string object. -->

Para um número ou uma string, `typeof` produz os seguintes resultados.

```js
typeof 62; // returns "number"
typeof "Hello world"; // returns "string"
```

<!-- fala: Para sessenta e dois, o resultado é number. Para a saudação Hello world entre aspas, é string. -->

Ao consultar uma propriedade com `typeof`, você obtém o tipo do valor que ela contém.

```js
typeof document.lastModified; // returns "string"
typeof window.length; // returns "number"
typeof Math.LN2; // returns "number"
```

<!-- fala: A propriedade last Modified de document contém uma string. A propriedade length de window e a constante matemática LN dois têm o tipo number. -->

Para métodos e funções, `typeof` produz os seguintes resultados.

```js
typeof blur; // returns "function"
typeof parseInt; // returns "function"
typeof shape.split; // returns "function"
```

<!-- fala: A função blur, a função parse Int e o método split da string guardada em shape produzem, todos eles, o resultado function. -->

Para objetos predefinidos, os resultados de `typeof` são estes.

```js
typeof Date; // returns "function"
typeof Function; // returns "function"
typeof Math; // returns "object"
typeof Option; // returns "function"
typeof String; // returns "function"
```

<!-- fala: Os construtores Date e Function têm tipo function. Math tem tipo object. Para os construtores Option e String, o resultado volta a ser function. -->

<a name="void"></a>
### void

O operador [`void`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/void) indica que uma expressão deve ser avaliada e seu resultado descartado. O valor da operação é `undefined`. Na sintaxe desse operador, `expression` representa a expressão JavaScript a avaliar. Os parênteses em torno dela são opcionais, mas usá-los é uma boa prática para evitar problemas de precedência.

<a name="relational_operators"></a>
## Operadores relacionais

Um operador relacional compara os operandos e devolve um valor booleano conforme o resultado da comparação.

<a name="in"></a>
### in

O operador [`in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/in) devolve `true` se a propriedade especificada estiver presente no objeto indicado. Veja a sintaxe.

```js
propNameOrNumber in objectName
```

<!-- fala: À esquerda de in, colocamos o nome ou o número da propriedade. À direita, o objeto em que a pesquisa deve ser feita. -->

Aqui, `propNameOrNumber` é uma expressão do tipo string, número ou símbolo que representa o nome de uma propriedade ou um índice de array. O termo `objectName` indica o nome de um objeto.

Os exemplos a seguir mostram alguns usos do operador `in`.

```js
// Arrays
const trees = ["redwood", "bay", "cedar", "oak", "maple"];
0 in trees; // returns true
3 in trees; // returns true
6 in trees; // returns false
"bay" in trees; // returns false
// (you must specify the index number, not the value at that index)
"length" in trees; // returns true (length is an Array property)

// built-in objects
"PI" in Math; // returns true
const myString = new String("coral");
"length" in myString; // returns true

// Custom objects
const myCar = { make: "Honda", model: "Accord", year: 1998 };
"make" in myCar; // returns true
"model" in myCar; // returns true
```

<!-- fala: O array trees contém cinco nomes de árvores. Os índices zero e três existem, o índice seis não. A palavra bay está guardada no array, mas é um valor, e o operador procura chaves. Por isso, a busca por bay dá falso. Já a propriedade length existe. PI está em Math e length também está no objeto String criado com a palavra coral. Por fim, o objeto que descreve um Honda Accord de mil novecentos e noventa e oito contém as propriedades make e model. As duas buscas dão verdadeiro. -->

<a name="instanceof"></a>
### instanceof

O operador [`instanceof`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/instanceof) devolve `true` se o objeto indicado for uma instância do tipo especificado. A sintaxe é a seguinte.

```js
object instanceof objectType
```

<!-- fala: Escreva o objeto a verificar, a palavra instanceof e o construtor que representa o tipo. -->

Aqui, `object` é o objeto a comparar com `objectType`. O termo `objectType` representa um construtor de um tipo, como [`Map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map) ou [`Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array).

Use `instanceof` quando precisar confirmar o tipo de um objeto durante a execução. Ao capturar exceções, por exemplo, você pode escolher diferentes caminhos de tratamento conforme o tipo da exceção lançada.

No código abaixo, `instanceof` verifica se `obj` é um objeto `Map`. Como `obj` realmente é um `Map`, o programa executa as instruções dentro do bloco `if`.

```js
const obj = new Map();
if (obj instanceof Map) {
  // statements to execute
}
```

<!-- fala: A constante obj recebe um novo Map. No if, o teste obj instanceof Map dá verdadeiro, e o programa entra no bloco. -->

<a name="basic_expressions"></a>
## Expressões básicas

No fim das contas, todos os operadores atuam sobre uma ou mais expressões básicas. Entre elas estão os [identificadores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types#declarations) e os [literais](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types#literals). Há também outros tipos, que vamos apresentar brevemente a seguir. As respectivas seções da referência explicam em detalhes o significado e o comportamento de cada um.

<a name="this"></a>
### this

A palavra-chave [`this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this) costuma aparecer dentro de funções. Em geral, quando uma função é associada a um objeto como método, `this` se refere ao objeto sobre o qual o método foi chamado. É como um parâmetro oculto passado à função. Como `this` é uma expressão cujo resultado é o objeto, você pode usar todas as operações de objeto que já estudamos.

```js
this["propertyName"];
this.propertyName;
doSomething(this);
```

<!-- fala: Podemos acessar uma propriedade de this usando colchetes com o nome entre aspas ou usando um ponto seguido do nome. Também dá para passar this como argumento para outra função. -->

Imagine, por exemplo, que uma função esteja definida desta maneira.

```js
function getFullName() {
  return `${this.firstName} ${this.lastName}`;
}
```

<!-- fala: A função get Full Name usa um template literal para juntar as propriedades first Name e last Name de this, com um espaço entre elas. -->

Agora podemos associar essa função a um objeto. Ao ser chamada, ela vai usar as propriedades daquele objeto.

```js
const person1 = {
  firstName: "Chris",
  lastName: "Martin",
};

const person2 = {
  firstName: "Chester",
  lastName: "Bennington",
};

// Attach the same function
person1.getFullName = getFullName;
person2.getFullName = getFullName;

console.log(person1.getFullName()); // "Chris Martin"
console.log(person2.getFullName()); // "Chester Bennington"
```

<!-- fala: Criamos um objeto com o nome Chris Martin e outro com o nome Chester Bennington. Os dois recebem a mesma função get Full Name. Chamada no primeiro, ela devolve Chris Martin. Chamada no segundo, devolve Chester Bennington. -->

<a name="grouping_operator"></a>
### Operador de agrupamento

O operador de agrupamento `( )` controla a precedência da avaliação de expressões. Por exemplo, na ordem padrão, multiplicação e divisão vêm antes de adição e subtração. Você pode usar os parênteses para fazer a soma primeiro.

```js
const a = 1;
const b = 2;
const c = 3;

// default precedence
a + b * c; // 7
// evaluated by default like this
a + (b * c); // 7

// now overriding precedence
// addition before multiplication
(a + b) * c; // 9

// which is equivalent to
a * c + b * c; // 9
```

<!-- fala: A vale um, b vale dois e c vale três. A mais b vezes c vale sete. Colocar a multiplicação entre parênteses mantém esse resultado. Quando os parênteses agrupam a mais b, somamos primeiro e depois multiplicamos por três, chegando a nove. Pela distributiva, a vezes c mais b vezes c também dá nove. -->

<a name="property_accessor"></a>
### Acesso a propriedades

A sintaxe de [acesso a propriedades](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Property_accessors) permite obter valores das propriedades de objetos usando a notação de ponto ou a notação de colchetes.

```js
object.property;
object["property"];
```

<!-- fala: A primeira linha usa um ponto antes do nome da propriedade. A segunda usa o nome entre aspas e colchetes para ler exatamente a mesma propriedade. -->

O guia sobre [como trabalhar com objetos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects) apresenta as propriedades de objetos com mais detalhes.

<a name="optional_chaining"></a>
### Encadeamento opcional

A sintaxe de [encadeamento opcional](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining), ou _optional chaining_ (`?.`), realiza a operação encadeada em um objeto quando ele está definido e é diferente de `null`. Caso contrário, encerra a avaliação por curto-circuito e devolve `undefined`. Assim, você pode trabalhar com um valor que talvez seja `null` ou `undefined` sem provocar um `TypeError` por causa dessa ausência.

```js
maybeObject?.property;
maybeObject?.[property];
maybeFunction?.();
```

<!-- fala: Com o ponto de interrogação seguido de ponto, podemos testar o acesso a uma propriedade pelo nome, o acesso com chave entre colchetes ou uma chamada de função. Se o valor antes desse operador for null ou undefined, a operação para ali e o resultado é undefined. -->

<a name="new"></a>
### new

Você pode usar o operador [`new`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new) para criar uma instância de um tipo de objeto que você definiu ou de um dos tipos de objeto disponíveis na linguagem. Use `new` desta forma.

```js
const objectName = new ObjectType(param1, param2, /* …, */ paramN);
```

<!-- fala: Criamos uma constante para guardar o novo objeto. Depois de new, escrevemos o nome do construtor e passamos a lista de parâmetros entre parênteses. -->

<a name="super"></a>
### super

A palavra-chave [`super`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super) permite chamar funções definidas no objeto pai. Ao trabalhar com [classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes), por exemplo, você pode usá-la para chamar o construtor da classe pai.

```js
super(args); // calls the parent constructor.
super.functionOnParent(args);
```

<!-- fala: Na primeira linha, super recebe os argumentos entre parênteses para chamar o construtor da classe pai. Na segunda, super seguido de um ponto e do nome da função chama um método da classe pai com os argumentos indicados. -->
