Um questionário entrega uma pergunta, espera a resposta e escolhe uma continuação. O consumidor controla a velocidade. A execução permanece suspensa até uma chamada ao cursor.

```js
function* pergunta() {
  try {
    const resposta = yield "Quanto é 6 vezes 7?";
    yield resposta === 42 ? "Correto" : "Revise a multiplicação";
  } finally {
    console.log("Questão encerrada");
  }
}

const sessao = pergunta();
console.log(sessao.next());
console.log(sessao.next(42));
console.log(sessao.return("Concluído"));

async function* leituras() {
  yield Promise.resolve("HTML");
  yield "CSS";
}
for await (const titulo of leituras()) console.log(titulo);
```

A primeira chamada chega à pergunta. A seguinte entrega 42 à expressão `yield` que estava suspensa e recebe a confirmação. `return` entra no `finally` antes de concluir. Se houver outro `yield` dentro da limpeza, a conclusão pode exigir mais chamadas.

## Protocolos e construtores

| Objeto | Uso |
| --- | --- |
| [`next`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Generator/next), [`return`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Generator/return), [`throw`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Generator/throw) | Retomar um generator, pedir sua conclusão ou lançar um erro no ponto em que está suspenso. |
| [`next`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AsyncGenerator/next), [`return`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AsyncGenerator/return), [`throw`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AsyncGenerator/throw) | Operações correspondentes que entregam uma Promise com o resultado da iteração. |
| [`GeneratorFunction`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/GeneratorFunction), [`AsyncGeneratorFunction`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AsyncGeneratorFunction) | Tipos das funções criadas com `function*` e `async function*`. São usados indiretamente por meio da sintaxe da linguagem. |
| [`AsyncFunction`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AsyncFunction) | Tipo de uma função `async` comum. A chamada devolve uma Promise para o retorno ou a falha. |
| [`AsyncIterator`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AsyncIterator) | Base dos iterators assíncronos. O protocolo usa `Symbol.asyncIterator` e cada passo pode esperar uma operação externa. |

Um argumento fornecido à primeira chamada de `next` não encontra uma expressão `yield` suspensa para recebê-lo. Para configurar o primeiro passo, passe um argumento à criação do generator. Para enviar novas respostas, use as chamadas seguintes a `next`.
