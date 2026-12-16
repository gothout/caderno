A biblioteca tem várias prateleiras. Cada uma contém livros em ordem de leitura. Você quer descobrir a localização do primeiro livro com uma etiqueta específica. O objetivo define a escolha do laço e o momento de parar.

## Escolher o laço

| Construção | Quando usar |
| --- | --- |
| `for (let i = 0; i < n; i++)` | O índice ou o passo importa. A inicialização ocorre uma vez, a condição vem antes do corpo e o incremento vem depois. |
| `while (condição)` | A quantidade de repetições depende de uma condição que pode começar falsa. |
| `do { ... } while (condição)` | A primeira execução é necessária para saber se haverá outra. |
| `for (const valor of coleção)` | Você precisa dos valores de um iterable, como um array, um conjunto ou uma string. |
| `for (const chave in objeto)` | Você quer os nomes enumeráveis do objeto, incluindo os herdados. Para limitar a busca ao próprio objeto, filtre com `Object.hasOwn`. |

## Parar no resultado desejado

```js
const estante = [["HTML", "CSS"], [], ["Go", "Vue"], ["Go"]];
let posicao = null;

busca: for (const [fila, livros] of estante.entries()) {
  if (livros.length === 0) continue;
  for (let coluna = 0; coluna < livros.length; coluna++) {
    if (livros[coluna] === "Go") {
      posicao = [fila, coluna];
      break busca;
    }
  }
}
console.log(posicao);
```

A saída é `[2, 0]`. Os índices começam em zero. `entries()` fornece cada índice junto com seu valor. `continue` pula o restante da volta atual. O **label** `busca` permite que `break` interrompa os dois laços de uma vez.

Se remover o nome `busca` apenas de `break busca`, o programa continuará na prateleira seguinte e atualizará a posição para `[3, 0]`. Para procurar todos os exemplares, troque a variável por uma lista, acrescente cada posição com `push` e retire o `break`.
