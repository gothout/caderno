Uma trilha contém quatro temas. O histórico inclui duas aulas da trilha e outra opcional. Operações de conjuntos expressam diretamente a diferença entre o que é esperado e o que já foi visto.

```js
const trilha = new Set(["HTML", "CSS", "JavaScript", "Vue"]);
const feitos = new Set(["CSS", "HTML", "Go", "HTML"]);
console.log(feitos.size);
console.log([...trilha.difference(feitos)]);
console.log([...trilha.intersection(feitos)]);
console.log(feitos.isSubsetOf(trilha));
```

O histórico tem três valores únicos. Faltam JavaScript e Vue. Há dois temas em comum. A última resposta é falsa porque Go não pertence à trilha. As operações modernas exigem um runtime compatível. A diferença também pode ser escrita como `new Set([...trilha].filter(x => !feitos.has(x)))`.

## Consulta de operações

| Membro | Resultado |
| --- | --- |
| [`add`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/add), [`has`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/has), [`size`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/size) | Insere um valor, verifica presença ou conta valores únicos. |
| [`delete`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/delete), [`clear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/clear) | Remove uma entrada ou esvazia o conjunto. |
| [`keys`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/keys), [`values`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/values), [`entries`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/entries), [`forEach`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/forEach), [`Symbol.iterator`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/Symbol.iterator) | Percorrem os valores. Para compatibilidade com Map, `entries` gera pares com o valor repetido. |
| [`union`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/union), [`intersection`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/intersection) | Formam um novo conjunto com todos os valores ou apenas os comuns. |
| [`difference`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/difference), [`symmetricDifference`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/symmetricDifference) | Mantêm o que existe só no primeiro ou o que pertence a exatamente um dos dois conjuntos. |
| [`isSubsetOf`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/isSubsetOf), [`isSupersetOf`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/isSupersetOf), [`isDisjointFrom`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set/isDisjointFrom) | Testam inclusão, abrangência ou ausência de elementos comuns. |

Para comparar conjuntos, o outro operando pode ser um objeto **set-like** que exponha `size`, `has` e `keys`. Um Map atende a esse contrato usando suas chaves.

## Marcar instâncias

[`WeakSet`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakSet) oferece [`add`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakSet/add), [`has`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakSet/has), [`delete`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakSet/delete). Pode marcar objetos já visitados durante a exploração de uma árvore sem manter uma lista forte deles. Se precisar registrar quais foram visitados e imprimir a lista depois, use Set.
