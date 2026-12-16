> **Observação.** Este documento se baseia no [livro de receitas](https://tc39.es/proposal-temporal/docs/cookbook.html) da documentação da proposta original do TC39.

Este guia reúne trechos de código para situações comuns de uso de [`Temporal`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal). Se precisar conhecer primeiro os conceitos fundamentais e os recursos da API `Temporal`, leia o guia [Como representar datas e horários](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Representing_dates_times).

<a name="current_date_and_time"></a>
## Data e hora atuais

```js
const date = Temporal.Now.plainDateISO(); // Gets the current date
date.toString(); // returns the date in ISO 8601 date format

// If you additionally want the time:
Temporal.Now.plainDateTimeISO().toString(); // date and time in ISO 8601 format
```

<!-- fala: Para obter a data de hoje, o código chama plainDateISO de Temporal.Now e guarda o resultado em date. O método toString retorna a data no formato ISO oito mil seiscentos e um. Se quiser incluir a hora, use plainDateTimeISO de Temporal.Now e depois toString. A string resultante traz a data e a hora no mesmo padrão. -->

Se quiser apenas a data, sem o horário, use [`Temporal.PlainDate`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate). Para obter os dois, use [`Temporal.PlainDateTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime).

<a name="unix_timestamp"></a>
## Timestamp Unix

```js
const timeStamp = Temporal.Now.instant();

// Timestamp in milliseconds
timeStamp.epochMilliseconds;

// Timestamp in seconds
Math.floor(timeStamp.epochMilliseconds / 1000);
```

<!-- fala: Primeiro, Temporal.Now.instant captura o instante atual. A propriedade epochMilliseconds informa o timestamp em milissegundos. Para obter o timestamp em segundos inteiros, divida os milissegundos por mil e use Math.floor para arredondar para baixo. -->

<a name="converting_between_temporal_types_and_legacy_date"></a>
## Conversões entre os tipos de Temporal e o Date legado

<a name="legacy_date_to_temporalinstant_andor_temporalzoneddatetime"></a>
### De Date para Temporal.Instant ou Temporal.ZonedDateTime

Veja como converter um objeto [`Date`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date) legado em uma instância de [`Temporal.Instant`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant) ou [`Temporal.ZonedDateTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime) que corresponda ao mesmo instante exato.

Se precisar de um `ZonedDateTime`, use o método [`toZonedDateTimeISO()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant/toZonedDateTimeISO) do `Instant` obtido na conversão. Você terá que informar um fuso horário, porque o `Date` legado armazena apenas o instante exato e não guarda o fuso.

Ao chamar métodos de uma instância de `Date`, você precisa decidir se quer interpretar aquele instante como um valor em UTC, usando métodos com “UTC” no nome, ou no fuso atual do sistema, usando os outros métodos. Isso gera confusão. Por isso, `Temporal` oferece uma maneira mais explícita de fazer essa escolha.

Para usar o fuso local do sistema, o que equivale a chamar métodos como [`getFullYear()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/getFullYear) e [`getMonth()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/getMonth) do `Date` legado, passe [`Temporal.Now.timeZoneId()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Now/timeZoneId) como fuso horário. No navegador, esse será o fuso do usuário. Em um servidor, porém, o valor pode ser diferente do que você espera. Por isso, evite essa abordagem no servidor.

```js
const legacyDate = new Date("1970-01-01T00:00:01Z");
const instant = legacyDate.toTemporalInstant();

console.log(instant.epochMilliseconds === legacyDate.getTime()); // true
console.log(instant.toString()); // '1970-01-01T00:00:01Z'

const zoned = instant.toZonedDateTimeISO(Temporal.Now.timeZoneId());

console.log(zoned.epochMilliseconds === legacyDate.getTime()); // true
```

<!-- fala: O código cria um Date para o primeiro segundo de primeiro de janeiro de mil novecentos e setenta em UTC e chama toTemporalInstant. A comparação entre epochMilliseconds do novo instante e getTime do Date original retorna verdadeiro. A string mostra a mesma data, um segundo depois da meia-noite em UTC. Depois, toZonedDateTimeISO recebe o fuso do sistema. Mesmo com o fuso associado, a comparação dos milissegundos continua dando verdadeiro. -->

Veja agora um exemplo que usa um fuso específico. Principalmente em um servidor, essa informação costuma vir de outro ponto dos dados que você está processando. Se você acessava a instância de `Date` com métodos como [`getUTCFullYear()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/getUTCFullYear) e [`getUTCMonth()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/getUTCMonth), considere usar apenas `Instant`. Caso precise mesmo de um `ZonedDateTime`, talvez o fuso a informar seja `"UTC"`.

```js
const zoned2 = instant.toZonedDateTimeISO("Asia/Shanghai");

console.log(zoned2.epochMilliseconds === legacyDate.getTime()); // true
console.log(zoned2.timeZoneId); // 'Asia/Shanghai'
```

<!-- fala: Agora o código passa o identificador Asia, barra, Shanghai para toZonedDateTimeISO. A quantidade de milissegundos continua igual à do Date original. A comparação retorna verdadeiro e timeZoneId confirma que o fuso associado é o de Xangai. -->

<a name="date-only_values_legacy_date_to_temporalplaindate"></a>
### Valores que só representam a data, de Date para Temporal.PlainDate

Um bug comum nasce de uma pergunta simples. Qual é a data, com ano, mês e dia, que este `Date` representa? O problema é que a resposta depende do fuso horário. Um mesmo `Date` pode corresponder a 31 de dezembro em São Francisco e a 1º de janeiro em Londres ou Tóquio.

Por isso, é essencial interpretar o `Date` no fuso correto _antes_ de tentar extrair o ano, o mês ou o dia ou de fazer cálculos que envolvam unidades de data, como responder a “Isso aconteceu ontem?”. É por essa razão que `Temporal.Instant`, o equivalente de `Date` na API `Temporal`, não tem as propriedades `year`, `month` e `day`. Para acessar os componentes de data ou hora de um instante com `Temporal`, você precisa informar um fuso horário, como no exemplo anterior.

Outra situação propensa a erros é o uso um tanto forçado de `Date` para guardar apenas uma data, como a data de nascimento de alguém. Com `Date`, esses valores costumam ser armazenados com o horário da meia-noite. Mas, para recuperar a data corretamente, você precisa saber de qual fuso era a meia-noite usada na criação do `Date`. Por exemplo, `new Date(2000, 0, 1)` usa o fuso de quem faz a chamada, enquanto `new Date("2000-01-01")` usa UTC.

Para converter corretamente um `Date` que representa só uma data em um `Temporal.PlainDate`, sem correr o risco de errar por um dia, descubra de qual fuso era a meia-noite usada na construção do `Date`. Depois, use esse mesmo fuso na conversão de `Temporal.Instant` para `Temporal.PlainDate`.

```js
// Convert a year/month/day `Date` to a `Temporal.PlainDate`. Uses the caller's time zone.
let date = new Date(2000, 0, 1);
// Sat Jan 01 2000 00:00:00 GMT-0800 (Pacific Standard Time)
let plainDate = date
  .toTemporalInstant() // 2000-01-01T08:00:00Z
  .toZonedDateTimeISO(Temporal.Now.timeZoneId()) // 2000-01-01T00:00:00-08:00[America/Los_Angeles]
  .toPlainDate(); // 2000-01-01

console.log(plainDate.toString()); // '2000-01-01'

// Convert a year/month/day `Date` to a `Temporal.PlainDate`. Uses UTC.
date = new Date(Date.UTC(2000, 0, 1));
// Fri Dec 31 1999 16:00:00 GMT-0800 (Pacific Standard Time)
date = new Date("2000-01-01T00:00Z");
// Fri Dec 31 1999 16:00:00 GMT-0800 (Pacific Standard Time)
plainDate = date
  .toTemporalInstant() // 2000-01-01T00:00:00Z
  .toZonedDateTimeISO("UTC") // 2000-01-01T00:00:00+00:00[UTC]
  .toPlainDate(); // 2000-01-01

console.log(plainDate.toString()); // '2000-01-01'
```

<!-- fala: Na primeira parte, new Date recebe o ano dois mil, o mês de índice zero e o dia um. Em Los Angeles, a meia-noite local de primeiro de janeiro corresponde às oito da manhã em UTC. O código converte o Date em instante, associa de novo o fuso do sistema e extrai um PlainDate. O resultado é primeiro de janeiro de dois mil. Na segunda parte, tanto Date.UTC quanto a string com a letra Z indicam meia-noite em UTC. Em Los Angeles, o relógio ainda marcava quatro da tarde de trinta e um de dezembro de mil novecentos e noventa e nove. Por isso, depois de obter o instante, o código passa UTC a toZonedDateTimeISO. Ao extrair o PlainDate, recupera primeiro de janeiro de dois mil, a data desejada. -->

<a name="temporal_types_to_legacy_date"></a>
### Dos tipos de Temporal para Date

O `Date` legado representa um instante exato. Por isso, é simples converter uma instância de `Temporal.Instant` ou de `Temporal.ZonedDateTime` em uma instância de `Date` correspondente. Para converter `Instant` em `Date`, use a propriedade [`epochMilliseconds`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant/epochMilliseconds).

```js
const instant = Temporal.Instant.from("2020-01-01T00:00:01.000999Z");
const result = new Date(instant.epochMilliseconds);

console.log(result.getTime()); // 1577836801000 // ms since Unix epoch
console.log(result.toISOString()); // '2020-01-01T00:00:01.000Z'
```

<!-- fala: O instante inicial é o primeiro segundo de primeiro de janeiro de dois mil e vinte em UTC, mais novecentos e noventa e nove microssegundos. O construtor de Date recebe epochMilliseconds. getTime retorna um trilhão, quinhentos e setenta e sete bilhões, oitocentos e trinta e seis milhões e mil milissegundos desde a epoch Unix. A string ISO indica um segundo depois da meia-noite e zero milissegundos. A fração menor que um milissegundo se perdeu. -->

O processo é o mesmo para `ZonedDateTime`. Lembre-se de que o `Date` legado não preserva o fuso do `ZonedDateTime`.

```js
const zoned = Temporal.ZonedDateTime.from(
  "2020-01-01T00:00:01.001[Asia/Tokyo]",
);
const result2 = new Date(zoned.epochMilliseconds);

console.log(result2.getTime()); // 1577804401001 // note, different time
console.log(result2.toISOString()); // '2019-12-31T15:00:01.001Z'
```

<!-- fala: O exemplo cria um ZonedDateTime para um segundo e um milissegundo depois da meia-noite de primeiro de janeiro de dois mil e vinte em Tóquio. O novo Date recebe o valor de epochMilliseconds. Agora getTime informa um trilhão, quinhentos e setenta e sete bilhões, oitocentos e quatro milhões, quatrocentos e um mil e um milissegundos. Em UTC, o instante corresponde a trinta e um de dezembro de dois mil e dezenove, às quinze horas, zero minutos, um segundo e um milissegundo. -->

Na maioria das situações, `new Date(x.epochMilliseconds)` basta. Se quiser outro comportamento de arredondamento além de simplesmente cortar a fração, talvez precise de uma etapa adicional com [`round()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant/round). Por exemplo, aqui os 999 microssegundos são arredondados para 1 milissegundo.

```js
const result3 = new Date(
  instant.round({ smallestUnit: "millisecond" }).epochMilliseconds,
);

console.log(result3.getTime()); // 1577836801001
console.log(result3.toISOString()); // '2020-01-01T00:00:01.001Z'
```

<!-- fala: O código volta ao primeiro instante, chama round com milissegundo como menor unidade e só então passa epochMilliseconds ao construtor de Date. O timestamp aumenta um milissegundo em relação ao primeiro resultado, para um trilhão, quinhentos e setenta e sete bilhões, oitocentos e trinta e seis milhões, mil e um. Na string ISO aparece um segundo e um milissegundo depois da meia-noite de primeiro de janeiro de dois mil e vinte em UTC. -->

<a name="construction"></a>
## Criação de objetos

<a name="calendar_input_element"></a>
### Campo de data com calendário

Você pode usar objetos de `Temporal` para definir propriedades de um controle de calendário. O exemplo usa um elemento HTML `<input type="date">` em que todos os dias posteriores a hoje ficam desabilitados e não podem ser selecionados.

Para fazer o caminho inverso e obter um objeto de `Temporal` a partir do controle de calendário, veja o exemplo de [data futura](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Representing_dates_times/Cookbook#how_many_days_until_a_future_date).

```html
<input type="date" id="calendar-input" />
```

<!-- fala: O HTML cria um campo de entrada do tipo date e dá a ele o identificador calendar, hífen, input. É por esse identificador que o JavaScript vai encontrar o campo. -->

```js
const datePicker = document.getElementById("calendar-input");
const today = Temporal.Now.plainDateISO();
datePicker.max = today;
datePicker.value = today;
```

<!-- fala: O código encontra o campo com getElementById e obtém a data de hoje com plainDateISO. Atribui essa data à propriedade max, que estabelece o último dia selecionável, e à propriedade value, que define o valor já preenchido no calendário. -->

[Abrir o exemplo interativo na MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Representing_dates_times/Cookbook#calendar_input_element)

<a name="converting_between_types"></a>
## Conversão entre tipos

<a name="noon_on_a_particular_date"></a>
### Meio-dia de uma data específica

Veja como combinar uma data de calendário (`Temporal.PlainDate`) e um horário de relógio ([`Temporal.PlainTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime)) em um `Temporal.PlainDateTime`.

