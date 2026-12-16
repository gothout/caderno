Separar uma frase pelo espaço falha em idiomas que escrevem várias palavras sem espaços e em textos com pontuação. `Intl.Segmenter` aceita um locale e uma granularidade para encontrar unidades linguísticas.

```js
const idioma = new Intl.Locale("pt-br");
const palavras = new Intl.Segmenter(idioma, { granularity: "word" });
const texto = "Hoje, li sobre Go!";
const termos = [...palavras.segment(texto)]
  .filter(item => item.isWordLike)
  .map(item => item.segment);

console.log(idioma.baseName, termos);
console.log(new Intl.DisplayNames(idioma, { type: "language" }).of("es"));
```

O primeiro registro contém a etiqueta canônica `pt-BR` e quatro palavras sem a pontuação. O segundo apresenta o nome do idioma espanhol em português. Para percorrer símbolos visuais como letras combinadas e emojis, use a granularidade `"grapheme"`.

## Identificar e investigar o locale

| Membro | O que oferece |
| --- | --- |
| [`getCanonicalLocales`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/getCanonicalLocales), [`supportedValuesOf`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/supportedValuesOf) | Normalizam etiquetas ou listam opções conhecidas para uma categoria como `"timeZone"`. |
| [`baseName`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/baseName), [`language`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/language), [`script`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/script), [`region`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/region), [`variants`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/variants) | Separam a etiqueta básica, o idioma, o sistema de escrita, a região e variantes disponíveis. |
| [`maximize`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/maximize), [`minimize`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/minimize), [`toString`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/toString) | Acrescentam informações prováveis, retiram componentes redundantes ou devolvem a etiqueta como string. |
| [`calendar`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/calendar), [`caseFirst`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/caseFirst), [`collation`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/collation), [`hourCycle`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/hourCycle), [`numberingSystem`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/numberingSystem), [`numeric`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/numeric), [`firstDayOfWeek`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/firstDayOfWeek) | Consultam preferências explícitas de calendário, ordenação, horário, números e início da semana. Campos não definidos podem ficar ausentes. |
| [`getCalendars`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getCalendars), [`getCollations`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getCollations), [`getHourCycles`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getHourCycles), [`getNumberingSystems`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getNumberingSystems) | Listam opções relacionadas ao locale em implementações compatíveis. |
| [`getWeekInfo`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getWeekInfo), [`getTextInfo`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getTextInfo), [`getTimeZones`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getTimeZones) | Fornecem regras da semana, direção do texto ou fusos da região quando disponíveis. |
| [`segment`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter/segment), [`resolvedOptions`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter/resolvedOptions) | Percorrem segmentos com índice e consultam as opções efetivas. |
| [`of`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DisplayNames/of) | Exibe o nome localizado de uma região, moeda, idioma ou outra categoria configurada. |

`Intl.Locale` descreve preferências. Para descobrir o que o formatador realmente escolheu, consulte o seu `resolvedOptions()`. A lista de locales aceitos por uma classe pode ser obtida com o método estático `supportedLocalesOf`.
