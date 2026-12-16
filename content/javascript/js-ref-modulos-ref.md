Quando um arquivo exporta uma variável, seus consumidores recebem uma ligação com aquele nome. Uma função da origem pode atualizar o valor. O consumidor enxerga a mudança sem precisar importar de novo.

## Comparar a ligação com uma cópia

Salve o primeiro arquivo como `contador.mjs`.

```mjs
export let quantidade = 0;
export function adicionar() {
  quantidade += 1;
}
```

Crie `leitor.mjs` na mesma pasta e execute `node leitor.mjs`.

```mjs
import { quantidade, adicionar } from "./contador.mjs";
const retrato = quantidade;
adicionar();
console.log(retrato, quantidade);
```

O resultado é `0 1`. O número guardado em `retrato` permanece zero. A leitura de `quantidade` consulta a ligação atual. Atribuir um novo valor diretamente ao nome importado é proibido.

## Formas de carregar e expor nomes

| Sintaxe | O que acontece |
| --- | --- |
| `import { a as b } from "./base.js"` | O nome exportado `a` passa a ser lido localmente como `b`. |
| `import padrao, * as api from "./base.js"` | Carrega o valor padrão e o namespace. |
| `import "./base.js"` | Inclui a dependência pelos efeitos da avaliação. |
| `export { a, b as nome }` | Publica dois vínculos e renomeia o segundo na interface externa. |
| `export * from "./base.js"` | Reexporta nomes disponíveis, exceto `default`. Nomes ambíguos exigem resolução explícita. |
| `export { default as Base } from "./base.js"` | Reexporta o valor padrão sob um nome. |
| `import("./base.js")` | Devolve uma Promise para o namespace. Pode aparecer em uma função ou em uma condição. |
| `import.meta.url` | Identifica o endereço do módulo nos hosts que fornecem essa informação. |

Os recursos recentes [import defer](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import/defer) e [import source](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import/source) distinguem etapas do carregamento. Um adia a avaliação até o uso do namespace. O outro solicita a fonte compilada de um tipo de módulo compatível. [`AbstractModuleSource`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AbstractModuleSource) representa a base dessas fontes e não possui um construtor global diretamente disponível.

Essas formas e as variantes dinâmicas `import.defer()` e `import.source()` têm suporte variável. Para uma página comum que precisa carregar uma ferramenta depois de um clique, comece com `import()` e trate a rejeição.
