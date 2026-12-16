Dois workers podem observar uma vaga livre e tentar reservá-la ao mesmo tempo. Uma comparação seguida por uma atribuição comum separa a leitura da escrita. Com `Atomics.compareExchange`, essas duas partes formam uma única operação atômica.

```js
if (typeof SharedArrayBuffer === "function") {
  const estado = new Int32Array(new SharedArrayBuffer(8));
  function reservar(id) {
    return Atomics.compareExchange(estado, 0, 0, id) === 0;
  }
  console.log(reservar(4), reservar(7));
  Atomics.add(estado, 1, 1);
  console.log(Atomics.load(estado, 0), Atomics.load(estado, 1));
  Atomics.store(estado, 0, 0);
} else {
  console.log("Memória compartilhada indisponível neste ambiente");
}
```

O exemplo simula duas tentativas sequenciais para facilitar a observação. A primeira reserva grava 4. A segunda encontra a vaga ocupada e devolve falso. O índice 1 mantém a contagem. Liberar a vaga volta a gravar zero no primeiro índice.

## Operações por finalidade

| Membros | Comportamento |
| --- | --- |
| [`load`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/load), [`store`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/store) | Leem e gravam uma posição de uma typed array inteira compatível. |
| [`add`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/add), [`sub`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/sub), [`and`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/and), [`or`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/or), [`xor`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/xor) | Atualizam o valor com soma, subtração ou operação de bits e devolvem o valor anterior. |
| [`exchange`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/exchange), [`compareExchange`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/compareExchange) | Trocam o valor e devolvem o anterior. A segunda só grava se o anterior coincidir com o esperado. |
| [`wait`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/wait), [`waitAsync`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/waitAsync), [`notify`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/notify) | Esperam enquanto o valor observado satisfaz a condição inicial ou avisam quem está aguardando. Use uma `Int32Array` ou `BigInt64Array` compartilhada. |
| [`isLockFree`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/isLockFree) | Informa se o ambiente implementa operações atômicas de certo tamanho sem um lock interno. |
| [`pause`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/pause) | Em ambientes compatíveis, sinaliza uma pausa breve ao processador em loops de espera. Não libera a thread para a interface. |

`wait` pode terminar com `"ok"`, `"not-equal"` ou `"timed-out"`. Verifique a condição de novo quando acordar. Em `waitAsync`, o campo `async` informa se `value` é uma Promise ou um resultado imediato. Para ver como separar as tarefas no navegador, consulte [comunicação entre agents](js-ref-agentes.md).
