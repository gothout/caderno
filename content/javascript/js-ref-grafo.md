Um painel importa a agenda e o resumo. Ambos usam a mesma lista de sessões. Se desenharmos cada arquivo com uma seta para suas dependências, teremos um **module graph**. Dois caminhos chegam ao mesmo módulo de dados.

## Acompanhar a execução

Salve os três arquivos indicados pelos comentários em uma pasta nova. Execute `node principal.mjs`.

```mjs
// dados.mjs
console.log("Carregando sessões");
export const sessoes = await Promise.resolve([7, 9, 14]);
```

```mjs
// resumo.mjs
import { sessoes } from "./dados.mjs";
export const total = sessoes.reduce((soma, n) => soma + n, 0);
```

```mjs
// principal.mjs
import { sessoes } from "./dados.mjs";
import { total } from "./resumo.mjs";
console.log(sessoes.length, total);
```

A mensagem de carregamento aparece uma vez. A saída final é `3 30`. O **top-level await** em `dados.mjs` suspende sua conclusão. O resumo só calcula o total depois que os dados chegam. Ramos independentes do grafo podem avançar enquanto isso.

## Localizar uma falha

| Fase | Responsabilidade | Exemplo de problema |
| --- | --- | --- |
| Carregamento e análise | Encontrar arquivos, ler o código e descobrir dependências. | URL incorreta ou erro de sintaxe. |
| Ligação, ou linking | Conectar nomes importados às exportações disponíveis. | Pedir `media` quando o módulo só exporta `total`. |
| Avaliação | Executar as instruções na ordem das dependências. | Uma função lança um erro ou uma Promise aguardada rejeita. |

Uma importação forma um **live binding**. Quem importa enxerga as atualizações feitas na origem. Em um ciclo, o nome pode estar ligado antes que seu valor exista. Acessá-lo cedo demais pode lançar `ReferenceError`.

Para desfazer um ciclo, extraia a regra compartilhada para um terceiro módulo ou passe os dados como argumento. Mudar tudo para `import()` exige cuidado. Se dois módulos interrompem a própria conclusão até que o outro termine, nenhum consegue avançar. Esse impasse é um **deadlock**.
