Um arquivo antigo cria uma variável ao escrever um nome que nunca foi declarado. Depois de uma migração para módulos, surge uma exceção. O código anterior dependia de uma regra permissiva que permitia criar uma propriedade global sem intenção.

## Ativar o modo estrito

Módulos ECMAScript e corpos de classes já usam **strict mode**. Em um script clássico, escreva `"use strict";` no início. Uma função com parâmetros simples também aceita a diretiva no começo do corpo.

```js
function confirmar() {
  "use strict";
  const ficha = Object.freeze({ titulo: "Go" });
  try {
    ficha.titulo = "HTML";
  } catch (erro) {
    console.log(erro.name);
  }
  return this;
}

console.log(confirmar() === undefined);
```

A escrita em uma propriedade não gravável lança `TypeError`. A chamada comum sem receptor preserva `this` como `undefined`. Em um script clássico permissivo, alguns desses problemas poderiam passar despercebidos.

## Conferir uma migração

| Situação | Consequência em strict mode |
| --- | --- |
| Nome sem declaração | Atribuir a um nome inexistente lança `ReferenceError`. |
| Propriedade protegida | A escrita sem permissão ou a tentativa de remover um campo próprio não configurável pode lançar `TypeError`. |
| Parâmetros duplicados | São rejeitados na análise do programa. |
| Parâmetros padrão, rest ou destructuring | Uma diretiva local `"use strict"` no corpo dessa função causa erro de sintaxe. Use o escopo externo ou um módulo. |
| `arguments` | Alterar uma posição não reatribui automaticamente o parâmetro correspondente. |
| `with` | A instrução é proibida porque torna ambígua a resolução de nomes. |
| Octais antigos | Use a forma explícita `0o10` no lugar da notação histórica iniciada apenas por zero. |

Faça a conversão arquivo por arquivo e confira também a ordem de carregamento. Um módulo possui escopo próprio e seus vínculos no nível superior não se tornam automaticamente propriedades de `window`.
