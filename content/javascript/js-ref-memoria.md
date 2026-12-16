Uma aplicação abre o leitor, cria vários objetos e registra uma função para receber atualizações. Ao mudar de página, o texto some da tela. Se o serviço de notificações continuar guardando a função antiga, os dados usados por ela podem permanecer acessíveis.

## Acompanhar referências

A alocação ocorre quando criamos valores e estruturas. A aplicação usa esses valores e, depois, perde o acesso a eles. Um **garbage collector** pode recuperar a memória de estruturas que já não são alcançáveis a partir de raízes como variáveis globais e chamadas ativas.

```js
const ouvintes = new Set();

function abrirLeitor(titulo) {
  const notas = ["Introdução", "Exercício"];
  const atualizar = () => console.log(titulo, notas.length);
  ouvintes.add(atualizar);
  return () => ouvintes.delete(atualizar);
}

let fechar = abrirLeitor("JavaScript");
for (const atualizar of ouvintes) atualizar();
console.log(ouvintes.size);
fechar();
fechar = null;
console.log(ouvintes.size);
```

O conjunto passa de um listener para zero. A função de limpeza também carregava uma referência ao callback. Ao descartá-la, deixamos de precisar dessa ligação. O exemplo confirma que o registro foi removido. Não é possível deduzir em que instante o motor reciclou a memória.

## Ciclos e referências fracas

Uma contagem ingênua de referências deixaria dois objetos presos caso apontassem um para o outro. Algoritmos da família **mark-and-sweep** partem de raízes e marcam os objetos alcançáveis. Um ciclo isolado também pode ser coletado.

`WeakMap` e `WeakSet` permitem associar dados a objetos sem mantê-los vivos apenas pela presença da chave. `WeakRef.deref()` pode devolver o objeto ou `undefined`. O callback de `FinalizationRegistry` pode demorar ou nunca rodar.

Para encerrar uma conexão, remover um listener ou revogar uma URL, faça a limpeza na transição correspondente. Para investigar retenção, compare snapshots de memória após várias entradas e saídas da mesma tela e observe os caminhos que mantêm os objetos acessíveis.
