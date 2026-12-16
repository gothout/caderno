O JavaScript oferece três operações diferentes para comparar valores.

- [`===`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality) testa a igualdade estrita, com três sinais de igual.
- [`==`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Equality) testa a igualdade simples, com dois sinais de igual.
- [`Object.is()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is)

A escolha depende do tipo de comparação que você quer fazer. Em linhas gerais, as diferenças são as seguintes.

- Dois sinais de igual (`==`) permitem converter os tipos ao comparar dois valores e dão tratamento especial a `NaN`, `-0` e `+0`, de acordo com o padrão IEEE 754. Por isso, `NaN != NaN` e `-0 == +0`.
- Três sinais de igual (`===`) fazem a mesma comparação, inclusive com o tratamento especial para `NaN`, `-0` e `+0`, mas sem converter tipos. Se os tipos forem diferentes, o resultado é `false`.
- `Object.is()` não converte tipos nem aplica esse tratamento especial a `NaN`, `-0` e `+0`. Seu comportamento coincide com o de `===`, exceto nesses valores numéricos especiais.

Essas operações correspondem a três dos quatro algoritmos de igualdade do JavaScript.

- [IsLooselyEqual](https://tc39.es/ecma262/multipage/abstract-operations.html#sec-islooselyequal) corresponde a `==`.
- [IsStrictlyEqual](https://tc39.es/ecma262/multipage/abstract-operations.html#sec-isstrictlyequal) corresponde a `===`.
- [SameValue](https://tc39.es/ecma262/multipage/abstract-operations.html#sec-samevalue) corresponde a `Object.is()`.
- [SameValueZero](https://tc39.es/ecma262/multipage/abstract-operations.html#sec-samevaluezero) é usado por muitas operações nativas.

Observe que todas as diferenças dizem respeito ao tratamento de valores primitivos. Nenhuma dessas operações avalia se os parâmetros são conceitualmente semelhantes em estrutura. Se `x` e `y` forem objetos distintos com a mesma estrutura, todas as comparações acima resultarão em `false`.

Comparar recursivamente o conteúdo de objetos ou arrays diferentes recebe o nome de [igualdade profunda (*deep equality*)](https://developer.mozilla.org/en-US/docs/Glossary/Deep_equality). O JavaScript não oferece um operador geral de comparação profunda. Bibliotecas e APIs do ambiente de execução podem fornecer utilitários de comparação com regras diferentes.

<a name="strict_equality_using_"></a>
## Igualdade estrita com ===

A igualdade estrita compara dois valores sem converter nenhum deles implicitamente antes da comparação. Valores de tipos diferentes são considerados diferentes. Se ambos têm o mesmo tipo, não são números e têm o mesmo valor, são considerados iguais. Por fim, dois números são considerados iguais se nenhum deles for `NaN` e ambos tiverem o mesmo valor, ou se um deles for `+0` e o outro, `-0`.

```js
const num = 0;
const obj = new String("0");
const str = "0";

console.log(num === num); // true
console.log(obj === obj); // true
console.log(str === str); // true

console.log(num === obj); // false
console.log(num === str); // false
console.log(obj === str); // false
console.log(null === undefined); // false
console.log(obj === null); // false
console.log(obj === undefined); // false
```

<!-- fala: Começamos com o número zero, um objeto String que envolve o texto zero e uma string primitiva com o mesmo texto. Cada um é estritamente igual a si mesmo. Ao comparar um com o outro, os três pares dão falso. Também dão falso as comparações entre null e undefined e entre o objeto e cada um desses valores. -->

Quase sempre a igualdade estrita é a operação de comparação adequada. Para todos os valores, exceto os números, a regra é intuitiva. Um valor só é igual a si mesmo. Para números, a semântica muda um pouco para lidar com dois casos extremos. O primeiro é que o zero de ponto flutuante tem sinal positivo ou negativo. Isso é útil para representar certas soluções matemáticas, mas, como a diferença entre `+0` e `-0` não importa na maioria das situações, a igualdade estrita os trata como o mesmo valor. O segundo é que a representação de ponto flutuante inclui `NaN`, um valor que significa “não é um número” e representa o resultado de certos problemas matemáticos mal definidos, como somar infinito negativo a infinito positivo. Na igualdade estrita, `NaN` é diferente de qualquer valor, inclusive dele próprio. O único caso em que `(x !== x)` é `true` ocorre quando `x` é `NaN`.

Além do operador `===`, a igualdade estrita aparece nos métodos de busca de índices [`Array.prototype.indexOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/indexOf), [`Array.prototype.lastIndexOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/lastIndexOf), [`TypedArray.prototype.indexOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray/indexOf) e [`TypedArray.prototype.lastIndexOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray/lastIndexOf) e na verificação de [`case`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch). Isso significa que você não consegue usar `indexOf(NaN)` para encontrar o índice de `NaN` em um array, nem usar `NaN` como valor de um `case` em um `switch` e obter uma correspondência.

```js
console.log([NaN].indexOf(NaN)); // -1
switch (NaN) {
  case NaN:
    console.log("Surprise"); // Nothing is logged
}
```

<!-- fala: Mesmo quando o único elemento do array é NaN, a busca por seu índice devolve menos um, sinal de que não encontrou nada. No switch, o valor testado e o valor do case são NaN. A comparação falha e a mensagem de surpresa nunca aparece. -->

<a name="loose_equality_using_"></a>
## Igualdade simples com ==

A igualdade simples, também chamada de igualdade não estrita, é *simétrica*. Para quaisquer valores de `A` e `B`, as expressões `A == B` e `B == A` têm a mesma semântica, com exceção da ordem em que as conversões são aplicadas. O operador `==` funciona da seguinte maneira.

1. Se os operandos forem do mesmo tipo, compare-os segundo as regras desse tipo.
   - Para Object, devolva `true` apenas se os dois operandos apontarem para o mesmo objeto.
   - Para String, devolva `true` apenas se os dois tiverem os mesmos caracteres na mesma ordem.
   - Para Number, devolva `true` apenas se ambos tiverem o mesmo valor. Considere `+0` e `-0` iguais. Se algum dos operandos for `NaN`, devolva `false`. Assim, `NaN` nunca é igual a `NaN`.
   - Para Boolean, devolva `true` apenas se ambos forem `true` ou ambos forem `false`.
   - Para BigInt, devolva `true` apenas se os dois tiverem o mesmo valor.
   - Para Symbol, devolva `true` apenas se ambos apontarem para o mesmo símbolo.
2. Se um dos operandos for `null` ou `undefined`, o outro também precisa ser `null` ou `undefined` para que o resultado seja `true`. Caso contrário, devolva `false`.
3. Se um dos operandos for um objeto e o outro for um primitivo, [converta o objeto em primitivo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#primitive_coercion).
4. A essa altura, ambos os operandos são primitivos do tipo String, Number, Boolean, Symbol ou BigInt. O restante da conversão depende de cada caso.
   - Se os dois tiverem o mesmo tipo, compare-os conforme a etapa 1.
   - Se apenas um dos operandos for Symbol, devolva `false`.
   - Se apenas um for Boolean, [converta o booleano em número](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number#number_coercion). O valor `true` se torna 1 e `false` se torna 0. Em seguida, compare os dois operandos novamente com igualdade simples.
   - Ao comparar Number com String, [converta a string em número](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number#number_coercion). Se a conversão falhar, o resultado será `NaN`, o que garante que a igualdade resulte em `false`.
   - Ao comparar Number com BigInt, use o valor matemático de cada um. Se o número for infinito positivo, infinito negativo ou `NaN`, devolva `false`.
   - Ao comparar String com BigInt, converta a string em BigInt com o mesmo algoritmo do construtor [`BigInt()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt/BigInt). Se a conversão falhar, devolva `false`.

