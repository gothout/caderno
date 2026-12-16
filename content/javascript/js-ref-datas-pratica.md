A tutora publica uma aula todo domingo às 10h em Nova York. Em março, o horário de verão muda. As pessoas querem que a aula continue às 10h locais. Quem agenda um cronômetro de 24 horas espera outro resultado.

## Manter a hora local ou o tempo transcorrido

O exemplo usa a transição de março de 2024. Execute em um ambiente com Temporal para comparar os três horários.

```js
if (globalThis.Temporal) {
  const sabado = Temporal.ZonedDateTime.from(
    "2024-03-09T10:00-05:00[America/New_York]"
  );
  const mesmoHorario = sabado.add({ days: 1 });
  const mesmoIntervalo = sabado.add({ hours: 24 });
  console.log(mesmoHorario.hour, mesmoIntervalo.hour);
  console.log(sabado.until(mesmoHorario, { largestUnit: "hours" }).hours);
  console.log(mesmoHorario.withTimeZone("America/Sao_Paulo").toString());
} else {
  console.log("Este exemplo requer Temporal.");
}
```

O primeiro cálculo chega às 10h do domingo. O segundo chega às 11h. Passaram apenas 23 horas entre as duas aulas marcadas às 10h. `withTimeZone` mantém o instante e muda a maneira de exibi-lo.

## Transformar dados sem perder a intenção

| Tarefa | Receita com Temporal |
| --- | --- |
| Ler o relógio ou um timestamp | `Temporal.Now.instant()` ou `Temporal.Instant.fromEpochMilliseconds(ms)`. Para converter um `Date` existente, leia `data.getTime()`. |
| Voltar ao formato antigo | `new Date(instante.epochMilliseconds)`. Frações menores que um milissegundo se perdem. |
| Ler um campo HTML de data | `Temporal.PlainDate.from(campo.value)` depois de verificar se o valor está preenchido. |
| Marcar o meio-dia | `dia.toPlainDateTime("12:00").toZonedDateTime(zona)`. Para rejeitar horas locais inexistentes ou ambíguas, passe `{ disambiguation: "reject" }` como segunda opção de `toZonedDateTime`. |
| Preservar o horário ao mudar a cidade | `evento.toPlainDateTime().toZonedDateTime(novaZona)` cria um novo instante. |
| Encontrar o aniversário em outro ano | `aniversario.toPlainDate({ year: 2030 })` a partir de um `PlainMonthDay`. Defina a política para 29 de fevereiro. |
| Ordenar instantes | `lista.toSorted(Temporal.Instant.compare)`. Strings com offsets diferentes podem enganar uma ordenação textual. |
| Arredondar para a hora anterior | `hora.round({ smallestUnit: "hour", roundingMode: "floor" })`. |
| Comparar fusos | Compare `offsetNanoseconds` nas duas zonas para o mesmo instante. Divida a diferença por um bilhão para obter segundos. |
| Descobrir o próximo ajuste | `evento.getTimeZoneTransition("next")` devolve a próxima mudança ou `null`. |
| Agendar o aviso | `evento.subtract({ minutes: 15 })` devolve um horário quinze minutos antes da aula. |

## Encontrar uma data pelo dia da semana

```js
if (globalThis.Temporal) {
  const inicio = Temporal.PlainDate.from("2026-04-01");
  const ateSegunda = (8 - inicio.dayOfWeek) % 7;
  const segundaSegunda = inicio.add({ days: ateSegunda + 7 });
  console.log(segundaSegunda.toString());
  console.log(inicio.until(segundaSegunda).days);
}
```

Em um calendário ISO, segunda-feira vale 1 e domingo vale 7. A segunda segunda-feira de abril cai no dia 13. A distância desde o primeiro dia é de 12 dias. Para a terceira ocorrência, acrescente 14 dias em vez de sete e confira se o mês continua o mesmo.