```js
const date = Temporal.PlainDate.from("2020-05-14");

const noonOnDate = date.toPlainDateTime(Temporal.PlainTime.from({ hour: 12 }));

console.log(noonOnDate.toString()); // '2020-05-14T12:00:00'
```

<!-- fala: O código cria um PlainDate para catorze de maio de dois mil e vinte. Depois, um PlainTime com a hora doze. O método toPlainDateTime junta os dois. A string resultante traz catorze de maio de dois mil e vinte ao meio-dia, com minutos e segundos zerados. -->

<a name="birthday_in_2030"></a>
### Aniversário em 2030

Este exemplo combina um dia do calendário ([`Temporal.PlainMonthDay`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainMonthDay)) e um ano para obter um `Temporal.PlainDate`.

```js
const birthday = Temporal.PlainMonthDay.from("12-15");

const birthdayIn2030 = birthday.toPlainDate({ year: 2030 });
birthdayIn2030.dayOfWeek; // 7

console.log(birthdayIn2030.toString()); // '2030-12-15'
```

<!-- fala: O aniversário é quinze de dezembro. O método toPlainDate recebe o ano dois mil e trinta. A propriedade dayOfWeek vale sete, ou seja, domingo. O console mostra a data completa no formato de ano, mês e dia, quinze de dezembro de dois mil e trinta. -->

<a name="serialization"></a>
## Serialização

<a name="zoned_instant_from_instant_and_time_zone"></a>
### Como combinar um instante e um fuso horário

Para serializar um `Temporal.Instant` que representa um instante exato em uma string, use [`toString()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant/toString). Sem argumentos, esse método produz uma string com o horário em UTC.

```js
const instant = Temporal.Instant.from("2020-01-03T10:41:51Z");

const result = instant.toString();

console.log(result); // '2020-01-03T10:41:51Z'
console.log(instant.equals(Temporal.Instant.from(result))); // true
```

<!-- fala: O código cria um instante para três de janeiro de dois mil e vinte, às dez horas, quarenta e um minutos e cinquenta e um segundos em UTC. O método toString produz a string com a letra Z no fim. O código reconstrói o instante com Temporal.Instant.from e usa equals para comparar o resultado com o original. A resposta é verdadeiro. -->

Se precisar que a string inclua um offset em relação ao UTC, use a opção `timeZone` de `Temporal.Instant.prototype.toString()`. O resultado será uma string com o horário que o relógio daquele fuso marcava no instante exato informado.

```js
const result2 = instant.toString({ timeZone: "America/Yellowknife" });

console.log(result2); // '2020-01-03T03:41:51-07:00'
console.log(instant.equals(Temporal.Instant.from(result2))); // true
```

<!-- fala: Para o mesmo instante, o código pede a toString o fuso America, barra, Yellowknife. A string mostra três de janeiro de dois mil e vinte, às três horas, quarenta e um minutos e cinquenta e um segundos, sete horas atrás do UTC. Ao converter a string de volta em instante, a comparação com o original retorna verdadeiro. -->

Assim, perdemos a informação de qual era o fuso da string. Só fica registrado o offset em relação ao UTC naquele instante específico. Se precisar incluir também o nome do fuso na string, use `Temporal.ZonedDateTime`, que preserva essa informação.

```js
const zoned = instant.toZonedDateTimeISO("Asia/Seoul");
const result3 = zoned.toString();

console.log(result3); // '2020-01-03T19:41:51+09:00[Asia/Seoul]'
console.log(instant.equals(Temporal.Instant.from(result3))); // true
console.log(zoned.equals(Temporal.ZonedDateTime.from(result3))); // true
```

<!-- fala: O código associa o instante ao fuso de Seul com toZonedDateTimeISO e chama toString. A string indica três de janeiro de dois mil e vinte, às dezenove horas, quarenta e um minutos e cinquenta e um segundos, nove horas à frente do UTC. Entre colchetes aparece Asia, barra, Seoul. Ao reconstruir um Instant a partir da string, a comparação com o instante original dá verdadeiro. Ao reconstruir um ZonedDateTime, a comparação com o objeto que já tinha o fuso também dá verdadeiro. -->

<a name="sorting"></a>
## Ordenação

Com exceção de `Temporal.PlainMonthDay`, todos os tipos de `Temporal` têm um método estático [`compare()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/compare). Você pode passar esse método a [`Array.prototype.sort()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort) como função de comparação para ordenar um array de valores de um tipo de `Temporal`.

<a name="sort_plaindatetime_values"></a>
### Como ordenar valores de PlainDateTime

Ordene uma lista de objetos `Temporal.PlainDateTime`, por exemplo, para colocar a programação de uma conferência na sequência correta. A ordenação dos outros tipos de `Temporal` funciona exatamente da mesma maneira. A função a seguir retorna uma cópia ordenada do array e aceita um argumento opcional `reverse` para colocar os itens em ordem decrescente.

```js
function getSortedLocalDateTimes(dateTimes, reverse = false) {
  let newDateTimes = Array.from(dateTimes).sort(Temporal.PlainDateTime.compare);

  return reverse ? newDateTimes.reverse() : newDateTimes;
}

// Sorting some conferences without timezones for example vue.js Amsterdam 2020
const a = Temporal.PlainDateTime.from({
  year: 2020,
  day: 20,
  month: 2,
  hour: 8,
  minute: 45,
}); // Introduction
const b = Temporal.PlainDateTime.from({
  year: 2020,
  day: 21,
  month: 2,
  hour: 13,
  minute: 10,
}); // Lunch Break
const c = Temporal.PlainDateTime.from({
  year: 2020,
  day: 20,
  month: 2,
  hour: 15,
  minute: 30,
}); // Coffee Break
const results = getSortedLocalDateTimes([a, b, c]);
console.log(results.map((x) => x.toString()));
// ['2020-02-20T08:45:00', '2020-02-20T15:30:00', '2020-02-21T13:10:00']
```

<!-- fala: A função getSortedLocalDateTimes copia a sequência com Array.from e ordena a cópia com sort, usando o método compare de Temporal.PlainDateTime. Se reverse for verdadeiro, inverte a ordem. Por padrão, mantém a ordem crescente. O exemplo usa horários sem fuso de uma conferência de Vue.js em Amsterdã em dois mil e vinte. A lista começa com a abertura, o almoço e a pausa para o café. Após ordenar e converter os valores em strings, vemos primeiro a abertura em vinte de fevereiro às oito e quarenta e cinco. Depois vem o café no mesmo dia às quinze e trinta e, por último, o almoço de vinte e um de fevereiro às treze e dez. -->

<a name="sort_iso_datetime_strings"></a>
### Como ordenar strings de data e hora em formato ISO

Ordene uma lista de strings de data e hora em formato ISO 8601 ou RFC 9557, por exemplo, para colocar registros de log em ordem. A função a seguir recebe um array de strings que podem ser interpretadas como valores de `Temporal.Instant`. Ela retorna uma cópia ordenada pelo instante exato, com um argumento opcional `reverse` para obter a ordem decrescente.

```js
function sortInstantStrings(strings, reverse = false) {
  const sortedInstants = strings
    .map((v) => [v, Temporal.Instant.from(v)])
    .sort(([, i1], [, i2]) => Temporal.Instant.compare(i1, i2))
    .map(([str]) => str);

  return reverse ? sortedInstants.reverse() : sortedInstants;
}

// simple string comparison order would not be correct here:
const a = "2020-01-23T17:04:36.491865121-08:00";
const b = "2020-02-10T17:04:36.491865121-08:00";
const c = "2020-04-01T05:01:00-04:00[America/New_York]";
const d = "2020-04-01T10:00:00+01:00[Europe/London]";
const e = "2020-04-01T11:02:00+02:00[Europe/Berlin]";

const results = sortInstantStrings([a, b, c, d, e]);

// results will have correct order
console.log(results);
// [
//   '2020-01-23T17:04:36.491865121-08:00',
//   '2020-02-10T17:04:36.491865121-08:00',
//   '2020-04-01T10:00:00+01:00[Europe/London]',
//   '2020-04-01T05:01:00-04:00[America/New_York]',
//   '2020-04-01T11:02:00+02:00[Europe/Berlin]'
// ]
```

<!-- fala: A função sortInstantStrings usa map para formar pares com cada string original e seu Temporal.Instant. Depois usa sort para comparar os instantes e outro map para recuperar apenas as strings originais. A opção reverse permite inverter a lista. Comparar só o texto daria a ordem errada. No exemplo, os registros de vinte e três de janeiro e dez de fevereiro de dois mil e vinte vêm primeiro. Já no dia primeiro de abril, dez da manhã em Londres corresponde às nove em UTC. Cinco e um da manhã em Nova York corresponde a nove e um em UTC. E onze e dois em Berlim corresponde a nove e dois em UTC. Por isso, a ordem correta dos três últimos é Londres, Nova York e Berlim. -->

<a name="rounding"></a>
## Arredondamento

<a name="round_a_time_down_to_whole_hours"></a>
### Como arredondar um horário para baixo, até a hora cheia

Para arredondar os campos de horário, use o método [`round()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime/round) do tipo de `Temporal` com que estiver trabalhando. Veja um exemplo de arredondamento _para baixo_, até a última hora cheia.

