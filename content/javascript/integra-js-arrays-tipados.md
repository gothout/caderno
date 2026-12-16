No JavaScript, arrays tipados são objetos parecidos com arrays que permitem ler e gravar dados binários brutos em buffers de memória.

A ideia dos arrays tipados é oferecer a quem programa uma interface familiar para manipular dados binários. Os arrays comuns continuam tendo seu lugar. Arrays tipados são úteis, por exemplo, ao trabalhar com recursos da plataforma que permitem manipular áudio e vídeo ou acessar dados brutos por [WebSockets](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API). Cada elemento de um array tipado do JavaScript é um valor binário bruto em um dos vários formatos aceitos, que vão de inteiros de 8 bits a números de ponto flutuante de 64 bits.

Os arrays tipados compartilham muitos métodos com os arrays comuns, com comportamento semelhante. Mas é importante _distinguir_ os dois. Chamar [`Array.isArray()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/isArray) com um array tipado devolve `false`. Além disso, alguns métodos dos arrays comuns, como `push` e `pop`, não estão disponíveis nos arrays tipados.

Para dar o máximo de flexibilidade e eficiência, a implementação dos arrays tipados do JavaScript separa _buffers_ de _views_. Um buffer é um objeto que representa um bloco de dados. Ele não impõe formato aos dados nem oferece uma maneira de acessar o conteúdo diretamente. Para acessar a memória de um buffer, você precisa de uma [view](#views). A view fornece o _contexto_ para interpretar esses dados, definindo o tipo de dado, o deslocamento inicial e a quantidade de elementos.

![Arrays tipados diferentes funcionam como views do mesmo buffer. Cada um mostra uma quantidade diferente de elementos, com larguras diferentes.](./biblioteca/javascript/typed_arrays.png)

<a name="buffers"></a>
## Buffers

Há dois tipos de buffer, [`ArrayBuffer`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer) e [`SharedArrayBuffer`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer). Ambos representam uma região de memória em baixo nível. Apesar de terem “array” no nome, têm pouco a ver com os arrays comuns. Você não pode ler nem gravar dados diretamente neles. São objetos genéricos que apenas guardam dados brutos. Para acessar a memória representada pelo buffer, use uma view.

Os buffers permitem as operações a seguir.

- _Alocar memória._ Assim que você cria um buffer, uma nova região de memória é alocada e preenchida com `0`.
- _Copiar._ Com o método [`slice()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer/slice), você pode copiar parte da memória de maneira eficiente, sem precisar criar views para copiar cada byte manualmente.
- _Transferir._ Com os métodos [`transfer()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer/transfer) e [`transferToFixedLength()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer/transferToFixedLength), você pode passar a posse de uma região de memória a um novo objeto de buffer. A transferência é útil para mover dados entre contextos de execução sem fazer uma cópia. Depois dela, o buffer original fica inutilizável. Um `SharedArrayBuffer` não pode ser transferido, pois os contextos de execução já compartilham o buffer.
- _Redimensionar._ O método [`resize()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer/resize) permite alterar o tamanho da região de memória de um buffer redimensionável. Você pode pedir mais espaço, até o limite [`maxByteLength`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer/maxByteLength) definido de antemão, ou liberar parte da memória. Um `SharedArrayBuffer` só pode [aumentar de tamanho](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer/grow), não diminuir.

A diferença é que um `ArrayBuffer` pertence a um único contexto de execução por vez. Quando você o _transfere_ para outro contexto, o `ArrayBuffer` original fica inutilizável. Assim, só um contexto de cada vez tem acesso àquela memória. Ao passar um `SharedArrayBuffer` a outro contexto de execução, a memória continua compartilhada. Vários contextos podem acessá-la ao mesmo tempo. Se várias threads acessarem a mesma região de memória, podem ocorrer condições de corrida. É aí que operações como as dos métodos de [`Atomics`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics) se tornam úteis.

<a name="views"></a>
## Views

Hoje, há dois tipos principais de view, as de arrays tipados e a [`DataView`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DataView). Os arrays tipados oferecem [métodos utilitários](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray#instance_methods) que facilitam a transformação de dados binários. A `DataView` trabalha em um nível mais baixo e dá controle detalhado sobre o acesso aos dados. A maneira de ler e gravar os dados é bem diferente em cada tipo de view.

Nos dois casos, [`ArrayBuffer.isView()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer/isView) devolve `true`. Ambas as categorias de view têm as propriedades a seguir.

