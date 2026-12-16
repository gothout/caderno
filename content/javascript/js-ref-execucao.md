Um clique inicia uma leitura de dados e altera o estado da interface. O callback atual continua executando até devolver o controle. Uma Promise resolvida não interrompe instantaneamente as instruções que vêm depois dela.

```js
console.log("início");
setTimeout(() => console.log("timer"), 0);
Promise.resolve().then(() => console.log("promise"));
queueMicrotask(() => console.log("microtask"));
console.log("fim");
```

Em uma página no navegador, a ordem esperada é início, fim, promise, microtask e timer. Os dois callbacks de microtask entram na fila na ordem de registro. O timer pede uma tarefa futura. O atraso zero não garante execução imediata.

## Da função ao event loop

Cada chamada cria um **execution context** com as informações necessárias para executar aquela função. Chamadas aninhadas formam uma pilha. Ao retornar, a função libera sua posição. Uma closure pode preservar o acesso a variáveis externas, e um generator pode suspender e retomar sua execução.

Um **realm** reúne um ambiente global e seus objetos intrínsecos. Um iframe pode ter um construtor Array diferente do da página que o criou. Para identificar arrays entre realms, `Array.isArray` é mais adequado do que comparar com o construtor local.

Um **agent** executa seu próprio fluxo de trabalho. O host organiza o **event loop** e suas filas. A regra **run-to-completion** significa que o trecho síncrono em andamento termina antes de outro job do mesmo agent assumir o controle. Uma tarefa pesada pode atrasar o desenho e os cliques.

## Prever bloqueios

No navegador, as microtasks pendentes são processadas em pontos de verificação antes de avançar para outra tarefa. Uma microtask que cria outra indefinidamente pode impedir que a interface atualize. Para um processamento longo, divida o trabalho em etapas ou use um [worker](js-ref-agentes.md).

Agentes que compartilham memória precisam de coordenação explícita. A ordem do código em uma thread não basta para sincronizar todas as operações da outra. Para sinais de atualização, use mensagens ou as operações de [Atomics](js-ref-atomics.md).
