Uma ficha oferece o método `resumo`. Passá-lo diretamente como callback pode separar a função da ficha de origem. Para funções comuns, a forma de chamada participa da escolha de `this`.

```js
function resumo(prefixo = "Meta", ...sessoes) {
  const total = sessoes.reduce((soma, n) => soma + n, 0);
  return `${prefixo} de ${this.nome} · ${total} min`;
}

const ficha = { nome: "Caio", resumo };
const outra = { nome: "Lia" };
const paraCaio = ficha.resumo.bind(ficha, "Tempo");
console.log(ficha.resumo(undefined, 12, 8));
console.log(resumo.call(outra, "Tempo", 5));
console.log(resumo.apply(outra, ["Revisão", 6, 9]));
console.log(paraCaio(10, 20));
```

A primeira chamada usa o prefixo padrão e a ficha de Caio. As duas seguintes usam Lia. A última conserva a ficha de Caio e o primeiro argumento já definido durante o `bind`.

## Formas de declarar

| Recurso | Característica |
| --- | --- |
| `function nome() {}` | Declaração nomeada e disponível no início do escopo. Pode chamar a si mesma em uma recursão. |
| `const ler = function () {};` | Expressão de função. O nome da variável só recebe a função quando a atribuição executa. |
| [Arrow functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions) | Capturam o contexto léxico de `this`. Não aceitam `new`. Para retornar um objeto diretamente, escreva `x => ({ x })`. |
| [Métodos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Method_definitions) | A forma `ler() {}` no corpo de um objeto ou classe associa a função à definição do método e permite `super` quando aplicável. |
| Getter e setter | `get campo()` consulta sem parâmetros. `set campo(valor)` recebe um argumento na escrita. |
| `async function`, `function*`, `async function*` | Devolvem, respectivamente, uma Promise, um generator ou um generator assíncrono. |

## Parâmetros e propriedades

Um parâmetro padrão é avaliado na chamada, quando o argumento está ausente ou vale `undefined`. O rest `...sessoes` reúne os demais em um array. O objeto `arguments` das funções comuns tem `length` e índices, mas não oferece todos os métodos de Array.

[`call`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/call), [`apply`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/apply), [`bind`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind) escolhem o contexto imediatamente ou criam uma função vinculada. [`name`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/name), [`length`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/length), [`prototype`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/prototype), [`toString`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/toString) ajudam a inspecionar uma função. `length` conta os parâmetros antes do primeiro padrão e exclui o rest. No exemplo, `resumo.length` vale zero.

Os argumentos são passados por valor. Quando esse valor identifica um objeto, alterações em seus campos ficam visíveis para outros usuários da mesma referência. Atribuir outro objeto ao parâmetro só altera o vínculo local.
