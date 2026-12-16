Você precisa mostrar duas recomendações. A lista completa tem milhares de itens. Com os **iterator helpers**, cada etapa pede apenas os valores de que precisa à anterior. Isso evita criar arrays intermediários para cada filtro.

```js
let consultas = 0;
const duracoes = Iterator.from([40, 12, 35, 9, 7]);
const curtas = duracoes
  .filter(n => { consultas++; return n <= 15; })
  .map(n => `${n} min`)
  .take(2);

console.log(consultas);
console.log(curtas.toArray());
console.log(consultas);
```

O contador começa em zero. `toArray` solicita os resultados e obtém `["12 min", "9 min"]`. Quatro elementos foram testados. A duração 7 nunca foi necessária. Execute o exemplo em um ambiente com `Iterator.from`.

## Operações sobre sequências

| Helpers | Resultado |
| --- | --- |
| [`from`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/from) | Converte um iterable ou iterator compatível em um iterator com acesso aos helpers. |
| [`map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/map), [`filter`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/filter), [`flatMap`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/flatMap) | Transformam, selecionam ou expandem os elementos produzidos. |
| [`drop`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/drop), [`take`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/take) | Pulam os primeiros itens ou limitam a quantidade produzida. |
| [`find`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/find), [`every`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/every), [`some`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/some) | Procuram um item ou verificam condições. Podem encerrar antes do fim. |
| [`reduce`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/reduce), [`forEach`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/forEach), [`toArray`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/toArray) | Consomem a sequência para acumular um resultado, executar efeitos ou produzir um array. |
| [`concat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/concat), [`zip`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/zip), [`zipKeyed`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/zipKeyed) | Nos ambientes compatíveis, percorrem fontes em sequência ou combinam posições correspondentes em arrays ou objetos. |
| [`chunks`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/chunks), [`windows`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/windows) | Recursos recentes para formar blocos separados ou janelas deslizantes com sobreposição. |
| [`includes`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/includes), [`join`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/join) | Verificam a presença de um valor ou juntam a sequência em texto quando disponíveis. |

Os últimos recursos podem chegar em versões diferentes dos ambientes. Verifique o método exato antes de depender dele. A sequência já percorrida não recomeça automaticamente. Para executar a busca de novo, use `Iterator.from` sobre a fonte original.
