Uma página exibe os capítulos na ordem de publicação. Outra quer os mais curtos primeiro. Se as duas compartilham um array, ordenar a lista original pode mudar a primeira tela. Para prever esse efeito, observe se o método altera o receptor ou devolve uma nova coleção.

```js
const capitulos = [{ n: 1, min: 12 }, { n: 2, min: 5 }, { n: 3, min: 8 }];
const curtos = capitulos.toSorted((a, b) => a.min - b.min);
const ajustados = curtos.with(0, { ...curtos[0], min: 6 });
console.log(capitulos.map(c => c.n));
console.log(curtos.map(c => c.n));
console.log(ajustados.reduce((total, c) => total + c.min, 0));
```

A ordem original continua `1, 2, 3`. A segunda lista começa com o capítulo 2. A terceira corrige sua duração para seis minutos e soma 26. As cópias de array são rasas. A expansão do primeiro objeto evita alterar o registro compartilhado.

## Seleção e leitura

| Membros | Resultado ou efeito |
| --- | --- |
| [`from`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/from), [`fromAsync`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/fromAsync), [`of`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/of), [`isArray`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/isArray) | Criam arrays a partir de um iterable, de uma fonte assíncrona ou dos argumentos. `isArray` verifica o tipo. |
| [`length`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/length), [`at`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/at) | Consultam o comprimento e uma posição. Um índice negativo em `at` conta do final. |
| [`includes`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/includes), [`indexOf`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/indexOf), [`lastIndexOf`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/lastIndexOf) | Verificam presença ou devolvem o índice da primeira ou última ocorrência. |
| [`find`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/find), [`findLast`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/findLast), [`findIndex`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/findIndex), [`findLastIndex`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/findLastIndex) | Procuram por condição a partir de cada extremidade e retornam o item ou o índice. |
| [`some`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/some), [`every`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/every) | Perguntam se algum ou todos os itens atendem à condição. No array vazio, `some` dá falso e `every` dá verdadeiro. |
| [`entries`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/entries), [`keys`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/keys), [`values`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/values), [`Symbol.iterator`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/Symbol.iterator) | Retornam iterators de pares, índices ou valores. O iterator padrão percorre valores. |
| [`forEach`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach) | Executa um callback por posição presente e devolve `undefined`. Não aguarda automaticamente callbacks assíncronos. |

## Resultados novos

| Método | Resultado |
| --- | --- |
| [`map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map), [`filter`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter), [`flatMap`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/flatMap), [`flat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/flat) | Transformam, selecionam, transformam e achatam um nível ou achatam até a profundidade escolhida. |
| [`reduce`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce), [`reduceRight`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduceRight) | Combinam os valores em um acumulador, da esquerda ou da direita. Um valor inicial evita falha na lista vazia. |
| [`slice`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/slice), [`concat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/concat) | Extraem uma faixa com fim exclusivo ou combinam coleções. |
| [`toSorted`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted), [`toReversed`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toReversed), [`toSpliced`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSpliced), [`with`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/with) | Ordenam, invertem, editam uma faixa ou substituem uma posição em uma cópia. |
| [`join`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/join), [`toString`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toString), [`toLocaleString`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toLocaleString) | Geram texto com separador, representação padrão ou formatação local. |

## Alterações no próprio array

| Método | Resultado |
| --- | --- |
| [`push`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/push), [`unshift`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/unshift) | Acrescentam no fim ou no início e devolvem o novo comprimento. |
| [`pop`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/pop), [`shift`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/shift) | Retiram e devolvem o último ou o primeiro item. |
| [`splice`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/splice) | Remove ou insere uma faixa. Devolve os itens removidos. |
| [`sort`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort), [`reverse`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reverse) | Reordenam no próprio array. Para números em ordem crescente, forneça `(a, b) => a - b` ao sort. |
| [`fill`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/fill), [`copyWithin`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/copyWithin) | Preenchem posições com um valor ou copiam uma faixa para outra parte do array. |
