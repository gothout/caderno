JSON é um formato de texto que representa objetos, arrays, strings, números, booleanos e `null`. Esse conjunto é menor que o de valores da linguagem. Especificar como os campos serão enviados evita surpresas na ida e na volta.

```js
const ficha = {
  id: 9007199254740993n,
  titulo: "Eventos",
  nota: undefined,
  historico: [undefined, NaN, 12]
};
const texto = JSON.stringify(ficha, (chave, valor) =>
  typeof valor === "bigint" ? String(valor) : valor, 2
);
const lida = JSON.parse(texto, (chave, valor) =>
  chave === "id" ? BigInt(valor) : valor
);
console.log(texto);
console.log(lida.id === ficha.id, Object.hasOwn(lida, "nota"));
```

O identificador viaja como texto e volta a ser BigInt. O campo `nota` desaparece. Os dois primeiros itens do histórico viram `null`. A posição de cada item é preservada no array. Esse conversor pressupõe que todas as chaves `id` representam inteiros válidos.

## Métodos disponíveis

| Método | Como usar |
| --- | --- |
| [`parse`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse) | Lê o texto e pode aplicar um **reviver** dos campos internos para a raiz. Retornar `undefined` remove uma propriedade. |
| [`stringify`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify) | Gera texto. O segundo argumento aceita uma função **replacer** ou uma lista de chaves. O terceiro ajusta a indentação. |
| [`rawJSON`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/rawJSON), [`isRawJSON`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/isRawJSON) | Em ambientes com suporte, permitem representar o texto JSON de um primitivo e reconhecer esse objeto especial. São úteis para controlar a representação exata de números. |

## Limites do formato

`JSON.parse` exige aspas duplas para nomes de propriedades e rejeita comentários e vírgulas finais. `JSON.stringify` consulta o método `toJSON` quando disponível. Por padrão, um `Date` válido vira uma string ISO. Uma referência circular causa erro e um BigInt sem tratamento também.

Para números maiores que a faixa segura, o arredondamento pode ocorrer antes da chamada ao reviver. Em ambientes compatíveis, o terceiro argumento do reviver oferece `context.source` para valores primitivos. Um contrato que transporte identificadores como strings simplifica a leitura em plataformas diferentes.