- `buffer` é o buffer a que a view faz referência.
- `byteOffset` é o deslocamento em bytes entre o início do buffer e o início da view.
- `byteLength` é o comprimento da view em bytes.

Os dois tipos de construtor aceitam essas três informações como argumentos separados. Nos construtores de arrays tipados, porém, o argumento `length` expressa a quantidade de elementos, em vez da quantidade de bytes.

<a name="typed_array_views"></a>
### Views de arrays tipados

As views de arrays tipados têm nomes que descrevem os tipos numéricos que representam. Há opções para os tipos mais comuns, como `Int8`, `Uint32` e `Float64`, entre outros. Uma view especial, [`Uint8ClampedArray`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8ClampedArray), limita os valores ao intervalo entre `0` e `255`. Isso é útil, por exemplo, no [processamento de dados do Canvas](https://developer.mozilla.org/en-US/docs/Web/API/ImageData).

| Tipo | Intervalo de valores | Tamanho em bytes | Tipo em Web IDL |
| --- | --- | --- | --- |
| [`Int8Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Int8Array) | -128 a 127 | 1 | `byte` |
| [`Uint8Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array) | 0 a 255 | 1 | `octet` |
| [`Uint8ClampedArray`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8ClampedArray) | 0 a 255 | 1 | `octet` |
| [`Int16Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Int16Array) | -32768 a 32767 | 2 | `short` |
| [`Uint16Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint16Array) | 0 a 65535 | 2 | `unsigned short` |
| [`Int32Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Int32Array) | -2147483648 a 2147483647 | 4 | `long` |
| [`Uint32Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint32Array) | 0 a 4294967295 | 4 | `unsigned long` |
| [`Float16Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Float16Array) | `-65504` a `65504` | 2 | Não se aplica |
| [`Float32Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Float32Array) | `-3.4e38` a `3.4e38` | 4 | `unrestricted float` |
| [`Float64Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Float64Array) | `-1.8e308` a `1.8e308` | 8 | `unrestricted double` |
| [`BigInt64Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt64Array) | −2⁶³ a 2⁶³ − 1 | 8 | `bigint` |
| [`BigUint64Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigUint64Array) | 0 a 2⁶⁴ − 1 | 8 | `bigint` |

As views de arrays tipados têm em comum os métodos e as propriedades definidos na classe [`TypedArray`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray). O que muda entre elas é o tipo dos dados e o tamanho de cada elemento em bytes. Veja os detalhes em [Codificação e normalização de valores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray#value_encoding_and_normalization).

Em princípio, arrays tipados têm comprimento fixo. Por isso, os métodos de array que podem alterar o comprimento, como `pop`, `push`, `shift`, `splice` e `unshift`, ficam de fora. Como não existem arrays tipados aninhados, `flat` também não está disponível. Outros métodos relacionados, como `concat` e `flatMap`, teriam pouca utilidade nesse contexto e também ficaram de fora. Sem `splice`, também não há `toSpliced`. Os demais métodos de array são compartilhados entre `Array` e `TypedArray`.

Em contrapartida, `TypedArray` tem dois métodos extras, `set` e `subarray`, que otimizam o trabalho com vários arrays tipados sobre o mesmo buffer. O método `set()` permite preencher várias posições de uma vez com dados de outro array, comum ou tipado. Se os dois arrays tipados compartilharem o mesmo buffer, a operação pode ser mais eficiente porque os dados podem ser movidos rapidamente na memória. O método `subarray()` cria uma nova view de array tipado que aponta para o mesmo buffer do array original, mas cobre um trecho menor.

Não dá para alterar diretamente o comprimento de um array tipado sem modificar o buffer por trás dele. Porém, se o array for uma view de um buffer redimensionável e não tiver `byteLength` fixo, ele acompanha o comprimento do buffer, comportamento conhecido como _length-tracking_. Quando o tamanho do buffer muda, a view se ajusta automaticamente. Veja os detalhes em [Comportamento de uma view sobre um buffer redimensionável](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray#behavior_when_viewing_a_resizable_buffer).

Assim como nos arrays comuns, você pode acessar elementos de um array tipado com a [notação de colchetes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Property_accessors#bracket_notation). O array busca no buffer os bytes correspondentes e os interpreta como um número. Todo acesso a propriedades por número, ou pela representação de um número em string, passa pelo mecanismo do array tipado. Isso ocorre porque, ao acessar propriedades, os números sempre são convertidos em strings. Esses acessos numéricos não chegam às propriedades comuns do objeto. Veja algumas consequências.

- A leitura de um índice fora dos limites sempre devolve `undefined`, sem consultar a propriedade no objeto.
- Uma tentativa de gravar em uma posição fora dos limites não tem efeito. Ela não lança erro nem altera o buffer ou o array tipado.
- Os índices do array tipado parecem configuráveis e graváveis, mas as tentativas de mudar seus atributos falham.

```js
const uint8 = new Uint8Array([1, 2, 3]);
console.log(uint8[0]); // 1

// For illustrative purposes only. Not for production code.
uint8[-1] = 0;
uint8[2.5] = 0;
uint8[NaN] = 0;
console.log(Object.keys(uint8)); // ["0", "1", "2"]
console.log(uint8[NaN]); // undefined

// Non-numeric access still works
uint8[true] = 0;
console.log(uint8[true]); // 0

Object.freeze(uint8); // TypeError: Cannot freeze array buffer views with elements
```

<!-- fala: O array tem três elementos. Tentamos gravar nos índices menos um, dois e meio e NaN. Continuam existindo apenas as chaves zero, um e dois. Uma chave não numérica, como o booleano verdadeiro, ainda funciona como propriedade comum. Por fim, tentar congelar a view com elementos causa um TypeError. -->

<a name="dataview"></a>
### DataView

A [`DataView`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DataView) é uma interface de baixo nível. Ela oferece uma API de getters e setters para ler e gravar dados arbitrários no buffer. É útil, por exemplo, quando você trabalha com dados de vários tipos. As views de arrays tipados usam a ordem de bytes nativa da plataforma, conhecida como [endianness](https://developer.mozilla.org/en-US/docs/Glossary/Endianness). Com `DataView`, você pode controlar essa ordem. O padrão é _big-endian_, do byte mais significativo para o menos significativo. Nos métodos de leitura e escrita, é possível inverter o sentido e começar pelo byte menos significativo, ordem chamada _little-endian_.

`DataView` dispensa alinhamento. Uma leitura de vários bytes pode começar em qualquer deslocamento indicado. Para a escrita com os métodos setters, vale a mesma regra.

O exemplo a seguir usa uma `DataView` para obter a representação binária de um número qualquer.

```js
function toBinary(
  x,
  { type = "Float64", littleEndian = false, separator = " ", radix = 16 } = {},
) {
  const bytesNeeded = globalThis[`${type}Array`].BYTES_PER_ELEMENT;
  const dv = new DataView(new ArrayBuffer(bytesNeeded));
  dv[`set${type}`](0, x, littleEndian);
  const bytes = Array.from({ length: bytesNeeded }, (_, i) =>
    dv
      .getUint8(i)
      .toString(radix)
      .padStart(8 / Math.log2(radix), "0"),
  );
  return bytes.join(separator);
}

console.log(toBinary(1.1)); // 3f f1 99 99 99 99 99 9a
console.log(toBinary(1.1, { littleEndian: true })); // 9a 99 99 99 99 99 f1 3f
console.log(toBinary(20, { type: "Int8", radix: 2 })); // 00010100
```

<!-- fala: A função descobre quantos bytes o tipo exige, grava o número no buffer e lê um byte de cada vez. Para um vírgula um, as duas primeiras chamadas mostram os mesmos oito bytes em hexadecimal, em ordens opostas. Na terceira, o inteiro vinte aparece em binário, zero zero zero um zero um zero zero. -->

<a name="web_apis_using_typed_arrays"></a>
## Web APIs que usam arrays tipados

A lista a seguir traz alguns exemplos de APIs que usam arrays tipados. Existem outras e novas APIs continuam surgindo.

- [`FileReader.prototype.readAsArrayBuffer()`](https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsArrayBuffer) inicia a leitura do conteúdo do [`Blob`](https://developer.mozilla.org/en-US/docs/Web/API/Blob) ou [`File`](https://developer.mozilla.org/en-US/docs/Web/API/File) indicado.
- [`fetch()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch) aceita um array tipado ou um [`ArrayBuffer`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer) na opção [`body`](https://developer.mozilla.org/en-US/docs/Web/API/RequestInit#body). Assim, você pode enviar esses objetos como corpo de uma requisição [`POST`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods/POST).
- [`ImageData.data`](https://developer.mozilla.org/en-US/docs/Web/API/ImageData) é um [`Uint8ClampedArray`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8ClampedArray) que representa um array de uma dimensão com os dados na ordem RGBA. Os valores são inteiros de `0` a `255`, incluindo os dois extremos.

<a name="examples"></a>
## Exemplos

<a name="using_views_with_buffers"></a>
### Como usar views com buffers

Para começar, vamos criar um buffer com comprimento fixo de 16 bytes.

```js
const buffer = new ArrayBuffer(16);
```

<!-- fala: Criamos um ArrayBuffer com dezesseis bytes e guardamos a referência na variável buffer. -->

Agora temos uma região de memória em que todos os bytes já começaram com o valor 0. Ainda não há muita coisa que possamos fazer com ela. Podemos, por exemplo, verificar se o tamanho está correto.

```js
if (buffer.byteLength === 16) {
  console.log("Yes, it's 16 bytes.");
} else {
  console.log("Oh no, it's the wrong size!");
}
```

<!-- fala: A condição compara byteLength com dezesseis. Se os valores coincidirem, o console confirma o tamanho. Caso contrário, avisa que o tamanho está errado. -->

Para trabalhar de fato com o buffer, precisamos de uma view. Vamos criar uma que interprete os dados como um array de inteiros de 32 bits com sinal.

```js
const int32View = new Int32Array(buffer);
```

<!-- fala: Passamos o buffer ao construtor de Int32Array. Cada inteiro ocupa quatro bytes, então a view tem espaço para quatro inteiros. -->

Agora podemos acessar as posições como faríamos em um array comum.

```js
for (let i = 0; i < int32View.length; i++) {
  int32View[i] = i * 2;
}
```

<!-- fala: O laço percorre a view e grava em cada posição o dobro do índice. No índice zero, grava zero. No um, grava dois. Depois vêm quatro e seis. -->

Com isso, preenchemos as quatro posições do array com os valores `0`, `2`, `4` e `6`. São quatro posições de 4 bytes, num total de 16 bytes.

<a name="multiple_views_on_the_same_data"></a>
### Várias views sobre os mesmos dados

A possibilidade de criar várias views sobre os mesmos dados abre algumas opções interessantes. Por exemplo, podemos continuar o código anterior da seguinte forma.

```js
const int16View = new Int16Array(buffer);

for (let i = 0; i < int16View.length; i++) {
  console.log(`Entry ${i}: ${int16View[i]}`);
}
```

<!-- fala: Usamos o mesmo buffer para criar uma view de inteiros de dezesseis bits. Cada inteiro agora ocupa dois bytes. O laço imprime oito posições, com o índice e o valor de cada uma. -->

Aqui, criamos uma view de inteiros de 16 bits que compartilha o buffer com a view de 32 bits. Em seguida, mostramos todos os valores do buffer como inteiros de 16 bits. Em uma plataforma com ordem _little-endian_, a saída é `0`, `0`, `2`, `0`, `4`, `0`, `6`, `0`.

```plain
Int16Array  |   0  |  0   |   2  |  0   |   4  |  0   |   6  |  0   |
Int32Array  |      0      |      2      |      4      |      6      |
ArrayBuffer | 00 00 00 00 | 02 00 00 00 | 04 00 00 00 | 06 00 00 00 |
```

<!-- fala: Compare as linhas da tabela. Cada um dos quatro inteiros da view de trinta e dois bits ocupa o mesmo espaço que dois inteiros da view de dezesseis. Os dezesseis bytes da última linha são os mesmos para as duas leituras. -->

Dá para ir além. Veja o que acontece agora.

```js
int16View[0] = 32;
console.log(`Entry 0 in the 32-bit array is now ${int32View[0]}`);
```

<!-- fala: Escrevemos trinta e dois na posição zero pela view de dezesseis bits. Depois lemos a posição zero pela view de trinta e dois bits. -->

A saída é `"Entry 0 in the 32-bit array is now 32"`, ou seja, a posição 0 do array de 32 bits agora vale 32.

Em outras palavras, os dois arrays realmente enxergam o mesmo buffer de dados e o interpretam em formatos diferentes.

```plain
Int16Array  |  32  |  0   |   2  |  0   |   4  |  0   |   6  |  0   |
Int32Array  |     32      |      2      |      4      |      6      |
ArrayBuffer | 20 00 00 00 | 02 00 00 00 | 04 00 00 00 | 06 00 00 00 |
```

<!-- fala: Agora, nas duas primeiras linhas, o primeiro valor é trinta e dois. Na linha dos bytes, o primeiro byte aparece como vinte em hexadecimal, que corresponde a trinta e dois em decimal. -->

Você pode fazer isso com qualquer tipo de view. Se gravar um inteiro e depois ler o mesmo trecho como um número de ponto flutuante, provavelmente vai obter um resultado estranho, porque os bits serão interpretados de outra maneira.

```js
const float32View = new Float32Array(buffer);
console.log(float32View[0]); // 4.484155085839415e-44
```

<!-- fala: A nova view lê os primeiros quatro bytes como um número de ponto flutuante. O resultado é minúsculo, da ordem de dez elevado a menos quarenta e quatro. Os bits continuam os mesmos. O formato da leitura mudou. -->

<a name="reading_text_from_a_buffer"></a>
### Como ler texto de um buffer

Nem todo buffer representa números. A leitura de um arquivo, por exemplo, pode produzir um buffer com dados de texto. Você pode ler esses dados com um array tipado.

O trecho a seguir lê texto em UTF-8 com a Web API [`TextDecoder`](https://developer.mozilla.org/en-US/docs/Web/API/TextDecoder).

```js
const buffer = new ArrayBuffer(8);
const uint8 = new Uint8Array(buffer);
// Data manually written here, but pretend it was already in the buffer
uint8.set([228, 189, 160, 229, 165, 189]);
const text = new TextDecoder().decode(uint8);
console.log(text); // "你好"
```

<!-- fala: Em um buffer de oito bytes, preenchemos os seis primeiros com os bytes de uma saudação em chinês. O TextDecoder os interpreta como texto em UTF oito. O console mostra os dois caracteres que significam olá. Os dois bytes restantes continuam zerados. -->

Este outro lê texto em UTF-16 com o método [`String.fromCharCode()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/fromCharCode).

```js
const buffer = new ArrayBuffer(8);
const uint16 = new Uint16Array(buffer);
// Data manually written here, but pretend it was already in the buffer
uint16.set([0x4f60, 0x597d]);
const text = String.fromCharCode(...uint16);
console.log(text); // "你好"
```

<!-- fala: Desta vez usamos uma view de dezesseis bits e gravamos duas unidades de código em hexadecimal. Passamos os valores a String ponto fromCharCode com spread. A mesma saudação em chinês fica visível, seguida pelas unidades zeradas que sobraram no buffer. -->

<a name="working_with_complex_data_structures"></a>
### Como trabalhar com estruturas de dados complexas

Combinando um único buffer com várias views de tipos diferentes, cada uma a partir de um deslocamento específico, você pode trabalhar com objetos que reúnem dados de vários tipos. Isso permite, por exemplo, acessar estruturas complexas vindas do [WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API) ou de arquivos de dados.

Considere esta estrutura em C.

```c
struct someStruct {
    unsigned long id;
    char username[16];
    float amountDue;
};
```

<!-- fala: A estrutura tem três campos. Primeiro, um identificador inteiro sem sinal. Depois, dezesseis posições para o nome de usuário. Por fim, um valor de ponto flutuante para a quantia devida. -->

Para acessar um buffer com dados nesse formato, faça o seguinte.

```js
const buffer = new ArrayBuffer(24);

// … read the data into the buffer …

const idView = new Uint32Array(buffer, 0, 1);
const usernameView = new Uint8Array(buffer, 4, 16);
const amountDueView = new Float32Array(buffer, 20, 1);
```

<!-- fala: Neste layout de vinte e quatro bytes, a primeira view lê um inteiro de trinta e dois bits a partir do byte zero. A segunda lê dezesseis bytes a partir do deslocamento quatro. A terceira lê um número de ponto flutuante de trinta e dois bits a partir do deslocamento vinte. -->

Assim, por exemplo, você pode consultar o valor devido com `amountDueView[0]`.

> **Observação.** O [alinhamento dos dados](https://en.wikipedia.org/wiki/Data_structure_alignment) em uma estrutura de C depende da plataforma. Leve em conta as diferenças nos bytes de preenchimento, o _padding_, e ajuste os deslocamentos quando necessário.

<a name="conversion_to_normal_arrays"></a>
### Conversão para arrays comuns

Depois de processar um array tipado, às vezes vale a pena convertê-lo em um array comum para aproveitar o protótipo de [`Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array). Uma forma de fazer isso é usar [`Array.from()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/from).

```js
const typedArray = new Uint8Array([1, 2, 3, 4]);
const normalArray = Array.from(typedArray);
```

<!-- fala: Partimos de um Uint8Array com os números um, dois, três e quatro. Array ponto from lê os quatro valores e cria um array comum com eles. -->

Outra opção é a [sintaxe spread](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax).

```js
const typedArray = new Uint8Array([1, 2, 3, 4]);
const normalArray = [...typedArray];
```

<!-- fala: Usamos os três pontos antes do array tipado dentro de um novo par de colchetes. Os mesmos quatro valores passam a formar um array comum. -->

<a name="see_also"></a>
## Veja também

- [Faster Canvas Pixel Manipulation with Typed Arrays](https://hacks.mozilla.org/2011/12/faster-canvas-pixel-manipulation-with-typed-arrays/), no site hacks.mozilla.org (2011)
- [Typed arrays – Binary data in the browser](https://web.dev/articles/webgl-typed-arrays), no site web.dev (2012)
- [Endianness](https://developer.mozilla.org/en-US/docs/Glossary/Endianness)
- [`ArrayBuffer`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer)
- [`DataView`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DataView)
- [`TypedArray`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray)
- [`SharedArrayBuffer`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer)
