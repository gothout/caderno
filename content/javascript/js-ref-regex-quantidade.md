Uma anotação contém dois títulos entre colchetes. O padrão pede um colchete de abertura, algum texto e um colchete de fechamento. Há várias formas de satisfazer o pedido. O quantificador influencia qual delas o mecanismo testa primeiro.

```js
const nota = "[HTML] depois [CSS]";
console.log(nota.match(/\[.*\]/g));
console.log(nota.match(/\[.*?\]/g));
console.log([...nota.matchAll(/\[([^\]]+)\]/g)].map(m => m[1]));
```

O primeiro resultado tem uma única ocorrência que vai até o último colchete. O segundo tem duas ocorrências, cada uma com seus delimitadores. O terceiro devolve apenas `HTML` e `CSS`. A classe negada estabelece que o conteúdo não pode incluir um colchete de fechamento.

## Quantas vezes repetir

| Quantificador | Quantidade permitida |
| --- | --- |
| `*` | Zero ou mais ocorrências. |
| `+` | Uma ou mais. |
| `?` | Zero ou uma, tornando a unidade anterior opcional. |
| `{3}` | Exatamente três. |
| `{3,}` | Pelo menos três. |
| `{2,5}` | De duas a cinco, incluindo as extremidades. |

Por padrão, a repetição é **greedy** e tenta usar o maior trecho possível. Um segundo `?` depois do quantificador ativa a forma **lazy**, que começa pelo menor trecho. Ambas podem ajustar a quantidade para satisfazer o restante do padrão.

A unidade repetida pode ser um grupo inteiro. Para aceitar de uma a três cópias de “ha”, use `/^(?:ha){1,3}$/`. Assim `haha` passa, mas `haaa` falha. Em textos longos, prefira limites explícitos e unidades sem sobreposição ambígua.