```js
const time = Temporal.PlainTime.from("12:38:28.138818731");

const wholeHour = time.round({ smallestUnit: "hour", roundingMode: "floor" });

console.log(wholeHour.toString()); // '12:00:00'
```

<!-- fala: O código cria um PlainTime para doze horas, trinta e oito minutos, vinte e oito segundos e uma fração de segundo. Depois chama round com a hora como menor unidade e floor como modo de arredondamento. O resultado em texto é doze horas, zero minutos e zero segundos. -->

<a name="round_a_date_to_the_nearest_start_of_the_month"></a>
### Como arredondar uma data para o início de mês mais próximo

O arredondamento só é definido para campos de horário. Arredondar um campo de data pode ter mais de uma interpretação, por isso tipos que representam apenas datas, como `Temporal.PlainDate`, não têm método `round()`. Se precisar arredondar uma data para o mês mais próximo, por exemplo, você deve escolher explicitamente a regra que quer usar. O exemplo a seguir arredonda para o início de mês mais próximo e, em caso de empate, arredonda para cima.

```js
const date = Temporal.PlainDate.from("2018-09-16");

const firstOfCurrentMonth = date.with({ day: 1 });
const firstOfNextMonth = firstOfCurrentMonth.add({ months: 1 });

const sinceCurrent = date.since(firstOfCurrentMonth);
const untilNext = date.until(firstOfNextMonth);

const isCloserToNextMonth =
  Temporal.Duration.compare(sinceCurrent, untilNext) >= 0;
const nearestMonth = isCloserToNextMonth
  ? firstOfNextMonth
  : firstOfCurrentMonth;

console.log(nearestMonth.toString()); // '2018-10-01'
```

<!-- fala: Partindo de dezesseis de setembro de dois mil e dezoito, o código usa with para obter o dia primeiro daquele mês e add para chegar ao primeiro dia do mês seguinte. Com since e until, calcula a distância até cada uma dessas datas. O método compare de Temporal.Duration verifica se já passou tanto tempo desde o início do mês quanto falta para o próximo, ou mais. Em caso de empate, vence o mês seguinte. Aqui são quinze dias para cada lado. Por isso, o resultado é primeiro de outubro de dois mil e dezoito. -->

