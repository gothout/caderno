Uma função pode abrir um conjunto variável de documentos. Se o terceiro falhar, os dois primeiros precisam ser encerrados. Uma pilha de descarte permite registrar cada limpeza logo depois da aquisição e executar todas em ordem inversa.

```js
function iniciar(nomes) {
  using pilha = new DisposableStack();
  pilha.defer(() => console.log("Leitor encerrado"));

  for (const nome of nomes) {
    const arquivo = { nome };
    pilha.adopt(arquivo, item => console.log("Fechando", item.nome));
  }
  console.log("Abertos", nomes.length);
}

iniciar(["HTML", "CSS"]);
```

Os arquivos são simulados para que o exemplo possa rodar sem acesso ao disco. A saída registra dois abertos, fecha CSS e depois HTML, e encerra o leitor por último. A sintaxe exige suporte a `using` e `DisposableStack`.

## Consultar os métodos

| Versão síncrona | Versão assíncrona | Quando usar |
| --- | --- | --- |
| [`use`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack/use) | [`use`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AsyncDisposableStack/use) | Incorporar um objeto que já implementa o protocolo de descarte. |
| [`adopt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack/adopt) | [`adopt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AsyncDisposableStack/adopt) | Associar um valor a uma função que vai recebê-lo durante a limpeza. |
| [`defer`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack/defer) | [`defer`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AsyncDisposableStack/defer) | Agendar uma função sem argumento. |
| [`move`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack/move) | [`move`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AsyncDisposableStack/move) | Transferir as limpezas pendentes para uma nova pilha e encerrar a original. |
| [`disposed`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack/disposed) | [`disposed`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AsyncDisposableStack/disposed) | Consultar se a pilha já foi encerrada. |
| [`dispose`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack/dispose) | [`disposeAsync`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AsyncDisposableStack/disposeAsync) | Solicitar o descarte explicitamente. Na segunda forma, aguarde a Promise. |

Para aguardar limpezas assíncronas no fim do bloco, use `await using pilha = new AsyncDisposableStack()`. Uma falha na limpeza não impede a tentativa de liberar os recursos restantes. Verifique `SuppressedError` quando mais de uma operação falhar.
