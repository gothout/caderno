Quando um relatório compara a hora de início e de fim, o resultado pode ser apresentado em segundos, minutos ou horas. Uma duração de calendário em meses exige outra decisão, pois seu comprimento depende da data inicial.

```js
if (globalThis.Temporal) {
  const inicio = Temporal.Instant.from("2026-04-10T10:00:00Z");
  const fim = inicio.add({ hours: 1, minutes: 15 });
  const intervalo = inicio.until(fim);
  console.log(Temporal.Instant.compare(inicio, fim));
  console.log(intervalo.total({ unit: "minutes" }));
  const mes = Temporal.Duration.from({ months: 1 });
  console.log(mes.total({ unit: "days", relativeTo: "2026-02-01" }));
} else {
  console.log("Confira a disponibilidade de Temporal neste ambiente.");
}
```

O primeiro resultado é negativo, pois o início vem antes do fim. O segundo é 75. O último é 28, a duração de fevereiro nesse ano. Alterar `relativeTo` para o primeiro dia de março muda o resultado para 31.

## Tipos e operações

| Tipo | O que consultar |
| --- | --- |
| [`Now`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Now) | `instant()`, `timeZoneId()`, `plainDateISO()`, `plainTimeISO()`, `plainDateTimeISO()` e `zonedDateTimeISO()` consultam o relógio ou a zona atual. |
| [`Instant`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant) | `from`, `fromEpochMilliseconds`, `fromEpochNanoseconds` e `toZonedDateTimeISO` convertem instantes sem perder a referência temporal. |
| [`ZonedDateTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime) | `timeZoneId`, `offset`, `hoursInDay`, `startOfDay`, `withTimeZone` e `getTimeZoneTransition` expõem as regras locais. |
| [`PlainDate`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate), [`PlainTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime), [`PlainDateTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime) | `from`, `with`, `add`, `subtract`, `until`, `since` e `equals` trabalham com partes de calendário ou horário sem um fuso. |
| [`PlainYearMonth`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainYearMonth), [`PlainMonthDay`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainMonthDay) | `toPlainDate` completa os campos ausentes. Forneça o dia ao primeiro tipo e o ano ao segundo. |
| [`Duration`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Duration) | `sign`, `blank`, `abs`, `negated`, `round` e `total` descrevem e transformam o intervalo. |

## Comparar antes de exibir

Para ordenar instantes use `Temporal.Instant.compare`. Para testar a igualdade de valores, use `equals`. A comparação de dois `ZonedDateTime` por instante pode retornar zero mesmo quando `equals` detecta uma diferença de calendário ou zona.

Em uma data civil, consulte `year`, `month`, `day`, `dayOfWeek`, `daysInMonth` e `inLeapYear` antes de construir regras próprias. Para exibir, use `toLocaleString` nos tipos compatíveis ou `Intl.DateTimeFormat` com o fuso desejado. Há [receitas com mudança de horário](js-ref-datas-pratica.md) para testar essas decisões.