Veja também [Como adiar uma data de lançamento](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Representing_dates_times/Cookbook#push_back_a_launch_date) para conhecer uma maneira mais simples de sempre arredondar para cima, até o início do _próximo_ mês.

<a name="time_zone_conversion"></a>
## Conversão entre fusos horários

<a name="preserving_local_time"></a>
### Como preservar o horário local

Dada uma data e hora sem fuso, encontre o `Temporal.Instant` em que a data e hora locais de determinado fuso coincidem com o valor informado. É simples fazer isso com [`dateTime.toZonedDateTime(timeZone)`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/toZonedDateTime).[`toInstant()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/toInstant). Mas aqui vamos implementar maneiras de resolver ambiguidades além das opções `"compatible"`, `"earlier"`, `"later"` e `"reject"` que já vêm com `Temporal`. A função a seguir recebe um `Temporal.PlainDateTime`, um identificador de fuso e um modo de resolução de ambiguidades, cujo padrão é `"earlier"`. Ela retorna um `Temporal.Instant` e aceita dois modos adicionais.

- `"clipEarlier"` usa o primeiro dos dois instantes quando o relógio é atrasado ou o instante imediatamente anterior à transição quando o relógio é adiantado.
- `"clipLater"` usa o segundo dos dois instantes quando o relógio é atrasado ou o próprio instante da transição quando o relógio é adiantado.

```js
function getInstantWithLocalTimeInZone(
  dateTime,
  timeZone,
  disambiguation = "earlier",
) {
  // Handle the built-in modes first
  if (["compatible", "earlier", "later", "reject"].includes(disambiguation)) {
    return dateTime.toZonedDateTime(timeZone, { disambiguation }).toInstant();
  }

  const possibilities = ["earlier", "later"].map((disambiguation) =>
    dateTime.toZonedDateTime(timeZone, { disambiguation }),
  );
  const instants = possibilities
    .map((zdt) => zdt.toInstant())
    .reduce((a, b) => (a.equals(b) ? [a] : [a, b]));

  // Return only possibility if no disambiguation needed
  if (instants.length === 1) return instants[0];

  switch (disambiguation) {
    case "clipEarlier":
      if (possibilities[0].toPlainDateTime().equals(dateTime)) {
        return instants[0];
      }
      return possibilities[0]
        .getTimeZoneTransition("next")
        .subtract({ nanoseconds: 1 })
        .toInstant();
    case "clipLater":
      if (possibilities[1].toPlainDateTime().equals(dateTime)) {
        return instants[1];
      }
      return possibilities[0].getTimeZoneTransition("next").toInstant();
  }
  throw new RangeError(`invalid disambiguation ${disambiguation}`);
}

const nonexistentGermanWallTime =
  Temporal.PlainDateTime.from("2019-03-31T02:45");

const germanResults = {
  earlier: "2019-03-31T01:45:00+01:00",
  later: "2019-03-31T03:45:00+02:00",
  compatible: "2019-03-31T03:45:00+02:00",
  clipEarlier: "2019-03-31T01:59:59.999999999+01:00",
  clipLater: "2019-03-31T03:00:00+02:00",
};
for (const [disambiguation, result] of Object.entries(germanResults)) {
  console.log(
    getInstantWithLocalTimeInZone(
      nonexistentGermanWallTime,
      "Europe/Berlin",
      disambiguation,
    ).toString({
      timeZone: "Europe/Berlin",
    }) === result,
  ); // true
}

const doubleEasternBrazilianWallTime =
  Temporal.PlainDateTime.from("2019-02-16T23:45");

const brazilianResults = {
  earlier: "2019-02-16T23:45:00-02:00",
  later: "2019-02-16T23:45:00-03:00",
  compatible: "2019-02-16T23:45:00-02:00",
  clipEarlier: "2019-02-16T23:45:00-02:00",
  clipLater: "2019-02-16T23:45:00-03:00",
};
for (const [disambiguation, result] of Object.entries(brazilianResults)) {
  console.log(
    getInstantWithLocalTimeInZone(
      doubleEasternBrazilianWallTime,
      "America/Sao_Paulo",
      disambiguation,
    ).toString({
      timeZone: "America/Sao_Paulo",
    }) === result,
  ); // true
}
```

<!-- fala: A função getInstantWithLocalTimeInZone trata primeiro os quatro modos nativos, passando a opção a toZonedDateTime e convertendo o resultado em instante. Para os modos extras, calcula as possibilidades earlier e later. Se as duas levarem ao mesmo instante, devolve esse instante. Quando o horário se repete, clipEarlier escolhe a primeira ocorrência e clipLater escolhe a segunda. Quando o horário não existe, a função busca a próxima transição a partir da primeira possibilidade. Para clipEarlier, volta um nanossegundo. Para clipLater, usa a própria transição. Um modo inválido provoca RangeError. Vamos aos testes. Em Berlim, no dia trinta e um de março de dois mil e dezenove, o horário de duas e quarenta e cinco da manhã não existiu. Earlier produz uma e quarenta e cinco. Later e compatible produzem três e quarenta e cinco. ClipEarlier fica um nanossegundo antes do salto e clipLater cai exatamente às três. Em São Paulo, no dia dezesseis de fevereiro daquele ano, vinte e três e quarenta e cinco ocorreu duas vezes. Earlier, compatible e clipEarlier escolhem o offset de menos duas horas. Later e clipLater escolhem menos três. Os dois loops comparam cada resultado com o valor esperado e todas as verificações dão verdadeiro. -->

<a name="preserving_exact_time"></a>
### Como preservar o instante exato

Converta uma data e hora com fuso para a data e hora de outro fuso que correspondem ao mesmo instante exato. Isso pode ser útil para converter entre fusos os valores de data e hora informados por um usuário.

```js
const source = Temporal.ZonedDateTime.from("2020-01-09T00:00[America/Chicago]");

const result = source.withTimeZone("America/Los_Angeles");

// On this date, when it's midnight in Chicago, it's 10 PM the previous night in LA
console.log(result.toString());
// '2020-01-08T22:00:00-08:00[America/Los_Angeles]'
```

<!-- fala: A origem é a meia-noite de nove de janeiro de dois mil e vinte em Chicago. O método withTimeZone troca o fuso para o de Los Angeles, preservando o instante. Em Los Angeles ainda são dez da noite do dia oito de janeiro, oito horas atrás do UTC. -->

Veja outro exemplo parecido com o anterior, desta vez usando o fuso para eventos futuros. Os horários e os locais de uma série de reuniões futuras ficam armazenados em pares de strings. Uma string guarda a data de calendário e a hora que deve aparecer no relógio. A outra guarda o fuso. Não dá para registrar essas informações apenas como um instante exato porque, entre hoje e a data do evento, as regras do horário de verão podem mudar. Por exemplo, o Brasil aboliu o horário de verão em 2019. A reunião continuaria marcada para a mesma hora no relógio local naquele dia. Assim, se as regras do fuso mudassem, o instante exato do evento mudaria também.

O exemplo calcula a que horas começaram todas as reuniões do TC39 da Ecma em 2019, no horário local de Tóquio.

```js
// Dates of the 2019 TC39 meetings:
const tc39meetings = [
  {
    dateTime: "2019-01-28T10:00",
    timeZone: "America/Phoenix",
  },
  {
    dateTime: "2019-03-26T10:00",
    timeZone: "America/New_York",
  },
  {
    dateTime: "2019-06-04T10:00",
    timeZone: "Europe/Berlin",
  },
  {
    dateTime: "2019-07-23T10:00",
    timeZone: "America/Los_Angeles",
  },
  {
    dateTime: "2019-10-01T10:00",
    timeZone: "America/New_York",
  },
  {
    dateTime: "2019-12-03T10:00",
    timeZone: "America/Los_Angeles",
  },
];

// To follow the meetings remotely from Tokyo, calculate the times you would
// need to join:
const localTimeZone = "Asia/Tokyo";
const localTimes = tc39meetings.map(({ dateTime, timeZone }) =>
  Temporal.PlainDateTime.from(dateTime)
    .toZonedDateTime(timeZone, { disambiguation: "reject" })
    .withTimeZone(localTimeZone)
    .toPlainDateTime(),
);

console.log(localTimes.map((dt) => dt.toString()));
// [
//   "2019-01-29T02:00:00",
//   "2019-03-26T23:00:00",
//   "2019-06-04T17:00:00",
//   "2019-07-24T02:00:00",
//   "2019-10-01T23:00:00",
//   "2019-12-04T03:00:00",
// ]
```

<!-- fala: A lista tem seis reuniões, todas às dez da manhã no horário de cada sede. São elas, em ordem, Phoenix, Nova York, Berlim, Los Angeles, Nova York e Los Angeles. Para cada par de data e fuso, map cria um PlainDateTime, associa o fuso da reunião com a opção reject para rejeitar ambiguidades, converte o mesmo instante para Tóquio e extrai a data e a hora locais. O console mostra os horários para acompanhar as reuniões de Tóquio em dois mil e dezenove. Vinte e nove de janeiro às duas da manhã. Vinte e seis de março às onze da noite. Quatro de junho às cinco da tarde. Vinte e quatro de julho às duas da manhã. Primeiro de outubro às onze da noite. E quatro de dezembro às três da manhã. -->

<a name="daily_occurrence_in_local_time"></a>
### Evento diário no horário local

De maneira parecida com a receita anterior, calcule os instantes exatos de um evento diário que acontece em determinado horário local de um fuso específico. O generator a seguir recebe uma data inicial do tipo `Temporal.PlainDate`, um `Temporal.PlainTime` e um identificador de fuso. A cada iteração, produz uma ocorrência como `Temporal.Instant`.

```js
function* calculateDailyOccurrence(startDate, plainTime, timeZone) {
  for (let date = startDate; ; date = date.add({ days: 1 })) {
    yield date.toZonedDateTime({ plainTime, timeZone }).toInstant();
  }
}

// Daily meeting at 8 AM California time
const startDate = Temporal.PlainDate.from("2017-03-10");
const time = Temporal.PlainTime.from("08:00");
const timeZone = "America/Los_Angeles";
const iter = calculateDailyOccurrence(startDate, time, timeZone);

console.log(iter.next().value.toString()); // '2017-03-10T16:00:00Z'
console.log(iter.next().value.toString()); // '2017-03-11T16:00:00Z'
// DST change:
console.log(iter.next().value.toString()); // '2017-03-12T15:00:00Z'
console.log(iter.next().value.toString()); // '2017-03-13T15:00:00Z'
```

<!-- fala: O generator calculateDailyOccurrence percorre as datas a partir da data inicial, avançando um dia de cada vez. Para cada data, combina o horário e o fuso, converte o resultado em instante e entrega o valor com yield. A reunião diária é às oito da manhã na Califórnia, a partir de dez de março de dois mil e dezessete. As quatro chamadas de next mostram que nos dias dez e onze a reunião ocorre às dezesseis horas em UTC. Com o começo do horário de verão, nos dias doze e treze ela passa para quinze horas em UTC. Na Califórnia, continua às oito. -->

<a name="utc_offset_for_a_zoned_event_as_a_string"></a>
### Offset em relação ao UTC como string para um evento com fuso

Use `Temporal.Instant.prototype.toZonedDateTimeISO()` e [`offset`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/offset) para obter, a partir de um `Temporal.Instant` e de um fuso horário, uma string com o offset em relação ao UTC naquele instante exato e naquele fuso.

```js
const instant = Temporal.Instant.from("2020-01-09T00:00Z");

const source = instant.toZonedDateTimeISO("America/New_York");
source.offset; // '-05:00'
```

<!-- fala: O instante escolhido é a meia-noite de nove de janeiro de dois mil e vinte em UTC. O código o associa ao fuso de Nova York e consulta a propriedade offset. O resultado é uma string com sinal de menos, cinco horas e zero minutos. -->

<a name="utc_offset_for_a_zoned_event_as_a_number_of_seconds"></a>
### Offset em relação ao UTC em segundos para um evento com fuso

De modo semelhante, use `Temporal.Instant.prototype.toZonedDateTimeISO()` e [`offsetNanoseconds`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/offsetNanoseconds) para obter o offset como um número de segundos. Lembre-se de dividir por 10⁹ para converter nanossegundos em segundos.

```js
const instant = Temporal.Instant.from("2020-01-09T00:00Z");

instant.toZonedDateTimeISO("America/New_York").offsetNanoseconds / 1e9;
// -18000
```

<!-- fala: O código usa o mesmo instante em janeiro e o mesmo fuso de Nova York. Desta vez, obtém offsetNanoseconds e divide o valor por um bilhão. O resultado é menos dezoito mil segundos, equivalentes a menos cinco horas. -->

<a name="offset_between_two_time_zones_at_an_exact_time"></a>
### Diferença entre dois fusos horários em um instante exato

Também com `Temporal.Instant.prototype.toZonedDateTimeISO()` e `Temporal.ZonedDateTime.offsetNanoseconds`, podemos usar uma instância de `Temporal.Instant` e dois fusos para calcular a diferença, com sinal, entre os offsets em relação ao UTC nesses fusos naquele instante exato. O resultado é dado em segundos.

```js
function getUtcOffsetDifferenceSecondsAtInstant(
  instant,
  sourceTimeZone,
  targetTimeZone,
) {
  const sourceOffsetNs =
    instant.toZonedDateTimeISO(sourceTimeZone).offsetNanoseconds;
  const targetOffsetNs =
    instant.toZonedDateTimeISO(targetTimeZone).offsetNanoseconds;
  return (targetOffsetNs - sourceOffsetNs) / 1e9;
}

const instant = Temporal.Instant.from("2020-01-09T00:00Z");

// At this exact time, Chicago is 3600 seconds earlier than New York
console.log(
  getUtcOffsetDifferenceSecondsAtInstant(
    instant,
    "America/New_York",
    "America/Chicago",
  ),
); // -3600
```

<!-- fala: A função recebe um instante, o fuso de origem e o de destino. Calcula o offset em nanossegundos de cada um para o mesmo instante, subtrai o da origem do de destino e divide por um bilhão. À meia-noite de nove de janeiro de dois mil e vinte em UTC, a origem é Nova York e o destino é Chicago. O resultado é menos três mil e seiscentos segundos. Chicago está uma hora atrás de Nova York. -->

<a name="dealing_with_dates_and_times_in_a_fixed_location"></a>
### Como lidar com datas e horários de um local fixo

Este exemplo usa `Temporal` em um gráfico que mostra a atividade fictícia de um tanque de armazenamento em um local fixo, Estocolmo, na Suécia. O gráfico sempre começa à meia-noite no local onde fica o tanque. Já os rótulos do gráfico usam o fuso horário de quem está olhando.

```html
<script src="https://cdn.jsdelivr.net/npm/chart.js@2.9.3/dist/Chart.min.js"></script>
<canvas id="storage-tank" width="600" height="400"></canvas>
```

<!-- fala: O HTML carrega a versão dois ponto nove ponto três da biblioteca Chart.js e cria um canvas de seiscentos por quatrocentos pixels com o identificador storage, hífen, tank. É aí que o gráfico vai aparecer. -->

```js
// Generate fictitious "data"
const start = Temporal.Now.instant().subtract({ hours: 24 });
const blank = Array(24 * 12);
const tankDataX = Array.from(blank, (_, ix) => start.add({ minutes: ix * 5 }));
const tankDataY = Array.from(blank);
tankDataY[0] = 25;
for (let ix = 1; ix < tankDataY.length; ix++) {
  tankDataY[ix] = Math.max(0, tankDataY[ix - 1] + 3 * (Math.random() - 0.5));
}

// tankDataX and tankDataY are X and Y-axis data for the last 24 hours,
// obtained from elsewhere, e.g. const [tankDataX, tankDataY] = fetchData();
// tankDataX is an array of Temporal.Instant, and tankDataY is an array of numbers.

// Show data starting from the most recent midnight in the tank's location (Stockholm)
const tankTimeZone = "Europe/Stockholm";
const labelFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  hour: "numeric",
  minute: "numeric",
  timeZone: Temporal.Now.timeZoneId(),
});
const browserCalendar = labelFormatter.resolvedOptions().calendar;
const tankMidnight = Temporal.Now.zonedDateTimeISO()
  .withCalendar(browserCalendar)
  .withTimeZone(tankTimeZone)
  .startOfDay()
  .toInstant();
