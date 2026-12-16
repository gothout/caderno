Uma chave pode existir antes que a pessoa escolha um valor. Se `get` devolver `undefined`, ainda falta saber se o registro está presente. A consulta `has` responde a essa segunda pergunta.

```js
const inscritos = new Map([["Lia", undefined], ["Ivo", "Go"]]);
console.log(inscritos.get("Lia"), inscritos.get("Bia"));
console.log(inscritos.has("Lia"), inscritos.has("Bia"));

const leituras = [
  { pessoa: "Lia", minutos: 15 },
  { pessoa: "Ivo", minutos: 10 },
  { pessoa: "Lia", minutos: 20 }
];
const porPessoa = Map.groupBy(leituras, item => item.pessoa);
console.log(porPessoa.get("Lia").length);
```

Os dois acessos iniciais devolvem `undefined`. Só Lia está inscrita entre os dois nomes consultados. O segundo mapa agrupa as leituras e mantém os dois registros de Lia.

## Operações de Map

| Método ou propriedade | Uso |
| --- | --- |
| [`set`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/set), [`get`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/get), [`has`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/has), [`size`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/size) | Gravar, consultar, verificar presença e contar chaves. `set` devolve o próprio mapa. |
| [`delete`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/delete), [`clear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/clear) | Excluir uma chave ou todas as entradas. `delete` indica se encontrou a chave. |
| [`keys`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/keys), [`values`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/values), [`entries`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/entries), [`Symbol.iterator`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/Symbol.iterator) | Percorrer chaves, valores ou pares em ordem de inserção. |
| [`forEach`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/forEach) | Chamar a função com valor, chave e mapa, nessa ordem. |
| [`groupBy`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/groupBy) | Agrupar valores pelo resultado do callback, inclusive quando a chave é um objeto. |
| [`getOrInsert`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/getOrInsert), [`getOrInsertComputed`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/getOrInsertComputed) | Em ambientes compatíveis, obter o valor ou inserir um padrão. A versão computed chama a função apenas quando a chave está ausente. |

## Quando trocar por WeakMap

Em um [`WeakMap`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap), use [`set`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap/set), [`get`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap/get), [`has`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap/has), [`delete`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap/delete) para associar metadados a uma chave que possa ser mantida fracamente, como uma instância de componente. As variantes [`getOrInsert`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap/getOrInsert), [`getOrInsertComputed`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap/getOrInsertComputed) também dependem do suporte do runtime.

O mapa fraco não oferece enumeração ou `size`. Se você precisa somar todos os minutos ou mostrar a lista inteira, o Map comum atende melhor. Se precisa apenas reconhecer a instância enquanto ela existir, WeakMap evita conservá-la pela chave.