Tradicionalmente, de acordo com o ECMAScript, os demais primitivos e os objetos são diferentes de `undefined` e `null` na igualdade simples. Mas a maioria dos navegadores permite que uma categoria muito restrita de objetos, especificamente o objeto `document.all` de qualquer página, se comporte em alguns contextos como se *emulasse* `undefined`. A igualdade simples é um desses contextos. Se `A` for um objeto, `null == A` e `undefined == A` serão verdadeiras se, e somente se, `A` *emular* `undefined`. Em qualquer outro caso, um objeto nunca é igual a `undefined` ou `null` na igualdade simples.

Na maioria dos casos, o uso da igualdade simples é desaconselhado. O resultado de uma comparação estrita é mais fácil de prever e pode ser calculado mais rapidamente, já que dispensa a coerção de tipos.

O próximo exemplo compara o número primitivo `0`, o BigInt primitivo `0n`, a string primitiva `'0'` e um objeto cujo método `toString()` devolve `'0'`.

```js
const num = 0;
const big = 0n;
const str = "0";
const obj = new String("0");

console.log(num == str); // true
console.log(big == num); // true
console.log(str == big); // true

console.log(num == obj); // true
console.log(big == obj); // true
console.log(str == obj); // true
```

<!-- fala: Com dois sinais de igual, comparamos primeiro o número com o texto, o BigInt com o número e o texto com o BigInt. Depois comparamos cada um dos três com o objeto String. As conversões fazem as seis comparações devolverem verdadeiro. -->

