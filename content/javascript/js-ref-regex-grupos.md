Um arquivo traz códigos como `GO-02-07` ou `JS/03/12`. O prefixo identifica a trilha, os números indicam capítulo e exercício. Tanto a barra quanto o hífen são permitidos, mas o mesmo código deve usar apenas um tipo de separador.

## Guardar um trecho para reutilizar

```js
const codigo = /^(?<trilha>[A-Z]{2})(?<sep>[-/])(?<cap>\d{2})\k<sep>(?<item>\d{2})$/d;

for (const texto of ["GO-02-07", "JS/03/12", "GO-02/07"]) {
  const partes = codigo.exec(texto);
  if (!partes) {
    console.log("Formato inválido", texto);
    continue;
  }
  const { trilha, cap, item } = partes.groups;
  console.log(trilha, Number(cap), Number(item), partes.indices.groups.cap);
}
```

A terceira entrada falha. Uma **backreference** como `\k<sep>` exige o texto exato capturado antes. Escrever a classe `[-/]` pela segunda vez permitiria escolher outro separador.

Com a flag `d`, o grupo `cap` traz os índices `[3, 5]`. O segundo índice aponta para a primeira posição depois da captura. Assim, `texto.slice(3, 5)` recupera os dois dígitos.

## Escolher a forma do grupo

| Sintaxe | Comportamento |
| --- | --- |
| `(GO)` | Guarda uma captura numerada. O índice zero do resultado contém a ocorrência inteira. |
| `(?<nome>GO)` | Também expõe o trecho por `groups.nome`. |
| `(?:GO)` | Agrupa o padrão sem guardar o resultado em uma nova captura. |
| `\1` | Compara com o trecho do primeiro grupo de captura. |

**Desafio** mostre os códigos válidos como “GO · capítulo 2 · exercício 7”. Use os três valores já extraídos. Converter os números com `Number` remove o zero inicial sem alterar o código original.