const atOrAfterMidnight = (x) => Temporal.Instant.compare(x, tankMidnight) >= 0;
const dataStartIndex = tankDataX.findIndex(atOrAfterMidnight);
const graphLabels = tankDataX
  .slice(dataStartIndex)
  .map((x) => labelFormatter.format(x));
const graphPoints = tankDataY.slice(dataStartIndex);

const ctx = document.getElementById("storage-tank").getContext("2d");
// The graph is made with Chart.js (https://www.chartjs.org/)
new Chart(ctx, {
  type: "line",
  data: {
    labels: graphLabels,
    datasets: [
      {
        label: "Fill level",
        data: graphPoints,
      },
    ],
  },
  options: {
    title: {
      display: true,
      text: "Stockholm storage tank",
    },
    scales: {
      yAxes: [
        {
          ticks: {
            beginAtZero: true,
          },
        },
      ],
    },
  },
});
```

<!-- fala: Para simular as últimas vinte e quatro horas, o código gera doze pontos por hora. O eixo X recebe instantes de cinco em cinco minutos e o eixo Y recebe níveis do tanque. O primeiro nível vale vinte e cinco e os demais variam aleatoriamente sem cair abaixo de zero. Em uma aplicação real, esses dois arrays poderiam vir de uma consulta aos dados. O fuso do tanque é o de Estocolmo. Um formatador de Intl.DateTimeFormat usa o fuso de quem vê o gráfico para exibir dia da semana, hora e minuto. A partir do calendário do navegador e do fuso do tanque, o código encontra o instante do início do dia em Estocolmo. findIndex localiza a primeira medição nesse instante ou depois dele. O código recorta os dois arrays a partir desse índice e formata os horários dos rótulos. Por fim, obtém o contexto bidimensional do canvas e passa os rótulos e os níveis para o Chart.js. O resultado é um gráfico de linhas com título, legenda do nível de enchimento e eixo vertical a partir de zero. -->

[Abrir o exemplo interativo na MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Representing_dates_times/Cookbook#dealing_with_dates_and_times_in_a_fixed_location)

<a name="book_a_meeting_across_time_zones"></a>
### Como marcar uma reunião entre fusos horários diferentes

Na web, há várias ferramentas para encontrar horários de reunião que funcionem nos fusos de todos os participantes. Alguns exemplos são o [World Time Buddy](https://www.worldtimebuddy.com/), o [World Clock Meeting Planner](https://www.timeanddate.com/worldclock/meeting.html) e os recursos integrados a vários aplicativos de calendário.

```css
#meeting-planner {
  border-collapse: separate;
  border-spacing: 0 10px;
  font-size: 0.6rem;
  text-align: center;
}

/* https://materializecss.com/color.html */
.time-0,
.time-1,
.time-2,
.time-3,
.time-4,
.time-5,
.time-22,
.time-23 {
  background-color: #ef9a9a; /* red lighten-3 */
  border-color: #e57373; /* red lighten-2 */
  border-style: solid;
  border-width: 0 1px;
}
.time-6,
.time-7,
.time-18,
.time-19,
.time-20,
.time-21 {
  background-color: #fff59d; /* yellow lighten-3 */
  border-color: #ffd54f; /* amber lighten-2 */
  border-style: solid;
  border-width: 0 1px;
}
.time-8,
.time-9,
.time-10,
.time-11,
.time-12,
.time-13,
.time-14,
.time-15,
.time-16,
.time-17 {
  background-color: #a5d6a7; /* green lighten-3 */
  border-color: #81c784; /* green lighten-2 */
  border-style: solid;
  border-width: 0 1px;
}

.time-0 {
  border-bottom-left-radius: 12px;
  border-left-color: white;
  border-left-width: 2px;
  border-top-left-radius: 12px;
  font-weight: bold;
}
.time-23 {
  border-bottom-right-radius: 12px;
  border-right-color: white;
  border-right-width: 2px;
  border-top-right-radius: 12px;
}

.time-current {
  border: 2px solid black;
}
```

<!-- fala: O CSS cria uma tabela com texto pequeno e centralizado, sem espaço horizontal entre as células e com dez pixels entre as linhas. A cor de fundo e a borda lateral variam de acordo com a hora local. Da meia-noite às cinco e das vinte e duas às vinte e três, as células ficam vermelhas. Às seis e às sete da manhã e das dezoito às vinte e uma, ficam amarelas. Das oito às dezessete, ficam verdes. As células de meia-noite têm o lado esquerdo arredondado e o texto em negrito. As das vinte e três têm o lado direito arredondado. As bordas externas são brancas e a hora atual ganha uma borda preta de dois pixels. -->

```html
<table id="meeting-planner"></table>
```

<!-- fala: O HTML cria uma tabela vazia com o identificador meeting, hífen, planner. O JavaScript vai preencher essa tabela. -->

```js
// Display local time zone and three others
const browserCalendar = new Intl.DateTimeFormat().resolvedOptions().calendar;
const now = Temporal.Now.zonedDateTimeISO().withCalendar(browserCalendar);
const timeZones = [
  { name: "Here", tz: now.timeZoneId },
  { name: "New York", tz: "America/New_York" },
  { name: "London", tz: "Europe/London" },
  { name: "Tokyo", tz: "Asia/Tokyo" },
];

// Start the table at midnight local time
const startTime = now.startOfDay();

// Build the table
const table = document.getElementById("meeting-planner");
timeZones.forEach(({ name, tz }) => {
  const row = document.createElement("tr");

  const title = document.createElement("td");
  const startTimeHere = startTime.withTimeZone(tz);
  title.textContent = `${name} (UTC${startTimeHere.offset})`;
  row.appendChild(title);

  for (let hours = 0; hours < 24; hours++) {
    const cell = document.createElement("td");

    const columnTime = startTimeHere.add({ hours });
    cell.className = `time-${columnTime.hour}`;

    // Highlight the current hour in each row
    if (hours === now.hour) cell.className += " time-current";

    // Show the date in midnight cells
    let formatOptions;
    if (columnTime.hour === columnTime.startOfDay().hour) {
      formatOptions = { month: "short", day: "numeric" };
    } else {
      formatOptions = { hour: "numeric" };
    }
    cell.textContent = columnTime.toLocaleString(undefined, formatOptions);
    row.appendChild(cell);
  }

  table.appendChild(row);
});
```

<!-- fala: O código consulta o calendário do navegador e obtém o horário atual nesse calendário. Monta uma lista com o fuso local, Nova York, Londres e Tóquio. A referência para a primeira coluna é o início do dia no fuso local. Para cada fuso, cria uma linha com o nome do lugar e o offset em relação ao UTC. Um loop cria vinte e quatro células, uma por hora a partir daquele instante, e cada célula recebe uma classe CSS baseada na hora naquele lugar. A coluna da hora atual ganha destaque em todas as linhas. Na primeira hora de cada dia, a célula mostra o dia e o mês abreviado. Nas demais, mostra a hora. Por fim, o código acrescenta as células à linha e a linha à tabela. -->

[Abrir o exemplo interativo na MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Representing_dates_times/Cookbook#book_a_meeting_across_time_zones)

<a name="arithmetic"></a>
## Aritmética

<a name="how_many_days_until_a_future_date"></a>
### Quantos dias faltam para uma data futura?

Este formulário HTML se inspira na [calculadora de dias](https://www.timeanddate.com/date/durationresult.html) do site timeanddate.com.

```html
<form>
  <label>
    Enter future date:
    <input type="date" name="future-date" />
  </label>
  <button>Submit</button>
</form>

<div id="future-date-results"></div>
```

<!-- fala: O formulário tem um rótulo que pede uma data futura, um campo do tipo date chamado future, hífen, date e um botão de envio. Abaixo do formulário, uma div identificada por future, hífen, date, hífen, results vai receber o resultado. -->

```js
// Initialize the input; see 'Calendar input element'.
const futureDatePicker = document.querySelector('input[name="future-date"]');
const today = Temporal.Now.plainDateISO();
futureDatePicker.min = today;
futureDatePicker.value = today.add({ months: 1 });

