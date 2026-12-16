Uma página abre uma prévia e registra um observador de mudanças. Ao fechar a prévia, é preciso desligar o observador e liberar o que ela usa. Até uma saída antecipada deve cumprir esse acordo. A coleta de lixo cuida da memória inacessível, mas não sabe quando sua tarefa terminou.

## Associar o recurso a um bloco

Ambientes recentes aceitam a declaração `using`. Antes de executar o exemplo em um navegador, confira a compatibilidade dessa sintaxe. Um ambiente antigo pode recusar o arquivo antes de iniciar qualquer linha.

```js
function acompanhar(nome) {
  console.log("Início", nome);
  return {
    [Symbol.dispose]() {
      console.log("Fim", nome);
    }
  };
}

function abrir() {
  using previa = acompanhar("prévia");
  using observador = acompanhar("observador");
  throw new Error("Documento incompleto");
}

try {
  abrir();
} catch (erro) {
  console.log(erro.message);
}
```

O observador termina primeiro. A prévia termina em seguida. Só então o `catch` registra a mensagem. O encerramento acontece na ordem inversa à aquisição, permitindo liberar primeiro o recurso que depende do outro.

## Limpeza dinâmica ou assíncrona

| Recurso | Uso |
| --- | --- |
| `using` | Chama `[Symbol.dispose]()` ao sair do escopo. |
| `await using` | Aguarda `[Symbol.asyncDispose]()` e também pode usar um recurso com descarte síncrono. Exige um contexto que aceite `await`. |
| `DisposableStack` | Permite registrar recursos com `use`, associar valor e limpeza com `adopt` ou guardar uma função com `defer`. |
| `AsyncDisposableStack` | Reúne limpezas que precisam terminar antes de continuar. |

Se a atividade e o encerramento lançarem erros, `SuppressedError` preserva os dois. O campo `error` contém o erro de limpeza e `suppressed` guarda o erro anterior.

Para uma URL criada com `URL.createObjectURL`, agende `URL.revokeObjectURL` ao encerrar o uso real da prévia. Para uma busca, a limpeza pode chamar `controller.abort()`. Evite devolver de uma função algo que ela mesma acabou de liberar. Em ambientes anteriores, envolva a atividade em `try` e faça a limpeza em `finally`.
