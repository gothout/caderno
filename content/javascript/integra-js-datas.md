[Anterior · Números e strings](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Numbers_and_strings) · [Próximo · Expressões regulares](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)

Datas e horários estão por toda parte nas aplicações web. Quer calcular quanto tempo passou desde o último pagamento agendado? Criar um lembrete para “terça que vem, às 13h” ou para o “aniversário de uma amiga”? Mostrar a hora de criação de cada arquivo? Este guia explica em detalhes como lidar com datas e horários em JavaScript e apresenta, aos poucos, a enorme API [`Temporal`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal).

Vamos conhecer os métodos e as propriedades da API e entender como funcionam as datas, em especial os calendários e os fusos horários. Se você só precisa de trechos de código para situações do dia a dia, veja nossas [receitas com Temporal](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Representing_dates_times/Cookbook).

<a name="instants"></a>
## Instantes

Na maioria das vezes, uma data acompanhada de um horário identifica um momento único no passado, no presente ou no futuro. Pense nestes exemplos.

- O [primeiro commit em mdn/content](https://github.com/mdn/content/commit/13e249a7051d637deb3c8fd3a25c397c401edf13) foi feito em **15 de setembro de 2020, às 11h43min01s EDT**. A pessoa que fez o commit estava no fuso horário do leste dos Estados Unidos.
- A [Queda da Bastilha](https://en.wikipedia.org/wiki/Storming_of_the_Bastille) aconteceu em Paris em **14 de julho de 1789**.
- Talvez você precise fazer uma manutenção no seu aplicativo e avise ao usuário que ele ficará indisponível em **13 de novembro de 2026, das 05h00 UTC às 07h00 UTC**. Essa data ainda estava no futuro quando o documento foi escrito. Pode ser que já tenha passado quando você estiver lendo!

Logo de cara surge um problema. Raramente sabemos a _hora exata_ de um acontecimento! Os timestamps dos commits do Git só registram o tempo até os segundos. Não sabemos em que nanossegundo, ou mesmo em que milissegundo, aconteceu o commit. Do mesmo modo, datas históricas como 14 de julho de 1789 raramente vêm acompanhadas de um horário preciso. Se insistirmos, acabamos fazendo perguntas sem muito sentido, como “A Bastilha caiu quando o primeiro defensor saiu ou quando o último saiu?”. Podemos lidar com isso adotando alguns valores padrão razoáveis. Por exemplo, podemos zerar todos os milissegundos e nanossegundos e supor que a Bastilha caiu às 17h00min00s UTC.

> **Observação.** Essas aproximações são parecidas com arredondar a população de um país para o milhão mais próximo ou expressar a idade de alguém em anos completos. O importante é preservar o significado e o comportamento que interessam a quem usa o sistema. Se “Ordenar por data” funciona corretamente ou “há x dias” mostra o número certo, tudo bem.

Com esses valores padrão, conseguimos definir um **instante** preciso na história, com precisão de nanossegundos. Poucos relógios conseguem medir o tempo com precisão maior. Podemos representar esse instante com um único número, a distância no tempo em relação a um instante de referência definido por convenção, chamado _epoch_. Assim como muitos outros softwares, JavaScript segue a convenção do Unix e usa como epoch **1º de janeiro de 1970, às 00h00min00s UTC**. Por exemplo, podemos construir um objeto [`Temporal.Instant`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant) que represente o instante `1600184581000000000` nanossegundos depois da epoch. Isso equivale a 18.520 dias, 15 horas, 43 minutos e 1 segundo. Em seguida, podemos exibir esse horário no fuso do leste dos Estados Unidos. Para entender melhor a formatação de datas e horas, consulte [Internacionalização](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Internationalization#date_and_time_formatting).

```js
const specialInstant = new Temporal.Instant(1600184581000000000n);

console.log(
  specialInstant.toLocaleString("en-US", { timeZone: "America/New_York" }),
);
// 9/15/2020, 11:43:01 AM
```

<!-- fala: O construtor de Temporal.Instant recebe a quantidade de nanossegundos desde a epoch. A letra n depois do número indica um BigInt. O código guarda esse instante em specialInstant. Depois, toLocaleString usa a formatação dos Estados Unidos e o fuso America, barra, New York. No console, o mês vem antes do dia. O resultado é quinze de setembro de dois mil e vinte, às onze horas, quarenta e três minutos e um segundo da manhã. -->

Como você pode ver, `specialInstant` agora representa o instante de **15 de setembro de 2020, às 11h43min01s EDT**, que mencionamos antes.

Da mesma forma, com um número negativo podemos construir um instante `5694908400000000000` nanossegundos _antes_ da epoch. Isso equivale a 65.913 dias e 7 horas. Quando exibimos esse instante no fuso de Paris, a data é justamente **14 de julho de 1789**, mas o horário chama a atenção. Veja em [Como entender o fuso horário](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Representing_dates_times#understanding_the_time_zone) por que aparecem 9 minutos e 21 segundos depois da hora cheia.

```js
const specialInstant = new Temporal.Instant(-5694908400000000000n);

console.log(
  specialInstant.toLocaleString("en-US", { timeZone: "Europe/Paris" }),
);
// 7/14/1789, 5:09:21 PM
```

<!-- fala: Agora a quantidade de nanossegundos passada a Temporal.Instant é negativa. O código formata specialInstant no padrão dos Estados Unidos, desta vez com o fuso Europe, barra, Paris. O console mostra quatorze de julho de mil setecentos e oitenta e nove, às cinco horas, nove minutos e vinte e um segundos da tarde. -->

O objeto [`Temporal.Instant`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant) guarda a diferença em nanossegundos em relação à epoch. Para consultar esse valor, use [`epochNanoseconds`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant/epochNanoseconds). Você também pode usar [`epochMilliseconds`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant/epochMilliseconds) para obter a mesma diferença em milissegundos. O cálculo divide os nanossegundos por um milhão e arredonda o resultado para baixo, até chegar a um inteiro. Para o computador, representar um instante com um único número é muito conveniente. Fica fácil armazenar instantes, calcular diferenças e fazer comparações. O Git, os bancos de dados, o objeto [`Date`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date) de JavaScript e a maioria dos softwares adotam estratégias parecidas.

Você pode fazer somas e subtrações com instantes, compará-los, serializá-los e exibi-los. Veja [Como obter novas datas e horários](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Representing_dates_times#deriving_new_times). Mas há um detalhe importante. Sozinho, um instante não responde a perguntas como “Que horas são?” ou “Que dia é hoje?”. Para chegar a essas respostas, precisamos de informações adicionais, que vamos conhecer agora.

<a name="zoned_date-times"></a>
## Datas e horários com fuso horário

Se fôssemos inventar do zero uma maneira de escrever datas e horas, poderíamos representar “18.520 dias, 15 horas, 43 minutos e 1 segundo desde a epoch” como `18520 15:43:01`. Esse formato é pouco prático para as pessoas por dois motivos. Temos dificuldade de interpretar números grandes como `18520`. Além disso, a hora `15:43:01` não corresponde à posição do Sol no céu em determinado lugar, como Nova York. Estamos acostumados a associar 00h à meia-noite, 12h ao meio-dia e assim por diante. Para resolver esses dois problemas, criamos dois sistemas, o _calendário_ e o _fuso horário_.

Para os próximos exemplos, vamos converter os dois instantes anteriores em objetos [`Temporal.ZonedDateTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime) (ZDT) com o método [`toZonedDateTimeISO()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant/toZonedDateTimeISO), que recebe o nome de um fuso horário. Agora podemos usar o método [`toLocaleString()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/toLocaleString) para exibir diretamente uma string fácil de ler, sem precisar informar o fuso como fizemos com `Instant`.

```js
const mdnCreationInst = new Temporal.Instant(1600184581000000000n);
const bastilleFallInst = new Temporal.Instant(-5694908400000000000n);

const mdnCreation = mdnCreationInst.toZonedDateTimeISO("America/New_York");
const bastilleFall = bastilleFallInst.toZonedDateTimeISO("Europe/Paris");

console.log(mdnCreation.toLocaleString("en-US")); // 9/15/2020, 11:43:01 AM EDT
console.log(bastilleFall.toLocaleString("en-US")); // 7/14/1789, 5:09:21 PM GMT+0:09:21
```

<!-- fala: O código cria dois instantes, o da criação do repositório da MDN e o da Queda da Bastilha. Com toZonedDateTimeISO, associa o primeiro a Nova York e o segundo a Paris. Ao formatar cada um com toLocaleString no padrão dos Estados Unidos, obtemos quinze de setembro de dois mil e vinte, às onze horas, quarenta e três minutos e um segundo da manhã no horário de verão do leste americano, e quatorze de julho de mil setecentos e oitenta e nove, às cinco horas, nove minutos e vinte e um segundos da tarde, nove minutos e vinte e um segundos à frente do horário de Greenwich. -->

> **Observação.** Um `Instant` não tem fuso horário e um `ZonedDateTime` exige um. Por isso, é preciso informar o fuso na conversão com `toZonedDateTimeISO()`. Já o calendário não entra como argumento. A sigla ISO no nome do método indica que ele usa o calendário ISO.

Como um ZDT envolve um objeto `Instant`, tudo o que você pode fazer com um `Instant` também pode fazer com um ZDT. Isso inclui consultar [`epochMilliseconds`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/epochMilliseconds) e [`epochNanoseconds`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/epochNanoseconds), comparar com [`compare()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/compare), somar e subtrair com [`add()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/add) e [`subtract()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/subtract) e calcular intervalos com [`since()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/since) e [`until()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/until). Você também pode recuperar o `Instant` a partir do `ZonedDateTime` com [`toInstant()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/toInstant).

> **Observação.** Como o ZDT leva o calendário em conta, as operações aritméticas funcionam de um jeito um pouco diferente. Por exemplo, ele consegue dar respostas em anos e meses, enquanto `Instant` só consegue expressar o tempo em unidades como segundos. Por enquanto, vamos deixar essas diferenças de lado.

<a name="understanding_the_calendar"></a>
### Como entender o calendário

Para dividir grandes quantidades de dias em partes menores, inventamos _unidades de calendário_ como semanas, meses, anos e, às vezes, eras. Um _sistema de calendário_ responde a perguntas como quantos dias há em determinado mês ou quantos meses há em determinado ano. Você provavelmente já conhece bem o calendário gregoriano. São 12 meses por ano, de 28 a 31 dias por mês, um ano bissexto a cada quatro anos aproximadamente, um dia a mais em fevereiro nos anos bissextos e assim por diante. Vale lembrar que é possível que nenhuma dessas regras se aplique a outro calendário. Por isso, tome cuidado ao interpretar meses e anos. Hoje, o calendário gregoriano está por toda parte e é muito usado na comunicação entre culturas. Mesmo assim, diferentes culturas costumam usar calendários tradicionais para fins culturais, religiosos ou políticos, por exemplo. A [referência de `Temporal`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal#calendars) detalha como funcionam os diferentes calendários.

O calendário ISO 8601 se baseia no gregoriano. As regras para contar meses e anos são idênticas, mas a ISO 8601 dispensa o uso de eras e estabelece regras de numeração das semanas. O método `toZonedDateTimeISO()` produz objetos `ZonedDateTime` nesse calendário. Você pode confirmar isso pela propriedade [`calendarId`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/calendarId).

```js
console.log(mdnCreation.calendarId); // "iso8601"
```

<!-- fala: Ao imprimir calendarId de mdnCreation no console, vemos a string ISO oito mil seiscentos e um, que identifica o calendário usado. -->

Na ISO 8601, as propriedades [`year`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/year), [`month`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/month) e [`day`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/day) correspondem às do calendário gregoriano e dão o resultado que você já espera.

```js
console.log(mdnCreation.year, mdnCreation.month, mdnCreation.day);
// 2020 9 15
```

<!-- fala: O console mostra, nesta ordem, o ano, o mês e o dia da criação do repositório. Dois mil e vinte, nove e quinze. Ou seja, quinze de setembro de dois mil e vinte. -->

> **Observação.** A numeração dos anos segue uma sequência contínua. Por exemplo, o ano anterior a `1` (1 d.C.) é `0` (1 a.C.). Antes dele vem `-1` (2 a.C.) e assim por diante.

Ano, mês e dia são apenas uma das maneiras de numerar os dias. A ISO 8601 também oferece a combinação de ano, semana e dia. Para isso, use [`yearOfWeek`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/yearOfWeek), [`weekOfYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/weekOfYear) e [`dayOfWeek`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/dayOfWeek). Por exemplo, o repositório mdn/content foi criado na terça-feira da 38ª semana de 2020.

```js
console.log(
  mdnCreation.yearOfWeek,
  mdnCreation.weekOfYear,
  mdnCreation.dayOfWeek,
);
// 2020 38 2
```

<!-- fala: O código consulta o ano a que pertence a semana, o número da semana no ano e o dia da semana. O resultado é dois mil e vinte, trinta e oito e dois. Como a semana começa na segunda-feira, o dia dois é terça-feira. -->

> **Observação.** Neste caso, `yearOfWeek` e `year` são iguais, mas nem sempre é assim. Quando uma semana atravessa a virada do ano, há regras adicionais para decidir se ela pertence ao ano anterior ou ao seguinte. Assim, ao contar por meses, um dia pode pertencer ao ano anterior e, ao contar por semanas, ao ano seguinte. O contrário também pode acontecer.

A terceira opção é combinar ano e dia. Use `year` e [`dayOfYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/dayOfYear). Por exemplo, a criação de mdn/content aconteceu no 259º dia de 2020.

```js
console.log(mdnCreation.year, mdnCreation.dayOfYear); // 2020 259
```

<!-- fala: O código imprime year e dayOfYear. O resultado é dois mil e vinte e duzentos e cinquenta e nove, o número do dia dentro daquele ano. -->

Muitos calendários agrupam os anos em eras em vez de usar uma única contagem contínua. O calendário gregoriano usa eras, embora a ISO 8601 não as use. São duas, a Era Comum (CE) e o período anterior à Era Comum (BCE). A sequência dos anos é 3 a.C., 2 a.C., 1 a.C., 1 d.C., 2 d.C. e assim por diante. Os números dos anos são sempre positivos. Para obter essas informações, use [`era`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/era) e [`eraYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/eraYear). Você pode usar esse par em qualquer situação em que usaria `year`.

```js
const mdnCreationGreg = mdnCreation.withCalendar("gregory");
console.log(mdnCreationGreg.era, mdnCreationGreg.eraYear); // ce 2020
```

<!-- fala: O método withCalendar recebe o identificador gregory e cria uma representação da mesma data no calendário gregoriano. As propriedades era e eraYear mostram as letras c e, de Era Comum, e o ano dois mil e vinte. -->

Em muitas línguas e calendários, os meses recebem nomes como “janeiro” e “fevereiro”, em vez de serem identificados por números. Mas há uma complicação. Alguns calendários acrescentam um _mês_ extra em certos anos, em lugar de um _dia_ extra. Para complicar, esse mês pode entrar no meio do ano. Veja o calendário `chinese`, por exemplo. Normalmente, ele dá a cada mês um nome baseado em um número. O primeiro se chama literalmente “mês 1” (一月) e assim por diante. Quando é preciso incluir um mês extra, chamado mês intercalar, o calendário repete determinado mês. Por exemplo, 2020 foi um ano bissexto no calendário chinês. Você pode conferir isso com [`inLeapYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/inLeapYear). Nesse ano, o “mês 4” se repete como “mês 4 intercalar” (闰四月). Assim, a sequência passa por “mês 3” (índice 3), “mês 4” (índice 4), “mês 4 intercalar” (índice 5), “mês 5” (índice 6) e assim por diante. A criação de mdn/content cai no “mês 7”, cujo índice nesse ano é 8. Só que ter um mês com o mesmo nome no índice 7 em alguns anos e no índice 8 em outros cria dificuldades em várias situações. Por isso, a propriedade [`monthCode`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/monthCode) permite identificar os meses conforme a convenção do calendário. Dois meses de anos diferentes com o mesmo código correspondem ao mesmo mês, ainda que ocupem posições diferentes em seus respectivos anos. Você pode usar `monthCode` em qualquer situação em que usaria `month`.

```js
const mdnCreationChi = mdnCreation.withCalendar("chinese");
console.log(mdnCreationChi.inLeapYear); // true
console.log(mdnCreationChi.month); // 8
console.log(mdnCreationChi.monthCode); // "M07"
```

<!-- fala: O método withCalendar recebe chinese e representa a criação do repositório no calendário chinês. A propriedade inLeapYear retorna verdadeiro. O índice do mês, month, é oito, mas o código do mês, monthCode, é M zero sete. É o sétimo mês pelo nome, na oitava posição do ano. -->

> **Observação.** Como você viu, o valor de `monthCode` não foi pensado para leitura por pessoas. Seu formato é padronizado entre os calendários. Para exibir um nome fácil de entender no idioma desejado, use [`Intl.DateTimeFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat). A propriedade `monthCode` serve exclusivamente para cálculos.

Um conjunto de propriedades permite consultar as regras de contagem do calendário para a data em questão. São elas [`daysInMonth`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/daysInMonth), [`daysInWeek`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/daysInWeek), [`daysInYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/daysInYear) e [`monthsInYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/monthsInYear).

<a name="understanding_the_time_zone"></a>
### Como entender o fuso horário

O horário `15:43:01` se baseia em uma epoch que representa a meia-noite UTC. A hora em UTC acompanha aproximadamente o tempo solar médio em Greenwich, em Londres. Cada longitude tem uma hora local diferente. O movimento aparente do Sol não é uniforme, mas ele percorre 360° em torno da Terra em 24 horas. Em média, portanto, dois relógios separados por 1° de longitude terão 4 minutos de diferença. A hora indicada por um relógio sincronizado com a posição do Sol naquele lugar, supondo um movimento uniforme, recebe o nome de _hora média local_. Em geral, uma região inteira adota a hora local de um relógio em algum ponto importante. Seria bem inconveniente se duas cidades vizinhas tivessem relógios com alguns minutos de diferença. Essa região recebe o nome de _fuso horário_. A diferença entre o horário nesse fuso e o UTC é o _deslocamento do fuso horário_, ou _offset_.

Cada ZDT está associado a um fuso horário, identificado por [`timeZoneId`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/timeZoneId), que usa o nome de uma cidade daquele fuso. Você pode obter o offset pela propriedade [`offsetNanoseconds`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/offsetNanoseconds), que retorna um número, ou pela propriedade [`offset`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/offset), que retorna uma string.

```js
console.log(bastilleFall.timeZoneId); // "Europe/Paris"
console.log(bastilleFall.offsetNanoseconds); // 561000000000
console.log(bastilleFall.offset); // "+00:09:21"
```

<!-- fala: Para o instante da Queda da Bastilha, o identificador do fuso é Europe, barra, Paris. A diferença em relação ao UTC é de quinhentos e sessenta e um bilhões de nanossegundos. Como texto, isso aparece com um sinal de mais, zero horas, nove minutos e vinte e um segundos. -->

O Sol atinge seu ponto mais alto em Paris cerca de **9 minutos** antes de atingir o ponto mais alto em Londres. Por isso, um relógio que marca a hora média de Paris fica cerca de 9 minutos à frente de outro que marca a hora média de Greenwich. Assim, os dois acompanham a posição do Sol em seus respectivos locais. É por isso que o instante da “Queda da Bastilha”, que em UTC corresponde a `17:00:00`, passa a ser `17:09:21` na hora média local que a base de dados de fusos horários usa para Paris. São 9 minutos e 21 segundos de diferença!

Os offsets não são constantes. Em um mesmo fuso, eles podem mudar várias vezes ou até se alternar ao longo da história. Por isso, dois ZDTs que representam instantes diferentes podem indicar offsets diferentes mesmo estando no mesmo fuso horário. Vários fatores influenciam esse valor.

- O offset `+00:09:21` que acabamos de ver corresponde à hora média de Paris, usada em Paris e na França metropolitana antigamente, por exemplo, na época da Queda da Bastilha. Da mesma forma, Nova York usava originalmente o offset `-04:56:02`.
- No fim do século XIX e no início do século XX, as viagens internacionais se tornaram mais comuns. Esses offsets irregulares passaram a dar muito trabalho, especialmente na hora de consultar horários de trens ou de acertar relógios. Cada vez mais países adotaram **fusos horários padronizados**, muitas vezes com diferenças de horas inteiras em relação à hora média de Greenwich (GMT). Por exemplo, [a França metropolitana passou a usar o GMT em 1911](https://en.wikipedia.org/wiki/Time_in_France#history). No instante que corresponderia à meia-noite de 11 de março pelo offset antigo, os relógios foram atrasados em 9 minutos e 21 segundos e voltaram a marcar 23h50min39s de 10 de março.

  | Horário UTC | Horário local | Offset |
  | --- | --- | --- |
  | 1911-03-10 23:41:18 | 1911-03-10 23:50:39 | +00:09:21 |
  | 1911-03-10 23:41:19 | 1911-03-10 23:50:40 | +00:09:21 |
  | 1911-03-10 23:50:38 | 1911-03-10 23:59:59 | +00:09:21 |
  | 1911-03-10 23:50:39 | 1911-03-10 23:50:39 | +00:00:00 |
  | 1911-03-10 23:50:40 | 1911-03-10 23:50:40 | +00:00:00 |

  Da mesma forma, quando [o sistema de cinco fusos horários dos Estados Unidos foi padronizado em 1883](https://en.wikipedia.org/wiki/History_of_time_in_the_United_States#Railway_time), o fuso do leste adotou o offset `-05:00`, o mais próximo de `-04:56:02`.

  Às vezes, esse fuso padronizado é chamado de fuso “natural” porque ainda reflete, de maneira aproximada, a posição do Sol na cidade de referência. Quanto maior a extensão da região, maior pode ser o desvio.

- Duas regiões que se comunicam com frequência podem querer alinhar os offsets de seus fusos. Por exemplo, durante a Segunda Guerra Mundial, a França ocupada pela Alemanha adotou o offset `+01:00` de Berlim, que persiste até hoje. De modo parecido, Samoa, país insular do Pacífico, mudou seu offset de `-11:00` para `+13:00`. Na prática, pulou o dia 30 de dezembro de 2011 no calendário para ficar no mesmo dia que a Austrália.
- O [horário de verão](https://en.wikipedia.org/wiki/Daylight_saving_time) entra no cálculo do offset do fuso. Por isso, o valor também pode se alternar a cada ano. Por exemplo, todo verão, Paris passa de `+01:00` para `+02:00`. A criação de mdn/content também aconteceu durante o horário de verão no leste dos Estados Unidos. Por isso, no exemplo, o offset é `-04:00` em vez de `-05:00`.

  ```js
  console.log(mdnCreation.offsetNanoseconds); // -14400000000000
  console.log(mdnCreation.offset); // "-04:00"
  ```

  <!-- fala: Para a criação do repositório, o console mostra menos quatorze trilhões e quatrocentos bilhões de nanossegundos. A forma em texto indica que o horário local estava quatro horas atrás do UTC. -->

  > **Observação.** Em inglês, o macete é “spring forward, fall back”. As palavras _spring_ e _fall_ remetem tanto às estações quanto aos movimentos. Na primavera, o relógio adianta uma hora. No outono, volta uma hora.

Uma **base de dados de fusos horários** recebe um instante e uma região, identificada por uma cidade como `Europe/Paris`, e informa qual offset os relógios daquela região usavam naquele exato instante. O método [`Temporal.Now.timeZoneId()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Now/timeZoneId) fornece o identificador do fuso horário do ambiente em que o JavaScript está rodando, que normalmente segue as configurações do sistema.

```js
console.log(Temporal.Now.timeZoneId()); // e.g.: "Europe/Paris"
```

<!-- fala: O código imprime no console o resultado de timeZoneId, de Temporal.Now. Se o ambiente estiver configurado para Paris, por exemplo, a resposta será Europe, barra, Paris. -->

A [referência de `Temporal.ZonedDateTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime#time_zones_and_offsets) também explica em detalhes a base de dados de fusos horários da IANA usada por JavaScript. Ela traz ressalvas sobre casos especiais nas transições de fuso. _Recomendamos muito_ que você sempre leve esses casos em conta. Para lidar com essas irregularidades, o objeto `ZonedDateTime` oferece métodos e propriedades como [`hoursInDay`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/hoursInDay), pois o dia nem sempre tem 24 horas, [`startOfDay()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/startOfDay), pois o dia nem sempre começa às 00h00, e [`getTimeZoneTransition()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/getTimeZoneTransition).

Depois de definir o fuso horário, consulte o horário local com `hour`, `minute`, `second`, `millisecond`, `microsecond` e `nanosecond`.

```js
console.log(mdnCreation.hour, mdnCreation.minute, mdnCreation.second);
// 11 43 1
```

<!-- fala: As propriedades hour, minute e second de mdnCreation mostram onze, quarenta e três e um. No horário local, são onze horas, quarenta e três minutos e um segundo. -->

<a name="putting_the_three_pieces_together"></a>
### Como juntar os três componentes

Agora temos a diferença em nanossegundos em relação à epoch, que podemos representar com um objeto [`Temporal.Instant`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant), um [`calendarId`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/calendarId) para calcular a data e um [`timeZoneId`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/timeZoneId) para calcular o horário. Em alguns casos, o fuso horário também pode adiantar ou atrasar a data em um dia. Ao juntar esses três componentes, temos um objeto [`Temporal.ZonedDateTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime) (ZDT). É exatamente assim que se cria um objeto desses com o construtor [`Temporal.ZonedDateTime()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/ZonedDateTime).

```js
const mdnCreation = new Temporal.ZonedDateTime(
  1600184581000000000n,
  "America/New_York",
  "gregory", // Defaults to "iso8601"
);
```

<!-- fala: O construtor recebe, na ordem, os nanossegundos desde a epoch para o instante de criação de mdn/content, o fuso de Nova York e o identificador gregory, do calendário gregoriano. Se você omitir o terceiro argumento, o padrão será o calendário ISO oito mil seiscentos e um. -->

<a name="constructing_a_zoneddatetime_from_a_local_date-time"></a>
### Como criar um ZonedDateTime a partir de uma data e hora locais

Raramente você já terá um timestamp na forma de uma diferença em nanossegundos em relação à epoch. Acima, fizemos as contas por conta própria para chegar a números como `-5694908400000000000n`, mas é mais provável que você queira criar os ZDTs diretamente a partir do horário local. Para isso, use [`Temporal.ZonedDateTime.from()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/from).

```js
const mdnCreation = Temporal.ZonedDateTime.from({
  timeZone: "America/New_York", // Required
  year: 2020, // Required
  month: 9, // Required
  day: 15, // Required
  hour: 11, // Defaults to 0
  minute: 43, // Defaults to 0
  second: 1, // Defaults to 0
  // The rest (millisecond, microsecond, nanosecond) default to 0
  // calendar defaults to "iso8601"
});

console.log(mdnCreation.epochNanoseconds); // 1600184581000000000n
```

<!-- fala: O método from de Temporal.ZonedDateTime recebe um objeto. São obrigatórios o fuso de Nova York, o ano dois mil e vinte, o mês nove e o dia quinze. O exemplo informa ainda onze horas, quarenta e três minutos e um segundo. Os campos de horário que você omitir, inclusive milissegundo, microssegundo e nanossegundo, assumem zero. O calendário padrão é o ISO. Quando consultamos epochNanoseconds, recuperamos exatamente o BigInt do primeiro exemplo. -->

Você também pode usar outras formas de representar uma data, desde que o calendário seja compatível com elas. Por exemplo, pode passar `era` e `eraYear` no lugar de `year` ou `monthCode` no lugar de `month`.

<a name="plain_date-times_dates_and_times"></a>
## Datas e horários sem fuso

Datas e horários com fuso são recursos poderosos. Às vezes, até demais. Em muitas situações, só a combinação de data e horário interessa, e o instante exato é irrelevante. Veja alguns exemplos.

- Você cria um lembrete para comemorar a virada do ano em **31 de dezembro de 2026, às 23h59**, esteja onde estiver no mundo.
- Você reserva um hotel de **22 de dezembro de 2026** a **27 de dezembro de 2026**, seja qual for o fuso do destino da viagem e sem especificar os horários de check-in e check-out.
- Você programa um alarme diário para acordar às **8h00**, em qualquer lugar do mundo.

Para representar essas situações em que só parte dos dados interessa, use os tipos a seguir.

- [`Temporal.PlainDateTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime) equivale a um `ZonedDateTime` sem o `timeZoneId`.
- [`Temporal.PlainDate`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate) equivale a um `ZonedDateTime` sem o `timeZoneId` e sem os componentes de horário, como `hour` e `minute`.
- [`Temporal.PlainTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime) equivale a um `ZonedDateTime` sem o `timeZoneId` e sem os componentes de data, como `calendarId`, `year` e `month`.

Se você já tiver um objeto `ZonedDateTime`, poderá convertê-lo para essas três formas com os métodos [`toPlainDateTime()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/toPlainDateTime), [`toPlainDate()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/toPlainDate) e [`toPlainTime()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/toPlainTime).

```js
const mdnCreationDateTime = mdnCreation.toPlainDateTime();
const mdnCreationDate = mdnCreation.toPlainDate();
const mdnCreationTime = mdnCreation.toPlainTime();

console.log(mdnCreationDateTime.toLocaleString("en-US")); // "9/15/2020, 11:43:01 AM"
console.log(mdnCreationDate.toLocaleString("en-US")); // "9/15/2020"
console.log(mdnCreationTime.toLocaleString("en-US")); // "11:43:01 AM"
```

<!-- fala: O código converte mdnCreation em três objetos. O primeiro preserva a data e o horário, o segundo guarda apenas a data e o terceiro, apenas o horário. Com a formatação dos Estados Unidos, o console exibe quinze de setembro de dois mil e vinte às onze horas, quarenta e três minutos e um segundo da manhã. Em seguida, exibe a data sozinha e depois o horário sozinho. -->

Outra opção é usar os métodos [`Temporal.PlainDateTime.from()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/from), [`Temporal.PlainDate.from()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/from) e [`Temporal.PlainTime.from()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime/from), passando as propriedades de cada componente.

```js
const mdnCreationDate = Temporal.PlainDate.from({
  year: 2020,
  month: 9,
  day: 15,
});
```

<!-- fala: Para montar diretamente um PlainDate, o código passa um objeto com ano dois mil e vinte, mês nove e dia quinze ao método from de Temporal.PlainDate. Não é preciso informar um horário nem um fuso. -->

Talvez você se pergunte “Por que preciso de uma interface inteira só para me limitar? Posso simplesmente usar `ZonedDateTime` e lembrar de ignorar as propriedades das quais não preciso”. Há bons motivos para usar a interface específica.

Primeiro, há diferenças sutis nos cálculos de tempo com `ZonedDateTime` e `PlainDateTime`, mesmo quando ambos indicam a mesma data e hora. Pense em uma mudança de horário de verão. Nos Estados Unidos, o dia 3 de novembro de 2024 ganhou uma hora porque os relógios foram atrasados. Se você partir da meia-noite de 3 de novembro de 2024 e perguntar “Que horas serão daqui a 12 horas?”, talvez se surpreenda ao descobrir que a resposta não é meio-dia.

```js
const time1 = Temporal.ZonedDateTime.from({
  timeZone: "America/New_York",
  year: 2024,
  month: 11,
  day: 3,
});
const time2 = time1.add({ hours: 12 });
console.log(time2.toLocaleString("en-US")); // 11/3/2024, 11:00:00 AM EST
```

<!-- fala: O código cria um ZonedDateTime para a meia-noite de três de novembro de dois mil e vinte e quatro em Nova York. Depois soma doze horas com add. Como o relógio voltou uma hora nesse intervalo, o console mostra onze da manhã do mesmo dia, já no horário padrão do leste americano. -->

Agora, faça a conta com a data e o horário _sem fuso_, ou _plain_. A resposta muda.

```js
const time1 = Temporal.ZonedDateTime.from({
  timeZone: "America/New_York",
  year: 2024,
  month: 11,
  day: 3,
});
const plainTime1 = time1.toPlainDateTime();
const plainTime2 = plainTime1.add({ hours: 12 });
const time2 = plainTime2.toZonedDateTime("America/New_York");
console.log(time2.toLocaleString("en-US")); // 11/3/2024, 12:00:00 PM EST
```

<!-- fala: Partimos da mesma meia-noite em Nova York. Antes de somar doze horas, o código usa toPlainDateTime para retirar o fuso horário. Depois da soma, associa o resultado novamente ao fuso de Nova York com toZonedDateTime. Agora o console mostra meio-dia de três de novembro de dois mil e vinte e quatro no horário padrão do leste americano. -->

A resposta que faz sentido depende do que importa mais para você, o horário de chegada ou a duração. Por exemplo, se um caldo precisa cozinhar por 12 horas, o timer deve tocar daqui a exatas 12 horas, independentemente do que marcar o relógio na parede. Agora, se você trabalha em um turno de 12 horas, talvez tenha que ficar mais uma hora antes de bater o ponto! Separar esses usos em classes diferentes torna a escolha explícita.

Outro problema é que os campos de data e horário que você não usa acabam recebendo valores arbitrários e podem atrapalhar os cálculos. Suponha que você use um ZDT para representar um dia inteiro. Qual deveria ser o resultado de subtrair ou somar um segundo? O intervalo de tempo passaria a abranger duas datas e ficaria difícil saber qual delas usar. Por exemplo, se a hora escolhida internamente fosse a meia-noite, subtrair um segundo mudaria a data, mas somar um segundo não. Um detalhe que deveria ficar escondido pela abstração acabaria interferindo no resultado.

```js
const fakeDate = Temporal.ZonedDateTime.from({
  timeZone: "America/New_York",
  year: 2020,
  month: 9,
  day: 15,
  // Time fields default to 0
});
console.log(fakeDate.subtract({ seconds: 1 }).day); // 14
console.log(fakeDate.add({ seconds: 1 }).day); // 15
```

<!-- fala: O objeto fakeDate é um ZonedDateTime de quinze de setembro de dois mil e vinte em Nova York. Como os campos de horário assumem zero, ele representa a meia-noite. Subtrair um segundo muda o dia para catorze. Somar um segundo à data original mantém o dia quinze. -->

Ao omitir as informações irrelevantes, você evita que esses detalhes escapem da abstração sem querer.

```js
const realDate = Temporal.PlainDate.from({
  year: 2020,
  month: 9,
  day: 15,
});
// Adding/subtracting durations less than a day is always ignored
console.log(realDate.subtract({ seconds: 1 }).day); // 15
console.log(realDate.add({ seconds: 1 }).day); // 15
```

<!-- fala: Agora realDate é um PlainDate para quinze de setembro de dois mil e vinte. Na soma e na subtração, durações menores que um dia são sempre ignoradas. Tanto ao subtrair um segundo quanto ao somar um segundo, o dia continua sendo quinze. -->

As informações que restam ficam disponíveis pela mesma interface.

|  | `ZonedDateTime` | `PlainDateTime` | `PlainDate` | `PlainTime` |
| --- | --- | --- | --- | --- |
| Calendário | [`calendarId`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/calendarId) | [`calendarId`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/calendarId) | [`calendarId`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/calendarId) | Não se aplica |
| Ano | [`era`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/era), [`eraYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/eraYear), [`year`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/year), [`inLeapYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/inLeapYear), [`monthsInYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/monthsInYear), [`daysInYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/daysInYear) | [`era`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/era), [`eraYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/eraYear), [`year`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/year), [`inLeapYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/inLeapYear), [`monthsInYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/monthsInYear), [`daysInYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/daysInYear) | [`era`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/era), [`eraYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/eraYear), [`year`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/year), [`inLeapYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/inLeapYear), [`monthsInYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/monthsInYear), [`daysInYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/daysInYear) | Não se aplica |
| Mês | [`month`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/month), [`monthCode`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/monthCode), [`daysInMonth`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/daysInMonth) | [`month`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/month), [`monthCode`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/monthCode), [`daysInMonth`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/daysInMonth) | [`month`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/month), [`monthCode`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/monthCode), [`daysInMonth`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/daysInMonth) | Não se aplica |
| Semana | [`weekOfYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/weekOfYear), [`yearOfWeek`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/yearOfWeek), [`daysInWeek`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/daysInWeek) | [`weekOfYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/weekOfYear), [`yearOfWeek`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/yearOfWeek), [`daysInWeek`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/daysInWeek) | [`weekOfYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/weekOfYear), [`yearOfWeek`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/yearOfWeek), [`daysInWeek`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/daysInWeek) | Não se aplica |
| Dia | [`day`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/day), [`dayOfWeek`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/dayOfWeek), [`dayOfYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/dayOfYear) | [`day`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/day), [`dayOfWeek`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/dayOfWeek), [`dayOfYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/dayOfYear) | [`day`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/day), [`dayOfWeek`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/dayOfWeek), [`dayOfYear`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/dayOfYear) | Não se aplica |
| Componentes do horário | [`hour`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/hour), [`minute`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/minute), [`second`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/second), [`millisecond`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/millisecond), [`microsecond`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/microsecond), [`nanosecond`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/nanosecond) | [`hour`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/hour), [`minute`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/minute), [`second`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/second), [`millisecond`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/millisecond), [`microsecond`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/microsecond), [`nanosecond`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/nanosecond) | Não se aplica | [`hour`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime/hour), [`minute`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime/minute), [`second`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime/second), [`millisecond`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime/millisecond), [`microsecond`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime/microsecond), [`nanosecond`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime/nanosecond) |

Quando você tiver os dados adicionais necessários, talvez queira voltar a associar a data ou o horário sem fuso ao seu horário local. Por exemplo, o lembrete da virada do ano precisa saber o instante em que deve disparar. Para converter objetos `PlainDateTime` e `PlainDate` de volta para `ZonedDateTime`, chame [`toZonedDateTime()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/toZonedDateTime) e forneça o que falta, o `timeZoneId` e, no caso de `PlainDate`, também um `PlainTime`.

```js
const newYear = Temporal.PlainDate.from({
  year: 2026,
  month: 12,
  day: 31,
});
const reminder = newYear.toZonedDateTime({
  plainTime: { hour: 23, minute: 59 },
  timeZone: Temporal.Now.timeZoneId(),
});
```

<!-- fala: O código cria um PlainDate para trinta e um de dezembro de dois mil e vinte e seis. Para montar o lembrete, chama toZonedDateTime com o horário de vinte e três horas e cinquenta e nove minutos e o identificador do fuso atual, obtido com Temporal.Now.timeZoneId. -->

<a name="plain_year-months_and_month-days"></a>
## Ano e mês ou mês e dia sem fuso

Você pode retirar ainda mais informações de uma data sem fuso. Às vezes, nem a combinação completa de ano, mês e dia interessa. Talvez você precise apenas de um mês inteiro em certo ano ou de uma data que se repita todo ano. Os objetos [`Temporal.PlainYearMonth`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainYearMonth) e [`Temporal.PlainMonthDay`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainMonthDay) oferecem essas possibilidades.

```js
// A special whole month
const prideMonth2026 = Temporal.PlainYearMonth.from({ year: 2026, month: 6 });
// A special calendar date for every year
const remembranceDay = Temporal.PlainMonthDay.from({ month: 11, day: 11 });
```

<!-- fala: O primeiro exemplo usa PlainYearMonth para representar junho inteiro de dois mil e vinte e seis, o mês do orgulho. O segundo usa PlainMonthDay para representar o Dia da Lembrança, onze de novembro, que se repete todo ano. -->

Por dentro, os objetos de ano e mês ou de mês e dia continuam guardando uma data completa sem fuso. Isso serve principalmente para lidar com calendários diferentes do ISO. Leia as referências das duas classes, em especial [`Temporal.PlainYearMonth.from()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainYearMonth/from) e [`Temporal.PlainMonthDay.from()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainMonthDay/from), para conhecer melhor o dia de referência e sua função.

Também é possível converter uma combinação de ano e mês ou de mês e dia em uma data completa e fazer o caminho inverso.

```js
const juneteenth2026 = prideMonth2026.toPlainDate({ day: 19 }); // 2026-06-19
const remembranceDay2026 = remembranceDay.toPlainDate({ year: 2026 }); // 2026-11-11
const mdnCreationMonth = mdnCreationDate.toPlainYearMonth(); // 2020-09
const bastilleDay = bastilleFall.toPlainDate().toPlainMonthDay(); // 07-14
```

<!-- fala: Ao informar o dia dezenove para o mês de junho de dois mil e vinte e seis, toPlainDate produz dezenove de junho, data do Juneteenth. Ao informar o ano dois mil e vinte e seis para o Dia da Lembrança, obtemos onze de novembro daquele ano. No sentido inverso, toPlainYearMonth extrai setembro de dois mil e vinte da data de criação da MDN. Já a data da Queda da Bastilha passa por toPlainDate e toPlainMonthDay, resultando em catorze de julho. -->

<a name="the_rfc_9557_format"></a>
## O formato da RFC 9557

É comum que datas circulem entre sistemas diferentes. Elas podem ser guardadas em um mecanismo de armazenamento do navegador, como o [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API), enviadas ao seu backend e assim por diante. Para isso, é preciso um formato de serialização em comum. Todos os objetos de `Temporal` implementam o formato da [RFC 9557](https://datatracker.ietf.org/doc/html/rfc9557), baseado na [ISO 8601 e na RFC 3339](https://datatracker.ietf.org/doc/html/rfc3339). Para converter um objeto em uma string nesse formato, chame o método `toString()`.

```js
const bastilleFallStr = bastilleFall.toString();
console.log(bastilleFallStr); // 1789-07-14T17:09:21+00:09[Europe/Paris]
```

<!-- fala: Ao chamar toString no objeto da Queda da Bastilha, o código obtém uma string com a data de catorze de julho de mil setecentos e oitenta e nove, a letra T, o horário de dezessete horas, nove minutos e vinte e um segundos, o offset positivo de nove minutos e o identificador de Paris entre colchetes. -->

Na maior parte das vezes, datas e horários são campos de objetos maiores. Todos os objetos de `Temporal` incluem um método `toJSON()`. Por isso, quando o objeto maior é serializado com [`JSON.stringify()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify), as datas e os horários são serializados automaticamente em JSON nesse mesmo formato.

```js
const mdnRepoHistory = JSON.stringify({ creation: mdnCreation });
console.log(mdnRepoHistory); // {"creation":"2020-09-15T11:43:01-04:00[America/New_York]"}
```

<!-- fala: O código passa a JSON.stringify um objeto cuja propriedade creation contém a data de criação do repositório. O JSON resultante tem uma string com quinze de setembro de dois mil e vinte, onze horas, quarenta e três minutos e um segundo, offset de menos quatro horas e o fuso de Nova York entre colchetes. -->

Para converter as strings no formato da RFC 9557 de volta para os respectivos objetos, passe cada uma ao método `from()`.

```js
const bastilleFall2 = Temporal.ZonedDateTime.from(bastilleFallStr); // Another ZDT object
```

<!-- fala: O método from de Temporal.ZonedDateTime recebe a string da Queda da Bastilha e cria outro objeto ZonedDateTime com os dados que estavam nela. -->

Ao chamar [`JSON.parse()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse), você pode usar a função `reviver` para interpretar os campos de data.

```js
const mdnRepoHistoryParsed = JSON.parse(mdnRepoHistory, (key, value) => {
  if (key === "creation") return Temporal.ZonedDateTime.from(value);
  return value;
});
// { creation: ZonedDateTime {...} }
```

<!-- fala: O segundo argumento de JSON.parse é uma função que recebe a chave e o valor de cada campo. Quando a chave é creation, ela usa Temporal.ZonedDateTime.from para reconstruir o objeto. Para qualquer outra chave, devolve o valor como está. No objeto resultante, o campo creation volta a conter um ZonedDateTime. -->

Cada classe aceita uma parte diferente do formato da RFC 9557. Por exemplo, uma data e hora sem fuso não inclui o offset nem o identificador do fuso na saída. Na página de referência de cada classe, a seção sobre o formato da RFC 9557 explica em detalhes o formato que ela usa.

<a name="deriving_new_times"></a>
## Como obter novas datas e horários

Até aqui, usamos datas para criar um instante ou uma data e hora sem fuso com diferentes graus de precisão, armazenar esse valor em uma variável e exibi-lo ao usuário. A API `Temporal` também consegue obter novos instantes ou novas datas e horários sem fuso por meio de cálculos. Já vimos `compare()`, `add()`, `subtract()`, `since()`, `until()` e outros métodos. Vamos conhecer melhor os métodos de cálculo de cada objeto de `Temporal`.

|  | `Instant` | `ZonedDateTime` | `PlainDateTime` | `PlainDate` | `PlainTime` | `PlainYearMonth` | `PlainMonthDay` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Aritmética | [`add()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant/add), [`subtract()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant/subtract), [`since()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant/since), [`until()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant/until) | [`add()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/add), [`subtract()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/subtract), [`since()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/since), [`until()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/until) | [`add()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/add), [`subtract()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/subtract), [`since()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/since), [`until()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/until) | [`add()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/add), [`subtract()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/subtract), [`since()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/since), [`until()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/until) | [`add()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime/add), [`subtract()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime/subtract), [`since()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime/since), [`until()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime/until) | [`add()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainYearMonth/add), [`subtract()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainYearMonth/subtract), [`since()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainYearMonth/since), [`until()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainYearMonth/until) | Não se aplica |
| Arredondamento | [`round()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant/round) | [`round()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/round) | [`round()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/round) | Não se aplica | [`round()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime/round) | Não se aplica | Não se aplica |
| Comparação | [`equals()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant/equals), [`Instant.compare()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant/compare) | [`equals()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/equals), [`ZonedDateTime.compare()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/compare) | [`equals()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/equals), [`PlainDateTime.compare()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime/compare) | [`equals()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/equals), [`PlainDate.compare()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/compare) | [`equals()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime/equals), [`PlainTime.compare()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime/compare) | [`equals()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainYearMonth/equals), [`PlainYearMonth.compare()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainYearMonth/compare) | [`equals()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainMonthDay/equals) |

A soma e a subtração envolvem outro objeto, [`Temporal.Duration`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Duration), que representa a diferença entre dois momentos. A interface dele é relativamente simples. Ele guarda a quantidade de anos ([`years`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Duration/years)), meses ([`months`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Duration/months)), dias ([`days`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Duration/days)) e assim por diante, até chegar aos nanossegundos ([`nanoseconds`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Duration/nanoseconds)). A duração pode ser positiva ou negativa. Você pode combiná-la com outros horários ou durações.

- [`duration1.add(duration2)`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Duration/add) e [`duration1.subtract(duration2)`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Duration/subtract) calculam novas durações.
- [`time.add(duration)`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/add) e [`time.subtract(duration)`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/subtract) calculam novos horários. Os exemplos usam `ZonedDateTime`, mas outras classes, como `PlainDateTime`, funcionam de maneira parecida.
- [`time1.since(time2)`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/since) e [`time1.until(time2)`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/until) calculam novas durações. Os exemplos usam `ZonedDateTime`, mas outras classes, como `PlainDateTime`, funcionam de maneira parecida.

> **Observação.** Não é possível fazer cálculos aritméticos com objetos `PlainMonthDay`, pois eles representam datas que se repetem e não identificam uma única data ou hora.

Por exemplo, você pode calcular a diferença entre duas datas com horário e fuso usando [`since()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/since) e [`until()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/until). Os dois métodos retornam objetos [`Temporal.Duration`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Duration). Por padrão, a maior unidade usada na duração é a hora.

```js
const mdnCreation = Temporal.ZonedDateTime.from(
  "2020-09-15T11:43:01-04:00[America/New_York]",
);
const bastilleFall = Temporal.ZonedDateTime.from(
  "1789-07-14T17:00:00Z[Europe/Paris]",
);

const timeDiff = mdnCreation.since(bastilleFall);
console.log(
  `mdn/content was created ${timeDiff.toLocaleString("en-US")} after the fall of the Bastille!`,
);
// mdn/content was created 2,026,414 hr, 43 min, 1 sec after the fall of the Bastille!

const timeDiff2 = bastilleFall.until(mdnCreation);
console.log(Temporal.Duration.compare(timeDiff, timeDiff2)); // 0 (equal)
```

<!-- fala: O código reconstrói os objetos de criação do repositório em Nova York e da Queda da Bastilha em Paris. Com since, calcula quanto tempo se passou desde a Queda da Bastilha até a criação de mdn/content. O resultado formatado é de dois milhões, vinte e seis mil, quatrocentas e catorze horas, quarenta e três minutos e um segundo. Depois, o código parte da Queda da Bastilha e usa until para calcular o intervalo até a criação do repositório. Ao comparar as duas durações, Temporal.Duration.compare retorna zero. Elas são iguais. -->

Preste atenção às limitações de cada classe de `Temporal` quanto às durações com que ela consegue trabalhar. Por exemplo, `Instant` não tem calendário. Por isso, não consegue processar unidades de calendário como meses. Também não tem fuso horário, então não consegue trabalhar com dias, que podem ter uma duração diferente de 24 horas quando há mudança de offset. Já `PlainYearMonth` só tem precisão de meses inteiros. Durações menores que um mês são descartadas no arredondamento.

Você pode comparar dois momentos com o método estático `compare()`, por exemplo, [`Temporal.ZonedDateTime.compare(a, b)`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/compare). O método retorna um número com o mesmo sinal de `a.epochNanoseconds - b.epochNanoseconds`.

```js
if (Temporal.ZonedDateTime.compare(mdnCreation, bastilleFall) > 0) {
  console.log("mdn/content was created after the fall of the Bastille!");
} else {
  console.log(
    "What...? mdn/content is at least as old as the fall of the Bastille!",
  );
}
```

<!-- fala: O código compara a data de criação da MDN com a da Queda da Bastilha. Se o resultado for positivo, informa que o repositório foi criado depois da Queda da Bastilha. É o que acontece aqui. Caso contrário, o programa reagiria com espanto e diria que mdn/content é pelo menos tão antigo quanto a Queda da Bastilha. -->

> **Observação.** Também não é possível colocar objetos `PlainMonthDay` em ordem cronológica.

Outra opção é usar o método `equals()` para testar se dois objetos guardam os mesmos dados internos. Esse critério é mais rigoroso que verificar apenas se representam a mesma data e hora. Para `ZonedDateTime`, os fusos horários e os calendários também precisam coincidir. Para comparar só os instantes, use `Temporal.ZonedDateTime.compare(a, b) === 0`.

```js
if (mdnCreation.equals(bastilleFall)) {
  // This won't execute, because the ZDTs both represent different instants
  // and have different time zone IDs
  console.log(
    "mdn/content was created at the exact same instant as the fall of the Bastille!",
  );
}
```

<!-- fala: O código chama equals para testar se a criação do repositório e a Queda da Bastilha têm os mesmos dados. Os dois objetos representam instantes diferentes e ainda por cima têm identificadores de fuso diferentes. Portanto, o trecho que diria que os dois eventos aconteceram no mesmo instante não é executado. -->

Por fim, nos objetos com componentes de horário (`Instant`, `ZonedDateTime`, `PlainDateTime` e `PlainTime`), o método `round()` permite arredondar as unidades de tempo.

```js
const mdnCreationHour = mdnCreation.round({ smallestUnit: "hours" });
console.log(
  `mdn/content was created at approximately ${mdnCreationHour.toLocaleString("en-US")}`,
);
// mdn/content was created at approximately 9/15/2020, 12:00:00 PM EDT
```

<!-- fala: O código arredonda a data de criação do repositório com round e escolhe a hora como menor unidade. O console informa que mdn/content foi criado aproximadamente ao meio-dia de quinze de setembro de dois mil e vinte, no horário de verão do leste dos Estados Unidos. -->

Todos os objetos de `Temporal` são imutáveis. Um mesmo objeto sempre conserva exatamente os mesmos dados internos. Para substituir um único componente ou mudar o calendário ou o fuso horário, use os métodos com `with` que cada classe oferece para criar novos objetos.

```js
const mdnCreationNoon = mdnCreation.with({ hour: 12, minute: 0, second: 0 });
const mdnCreationChi = mdnCreation.withCalendar("chinese");
const mdnCreationParis = mdnCreation.withTimeZone("Europe/Paris");
```

<!-- fala: As três chamadas partem de mdnCreation. A primeira usa with para mudar o horário para meio-dia, zerando minutos e segundos. A segunda usa withCalendar para representar a data no calendário chinês. A terceira usa withTimeZone para mostrar o mesmo instante no fuso de Paris. O objeto original permanece intacto. -->

> **Observação.** Sempre que puder, prefira métodos de cálculo como `add()` e `subtract()` a definir os componentes manualmente. Assim, você evita lidar por conta própria com valores que ultrapassam os limites de um campo, transições de fuso horário e outras complicações.

<a name="the_temporalnow_object"></a>
### O objeto Temporal.Now

Já vimos que [`Temporal.Now.timeZoneId()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Now/timeZoneId) fornece o identificador do fuso horário do ambiente atual. Você também pode obter a hora atual de várias formas.

| Método | Tipo |
| --- | --- |
| [`Temporal.Now.instant()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Now/instant) | [`Temporal.Instant`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Instant) |
| [`Temporal.Now.zonedDateTimeISO()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Now/zonedDateTimeISO) | [`Temporal.ZonedDateTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime) |
| [`Temporal.Now.plainDateTimeISO()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Now/plainDateTimeISO) | [`Temporal.PlainDateTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime) |
| [`Temporal.Now.plainDateISO()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Now/plainDateISO) | [`Temporal.PlainDate`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate) |
| [`Temporal.Now.plainTimeISO()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Now/plainTimeISO) | [`Temporal.PlainTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime) |

Por exemplo, você pode obter a hora atual em Paris independentemente do fuso em que seu sistema esteja configurado.

```js
const parisNow = Temporal.Now.zonedDateTimeISO("Europe/Paris");
```

<!-- fala: O código chama zonedDateTimeISO de Temporal.Now com o identificador Europe, barra, Paris. O objeto parisNow representa o instante atual no fuso horário de Paris, com o calendário ISO. -->

<a name="the_legacy_date_object"></a>
## O objeto Date legado

> **Observação.** Hoje, o objeto `Date` é considerado um recurso legado e deve ser evitado em código novo. Esta seção se destina exclusivamente a quem trabalha com código legado.

Para criar um objeto `Date`, faça o seguinte.

```js
const dateObjectName = new Date();
```

<!-- fala: A expressão new Date, sem argumentos, cria um objeto com a data e a hora atuais e o guarda na constante dateObjectName. -->

Você pode passar diferentes tipos de parâmetros ao construtor.

- Sem argumentos, ele cria a data e hora atuais. Por exemplo, `today = new Date();`.
- Uma string que representa uma data, em um dos vários formatos possíveis. Os formatos exatos aceitos variam entre engines, mas há suporte garantido para `YYYY-MM-DDTHH:mm:ss.sssZ`. Por exemplo, `xmas95 = new Date("1995-12-25")`. Se você omitir horas, minutos ou segundos, esses valores serão definidos como zero.
- Um conjunto de inteiros para ano, mês e dia. Por exemplo, `xmas95 = new Date(1995, 11, 25)`.
- Um conjunto de inteiros para ano, mês, dia, hora, minuto e segundo. Por exemplo, `xmas95 = new Date(1995, 11, 25, 9, 30, 0);`.

O objeto `Date` se parece com um `Temporal.ZonedDateTime`. Ele guarda a diferença em milissegundos em relação à epoch e pressupõe o uso do calendário ISO 8601. Representa o mesmo instante em UTC e no fuso local. Os métodos de manipulação de datas e horários se dividem nestas categorias gerais.

- Métodos com `set`, para definir valores de data e hora em objetos `Date`.
- Métodos com `get`, para obter valores de data e hora de objetos `Date`.
- Métodos com `to`, para obter strings a partir de objetos `Date`.
- Métodos `parse` e `UTC`, usados ao interpretar datas.

Por exemplo, suponha que você defina a data abaixo.

```js
const xmas95 = new Date("1995-12-25");
```

<!-- fala: O código cria a constante xmas95 com new Date e uma string em formato de ano, mês e dia que representa o Natal de mil novecentos e noventa e cinco. -->

Nesse caso, `xmas95.getMonth()` retorna 11 e `xmas95.getFullYear()` retorna 1995.

Os métodos `getTime` e `setTime` são úteis para comparar datas. O método `getTime` retorna a quantidade de milissegundos desde a epoch para um objeto `Date`.

Por exemplo, o código a seguir calcula quantos dias faltam para o fim do ano atual.

```js
const today = new Date();
const endYear = new Date(today.getFullYear(), 11, 31, 23, 59, 59, 999);
const msPerDay = 24 * 60 * 60 * 1000; // Number of milliseconds per day
let daysLeft = (endYear.getTime() - today.getTime()) / msPerDay;
daysLeft = Math.round(daysLeft); // Returns days left in the year
```

<!-- fala: A constante today guarda a data e hora atuais. A constante endYear aponta para o último milissegundo de trinta e um de dezembro do mesmo ano. Dezembro tem índice onze porque Date conta os meses a partir de zero. Para obter os milissegundos de um dia, o código multiplica vinte e quatro por sessenta, por sessenta e por mil. Depois subtrai o timestamp de hoje do timestamp do fim do ano, divide pela duração de um dia em milissegundos e usa Math.round para arredondar o resultado. A variável daysLeft guarda a quantidade de dias restantes. -->

O exemplo cria um objeto `Date` chamado `today` que contém a data de hoje. Em seguida, cria um objeto `Date` chamado `endYear` que representa o fim do ano atual. Com a quantidade de milissegundos de um dia, ele calcula o número de dias entre `today` e `endYear` usando `getTime` e arredonda o resultado para um número inteiro de dias.

O método `parse` é útil para atribuir a objetos `Date` já existentes valores obtidos de strings de data. Por exemplo, o código a seguir usa `parse` e `setTime` para atribuir uma data ao objeto `ipoDate`.

```js
const ipoDate = new Date();
ipoDate.setTime(Date.parse("Aug 9, 1995"));
```

<!-- fala: Primeiro, new Date cria um objeto com o horário atual. Date.parse interpreta a string em inglês que corresponde a nove de agosto de mil novecentos e noventa e cinco. O método setTime recebe o timestamp resultante e altera o objeto ipoDate para representar essa data. -->

Várias características indesejáveis levaram `Date` a ser deixado de lado. Seus objetos são mutáveis, não dá para padronizar todos os formatos de string aceitos pelo construtor e por `Date.parse()`, não é possível especificar outros fusos fixos e assim por diante. Já `Temporal` foi criado do zero e incorpora práticas consolidadas no setor para lidar com datas. Use `Temporal` e instale um *polyfill* se o seu ambiente ainda não oferecer suporte a ele.

<a name="cookbook"></a>
## Receitas

Você encontra trechos de código para situações comuns em nossas [receitas com Temporal](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Representing_dates_times/Cookbook).

[Anterior · Números e strings](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Numbers_and_strings) · [Próximo · Expressões regulares](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)
