Um relatório exibe o título e o identificador de um livro. Ao exportar com `Object.keys`, o identificador desaparece. Ainda é possível consultar o valor por nome. A visibilidade depende de três decisões independentes.

## Descobrir de onde vem a chave

Uma propriedade **própria** pertence ao objeto consultado. Uma propriedade herdada vem da cadeia de prototypes. O atributo `enumerable` determina se a chave participa de certas formas de enumeração. O tipo da chave também importa, pois ela pode ser uma string ou um Symbol.

```js
const origem = { idioma: "pt-BR" };
const livro = Object.create(origem);
const marca = Symbol("interno");
livro.titulo = "Amanhecer";
livro[marca] = true;
Object.defineProperty(livro, "id", { value: 42 });

console.log(livro.id, livro.idioma);
console.log(Object.hasOwn(livro, "idioma"), "idioma" in livro);
console.log(Object.keys(livro));
console.log(Reflect.ownKeys(livro));
```

`id` é próprio, mas ficou fora da enumeração padrão porque `defineProperty` não recebeu `enumerable: true`. O idioma é herdado. O único nome retornado por `Object.keys` é `titulo`.

| Operação | Próprias ou herdadas | Tipos de chave | Exige que seja enumerável |
| --- | --- | --- | --- |
| `Object.keys`, `Object.entries` | Próprias | Strings | Sim |
| `for...in` | Ambas | Strings | Sim |
| `Object.getOwnPropertyNames` | Próprias | Strings | Não |
| `Object.getOwnPropertySymbols` | Próprias | Symbols | Não |
| `Reflect.ownKeys` | Próprias | Ambos | Não |
| Spread de objeto e `Object.assign` | Próprias | Ambos | Sim |
| `Object.hasOwn` | Próprias | Ambos | Não |
| Operador `in` | Ambas | Ambos | Não |

**Confira** quais chaves `{ ...livro }` conserva. O título e o Symbol são copiados. Para garantir que um relatório contenha exatamente `id` e `titulo`, construa a saída explicitamente com `{ id: livro.id, titulo: livro.titulo }`.