document.querySelector("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const futureDateParam = futureDatePicker.value;
  if (!futureDateParam) return;

  const browserCalendar = new Intl.DateTimeFormat().resolvedOptions().calendar;
  const futureDate =
    Temporal.PlainDate.from(futureDateParam).withCalendar(browserCalendar);
  const today = Temporal.Now.plainDateISO().withCalendar(browserCalendar);
  const until = today.until(futureDate, { largestUnit: "day" });
  const untilMonths = until.round({ largestUnit: "month", relativeTo: today });

  const dayString = until.toLocaleString();
  const results = document.getElementById("future-date-results");
  results.innerHTML = `
    <p>From and including: <strong>${today.toLocaleString()}</strong></p>
    <p>To but not including: <strong>${futureDate.toLocaleString()}</strong></p>
    <h4>Result: ${dayString}</h4>
    <p>It is ${dayString} from the start date to the end date, but not
    including the end date.</p>
    <p>Or ${untilMonths.toLocaleString()} excluding the end date.</p>
  `;
});
```

<!-- fala: O código localiza o campo, define hoje como data mínima e sugere uma data daqui a um mês. Ao enviar o formulário, o evento submit chama preventDefault para evitar o envio padrão. Se não houver data, a função termina. Se houver, converte a data escolhida e a de hoje para o calendário do navegador. Com until, calcula a diferença usando o dia como maior unidade. Depois usa round com o mês como maior unidade e hoje como referência. O código formata os resultados para o idioma do usuário e os coloca na página. O texto mostra a data inicial, que entra na contagem, a data final, que fica de fora, o total de dias e outra forma de expressar a duração usando meses. -->

[Abrir o exemplo interativo na MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Representing_dates_times/Cookbook#how_many_days_until_a_future_date)

<a name="unit-constrained_duration_between_now_and_a_pastfuture_zoned_event"></a>
### Duração com limite de unidade entre agora e um evento passado ou futuro com fuso

Calcule a diferença entre duas instâncias de `Temporal.Instant` como uma instância de [`Temporal.Duration`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Duration), positiva ou negativa. Essa duração representa o intervalo entre os instantes sem usar unidades maiores que a especificada. Isso é útil, por exemplo, para mostrar uma contagem regressiva que faça sentido com ou sem unidades como meses ou dias.

```js
const result = Temporal.Instant.from("2020-01-09T04:00Z").since(
  Temporal.Instant.from("2020-01-09T00:00Z"),
  {
    largestUnit: "hour",
  },
);
console.log(`${result}`); // 'PT4H'

const result2 = Temporal.Instant.from("2020-01-09T00:00Z").until(
  Temporal.Instant.from("2020-01-09T04:00Z"),
  {
    largestUnit: "minute",
  },
);
console.log(`${result2}`); // 'PT240M'

// Example of using it in a countdown:

const duration = Temporal.Now.instant().until(
  Temporal.Instant.from("2020-04-01T13:00-07:00[America/Los_Angeles]"),
);
`It's ${duration.abs().toLocaleString()} ${duration.sign < 0 ? "since" : "until"} the TC39 Temporal presentation`;
```

<!-- fala: O primeiro cálculo usa since para medir o intervalo desde a meia-noite até as quatro da manhã de nove de janeiro de dois mil e vinte em UTC. Com hora como maior unidade, a duração é de quatro horas, representada por P T quatro H. O segundo cálculo parte da meia-noite e usa until até as quatro. Com minuto como maior unidade, o resultado é P T duzentos e quarenta M, ou duzentos e quarenta minutos. Para a contagem regressiva, o código calcula o intervalo entre o instante atual e a apresentação de Temporal ao TC39, marcada para primeiro de abril de dois mil e vinte, à uma da tarde em Los Angeles. A mensagem usa o valor absoluto formatado da duração. Se o sinal for negativo, diz quanto tempo passou desde a apresentação. Caso contrário, diz quanto falta para ela. -->

<a name="next_offset_transition_in_a_time_zone"></a>
### Próxima mudança de offset em um fuso horário

A partir de uma instância de `Temporal.ZonedDateTime`, obtenha outra que represente o primeiro instante posterior em que o offset daquele fuso muda. Isso pode ser útil para programar lembretes, por exemplo. A função a seguir também recebe uma opção `inclusive` para incluir uma transição que ocorra no próprio instante inicial. Se não houver nenhuma transição conhecida, retorna `null`.

```js
function getNextOffsetTransitionFromExactTime(zonedDateTime, inclusive) {
  let nearest;
  if (inclusive) {
    // In case instant itself is the exact time of a transition:
    nearest = zonedDateTime
      .subtract({ nanoseconds: 1 })
      .getTimeZoneTransition("next");
  } else {
    nearest = zonedDateTime.getTimeZoneTransition("next");
  }
  return nearest;
}

const nycTime = Temporal.ZonedDateTime.from(
  "2019-04-16T21:01Z[America/New_York]",
);

const nextTransition = getNextOffsetTransitionFromExactTime(nycTime, false);
console.log(nextTransition.toString());
// '2019-11-03T01:00:00-05:00[America/New_York]'

// Inclusive
const sameTransition = getNextOffsetTransitionFromExactTime(
  nextTransition,
  true,
);
console.log(sameTransition.toString() === nextTransition.toString()); // true

// No known future DST transitions in a time zone
const reginaTime = Temporal.ZonedDateTime.from(
  "2019-04-16T21:01Z[America/Regina]",
);
console.log(getNextOffsetTransitionFromExactTime(reginaTime)); // null
```

<!-- fala: A função chama getTimeZoneTransition com a opção next. Se inclusive estiver ativado, ela começa um nanossegundo antes do instante informado. Assim, uma transição no próprio instante inicial também entra na busca. No exemplo, partimos de dezesseis de abril de dois mil e dezenove às vinte e uma horas e um minuto em UTC, no fuso de Nova York. A próxima transição ocorre em três de novembro de dois mil e dezenove, à uma da manhã pelo novo offset de menos cinco horas. A busca inclusiva a partir dessa própria transição devolve a mesma data e a comparação retorna verdadeiro. Para o fuso de Regina, no Canadá, não há mudança futura conhecida e a função retorna null. -->

<a name="comparison_of_an_exact_time_to_business_hours"></a>
### Como comparar um instante exato com o horário de funcionamento

A função a seguir recebe um `Temporal.ZonedDateTime`, uma programação semanal e um `Temporal.Duration` que define quanto tempo significa “em breve”. Ela retorna `"opening soon"` (abre em breve), `"open"` (aberto), `"closing soon"` (fecha em breve) ou `"closed"` (fechado). A programação é um array com sete entradas, a começar pelo domingo. Cada entrada contém `null` se o estabelecimento fica fechado naquele dia ou um objeto com as propriedades `open` e `close` preenchidas com valores de `Temporal.PlainTime`.

```js
function getBusinessOpenStateText(now, businessHours, soonWindow) {
  const compare = Temporal.ZonedDateTime.compare;
  function inRange(zdt, start, end) {
    return compare(zdt, start) >= 0 && compare(zdt, end) < 0;
  }

  // Because of times wrapping around at midnight, we may need to consider
  // yesterday's and tomorrow's hours as well
  for (const delta of [-1, 0]) {
    const openDate = now.toPlainDate().add({ days: delta });
    // convert weekday (1..7) to 0-based index, for array:
    const index = (openDate.dayOfWeek + 7) % 7;
    if (!businessHours[index]) continue;

    const timeZone = now.timeZoneId;
    const { open: openTime, close: closeTime } = businessHours[index];
    const open = openDate.toZonedDateTime({ plainTime: openTime, timeZone });
    const isWrap = Temporal.PlainTime.compare(closeTime, openTime) < 0;
    const closeDate = isWrap ? openDate.add({ days: 1 }) : openDate;
    const close = closeDate.toZonedDateTime({ plainTime: closeTime, timeZone });

    if (inRange(now, open, close)) {
      return compare(now, close.subtract(soonWindow)) >= 0
        ? "closing soon"
        : "open";
    }
    if (inRange(now.add(soonWindow), open, close)) return "opening soon";
  }
  return "closed";
}

// For example, a restaurant or bar might have opening hours that go past
// midnight; make sure this is handled correctly
const businessHours = [
  /* Sun */ {
    open: Temporal.PlainTime.from("13:00"),
    close: Temporal.PlainTime.from("20:30"),
  },
  /* Mon */ null, // closed Mondays
  /* Tue */ {
    open: Temporal.PlainTime.from("11:00"),
    close: Temporal.PlainTime.from("20:30"),
  },
  /* Wed */ {
    open: Temporal.PlainTime.from("11:00"),
    close: Temporal.PlainTime.from("20:30"),
  },
  /* Thu */ {
    open: Temporal.PlainTime.from("11:00"),
    close: Temporal.PlainTime.from("22:00"),
  },
  /* Fri */ {
    open: Temporal.PlainTime.from("11:00"),
    close: Temporal.PlainTime.from("00:00"),
  },
  /* Sat */ {
    open: Temporal.PlainTime.from("11:00"),
    close: Temporal.PlainTime.from("02:00"),
  },
];

const now = Temporal.ZonedDateTime.from(
  "2019-04-07T00:00+02:00[Europe/Berlin]",
);
const soonWindow = Temporal.Duration.from({ minutes: 30 });
const saturdayNightState = getBusinessOpenStateText(
  now,
  businessHours,
  soonWindow,
);
console.log(saturdayNightState); // 'open'

const lastCall = now.add({ hours: 1, minutes: 50 });
console.log(lastCall.toString()); // '2019-04-07T01:50:00+02:00[Europe/Berlin]'
const lastCallState = getBusinessOpenStateText(
  lastCall,
  businessHours,
  soonWindow,
);
console.log(lastCallState); // 'closing soon'

