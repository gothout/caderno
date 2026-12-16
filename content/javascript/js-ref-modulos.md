Um relatório diário usa cálculos que também aparecem no resumo semanal. Um módulo permite escrever a regra uma vez, escolher o que fica público e importar essa regra onde for necessária. Cada arquivo mantém seu próprio escopo e opera em **strict mode**.

## Separar o cálculo da apresentação

Crie dois arquivos na mesma pasta. O primeiro, `sessoes.mjs`, combina uma exportação nomeada com uma exportação padrão.

```mjs
export function total(lista) {
  return lista.reduce((soma, sessao) => soma + sessao.minutos, 0);
}

export default class Sessao {
  constructor(minutos) {
    this.minutos = minutos;
  }
}
```

No segundo arquivo, `principal.mjs`, escolha um nome local para a classe e um apelido para a função. Execute `node principal.mjs` na pasta dos dois arquivos.

```mjs
import Leitura, { total as somar } from "./sessoes.mjs";

const dia = [new Leitura(12), new Leitura(16)];
console.log(somar(dia));

const modulo = await import("./sessoes.mjs");
console.log(modulo.total === somar);
console.log(modulo.default === Leitura);
```

O primeiro resultado é 28. Os dois testes seguintes dão verdadeiro. A chamada `import()` retorna uma Promise que entrega o **module namespace**, objeto que reúne os nomes exportados. O módulo já tinha sido carregado e foi reutilizado.

## Escolher o tipo de importação

| Sintaxe | Intenção |
| --- | --- |
| `import * as sessoes from "./sessoes.mjs"` | Reunir as exportações sob um nome. |
| `export { total } from "./sessoes.mjs"` | Reexportar um nome a partir de um módulo que organiza outros. |
| `import "./iniciar.mjs"` | Executar efeitos de inicialização sem importar nomes. |
| `import dados from "./dados.json" with { type: "json" }` | Informar o tipo do recurso nos ambientes com suporte a módulos JSON. |
| `new URL("./capa.svg", import.meta.url)` | Resolver o endereço a partir do próprio módulo. |

Os imports estáticos são ligados antes da execução do corpo. Prefira-os para dependências sempre necessárias. Use `import()` para adiar um recurso opcional, como o gráfico aberto por um botão. O `await` no nível superior também pode adiar os módulos que dependem deste arquivo.
