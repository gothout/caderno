Um cache guarda a última prévia de um capítulo. Se ainda houver uma prévia em memória, você pode reaproveitá-la. Se ela já tiver sido coletada, o programa deve conseguir reconstruí-la. Esse é o cenário para considerar uma referência fraca.

```js
let referencia;
function abrir() {
  const existente = referencia?.deref();
  if (existente) return existente;
  const pagina = { titulo: "Concorrência", itens: [1, 2, 3] };
  referencia = new WeakRef(pagina);
  return pagina;
}

const primeira = abrir();
console.log(abrir() === primeira);
console.log(referencia.deref()?.titulo);
```

A variável `primeira` mantém uma referência forte durante o uso. Enquanto a página continua acessível, as duas chamadas devolvem o mesmo objeto. Em outro momento, a referência fraca pode deixar de fornecer o alvo.

## Consultar a referência

[`deref`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakRef/deref) devolve o alvo ou `undefined`. Guarde o resultado em uma variável local enquanto precisar usá-lo. Isso é particularmente relevante se a próxima etapa incluir uma pausa com `await`.

| API | Função |
| --- | --- |
| [`FinalizationRegistry`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/FinalizationRegistry) | Recebe um callback que o runtime pode executar depois da coleta de um alvo registrado. |
| [`register`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/FinalizationRegistry/register) | Associa um alvo a um valor para a eventual notificação. Um terceiro argumento permite cancelar o registro. |
| [`unregister`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/FinalizationRegistry/unregister) | Cancela registros que usam o token informado. |

O registro mantém uma referência forte ao valor destinado ao callback. Se esse valor guardar o alvo dentro de um objeto, poderá impedir a coleta que você esperava observar. Guarde um identificador independente.

**Decisão prática** use um cache com limite explícito quando precisar prever a quantidade de itens. Reserve a finalização para tarefas auxiliares que possam ser omitidas. A gravação de dados e o fechamento de recursos precisam de um caminho explícito como [using ou finally](js-ref-recursos.md).
