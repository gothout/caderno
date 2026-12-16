Uma meta de leitura estabelece entre 15 e 30 minutos diários. Para apresentar números e unidades, crie um formatador e reutilize-o em cada cartão. Para personalizar uma mensagem, separe a escolha gramatical do valor numérico.

```js
const idioma = "pt-BR";
const minutos = new Intl.NumberFormat(idioma, {
  style: "unit", unit: "minute", unitDisplay: "long"
});
const plural = new Intl.PluralRules(idioma);
const mensagens = { one: "aula concluída", other: "aulas concluídas" };

console.log(minutos.formatRange(15, 30));
for (const n of [1, 3]) {
  console.log(n, mensagens[plural.select(n)] ?? mensagens.other);
}
```

O primeiro resultado formata um intervalo com a unidade. Os dois seguintes usam singular e plural. O número de categorias gramaticais varia por locale. Ao atender outros idiomas, consulte as categorias devolvidas por `resolvedOptions().pluralCategories` e forneça as mensagens correspondentes.

## Métodos de apresentação

| Classe | Métodos e decisões |
| --- | --- |
| [`NumberFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat) | [`format`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/format), [`formatToParts`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/formatToParts), [`formatRange`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/formatRange), [`formatRangeToParts`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/formatRangeToParts) apresentam um número ou intervalo. Use `style` para escolher porcentagem, moeda ou unidade. |
| [`DateTimeFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat) | [`format`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/format), [`formatToParts`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/formatToParts), [`formatRange`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/formatRange), [`formatRangeToParts`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/formatRangeToParts) apresentam datas ou períodos. Configure `timeZone` para usar o fuso de referência da aplicação. |
| [`DurationFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DurationFormat) | [`format`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DurationFormat/format), [`formatToParts`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DurationFormat/formatToParts) combinam componentes como horas e minutos nos ambientes compatíveis. |
| [`RelativeTimeFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/RelativeTimeFormat) | [`format`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/RelativeTimeFormat/format), [`formatToParts`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/RelativeTimeFormat/formatToParts) convertem um valor com sinal e uma unidade em tempo relativo. A aplicação calcula a diferença antes. |
| [`ListFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/ListFormat) | [`format`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/ListFormat/format), [`formatToParts`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/ListFormat/formatToParts) combinam itens segundo regras de conjunção, alternativa ou unidade. |
| [`Collator`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Collator) | [`compare`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Collator/compare) devolve um valor negativo, zero ou positivo. Passe a função diretamente a `toSorted`. |
| [`PluralRules`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules) | [`select`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules/select), [`selectRange`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules/selectRange) escolhem categorias para um número ou intervalo. |

Ao traduzir uma interface, mantenha os dados originais separados do texto apresentado. O separador decimal, a posição da moeda, os espaços e até o sistema de numeração podem mudar entre locales. Para aplicar estilos ao símbolo da moeda, selecione a parte `currency` retornada por `formatToParts`.
