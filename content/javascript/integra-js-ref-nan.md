A propriedade global **`NaN`** representa o valor *Not-a-Number*, ou “não é um número”.

<a name="try_it"></a>
## Experimente

[Abra a demonstração interativa de `NaN` na MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/NaN?exemplo=interativo#try_it).

```js
function sanitize(x) {
  if (isNaN(x)) {
    return NaN;
  }
  return x;
}

console.log(sanitize("1"));
// Expected output: "1"

console.log(sanitize("NotANumber"));
// Expected output: NaN
```

<!-- fala: A função sanitize usa o teste global isNaN. Se o teste der verdadeiro, devolve NaN. Caso contrário, devolve o próprio argumento. O texto com o dígito um passa pelo teste e continua sendo uma string. Já o texto Not A Number não pode ser convertido em número e a função devolve NaN. -->

<a name="value"></a>
## Valor

O mesmo valor numérico de [`Number.NaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/NaN).

| Atributo de `NaN` | Valor |
| --- | --- |
| Permite alteração do valor (`writable`) | Não |
| É enumerável (`enumerable`) | Não |
| É configurável (`configurable`) | Não |

<a name="description"></a>
## Descrição

`NaN` é uma propriedade do *objeto global*. Em outras palavras, é uma variável no escopo global.

Nos navegadores modernos, a propriedade `NaN` não é configurável e não permite escrita. Mesmo em ambientes em que essas restrições não se apliquem, evite sobrescrevê-la.

Há cinco categorias de operações que podem devolver `NaN`.

- Falhas na conversão para número. A conversão pode ser explícita, como em `parseInt("blabla")` e `Number(undefined)`, ou implícita, como em `Math.abs(undefined)`.
- Operações matemáticas cujo resultado não é um número real, como `Math.sqrt(-1)`.
- Formas indeterminadas, como `0 * Infinity`, `1 ** Infinity`, `Infinity / Infinity` e `Infinity - Infinity`.
- Métodos ou expressões cujo operando já é `NaN` ou se torna `NaN` por coerção, como `7 ** NaN` e `7 * "blabla"`. Isso significa que `NaN` se propaga.
- Outros casos em que um valor inválido precisa de uma representação numérica. É o caso de uma [data](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date) inválida em `new Date("blabla").getTime()` ou da chamada `"".charCodeAt(1)`.

O valor `NaN` e seu comportamento não foram criados pelo JavaScript. O padrão [IEEE 754](https://en.wikipedia.org/wiki/Double_precision_floating-point_format) especifica sua semântica na aritmética de ponto flutuante, inclusive o fato de que `NaN !== NaN`. Entre os comportamentos de `NaN` estão os seguintes.

- Quando `NaN` participa de uma operação matemática, com exceção das [operações bit a bit](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators#bitwise_shift_operators), o resultado costuma ser `NaN` também. Veja um [contraexemplo mais adiante](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/NaN#silently_escaping_nan).
- Se `NaN` for um dos operandos de qualquer comparação relacional (`>`, `<`, `>=` ou `<=`), o resultado será sempre `false`.
- Nas comparações com [`==`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Equality), [`!=`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Inequality), [`===`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality) e [`!==`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_inequality), `NaN` é considerado diferente de qualquer outro valor, inclusive de outro `NaN`.

`NaN` também é um dos valores [falsy](https://developer.mozilla.org/en-US/docs/Glossary/Falsy) do JavaScript.

<a name="examples"></a>
## Exemplos

<a name="testing_against_nan"></a>
### Como testar se um valor é NaN

Para verificar de forma clara se um valor é `NaN`, use [`Number.isNaN()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isNaN) ou [`isNaN()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/isNaN). Como `NaN` é o único valor considerado diferente de si mesmo, você também pode comparar o valor com ele próprio, usando `x !== x`.

```js
NaN === NaN; // false
Number.NaN === NaN; // false
isNaN(NaN); // true
isNaN(Number.NaN); // true
Number.isNaN(NaN); // true

function valueIsNaN(v) {
  return v !== v;
}
valueIsNaN(1); // false
valueIsNaN(NaN); // true
valueIsNaN(Number.NaN); // true
```

<!-- fala: As duas comparações estritas falham, tanto entre NaN e ele mesmo quanto entre Number ponto NaN e NaN. Já as chamadas a isNaN reconhecem o valor e devolvem verdadeiro. A função definida em seguida testa se o argumento é diferente de si mesmo. Com o número um, ela devolve falso. Com NaN e com Number ponto NaN, devolve verdadeiro. -->

Mas preste atenção à diferença entre `isNaN()` e `Number.isNaN()`. A primeira função devolve `true` se o valor já for `NaN` ou se passar a ser `NaN` depois da coerção para número. A segunda só devolve `true` quando o valor já é `NaN`.

```js
isNaN("hello world"); // true
Number.isNaN("hello world"); // false
```

<!-- fala: A string hello world não pode ser convertida em um número válido. Por isso, o teste global isNaN devolve verdadeiro. Já Number ponto isNaN examina o valor original e devolve falso, porque o que recebeu foi uma string. -->

Pelo mesmo motivo, passar um BigInt para `isNaN()` gera um erro, enquanto `Number.isNaN()` aceita a chamada sem lançar um erro.

```js
isNaN(1n); // TypeError: Conversion from 'BigInt' to 'number' is not allowed.
Number.isNaN(1n); // false
```

<!-- fala: Teste as duas chamadas separadamente. O teste global tenta converter o BigInt um para Number de forma implícita e lança um TypeError. Number ponto isNaN dispensa a conversão e devolve falso. -->

Além disso, alguns métodos de array conseguem localizar `NaN` e outros não. Os métodos de procura de índice [`indexOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/indexOf) e [`lastIndexOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/lastIndexOf) não o encontram. Já a busca por valor com [`includes()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/includes) consegue encontrá-lo.

```js
const arr = [2, 4, NaN, 12];
arr.indexOf(NaN); // -1
arr.includes(NaN); // true

// Methods accepting a properly defined predicate can always find NaN
arr.findIndex((n) => Number.isNaN(n)); // 2
```

<!-- fala: O array contém dois, quatro, NaN e doze. Ao procurar o índice de NaN com indexOf, recebemos menos um. O método includes, porém, confirma que o valor está presente. Métodos que recebem uma função de teste podem encontrá-lo se usarmos o teste certo. Com findIndex e Number ponto isNaN, chegamos ao índice dois, a terceira posição. -->

Para saber mais sobre `NaN` e suas comparações, consulte [comparações de igualdade e identidade](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness).

<a name="observably_distinct_nan_values"></a>
### Valores NaN com diferenças observáveis

É possível produzir dois números de ponto flutuante com representações binárias diferentes que sejam ambos `NaN`. Na [codificação IEEE 754](https://en.wikipedia.org/wiki/NaN#Floating_point) de precisão dupla, qualquer número de ponto flutuante com expoente `0x7ff` e mantissa diferente de zero é `NaN`. No JavaScript, você pode manipular os bits usando [typed arrays](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Typed_arrays).

```js
const f2b = (x) => new Uint8Array(new Float64Array([x]).buffer);
const b2f = (x) => new Float64Array(x.buffer)[0];
// Get a byte representation of NaN
const n = f2b(NaN);
const m = f2b(NaN);
// Change the sign bit, which doesn't matter for NaN
n[7] += 2 ** 7;
// n[0] += 2**7; for big endian processors
const nan2 = b2f(n);
console.log(nan2); // NaN
console.log(Object.is(nan2, NaN)); // true
console.log(f2b(NaN)); // Uint8Array(8) [0, 0, 0, 0, 0, 0, 248, 127]
console.log(f2b(nan2)); // Uint8Array(8) [0, 0, 0, 0, 0, 0, 248, 255]
// Change the first bit, which is the least significant bit of the mantissa and doesn't matter for NaN
m[0] = 1;
// m[7] = 1; for big endian processors
const nan3 = b2f(m);
console.log(nan3); // NaN
console.log(Object.is(nan3, NaN)); // true
console.log(f2b(NaN)); // Uint8Array(8) [0, 0, 0, 0, 0, 0, 248, 127]
console.log(f2b(nan3)); // Uint8Array(8) [1, 0, 0, 0, 0, 0, 248, 127]
```

<!-- fala: Duas funções permitem examinar os oito bytes de um número de ponto flutuante e depois reconstruí-lo. Criamos duas representações de NaN. Na primeira, alteramos o bit de sinal. O último byte passa de cento e vinte e sete para duzentos e cinquenta e cinco. Na segunda, alteramos o bit menos significativo da mantissa. O primeiro byte passa de zero para um. Os comentários indicam como inverter as posições em processadores big endian. Nos dois testes, o console continua exibindo NaN e Object is considera o valor igual ao NaN original, embora as sequências de bytes impressas sejam diferentes. -->

<a name="silently_escaping_nan"></a>
### Quando NaN desaparece sem aviso

Como `NaN` se propaga pelas operações matemáticas, em geral basta verificar se o resultado é `NaN` uma vez, no fim do cálculo, para detectar condições de erro. Um caso em que `NaN` desaparece silenciosamente é o da [exponenciação](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Exponentiation) com expoente `0`. A operação devolve `1` imediatamente, sem examinar o valor da base. Outros casos envolvem funções de [`Math`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math), como [`Math.hypot()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/hypot), que dá prioridade a `Infinity` sobre `NaN`.

```js
NaN ** 0 === 1; // true
```

<!-- fala: Mesmo com NaN na base, elevar à potência zero produz um. Por isso, a comparação estrita do resultado com o número um devolve verdadeiro. -->

<a name="specifications"></a>
## Especificações

| Especificação | Propriedade do objeto global |
| --- | --- |
| ECMAScript® Language Specification | [`NaN`](https://tc39.es/ecma262/multipage/global-object.html#sec-value-properties-of-the-global-object-nan) |

<a name="browser_compatibility"></a>
## Compatibilidade com navegadores

A tabela indica a primeira versão com suporte completo em cada ambiente. Os dados vêm do [MDN Browser Compat Data 8.1.13](https://github.com/mdn/browser-compat-data/blob/v8.1.13/javascript/builtins/globals.json).

| Ambiente | Suporte a `NaN` |
| --- | --- |
| Bun | 1.0.0 |
| Chrome | 1 |
| Chrome para Android | 18 |
| Deno | 1.0 |
| Edge | 12 |
| Firefox | 1 |
| Firefox para Android | 4 |
| Internet Explorer | 4 |
| Node.js | 0.10.0 |
| Quest Browser | 5.0 |
| Opera | 4 |
| Opera para Android | 10.1 |
| Safari | 1 |
| Safari no iOS | 1 |
| Samsung Browser | 1.0 |
| WebView para Android | 4.4 |
| WebView no iOS | 1 |

<a name="see_also"></a>
## Veja também

- [`Number.NaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/NaN)
- [`Number.isNaN()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isNaN)
- [`isNaN()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/isNaN)
