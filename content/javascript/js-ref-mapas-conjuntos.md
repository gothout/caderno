Um histórico com cinco visitas pode ter apenas dois capítulos diferentes. Para responder quantos capítulos a pessoa abriu, basta um conjunto de títulos únicos. Para saber onde ela voltou mais vezes, associe uma contagem a cada título.

```js
const visitas = ["Go", "CSS", "Go", "CSS", "Go"];
const distintos = new Set(visitas);
const contagens = new Map();

for (const titulo of visitas) {
  const anterior = contagens.get(titulo) ?? 0;
  contagens.set(titulo, anterior + 1);
}
console.log(distintos.size, [...distintos]);
console.log([...contagens.entries()]);
console.log(contagens.has("HTML"));
```

O conjunto tem tamanho dois. O mapa informa três visitas a Go e duas a CSS. As duas estruturas preservam a ordem de inserção na iteração. Atribuir uma nova contagem à mesma chave não a move para o fim.

## Decidir pelo tipo de chave

| Estrutura | Uso adequado | Como consultar |
| --- | --- | --- |
| `Object` | Campos conhecidos, como título e duração, com chaves string ou Symbol. | `ficha.titulo`, `Object.hasOwn(ficha, chave)` |
| `Map` | Pares de chave e valor, inclusive com objetos como chaves. | `get`, `has`, `size`, `entries` |
| `Set` | Valores únicos, sem um segundo valor associado. | `has`, `size`, iteração direta |
| `WeakMap` | Dados privados associados à identidade de um objeto sem mantê-lo vivo por causa da chave. | `get`, `set`, `has`, `delete` |
| `WeakSet` | Marcação de objetos já processados, sem reter uma lista forte deles. | `add`, `has`, `delete` |

Map e Set usam a comparação **SameValueZero**. Duas ocorrências de `NaN` correspondem à mesma entrada, assim como `0` e `-0`. Para objetos, importa a identidade. Dois objetos escritos como `{ id: 1 }` em locais distintos criam duas chaves diferentes.

As versões fracas aceitam objetos e Symbols sem registro global nos ambientes que oferecem esse suporte. Não expõem tamanho ou iteração. Para uma lista auditável de visitas, escolha uma coleção normal e remova registros explicitamente.