A igualdade simples é usada apenas pelo operador `==`.

<a name="same-value_equality_using_objectis"></a>
## Igualdade SameValue com Object.is()

A igualdade *SameValue* determina se dois valores são *funcionalmente idênticos* em todos os contextos. Esse uso é um exemplo do [princípio da substituição de Liskov](https://en.wikipedia.org/wiki/Liskov_substitution_principle). Um caso ocorre quando se tenta modificar uma propriedade imutável.

```js
// Add an immutable NEGATIVE_ZERO property to the Number constructor.
Object.defineProperty(Number, "NEGATIVE_ZERO", {
  value: -0,
  writable: false,
  configurable: false,
  enumerable: false,
});

function attemptMutation(v) {
  Object.defineProperty(Number, "NEGATIVE_ZERO", { value: v });
}
```

<!-- fala: Definimos no construtor Number uma propriedade chamada NEGATIVE ZERO, cujo valor é zero negativo. Ela não permite escrita nem reconfiguração e não é enumerável. Depois criamos uma função que tenta redefinir a mesma propriedade com o valor recebido. -->

O método `Object.defineProperty` lança uma exceção ao tentar mudar uma propriedade imutável, porém não faz nada quando a solicitação mantém tudo como está. Se `v` for `-0`, nenhuma mudança foi pedida e nenhum erro será lançado. Internamente, ao redefinir uma propriedade imutável, o JavaScript compara o valor proposto com o atual usando a igualdade *SameValue*.

O método [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) oferece a comparação *SameValue*. A linguagem a utiliza em quase todas as situações que exigem um valor de identidade equivalente.

<a name="same-value-zero_equality"></a>
## Igualdade SameValueZero

Essa comparação é parecida com *SameValue*, mas considera `+0` e `-0` iguais.

A linguagem não expõe *SameValueZero* diretamente em uma API JavaScript, mas você pode implementá-la por conta própria.

```js
function sameValueZero(x, y) {
  if (typeof x === "number" && typeof y === "number") {
    // x and y are equal (may be -0 and 0) or they are both NaN
    return x === y || (x !== x && y !== y);
  }
  return x === y;
}
```

<!-- fala: Se os dois valores forem números, a função aceita a igualdade estrita, inclusive entre zero positivo e zero negativo. Também aceita o caso em que cada valor é diferente de si mesmo, o que identifica dois valores NaN. Para os outros tipos, basta a igualdade estrita. -->

A única diferença entre *SameValueZero* e igualdade estrita está em considerar `NaN` equivalente a `NaN`. Em relação a *SameValue*, a única diferença está em considerar `-0` equivalente a `0`. Em geral, esse é o comportamento mais útil em buscas, especialmente quando há valores `NaN`. É o algoritmo usado por [`Array.prototype.includes()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/includes) e [`TypedArray.prototype.includes()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray/includes), além dos métodos de [`Map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map) e [`Set`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set) que comparam a igualdade das chaves.

<a name="comparing_equality_methods"></a>
## Comparação entre os métodos de igualdade

É comum comparar os operadores de dois e três sinais de igual dizendo que um é uma versão “aprimorada” do outro. Por um lado, poderíamos dizer que a igualdade simples amplia a estrita, porque faz tudo o que a estrita faz e ainda converte o tipo dos operandos, como em `6 == "6"`. Por outro lado, poderíamos tomar a igualdade simples como base e considerar a estrita uma versão aprimorada porque acrescenta a exigência de que os dois operandos tenham o mesmo tipo.

Esse raciocínio sugere que as comparações formam uma escala unidimensional, com “totalmente estrita” numa ponta e “totalmente flexível” na outra. O modelo falha quando chega a [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is). Ele não é mais flexível que `==`, nem mais estrito que `===`, nem ocupa uma posição intermediária, em que seria mais estrito que `==` e mais flexível que `===`. A tabela abaixo mostra que isso se deve à forma como [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) trata [`NaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/NaN). Se `Object.is(NaN, NaN)` resultasse em `false`, *poderíamos* colocá-lo nessa escala como uma forma ainda mais estrita de `===`, capaz de distinguir `-0` de `+0`. Mas o tratamento de [`NaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/NaN) impede essa interpretação. Para entender [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is), é preciso considerar as características específicas desse método, em vez de tentar classificá-lo pelo grau de rigor em relação aos operadores de igualdade.

| x | y | `==` | `===` | `Object.is` | `SameValueZero` |
| ------------------- | ------------------- | ---------- | ---------- | ----------- | --------------- |
| `undefined` | `undefined` | `✅ true` | `✅ true` | `✅ true` | `✅ true` |
| `null` | `null` | `✅ true` | `✅ true` | `✅ true` | `✅ true` |
| `true` | `true` | `✅ true` | `✅ true` | `✅ true` | `✅ true` |
| `false` | `false` | `✅ true` | `✅ true` | `✅ true` | `✅ true` |
| `'foo'` | `'foo'` | `✅ true` | `✅ true` | `✅ true` | `✅ true` |
| `0` | `0` | `✅ true` | `✅ true` | `✅ true` | `✅ true` |
| `+0` | `-0` | `✅ true` | `✅ true` | `❌ false` | `✅ true` |
| `+0` | `0` | `✅ true` | `✅ true` | `✅ true` | `✅ true` |
| `-0` | `0` | `✅ true` | `✅ true` | `❌ false` | `✅ true` |
| `0n` | `-0n` | `✅ true` | `✅ true` | `✅ true` | `✅ true` |
| `0` | `false` | `✅ true` | `❌ false` | `❌ false` | `❌ false` |
| `""` | `false` | `✅ true` | `❌ false` | `❌ false` | `❌ false` |
| `""` | `0` | `✅ true` | `❌ false` | `❌ false` | `❌ false` |
| `'0'` | `0` | `✅ true` | `❌ false` | `❌ false` | `❌ false` |
| `'17'` | `17` | `✅ true` | `❌ false` | `❌ false` | `❌ false` |
| `[1, 2]` | `'1,2'` | `✅ true` | `❌ false` | `❌ false` | `❌ false` |
| `new String('foo')` | `'foo'` | `✅ true` | `❌ false` | `❌ false` | `❌ false` |
| `null` | `undefined` | `✅ true` | `❌ false` | `❌ false` | `❌ false` |
| `null` | `false` | `❌ false` | `❌ false` | `❌ false` | `❌ false` |
| `undefined` | `false` | `❌ false` | `❌ false` | `❌ false` | `❌ false` |
| `{ foo: 'bar' }` | `{ foo: 'bar' }` | `❌ false` | `❌ false` | `❌ false` | `❌ false` |
| `new String('foo')` | `new String('foo')` | `❌ false` | `❌ false` | `❌ false` | `❌ false` |
| `0` | `null` | `❌ false` | `❌ false` | `❌ false` | `❌ false` |
| `0` | `NaN` | `❌ false` | `❌ false` | `❌ false` | `❌ false` |
| `'foo'` | `NaN` | `❌ false` | `❌ false` | `❌ false` | `❌ false` |
| `NaN` | `NaN` | `❌ false` | `❌ false` | `✅ true` | `✅ true` |

<a name="when_to_use_objectis_versus_triple_equals"></a>
### Quando usar Object.is() em vez de três sinais de igual

Em geral, o comportamento especial de [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) em relação aos zeros interessa principalmente em certas técnicas de metaprogramação. Isso vale em particular ao trabalhar com descritores de propriedades quando queremos reproduzir algumas características de [`Object.defineProperty`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty). Se você não precisa disso, a recomendação é evitar [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) e usar [`===`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality). Mesmo que precise obter `true` ao comparar dois valores [`NaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/NaN), em geral é mais fácil tratar [`NaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/NaN) como um caso especial, usando o método [`isNaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/isNaN) disponível desde versões anteriores do ECMAScript, do que descobrir como os cálculos ao redor da comparação podem ter afetado o sinal de cada zero.

Veja uma lista, sem pretensão de esgotar o assunto, de operadores e métodos nativos que podem fazer a distinção entre `-0` e `+0` aparecer no código.

- [`-` (negação unária)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Unary_negation). Considere o exemplo a seguir.

```js
const stoppingForce = obj.mass * -obj.velocity;
```

<!-- fala: Para calcular a força de parada, o código multiplica a massa do objeto pelo negativo de sua velocidade. O sinal de menos se aplica à velocidade antes da multiplicação. -->

Se `obj.velocity` for `0` ou o cálculo da velocidade resultar em `0`, surgirá um `-0` nessa parte da expressão, que se propagará até `stoppingForce`.

- [`Math.atan2`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/atan2), [`Math.ceil`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/ceil), [`Math.pow`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/pow) e [`Math.round`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/round) podem devolver `-0` em certos casos mesmo quando nenhum dos argumentos é `-0`. Por exemplo, usar [`Math.pow`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/pow) para elevar [`-Infinity`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Infinity) a qualquer expoente ímpar negativo resulta em `-0`. Consulte a documentação de cada método.
- [`Math.floor`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/floor), [`Math.max`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/max), [`Math.min`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/min), [`Math.sin`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/sin), [`Math.sqrt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/sqrt) e [`Math.tan`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/tan) podem devolver `-0` em certos casos em que um dos argumentos é `-0`. Por exemplo, `Math.min(-0, +0)` resulta em `-0`. Consulte a documentação de cada método.
- [`~`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_NOT), [`<<`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Left_shift) e [`>>`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Right_shift) usam internamente o algoritmo ToInt32. Como a representação interna de inteiros de 32 bits só dispõe de uma forma de representar zero, o sinal de `-0` se perde mesmo que se aplique a operação inversa em seguida. Por exemplo, tanto `Object.is(~~(-0), -0)` quanto `Object.is(-0 << 2 >> 2, -0)` resultam em `false`.

Depender de [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) sem levar em conta o sinal dos zeros pode ser arriscado. Naturalmente, quando a intenção é distinguir `-0` e `+0`, o método faz exatamente o que se deseja.

<a name="caveat_objectis_and_nan"></a>
### Um cuidado com Object.is() e NaN

O método [`Object.is()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) trata todas as ocorrências de [`NaN`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/NaN) como o mesmo valor. Com os [typed arrays](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Typed_arrays), entretanto, podemos ter representações diferentes de `NaN` em ponto flutuante que nem sempre se comportam da mesma forma. Veja um exemplo.

```js
const f2b = (x) => new Uint8Array(new Float64Array([x]).buffer);
const b2f = (x) => new Float64Array(x.buffer)[0];
// Get a byte representation of NaN
const n = f2b(NaN);
// Change the first bit, which is the sign bit and doesn't matter for NaN
n[7] |= 0x80;
const nan2 = b2f(n);
console.log(nan2); // NaN
console.log(Object.is(nan2, NaN)); // true
console.log(f2b(NaN)); // Uint8Array(8) [0, 0, 0, 0, 0, 0, 248, 127]
console.log(f2b(nan2)); // Uint8Array(8) [0, 0, 0, 0, 0, 0, 248, 255]
```

<!-- fala: Duas funções passam de um número de ponto flutuante para uma visão dos seus oito bytes e fazem a conversão de volta. Pegamos a representação de NaN e alteramos o bit de sinal no último byte do exemplo. O valor convertido continua sendo NaN e a comparação com Object is devolve verdadeiro. Ao inspecionar os bytes, porém, o último passa de cento e vinte e sete para duzentos e cinquenta e cinco. -->

> [!NOTE]
> As implementações podem padronizar a representação de `NaN` em bits. Por isso, quando convertido de volta para ponto flutuante, `nan2` pode ter a mesma representação em bits do `NaN` original.

<a name="see_also"></a>
## Veja também

- [Tabela de comparações em JavaScript](https://dorey.github.io/JavaScript-Equality-Table/), de [dorey](https://github.com/dorey)