const tuesdayEarly = now.add({ days: 2, hours: 6 });
const tuesdayEarlyState = getBusinessOpenStateText(
  tuesdayEarly,
  businessHours,
  soonWindow,
);
console.log(tuesdayEarlyState); // 'closed'
```

<!-- fala: A função começa definindo uma comparação de intervalos que inclui a abertura e exclui o fechamento. Como o atendimento pode passar da meia-noite, ela examina os horários de abertura de ontem e de hoje. Converte o dia da semana em um índice que começa em zero no domingo e pula os dias sem expediente. Para cada dia, associa o horário de abertura ao fuso atual. Se o horário de fechar for anterior ao de abrir, o fechamento ocorre no dia seguinte. Se o estabelecimento estiver aberto, a função verifica se o fechamento já está próximo. Fora do expediente, verifica se estará aberto depois do intervalo de aviso. Caso contrário, indica que está fechado. No exemplo, o restaurante abre domingo às treze e fecha às vinte e trinta. Segunda fica fechado. Terça e quarta abre às onze e fecha às vinte e trinta. Quinta vai das onze às vinte e duas. Sexta vai das onze à meia-noite e sábado, das onze às duas da madrugada. Em Berlim, à meia-noite de domingo, sete de abril de dois mil e dezenove, ainda vale o expediente de sábado. O resultado é aberto. Com uma janela de aviso de trinta minutos, à uma e cinquenta o resultado passa a fecha em breve. Na terça às seis da manhã, o resultado é fechado. -->

<a name="flight_arrivaldepartureduration"></a>
### Chegada, partida e duração de um voo

Calcule a duração de uma viagem a partir dos horários locais de partida e de chegada, usando no máximo horas como unidade. Por padrão, as diferenças entre instâncias de `ZonedDateTime` são diferenças exatas em unidades de tempo.

```js
const departure = Temporal.ZonedDateTime.from(
  "2020-03-08T11:55:00+08:00[Asia/Hong_Kong]",
);
const arrival = Temporal.ZonedDateTime.from(
  "2020-03-08T09:50:00-07:00[America/Los_Angeles]",
);

const flightTime = departure.until(arrival);

console.log(flightTime.toString()); // 'PT12H55M'
```

<!-- fala: O voo sai de Hong Kong em oito de março de dois mil e vinte, às onze e cinquenta e cinco, oito horas à frente do UTC. Chega a Los Angeles no mesmo dia, às nove e cinquenta da manhã, sete horas atrás do UTC. A chamada de until na partida recebe a chegada e leva os dois offsets em conta. O resultado é uma duração de doze horas e cinquenta e cinco minutos. -->

A partir do horário de partida com fuso e da duração do voo, obtenha o horário de chegada no fuso do destino fazendo cálculos que levam os fusos em conta.

```js
const departure = Temporal.ZonedDateTime.from(
  "2020-03-08T11:55:00+08:00[Asia/Hong_Kong]",
);
const flightTime = Temporal.Duration.from({ minutes: 775 });

const arrival = departure.add(flightTime).withTimeZone("America/Los_Angeles");

console.log(arrival.toString());
// '2020-03-08T09:50:00-07:00[America/Los_Angeles]'
```

<!-- fala: A partida é a mesma, às onze e cinquenta e cinco de oito de março de dois mil e vinte em Hong Kong. A duração agora vem em minutos, setecentos e setenta e cinco. O código soma essa duração à partida e usa withTimeZone para exibir a chegada em Los Angeles. O resultado confirma nove e cinquenta da manhã de oito de março, com offset de menos sete horas. -->

<a name="push_back_a_launch_date"></a>
### Como adiar uma data de lançamento

A função a seguir recebe um `Temporal.PlainDate` e um número de dias de atraso, por exemplo, o tempo que levou para obter uma aprovação. Ela retorna um `Temporal.PlainDate` que representa o início do mês seguinte à data já com o atraso.

```js
function plusAndRoundToMonthStart(date, delayDays) {
  return (
    date
      .add({ days: delayDays })
      .add({ months: 1 })
      // constrains to end of month if needed, e.g. Jan 31 -> Feb 28
      .with({ day: 1 })
  );
}

const oldLaunchDate = Temporal.PlainDate.from("2019-06-01");

const fifteenDaysDelay = plusAndRoundToMonthStart(oldLaunchDate, 15);
console.log(fifteenDaysDelay.toString()); // '2019-07-01'

const sixtyDaysDelay = plusAndRoundToMonthStart(oldLaunchDate, 60);
console.log(sixtyDaysDelay.toString()); // '2019-08-01'
```

<!-- fala: A função soma os dias de atraso, acrescenta um mês e define o dia como primeiro. Se o dia original não existir no mês seguinte, a soma ajusta a data ao último dia disponível, como na passagem de trinta e um de janeiro para vinte e oito de fevereiro. O lançamento estava previsto para primeiro de junho de dois mil e dezenove. Com quinze dias de atraso, a função devolve primeiro de julho. Com sessenta dias de atraso, devolve primeiro de agosto. -->

<a name="schedule_a_reminder_ahead_of_matching_a_record-setting_duration"></a>
### Como programar um lembrete para pouco antes de igualar um recorde de duração

Ao acompanhar um recorde, por exemplo, sua melhor marca pessoal em um esporte, você pode querer receber um aviso pouco antes de superar a marca. Este exemplo recebe o recorde como um `Temporal.Duration`, o instante exato do início da tentativa atual como um `Temporal.Instant` e outro `Temporal.Duration` para indicar com que antecedência você quer receber o aviso em relação ao instante em que pode bater o recorde. O resultado é o instante exato em que seria possível enviar uma notificação como “Continue! Mais 5 minutos e você bate seu recorde pessoal!”.

Isso pode ser útil para acompanhar treinos, corridas, inclusive as _longas_ que podem atravessar fusos horários, como Bullrun Rally, Iditarod, Self-Transcendence 3100 e Clipper Round The World, ou até atividades semelhantes sem um fim definido, como manter uma sequência de dias seguidos fazendo algo.

```js
function getInstantBeforeOldRecord(start, previousRecord, noticeWindow) {
  return start.add(previousRecord).subtract(noticeWindow);
}

// Start of the men's 10000 meters at the Rio de Janeiro 2016 Olympic Games
const raceStart = Temporal.Instant.from(
  "2016-08-13T21:27-03:00[America/Sao_Paulo]",
);
// Kenenisa Bekele's world record set in 2005
const record = Temporal.Duration.from({
  minutes: 26,
  seconds: 17,
  milliseconds: 530,
});
const noticeWindow = Temporal.Duration.from({ minutes: 1 });
// Time to send a "hurry up, can you finish the race in 1 minute?" push
// notification to all the runners
const reminderAt = getInstantBeforeOldRecord(raceStart, record, noticeWindow);

console.log(reminderAt.toString()); // '2016-08-14T00:52:17.53Z'
```

<!-- fala: A função soma ao instante inicial a duração do recorde anterior e subtrai a antecedência do aviso. O exemplo usa a largada dos dez mil metros masculinos nos Jogos Olímpicos do Rio de Janeiro, em treze de agosto de dois mil e dezesseis às vinte e uma e vinte e sete, no fuso de São Paulo. O recorde mundial de Kenenisa Bekele, estabelecido em dois mil e cinco, era de vinte e seis minutos, dezessete segundos e quinhentos e trinta milissegundos. Para mandar aos corredores um aviso perguntando se conseguem terminar em um minuto, a função desconta um minuto. O instante do lembrete em UTC é catorze de agosto de dois mil e dezesseis, zero hora, cinquenta e dois minutos, dezessete segundos e quinhentos e trinta milissegundos. -->

<a name="nth_weekday_of_the_month"></a>
### Como encontrar uma ocorrência específica de um dia da semana no mês

A função a seguir recebe um [`Temporal.PlainYearMonth`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainYearMonth) e retorna um `Temporal.PlainDate` correspondente à primeira terça-feira daquele mês. Você pode adaptá-la para outros dias da semana.

```js
function getFirstTuesday(queriedMonth) {
  // We first need to convert to a date
  const firstOfMonth = queriedMonth.toPlainDate({ day: 1 });

  // We have Monday = 1, Sunday = 7, and we want to add a positive number
  // smaller than 7 to get to the first Tuesday.
  // If we're already on a Tuesday (2) then we want to add 0.
  // So for the first of the month being a Monday through Sunday the additions are:
  //    1, 0, 6, 5, 4, 3, 2 which is given by that formula.
  // This lookup table makes this example easier to read, but you can also
  // calculate the answer: (7 + desiredWeekday - firstOfMonth.dayOfWeek) % 7
  return firstOfMonth.add({
    days: [1, 0, 6, 5, 4, 3, 2][firstOfMonth.dayOfWeek - 1],
  });
}

const myMonth = Temporal.PlainYearMonth.from("2020-02");
const firstTuesdayOfMonth = getFirstTuesday(myMonth);
console.log(firstTuesdayOfMonth.toString()); // '2020-02-04'
console.log(firstTuesdayOfMonth.dayOfWeek); // 2

// Similarly, to get the second Tuesday:
const secondWeek = myMonth.toPlainDate({ day: 8 });
const secondTuesday = secondWeek.add({
  days: [1, 0, 6, 5, 4, 3, 2][secondWeek.dayOfWeek - 1],
});
console.log(secondTuesday.day === firstTuesdayOfMonth.day + 7); // true

// And the last Tuesday:
const lastOfMonth = myMonth.toPlainDate({ day: myMonth.daysInMonth });
const lastTuesday = lastOfMonth.subtract({
  days: [6, 0, 1, 2, 3, 4, 5][lastOfMonth.dayOfWeek - 1],
});
console.log(lastTuesday.toString()); // '2020-02-25'
console.log(lastTuesday.dayOfWeek); // 2
// or:
const lastTuesday2 = lastOfMonth.subtract({
  days: (7 + lastOfMonth.dayOfWeek - 2) % 7,
});
console.log(Temporal.PlainDate.compare(lastTuesday, lastTuesday2)); // 0
```

<!-- fala: A função começa no primeiro dia do mês. Como segunda vale um e domingo vale sete, uma pequena tabela informa quantos dias adicionar para chegar à primeira terça-feira. De segunda a domingo, os valores são um, zero, seis, cinco, quatro, três e dois. Outra opção é somar sete ao número do dia desejado, subtrair o número do dia da semana atual e pegar o resto da divisão por sete. Em fevereiro de dois mil e vinte, a primeira terça foi dia quatro. O número do dia da semana é dois. Para a segunda terça, o código parte do dia oito e confirma que o resultado fica sete dias depois da primeira. Para a última, começa no último dia do mês e volta o número de dias indicado em outra tabela. Chega a vinte e cinco de fevereiro, também dia da semana dois. A fórmula alternativa usa o resto da divisão por sete e chega à mesma data. A comparação retorna zero. -->

A próxima função recebe um `Temporal.PlainYearMonth` e um dia da semana de 1 (segunda-feira) a 7 (domingo). Ela retorna um array de instâncias de `Temporal.PlainDate`, em ordem cronológica, com todas as datas daquele mês que caem no dia da semana escolhido.

```js
function getWeeklyDaysInMonth(yearMonth, dayNumberOfTheWeek) {
  const firstOfMonth = yearMonth.toPlainDate({ day: 1 });
  let nextWeekday = firstOfMonth.add({
    days: (7 + dayNumberOfTheWeek - firstOfMonth.dayOfWeek) % 7,
  });
  const result = [];
  while (nextWeekday.month === yearMonth.month) {
    result.push(nextWeekday);
    nextWeekday = nextWeekday.add({ days: 7 });
  }
  return result;
}

