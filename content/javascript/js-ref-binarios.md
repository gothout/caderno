Um arquivo de áudio começa com uma pequena informação sobre o número de amostras. Os primeiros dois bytes representam um inteiro. Os seguintes contêm intensidades entre zero e 255. Ler cada parte exige conhecer o formato de gravação.

## Uma memória, várias leituras

Um `ArrayBuffer` reserva bytes. Uma **view** interpreta esses bytes segundo um tipo. `Uint8Array` lê inteiros sem sinal de um byte. `Int16Array` interpreta valores com sinal de dois bytes. `Float32Array` representa números de ponto flutuante em quatro bytes.

```js
const pacote = new ArrayBuffer(5);
const cabecalho = new DataView(pacote);
cabecalho.setUint16(0, 3, true);
const amostras = new Uint8Array(pacote, 2);
amostras.set([10, 80, 120]);

console.log([...new Uint8Array(pacote)]);
console.log(cabecalho.getUint16(0, true));
console.log(cabecalho.getUint16(0, false));
console.log(Array.from(amostras, valor => valor / 255));
```

Os bytes iniciais são `3` e `0`. Em ordem **little-endian**, o byte menos significativo vem primeiro. O resultado é 3. Na ordem contrária, **big-endian**, o mesmo par representa 768. O último argumento booleano de `getUint16` seleciona a ordem.

## Separar uma parte do arquivo

`amostras.subarray(1)` cria outra view sobre os mesmos dados. Uma escrita nela altera o pacote original. `amostras.slice(1)` cria uma cópia. Para enviar um array comum a uma biblioteca, use `Array.from` ou spread.

Uma resposta HTTP pode fornecer um buffer com `response.arrayBuffer()`. Um arquivo selecionado em um formulário também pode oferecer `arrayBuffer()`. Se os bytes representarem texto UTF-8, decodifique com `new TextDecoder().decode(bytes)`.

**Confira** o tamanho antes da leitura. Com apenas um byte disponível, `getUint16` lança `RangeError`. Para o pacote do exemplo, a quantidade declarada no cabeçalho precisa coincidir com `amostras.length`.
