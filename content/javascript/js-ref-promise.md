Uma busca consulta o catálogo e o histórico ao mesmo tempo. A primeira tarefa na lista pode terminar por último. A ordem da resposta de `Promise.all` segue a ordem de entrada.

```js
const pendente = Promise.withResolvers();
const catalogo = pendente.promise.then(itens => itens.length);
const historico = Promise.resolve(3);
const combinado = Promise.all([catalogo, historico]);

pendente.resolve(["HTML", "CSS"]);
console.log(await combinado);
console.log(await Promise.any([Promise.reject("sem dados"), historico]));
```

O primeiro resultado é `[2, 3]`. A segunda expressão usa o primeiro sucesso e entrega 3. O método `withResolvers` requer um runtime recente. Ele é útil para ligar uma operação baseada em eventos a uma Promise.

## Métodos estáticos

| Método | Resultado |
| --- | --- |
| [`resolve`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/resolve), [`reject`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/reject) | Uma Promise que acompanha a resolução do valor fornecido ou uma Promise rejeitada com o motivo fornecido. |
| [`all`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all), [`allSettled`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled) | Valores na ordem da entrada ou registros de todos os resultados. `all` rejeita quando uma entrada rejeita. |
| [`any`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/any), [`race`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/race) | Primeiro sucesso ou primeira conclusão. Se todas as entradas falham, `any` rejeita com `AggregateError`. |
| [`try`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/try) | Executa a função imediatamente e converte seu retorno ou exceção em uma Promise. |
| [`withResolvers`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/withResolvers) | Devolve um objeto com `promise`, `resolve` e `reject`. |
| [`allKeyed`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allKeyed), [`allSettledKeyed`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettledKeyed) | Variantes recentes com entrada e saída por chaves de objeto. Confira o suporte antes de usá-las. |

## Métodos de instância

[`then`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/then), [`catch`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/catch), [`finally`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/finally) produzem novas Promises. O valor retornado pelo callback de `then` ou `catch` alimenta a etapa seguinte. Um callback que termina sem retorno explícito fornece `undefined`. O `finally` preserva o resultado anterior, exceto se a limpeza falhar.

Uma coleção vazia destaca as diferenças. `all([])` e `allSettled([])` entregam arrays vazios. `any([])` rejeita e `race([])` permanece pendente. Antes de iniciar uma corrida entre tarefas opcionais, decida o que deve acontecer quando não existir nenhuma.
