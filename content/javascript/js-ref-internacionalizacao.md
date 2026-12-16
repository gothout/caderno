Uma estante publica a duração de uma aula, o preço do livro e a data do encontro. Os valores armazenados podem ser iguais para todos. A apresentação deve respeitar o idioma, a região e, no caso de um instante, o fuso escolhido.

## Configurar o locale

Uma etiqueta como `pt-BR` combina o idioma português com a região Brasil. O runtime escolhe uma opção disponível entre as preferências informadas. Verifique o resultado com `resolvedOptions()`. A moeda é uma decisão do produto e precisa ser especificada à parte.

```js
const idioma = "pt-BR";
const preco = new Intl.NumberFormat(idioma, {
  style: "currency", currency: "BRL"
});
const data = new Intl.DateTimeFormat(idioma, {
  timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short"
});
const ordem = new Intl.Collator(idioma, { numeric: true });
const titulos = ["Aula 12", "Aula 2", "Aula 1"];
const lista = new Intl.ListFormat(idioma, { type: "conjunction" });

console.log(preco.format(49.9));
console.log(data.format(new Date("2026-04-20T15:00:00Z")));
console.log(lista.format(titulos.toSorted(ordem.compare)));
console.log(data.resolvedOptions().timeZone);
```

A data corresponde a meio-dia em São Paulo. Com ordenação numérica, a aula 2 vem antes da aula 12. O formato da moeda pode conter um espaço que não permite quebra de linha. Para estilizar partes separadamente, use `formatToParts` em vez de cortar o texto em posições fixas.

## Escolher o formatador

`RelativeTimeFormat` transforma um deslocamento como menos um dia em uma expressão local. `DurationFormat` apresenta uma duração com várias unidades. `PluralRules` escolhe uma categoria gramatical para suas mensagens. `DisplayNames` traduz nomes de idiomas e regiões. `Segmenter` encontra palavras, frases ou grupos visuais de caracteres.

**Experimente** mudar o locale para `en-US` mantendo `BRL` e o mesmo fuso. A aparência muda. Converter dinheiro entre moedas ou alterar o instante exigiria uma operação separada.
