O catálogo recebe dados incompletos. A mensagem da biblioteca explica que o JSON está incorreto, mas a pessoa que mantém a aplicação também precisa saber qual etapa tentou lê-lo. A propriedade `cause` conecta as duas informações.

```js
function abrirCatalogo(texto) {
  try {
    return JSON.parse(texto);
  } catch (causa) {
    throw new Error("Não foi possível abrir o catálogo", { cause: causa });
  }
}

try {
  abrirCatalogo("[");
} catch (erro) {
  console.log(erro.name, erro.message);
  console.log(erro.cause instanceof SyntaxError);
}
```

O primeiro registro identifica a tarefa, e o segundo confirma uma falha de sintaxe. JavaScript aceita lançar qualquer valor. Em código compartilhado, prefira instâncias de Error e verifique o que o `catch` recebeu antes de depender de atributos específicos.

## Identificar a família

| Tipo | Quando investigar |
| --- | --- |
| [`TypeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypeError) | Operação incompatível com o tipo, como chamar um valor que não é função. |
| [`ReferenceError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ReferenceError) | Nome inexistente ou acessado antes da inicialização. |
| [`SyntaxError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SyntaxError) | Sintaxe inválida no código ou durante a interpretação de uma entrada como JSON. |
| [`RangeError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RangeError) | Valor além dos limites da operação, como um comprimento negativo de array. |
| [`URIError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/URIError) | Sequência inválida ao codificar ou decodificar uma URI. |
| [`AggregateError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AggregateError) | Reúne falhas em `errors`, por exemplo quando nenhuma Promise de `Promise.any` tem sucesso. |
| [`SuppressedError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SuppressedError) | Guarda um erro em `error` e a falha anterior em `suppressed`, como no descarte automático de recursos. |
| [`EvalError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/EvalError), [`InternalError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/InternalError) | O primeiro permanece por compatibilidade histórica. O segundo é específico de certos motores e não faz parte do padrão. |

Confira [`name`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/name), [`message`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/message), [`cause`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause), [`toString`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/toString) para atributos portáveis. A disponibilidade e o formato de [`stack`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/stack) variam com o motor. Quando disponível, [`isError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/isError) reconhece erros até em outro realm, onde `instanceof Error` pode falhar.
