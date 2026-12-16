Uma biblioteca precisa associar a cada livro uma identificação interna. O aplicativo que usa a biblioteca também pode criar uma propriedade chamada `id`. Um **Symbol** separa essas chaves sem precisar inventar nomes cada vez maiores.

```js
const interno = Symbol("id");
const outro = Symbol("id");
const livro = { id: 30, [interno]: 7 };

console.log(livro.id, livro[interno], livro[outro]);
console.log(interno === outro);
console.log(Symbol.for("grupo") === Symbol.for("grupo"));
console.log(Boolean(false), Boolean(new Boolean(false)));
```

Dois Symbols com a mesma descrição continuam distintos. O registro consultado por `Symbol.for` permite obter novamente a mesma chave. A descrição facilita a depuração e não oferece sigilo. `Object.getOwnPropertySymbols` revela as chaves Symbol do objeto.

## Consultar protocolos

| Symbol | Operação que pode usá-lo |
| --- | --- |
| [`for`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/for), [`keyFor`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/keyFor), [`description`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/description) | Recuperar uma chave registrada, consultar seu nome de registro ou ler uma descrição. |
| [`iterator`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/iterator), [`asyncIterator`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/asyncIterator) | Participar de `for...of` ou `for await...of`. |
| [`dispose`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/dispose), [`asyncDispose`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/asyncDispose) | Encerrar recursos associados a `using` ou `await using`. |
| [`toPrimitive`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/toPrimitive), [`toStringTag`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/toStringTag) | Personalizar conversões para primitivo ou a etiqueta de `Object.prototype.toString`. |
| [`hasInstance`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/hasInstance) | Definir como um construtor participa de `instanceof`. |
| [`match`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/match), [`matchAll`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/matchAll), [`replace`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/replace), [`search`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/search), [`split`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/split) | Fornecer comportamento de busca, substituição ou divisão para métodos de String. |
| [`isConcatSpreadable`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/isConcatSpreadable), [`species`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/species) | Controlar a expansão em `concat` ou o construtor de resultados em operações que consultam a espécie. |
| [`unscopables`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/unscopables) | Interfere na resolução de nomes da sintaxe legada `with`. |

## Conversão booleana

[`Boolean`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Boolean) chamado como função converte o argumento. Com `new`, ele cria um objeto, e esse objeto é verdadeiro em uma condição mesmo que contenha `false`. O teste final do exemplo mostra essa diferença. Os métodos [`valueOf`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Boolean/valueOf), [`toString`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Boolean/toString) extraem um primitivo ou texto. Para testar uma preferência, preserve o booleano primitivo.
