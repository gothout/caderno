Um leitor pede as próximas páginas em ordem. Podemos calcular cada página só quando ele avançar. O protocolo de iteração define o acordo entre quem fornece os valores e quem os consome.

## Quem pede o próximo valor

Um **iterator** possui `next()`, que devolve um objeto com `value` e `done`. Um **iterable** fornece um método `[Symbol.iterator]()` que cria ou devolve um iterator. Arrays, strings, Map e Set já atendem a esse contrato.

```js
const livro = {
  inicio: 8,
  fim: 11,
  *[Symbol.iterator]() {
    for (let pagina = this.inicio; pagina <= this.fim; pagina++) {
      yield pagina;
    }
  }
};

const cursor = livro[Symbol.iterator]();
console.log(cursor.next());
console.log(cursor.next());
console.log([...cursor]);
console.log([...livro]);
```

As duas primeiras chamadas produzem 8 e 9. A expansão de `cursor` consome apenas 10 e 11. Ao expandir o próprio `livro`, um novo generator começa em 8.

## Pausar, delegar e encerrar

O asterisco cria um **generator**. Seu corpo começa na primeira chamada a `next`. Cada `yield` pausa a função e entrega um valor. Ao retomar, o argumento de `next(valor)` passa a ser o resultado da expressão `yield` suspensa.

```js
function* roteiro() {
  const revisar = yield "Leitura";
  if (revisar) yield* ["Resumo", "Questões"];
  return "Fim";
}

const etapas = roteiro();
console.log(etapas.next());
console.log(etapas.next(true));
console.log(etapas.next());
console.log(etapas.next());
```

`yield*` delega a produção a outro iterable. A última resposta traz `done: true` com o valor `"Fim"`. Um laço `for...of` usa os valores produzidos e ignora esse retorno final.

Ao interromper um `for...of` com `break`, o consumidor chama `return()` do iterator quando disponível. Um bloco `finally` no generator pode liberar recursos. Para resultados que dependem de uma Promise, use `async function*` com `for await...of`.
