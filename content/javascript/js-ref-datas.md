Uma aula ao vivo começa em um único instante. Quem está em Recife pode vê-la marcada para meio-dia, enquanto alguém em Lisboa vê outro horário. Já a data de aniversário da biblioteca continua sendo o mesmo dia do calendário onde quer que a pessoa esteja.

## Escolher a representação

**Temporal** separa conceitos que o objeto clássico `Date` reúne. Confira se o ambiente oferece `globalThis.Temporal` antes de usá-lo.

| Necessidade | Tipo | Exemplo de valor |
| --- | --- | --- |
| Localizar um evento na linha do tempo | `Temporal.Instant` | `2026-04-20T15:00:00Z` |
| Guardar o instante junto com regras locais | `Temporal.ZonedDateTime` | `2026-04-20T12:00-03:00[America/Recife]` |
| Anotar uma data e hora ainda sem fuso | `Temporal.PlainDateTime` | `2026-04-20T12:00` |
| Guardar apenas o dia ou a hora | `Temporal.PlainDate`, `Temporal.PlainTime` | `2026-04-20`, `12:00` |
| Representar uma competência ou um aniversário | `Temporal.PlainYearMonth`, `Temporal.PlainMonthDay` | `2026-04`, `04-20` |
| Representar um intervalo | `Temporal.Duration` | `PT45M` para 45 minutos |

Um **offset** como `-03:00` descreve a diferença em relação ao UTC naquele instante. Uma zona como `America/Recife` tem regras que podem variar ao longo da história. A notação RFC 9557 admite informações adicionais entre colchetes, como o fuso e o calendário.

## Converter para a hora de quem assiste

```js
const inicio = "2026-04-20T15:00:00Z";
const zona = "America/Recife";

if (globalThis.Temporal) {
  const instante = Temporal.Instant.from(inicio);
  const local = instante.toZonedDateTimeISO(zona);
  const fim = local.add({ minutes: 45 });
  console.log(local.toPlainTime().toString(), fim.toPlainTime().toString());
} else {
  const formato = new Intl.DateTimeFormat("pt-BR", {
    timeZone: zona, hour: "2-digit", minute: "2-digit"
  });
  const data = new Date(inicio);
  console.log(formato.format(data), formato.format(data.getTime() + 45 * 60_000));
}
```

A aula ocorre das 12h às 12h45 em Recife. A alternativa com `Date` trabalha com milissegundos desde o início de 1970 em UTC. Temporal é imutável e devolve outro valor ao somar uma duração.

**Confira** o que muda se o evento for uma data de entrega sem hora. Guarde o texto ISO do dia ou uma `PlainDate`. Interpretar o dia como meia-noite UTC e depois convertê-lo para o Brasil pode exibir a véspera.
