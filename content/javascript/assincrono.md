Uma requisição pode levar alguns segundos. Enquanto o navegador espera pelos dados, o aluno ainda precisa rolar, digitar e navegar. Uma promessa representa um resultado que será conhecido mais tarde.

## Preveja a ordem dos passos

```js
console.log("Início");
setTimeout(() => console.log("Temporizador"), 0);
Promise.resolve().then(() => console.log("Promessa"));
console.log("Fim do trecho");
```

No navegador, as duas mensagens síncronas aparecem primeiro. A continuação da promessa resolvida roda em uma microtarefa após o trecho atual. A função do temporizador entra em uma tarefa posterior, mesmo com atraso zero. A sequência é início, fim do trecho, promessa e temporizador.

## Espere pelo resultado dentro de uma função

```js
function carregar() {
  return new Promise(resolve => {
    setTimeout(() => resolve(["Links", "Grade"]), 300);
  });
}

async function iniciar() {
  console.log("Carregando");
  try {
    const titulos = await carregar();
    console.log(titulos);
  } catch (erro) {
    console.error("Falha na leitura", erro);
  } finally {
    console.log("Tentativa encerrada");
  }
}

iniciar();
```

Uma função `async` devolve uma promessa. A palavra `await` suspende a continuação daquela função até o resultado estar disponível. Se houver rejeição, a execução segue para `catch`. A etapa `finally` é útil para restaurar controles ou retirar indicadores de carregamento.

### Experimente e confira

Substitua o corpo de `carregar` por `return Promise.reject(new Error("Sem conexão"))`. Você deve ver o aviso de falha seguido da mensagem de encerramento. Se esquecer o `await`, o bloco passa a receber a própria promessa e a rejeição pode ficar sem tratamento.
