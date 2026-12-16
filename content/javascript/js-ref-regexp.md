Uma validação retorna verdadeiro na primeira tentativa e falso na segunda, embora o título não tenha mudado. Antes de revisar a regra, confira as flags e o valor de `lastIndex`.

```js
const padrao = /GO/g;
for (let tentativa = 0; tentativa < 3; tentativa++) {
  console.log(padrao.test("GO"), padrao.lastIndex);
}

const texto = "GO-08 JS-12";
const itens = texto.matchAll(/(?<tema>[A-Z]+)-(?<aula>\d+)/dg);
for (const item of itens) {
  console.log(item.groups.tema, item.groups.aula, item.indices[0]);
}
```

O primeiro teste avança até o índice 2. O segundo procura a partir dali, falha e volta a zero. O terceiro funciona novamente. A busca seguinte localiza as duas aulas, com os intervalos `[0, 5]` e `[6, 11]`.

## Membros disponíveis

| Propriedade ou método | Interpretação |
| --- | --- |
| [`exec`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/exec), [`test`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/test) | `exec` entrega capturas ou `null`. `test` devolve um booleano. |
| [`lastIndex`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/lastIndex), [`global`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/global), [`sticky`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/sticky) | Controlam o ponto de partida nas buscas globais ou nas que precisam começar no índice indicado. |
| [`flags`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/flags), [`source`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/source), [`toString`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/toString) | Mostram as flags, o corpo do padrão ou a representação completa. |
| [`ignoreCase`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/ignoreCase), [`multiline`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/multiline), [`dotAll`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/dotAll) | Indicam se a caixa é ignorada, se os limites respeitam linhas e se o ponto inclui quebras de linha. |
| [`hasIndices`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/hasIndices), [`unicode`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/unicode), [`unicodeSets`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/unicodeSets) | Indicam se há índices de captura ou se algum modo Unicode está ativo. |
| [`escape`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/escape) | Prepara uma string para ser inserida como texto literal em um padrão. |
| [`Symbol.match`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/Symbol.match), [`Symbol.matchAll`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/Symbol.matchAll), [`Symbol.search`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/Symbol.search), [`Symbol.replace`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/Symbol.replace), [`Symbol.split`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/Symbol.split) | Integram a expressão aos métodos correspondentes de strings. |

Ao usar `exec` em um laço, verifique se o padrão consegue corresponder a texto vazio. Nesse caso, o índice pode não avançar. Para percorrer as ocorrências de um texto inteiro, `matchAll` com uma expressão global cuida desse avanço.
