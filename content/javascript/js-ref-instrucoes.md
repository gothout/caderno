Uma expressão como `minutos + 5` produz um resultado. Uma **statement** indica uma ação ou organiza o fluxo. Uma **declaration** cria vínculos como variáveis, classes e funções. Essas categorias orientam quais construções cabem dentro de um bloco ou de outra expressão.

## Escolher uma instrução

| Finalidade | Sintaxe disponível |
| --- | --- |
| Organizar instruções | `{ ... }` cria um bloco. Um ponto e vírgula isolado forma uma instrução vazia. Uma chamada como `salvar()` pode ser uma instrução de expressão. |
| Declarar valores | [`const`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const), [`let`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let), [`var`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var) oferecem vínculos com regras de escopo diferentes. |
| Declarar recursos | [`using`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/using), [`await using`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/await_using) registram o encerramento automático ao sair do escopo. |
| Criar unidades de execução | [`function`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function), [`function*`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function*), [`async function`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function), [`async function*`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function*), [`class`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/class) definem funções, generators, versões assíncronas e classes. |
| Selecionar ramos | [`if...else`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else), [`switch`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch) testam uma condição ou escolhem um caso. |
| Repetir por condição | [`for`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for), [`while`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/while), [`do...while`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/do...while) permitem controlar início, teste e atualização. |
| Percorrer dados | [`for...in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in), [`for...of`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of), [`for await...of`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of) percorrem chaves enumeráveis, valores de iterables e valores que podem exigir espera. |
| Alterar o caminho | [`break`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/break), [`continue`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/continue), [`return`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/return) interrompem uma estrutura, passam à próxima volta ou encerram uma função. Um label identifica a estrutura de destino. |
| Tratar falhas | [`throw`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/throw), [`try...catch`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch) lançam ou capturam exceções. `finally` permite limpeza no encerramento. |
| Organizar módulos | [`import`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import), [`export`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export) conectam os nomes públicos de arquivos. |
| Pausar para inspeção | [`debugger`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/debugger) permite interromper o programa com uma ferramenta de depuração conectada. |

## Um bloco por decisão

```js
function primeiraAula(filas) {
  for (const fila of filas) {
    if (!Array.isArray(fila)) continue;
    for (const titulo of fila) {
      if (typeof titulo === "string" && titulo.trim()) return titulo.trim();
    }
  }
  return null;
}

console.log(primeiraAula([null, [], [" ", "  Layout "]]));
console.log(primeiraAula([]));
```

`continue` ignora o valor inválido no primeiro nível. `return` sai dos dois laços porque encerra a função inteira. A segunda chamada chega ao retorno final e indica que não há título.

Uma declaração lexical, como `let`, precisa de um bloco quando forma o corpo de um `if`. A antiga instrução `with` altera a resolução de nomes e é proibida em strict mode.