console.log(
  getWeeklyDaysInMonth(Temporal.PlainYearMonth.from("2020-02"), 1).join(" "),
); // '2020-02-03 2020-02-10 2020-02-17 2020-02-24'
console.log(
  getWeeklyDaysInMonth(Temporal.PlainYearMonth.from("2020-02"), 6).join(" "),
); // '2020-02-01 2020-02-08 2020-02-15 2020-02-22 2020-02-29'
```

<!-- fala: A função encontra a primeira ocorrência do dia da semana a partir do dia primeiro, usando o resto da divisão por sete. Enquanto a data ainda estiver no mês pedido, ela a acrescenta ao array e avança sete dias. Em fevereiro de dois mil e vinte, para o dia da semana um, o resultado mostra as segundas-feiras dos dias três, dez, dezessete e vinte e quatro. Para o dia seis, mostra os sábados dos dias um, oito, quinze, vinte e dois e vinte e nove. -->

A função a seguir recebe um `Temporal.PlainDate` e conta, no mesmo mês, quantas datas anteriores à informada caíram no mesmo dia da semana.

```js
function countPrecedingWeeklyDaysInMonth(date) {
  // This doesn't actually require Temporal
  return Math.floor((date.day - 1) / 7);
}

console.log(
  countPrecedingWeeklyDaysInMonth(Temporal.PlainDate.from("2020-02-28")),
); // 3
console.log(
  countPrecedingWeeklyDaysInMonth(Temporal.PlainDate.from("2020-02-29")),
); // 4
```

<!-- fala: A conta em si nem precisa de Temporal. A função tira um do dia do mês, divide por sete e arredonda para baixo com Math.floor. Em vinte e oito de fevereiro de dois mil e vinte, já tinham passado três outras sextas-feiras naquele mês. No dia vinte e nove, já tinham passado quatro outros sábados. -->

<a name="manipulating_the_day_of_the_month"></a>
### Como alterar o dia do mês

Veja alguns exemplos de como partir de uma data existente e ajustar o dia do mês.

```js
const date = Temporal.PlainDate.from("2020-04-14");

// Third day of next month:

const thirdOfNextMonth = date.add({ months: 1 }).with({ day: 3 });

console.log(thirdOfNextMonth.toString()); // '2020-05-03'

// Last day of this month:

const lastOfThisMonth = date.with({ day: date.daysInMonth });

console.log(lastOfThisMonth.toString()); // '2020-04-30'

// On the 18th of this month at 8 PM:

const thisMonth18thAt8PM = date
  .with({ day: 18 })
  .toPlainDateTime(Temporal.PlainTime.from("20:00"));

console.log(thisMonth18thAt8PM.toString()); // '2020-04-18T20:00:00'
```

<!-- fala: Partimos de catorze de abril de dois mil e vinte. Para chegar ao terceiro dia do mês seguinte, o código adiciona um mês e usa with para definir o dia três. O resultado é três de maio. Para encontrar o último dia do mês original, usa daysInMonth como valor do dia e chega a trinta de abril. Por último, define o dia dezoito e combina a data com um PlainTime de vinte horas. O resultado é dezoito de abril de dois mil e vinte, às oito da noite. -->

<a name="same_date_in_another_month"></a>
### O mesmo dia em outro mês

Do mesmo modo, veja alguns exemplos de como partir de uma data e mudar o mês, mantendo o dia e o ano.

Você precisa escolher a opção de `overflow` de acordo com o comportamento desejado. Na maioria dos casos, o padrão `"constrain"` deve ser a escolha certa.

```js
const date = Temporal.PlainDate.from("2020-05-31");

// Same date and time, but in February
// (and use the last day if the date doesn't exist in February):

const feb = date.with({ month: 2 });

console.log(feb.toString()); // '2020-02-29'

// Same date and time, but in April
// (and throw an exception if the date doesn't exist in April):

date.with({ month: 4 }, { overflow: "reject" }); // Throws a RangeError
```

<!-- fala: A data inicial é trinta e um de maio de dois mil e vinte. Quando o código muda o mês para fevereiro, o dia trinta e um não existe. A opção padrão limita o dia ao último disponível. Como o ano é bissexto, o resultado é vinte e nove de fevereiro. Na segunda tentativa, o código troca maio por abril e usa reject para tratar o excesso. Como não há trinta e um de abril, ocorre uma exceção RangeError. -->

<a name="next_weekly_occurrence"></a>
### Próxima ocorrência de um evento semanal

A função a seguir recebe um `Temporal.ZonedDateTime` inicial, um dia da semana de 1 (segunda-feira) a 7 (domingo), um `Temporal.PlainTime` e um identificador de fuso horário. Ela retorna um `Temporal.ZonedDateTime` que representa a próxima ocorrência do evento semanal, por exemplo, “toda quinta-feira às 8h45 no horário da Califórnia”.

```js
function nextWeeklyOccurrence(now, weekday, eventTime, eventTimeZone) {
  const nowInEventTimeZone = now.withTimeZone(eventTimeZone);
  const nextDate = nowInEventTimeZone
    .toPlainDate()
    .add({ days: (weekday + 7 - nowInEventTimeZone.dayOfWeek) % 7 });
  let nextOccurrence = nextDate.toZonedDateTime({
    plainTime: eventTime,
    timeZone: eventTimeZone,
  });

  // Handle the case where the event is today but already happened
  if (Temporal.ZonedDateTime.compare(now, nextOccurrence) > 0) {
    nextOccurrence = nextOccurrence.add({ weeks: 1 });
  }

  return nextOccurrence.withTimeZone(now.timeZoneId);
}

// "Weekly on Thursdays at 08:45 California time":
const weekday = 4;
const eventTime = Temporal.PlainTime.from("08:45");
const eventTimeZone = "America/Los_Angeles";

const rightBefore = Temporal.ZonedDateTime.from(
  "2020-03-26T15:30+00:00[Europe/London]",
);
let next = nextWeeklyOccurrence(rightBefore, weekday, eventTime, eventTimeZone);
console.log(next.toString()); // '2020-03-26T15:45:00+00:00[Europe/London]'

const rightAfter = Temporal.ZonedDateTime.from(
  "2020-03-26T16:00+00:00[Europe/London]",
);
next = nextWeeklyOccurrence(rightAfter, weekday, eventTime, eventTimeZone);
console.log(next.toString()); // '2020-04-02T16:45:00+01:00[Europe/London]'
```

<!-- fala: Primeiro, a função converte o instante atual para o fuso do evento. Calcula quantos dias precisa avançar para chegar ao dia da semana escolhido, usando o resto da divisão por sete. Combina a data com o horário e o fuso do evento. Se o evento de hoje já passou, soma uma semana. Por fim, volta ao fuso de quem fez a consulta. No exemplo, o compromisso é às quintas, às oito e quarenta e cinco da manhã na Califórnia. Às quinze e trinta do dia vinte e seis de março de dois mil e vinte em Londres, a próxima ocorrência é às quinze e quarenta e cinco daquele mesmo dia. Se a consulta for às dezesseis, o compromisso já passou. A próxima ocorrência será em dois de abril às dezesseis e quarenta e cinco em Londres, que terá passado para o offset de mais uma hora. -->

<a name="weekday_of_yearly_occurrence"></a>
### Em que dia da semana cai um evento anual?

Em alguns países, quando um feriado cai na terça ou na quinta, há uma folga extra na segunda ou na sexta para que os trabalhadores possam emendar o feriado com o fim de semana. A função a seguir recebe um `Temporal.PlainMonthDay` e um ano. Ela retorna um array de valores de `Temporal.PlainDate` com a data do feriado e a eventual emenda. Se o feriado cair no fim de semana, retorna um array vazio.

```js
function bridgePublicHolidays(holiday, year) {
  const date = holiday.toPlainDate({ year });
  switch (date.dayOfWeek) {
    case 1: // Mon
    case 3: // Wed
    case 5: // Fri
      return [date];
    case 2: // Tue; take Monday off
      return [date.subtract({ days: 1 }), date];
    case 4: // Thu; take Friday off
      return [date, date.add({ days: 1 })];
    case 6: // Sat
    case 7: // Sun
      return [];
  }
}

const laborDay = Temporal.PlainMonthDay.from("05-01");

// No bridge day
console.log(bridgePublicHolidays(laborDay, 2020).map((d) => d.toString()));
// ['2020-05-01']

// Bridge day
console.log(bridgePublicHolidays(laborDay, 2018).map((d) => d.toString()));
// ['2018-04-30', '2018-05-01']

// Bad luck, the holiday is already on a weekend
console.log(bridgePublicHolidays(laborDay, 2021).map((d) => d.toString()));
// []
```

<!-- fala: A função combina o mês e o dia do feriado com o ano e consulta o dia da semana. Se cair na segunda, quarta ou sexta, devolve só a data do feriado. Se cair na terça, inclui a segunda anterior. Se cair na quinta, acrescenta a sexta seguinte. Se cair no sábado ou no domingo, devolve uma lista vazia. O exemplo usa o Dia do Trabalho, primeiro de maio. Em dois mil e vinte, o resultado contém apenas primeiro de maio. Em dois mil e dezoito, inclui trinta de abril e primeiro de maio. Em dois mil e vinte e um, o feriado caiu no fim de semana e a lista veio vazia. -->
