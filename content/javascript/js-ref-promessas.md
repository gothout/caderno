A tela inicial carrega o catálogo e as anotações. Um catálogo vazio ainda é uma resposta válida. Uma falha nas anotações também não precisa impedir a leitura das aulas. Cada operação pode ter um resultado independente.

## Seguir uma Promise

Uma `Promise` começa em estado **pending**. Ao terminar, pode ficar **fulfilled** com um valor ou **rejected** com um motivo. Depois de concluída, seu resultado não muda. `then` registra uma função para tratar o sucesso e devolve outra Promise. Se a função retornar uma Promise, a cadeia espera seu resultado. Se lançar um erro, a próxima etapa recebe uma rejeição.

```js
async function carregar(nome) {
  if (nome === "notas") throw new Error("Sem anotações disponíveis");
  return ["HTML", "Go"];
}

const catalogo = carregar("aulas").then(lista => lista.toSorted());
const notas = carregar("notas");
const respostas = await Promise.allSettled([catalogo, notas]);

for (const resposta of respostas) {
  if (resposta.status === "fulfilled") console.log(resposta.value);
  else console.log(resposta.reason.message);
}
```

A primeira resposta contém `["Go", "HTML"]`. A segunda traz a mensagem de erro. Execute trechos com `await` no nível superior como módulos, por exemplo em um arquivo `.mjs`.

| Método | Quando a Promise combinada termina |
| --- | --- |
| `all` | Com todos os valores em ordem de entrada, ou na primeira rejeição. |
| `allSettled` | Quando todas terminam, incluindo as falhas. |
| `any` | No primeiro sucesso ou com `AggregateError` se todas rejeitarem. |
| `race` | No primeiro resultado, seja sucesso ou falha. |

## Tempo, erros e cancelamento

Os callbacks de `then` rodam como **microtasks** depois do trecho síncrono, mesmo quando o valor já está pronto. Uma etapa `catch` pode tratar uma falha e devolver um valor alternativo. Use `finally` para finalizar uma operação sem substituir seu resultado.

Para adaptar uma API antiga de callbacks, o executor de `new Promise((resolve, reject) => { ... })` deve resolver com o resultado ou rejeitar com o erro. Uma operação iniciada dentro de um `then` precisa ser retornada ou aguardada para integrar a cadeia.

Uma Promise rejeitada sem tratamento pode gerar o evento `unhandledrejection` no navegador. Encerrar a espera com `race` deixa as outras operações em andamento. Para interromper uma requisição compatível, repasse um `AbortSignal` como na [aula de cancelamento](cancelamento.md).
