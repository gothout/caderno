`Object` fornece operações sobre estruturas com chaves. Os métodos estáticos recebem o objeto como argumento. Os métodos do prototype normalmente são encontrados pela cadeia de herança.

## Criação, leitura e cópia

| Método | Resultado |
| --- | --- |
| [`create`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/create) | Cria um objeto com o prototype fornecido e, opcionalmente, descritores de propriedades. |
| [`keys`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/keys), [`values`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/values), [`entries`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/entries) | Gera arrays das chaves, valores ou pares próprios e enumeráveis de chave string. |
| [`fromEntries`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/fromEntries) | Constrói um objeto a partir de pares de chave e valor. |
| [`groupBy`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/groupBy) | Agrupa um iterable pelas chaves devolvidas pelo callback. O resultado tem prototype nulo. |
| [`assign`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/assign) | Copia propriedades próprias e enumeráveis das origens para o destino. Aciona getters e pode acionar setters. |
| [`hasOwn`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn), [`is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is) | Testa se o campo é próprio ou compara dois valores seguindo SameValue. |

## Descritores e mudanças permitidas

| Método | Decisão |
| --- | --- |
| [`getOwnPropertyDescriptor`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertyDescriptor), [`getOwnPropertyDescriptors`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertyDescriptors) | Lê os atributos de uma ou de todas as propriedades próprias. |
| [`defineProperty`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty), [`defineProperties`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperties) | Define um campo ou vários de uma vez. Escolha entre dados com `value` e `writable`, ou acesso com `get` e `set`. |
| [`getOwnPropertyNames`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertyNames), [`getOwnPropertySymbols`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertySymbols) | Inclui até chaves não enumeráveis, separando strings de Symbols. |
| [`getPrototypeOf`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getPrototypeOf), [`setPrototypeOf`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/setPrototypeOf) | Consulta ou troca o prototype do objeto. |
| [`preventExtensions`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/preventExtensions), [`isExtensible`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/isExtensible) | Impede a adição de campos ou verifica se novos campos ainda são permitidos. |
| [`seal`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/seal), [`isSealed`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/isSealed) | Impede a adição e a remoção de campos e torna os descritores não configuráveis. Valores graváveis ainda podem mudar. |
| [`freeze`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze), [`isFrozen`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/isFrozen) | Além de selar, torna as propriedades próprias de dados não graváveis. |

```js
const origem = { titulo: "Go", notas: ["Tipos"] };
Object.defineProperty(origem, "id", { value: 8 });
const copia = Object.create(
  Object.getPrototypeOf(origem),
  Object.getOwnPropertyDescriptors(origem)
);
Object.freeze(copia);
copia.notas.push("Funções");
console.log(copia.id, Object.keys(copia), origem.notas);
```

O identificador é copiado mesmo sem aparecer em `Object.keys`. Já a lista é compartilhada. Para separar estruturas de dados compatíveis no navegador, considere `structuredClone`. Essa API do ambiente não preserva os descritores personalizados do exemplo.

## Métodos de instância

[`propertyIsEnumerable`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/propertyIsEnumerable), [`hasOwnProperty`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwnProperty), [`isPrototypeOf`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/isPrototypeOf) consultam a enumeração, a propriedade direta e a cadeia de herança. Um objeto pode sobrescrever esses nomes. Para verificar existência própria, prefira `Object.hasOwn`. [`toString`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/toString), [`toLocaleString`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/toLocaleString), [`valueOf`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/valueOf) participam das representações textuais e primitivas. O campo herdado `constructor` também pode ser sobrescrito.
