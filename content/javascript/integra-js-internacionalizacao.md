O objeto [`Intl`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl) funciona como namespace da API de internacionalização do ECMAScript. Nela você encontra uma grande variedade de dados e operações que levam em conta o idioma, a região e a cultura de quem usa o programa.

<a name="overview"></a>
## Visão geral

O desenho de `Intl` parte de situações concretas. Cada operação que exige regras específicas de uma localidade, ou *locale*, tem um objeto próprio. Hoje você pode fazer o seguinte.

- [Consultar informações sobre um locale](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Internationalization#locale_information) com [`Intl.Locale`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale).

- [Formatar dados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Internationalization#formatting_data) com [`Intl.DateTimeFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat), [`Intl.DurationFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DurationFormat), [`Intl.ListFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/ListFormat), [`Intl.NumberFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat) e [`Intl.RelativeTimeFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/RelativeTimeFormat).

- [Comparar strings para ordenar ou pesquisar](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Internationalization#collation) com [`Intl.Collator`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Collator).

- [Escolher a forma de plural](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Internationalization#plural_rules) com [`Intl.PluralRules`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules).

- [Separar o texto](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Internationalization#segmentation) em palavras, frases ou grafemas com [`Intl.Segmenter`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter).

- [Descobrir o nome a exibir](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Internationalization#display_names) para moedas, idiomas, sistemas de escrita e regiões com [`Intl.DisplayNames`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DisplayNames). A página original também menciona fusos horários. Para o nome de um fuso, use `timeZoneName` com `Intl.DateTimeFormat`.

Quase todas as APIs de `Intl` funcionam do mesmo jeito. A única exceção é [`Intl.Locale`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale). Primeiro crie uma instância com o locale e as opções que você quer. Isso define as regras de formatação, ordenação, segmentação ou outra operação. Aí, quando você chama um método da instância, como `format()`, `compare()` ou `segment()`, o objeto aplica essas regras aos dados que você passou.

```js
// 1. Construct a formatter object, specifying the locale and formatting options:
const price = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

// 2. Use the `format` method of the formatter object to format a number:
console.log(price.format(5.259)); // $5.26
```

<!-- fala: Imagine uma etiqueta de preço em dólares. Primeiro crie o formatador em inglês dos Estados Unidos, com o estilo de moeda e o código do dólar americano. Quando você passa cinco vírgula dois cinco nove para format, o resultado na etiqueta é de cinco dólares e vinte e seis centavos. -->

A assinatura geral do construtor tem esta forma.

```js-nolint
new Intl.SomeObject(locales, options)
```

<!-- fala: Use new, seguido do construtor de Intl que corresponde à operação. Os argumentos são os locales e as opções. -->

- **`locales`, opcional.** Pode ser uma string com uma [tag de idioma BCP 47](https://developer.mozilla.org/en-US/docs/Glossary/BCP_47_language_tag), uma instância de [`Intl.Locale`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale) ou um array desses identificadores. Se você passar `undefined` ou se o ambiente de execução não der suporte a nenhum deles, vale o locale padrão do ambiente. Veja a [descrição do parâmetro na página de `Intl`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl#locales_argument) para entender o formato geral e a interpretação desse argumento.

- **`options`, opcional.** É um objeto cujas propriedades ajustam aspectos específicos da operação. Entender essas opções é fundamental para saber usar cada objeto de `Intl`.

<a name="locale_information"></a>
## Informações sobre o locale

O comportamento de `Intl` se baseia sempre em locales. Um *locale* reúne convenções e, na API, é representado pelo objeto [`Intl.Locale`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale). Todo construtor de `Intl` que aceita tags de idioma também aceita objetos `Intl.Locale`.

Quatro elementos principais definem um locale. São eles o [idioma](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/language), o [sistema de escrita](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/script), a [região](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/region) e, às vezes, algumas [variantes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/variants). Ao ligar esses campos nessa ordem com `-`, você forma uma [tag de idioma BCP 47](https://developer.mozilla.org/en-US/docs/Glossary/BCP_47_language_tag).

- O idioma é o elemento mais importante e é obrigatório. Quando você informa só o idioma, como `en` ou `fr`, existem algoritmos para deduzir o restante. Veja [`Intl.Locale.prototype.maximize()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/maximize).

- Muitas vezes vale a pena especificar também a região. Mesmo quando o idioma é o mesmo, as convenções podem mudar bastante. Nos Estados Unidos a data segue MM/DD/AAAA e no Reino Unido segue DD/MM/AAAA. Daí a importância de escolher entre `en-US` e `en-GB`.

- Também dá para indicar o *script*, o conjunto de caracteres usado para escrever o idioma. Na prática costuma ser dispensável, porque naquela região o idioma geralmente tem uma única escrita. Há exceções. O sérvio admite tanto o alfabeto latino quanto o cirílico, `sr-Latn` e `sr-Cyrl`. O chinês pode usar caracteres simplificados ou tradicionais, `zh-Hans` e `zh-Hant`.

- As variantes aparecem raramente. Em geral indicam ortografias diferentes. No alemão, por exemplo, as variantes ortográficas `1901` e `1996` são identificadas por `de-1901` e `de-1996`.

```js
// These two are equivalent when passed to other Intl APIs
const locale1 = new Intl.Locale("en-US");
const locale2 = new Intl.Locale("en-Latn-US");

console.log(locale1.language, locale1.script, locale1.region); // "en", undefined, "US"
console.log(locale2.language, locale2.script, locale2.region); // "en", "Latn", "US"
```

<!-- fala: Ao passar os dois objetos para outras APIs de Intl, o resultado é equivalente. Mas repare nas propriedades. O idioma é inglês e a região são os Estados Unidos nos dois casos. No primeiro, script fica indefinido. No segundo, indica o alfabeto latino. -->

O locale também traz as convenções adotadas nessa cultura.

| Uso | Propriedade | O que determina | Código da extensão |
| --- | --- | --- | --- |
| Data e hora | [`calendar`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/calendar) | Agrupa os dias em anos, meses e semanas e lhes dá nomes. O dia 2022-01-01 do calendário `gregory` corresponde a 28 de Tevet de 5782 no calendário `hebrew`. | `ca` |
| Data e hora | [`hourCycle`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/hourCycle) | Escolhe entre os formatos de 12 e 24 horas e define se a contagem começa em 0 ou 1. | `hc` |
| Números, inclusive em datas, horas e durações | [`numberingSystem`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/numberingSystem) | Converte números para a notação local. O sistema conhecido de `0123456789` se chama `latn`, de latino. Muitas escritas trocam um algarismo por outro. Algumas têm vários sistemas. Em outras, é raro escrever números com os caracteres locais. O chinês tem o sistema `hanidec`, mas a maioria dos textos usa `latn`. Outros casos exigem algoritmos próprios, como os algarismos romanos, `roman`. | `nu` |
| Ordenação | [`collation`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/collation) | Define o algoritmo geral de ordenação. Na ordem alemã de lista telefônica, `phonebk`, “ä” equivale a “ae” e fica entre “ad” e “af”. | `co` |
| Ordenação | [`caseFirst`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/caseFirst) | Determina se as maiúsculas ou as minúsculas vêm primeiro ou se essa diferença é ignorada. | `kf` |
| Ordenação | [`numeric`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/numeric) | Decide se os números entram na ordem pelo valor numérico ou como strings. Com `true`, “10” vem depois de “2”. | `kn` |

Você pode informar essas propriedades ao construir um `Intl.Locale` ou passar uma tag de idioma a outro construtor de `Intl`. Há duas formas de fazer isso.

- Na tag de idioma, acrescente `-u`, que indica uma extensão Unicode. Depois vêm o código de extensão da tabela e o valor.

- Nas opções, inclua o nome da propriedade conforme a tabela, com o valor desejado, no objeto `options`.

Com `Intl.DateTimeFormat`, por exemplo, cada linha abaixo cria um formatador de datas que usa o calendário hebraico.

```js
const df1 = new Intl.DateTimeFormat("en-US-u-ca-hebrew");
const df2 = new Intl.DateTimeFormat("en-US", { calendar: "hebrew" });
```

<!-- fala: A primeira linha acrescenta à tag de inglês americano a extensão Unicode de calendário com o valor hebrew. A segunda passa o mesmo valor na propriedade calendar de um objeto separado. -->

O construtor ignora propriedades que não reconhece. Você pode usar a mesma sintaxe com `Intl.NumberFormat` e obterá o mesmo resultado que ao passar apenas `en-US`, porque a formatação de números dispensa `calendar`.

Descobrir os valores padrão dessas convenções exige um pouco de cuidado. `new Intl.Locale("en-US").calendar` devolve `undefined` porque `Locale` só guarda as informações que você forneceu. Em princípio, o calendário padrão depende da API que usa esse calendário. Para consultar o padrão de `en-US` em `Intl.DateTimeFormat`, use o método [`resolvedOptions()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/resolvedOptions) desse formatador. A mesma ideia vale para as outras propriedades.

```js
const locale = new Intl.Locale("en-US");
console.log(locale.calendar); // undefined; it's not provided
console.log(new Intl.DateTimeFormat(locale).resolvedOptions().calendar); // "gregory"
```

<!-- fala: O locale criado só com inglês e Estados Unidos não traz um calendário definido. Ao consultar as opções efetivas do formatador de datas, aparece gregory, o calendário gregoriano. -->

Os objetos `Intl.Locale` têm duas funções ao mesmo tempo. Representam a tag de idioma BCP 47 depois de interpretada, como vimos, e fornecem informações sobre aquele locale. Todas as propriedades, inclusive `calendar`, vêm só da entrada, sem consulta a uma base de valores padrão. Já um grupo de métodos permite consultar dados sobre o uso real do locale. Os métodos [`getCalendars()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getCalendars), [`getHourCycles()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getHourCycles), [`getNumberingSystems()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getNumberingSystems) e [`getCollations()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getCollations) complementam, respectivamente, `calendar`, `hourCycle`, `numberingSystem` e `collation`. Cada um devolve um array de valores preferenciais para a propriedade correspondente.

```js
const locale = new Intl.Locale("ar-EG");
console.log(locale.getCalendars()); // ['gregory', 'coptic', 'islamic', 'islamic-civil', 'islamic-tbla']
```

<!-- fala: Para o árabe do Egito, a consulta aos calendários pode trazer o gregoriano, o copta, o islâmico e duas variantes de cálculo do calendário islâmico. -->

Há outros métodos úteis nas instâncias de `Intl.Locale`, como [`getTextInfo()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getTextInfo), [`getTimeZones()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getTimeZones) e [`getWeekInfo()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getWeekInfo), com informações sobre o texto, os fusos e a semana.

<a name="figuring_out_the_locale"></a>
## Como escolher o locale

Uma pergunta aparece sempre que a gente trabalha com internacionalização. Como saber qual locale usar?

A resposta mais intuitiva é usar a preferência de quem visita o site. O navegador expõe as preferências de idioma na propriedade [`navigator.languages`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/languages). Ela contém um array de identificadores de idioma que você pode passar diretamente ao construtor do formatador. Daqui a pouco veremos como ele escolhe um deles. A pessoa configura a lista nas preferências do navegador. Também dá para passar um array vazio ou `undefined`. Nos dois casos, vale o locale padrão do navegador.

```js
const numberFormatter = new Intl.NumberFormat(navigator.languages);
console.log(numberFormatter.format(1234567.89));

const numberFormatter2 = new Intl.NumberFormat([]);
```

<!-- fala: O primeiro formatador recebe a lista de idiomas do navegador e mostra um número com casas decimais. O segundo recebe uma lista vazia e usa a configuração padrão. -->

O resultado pode surpreender. As strings que os formatadores de `Intl` produzem são só uma pequena parte do texto exibido no seu site. A maior parte do conteúdo localizado vem de você, que desenvolve o site. Imagine que ele só existe em inglês e francês. Uma pessoa do Japão entra esperando ler em inglês e encontra números e datas em japonês no meio do texto em inglês. Que confusão!

Em geral, vale usar o mesmo idioma que o restante da página, mesmo quando ele difere do padrão do navegador. Se o site tem um seletor de idioma que guarda em algum lugar a escolha da pessoa, você pode usar esse valor diretamente.

```js
// Suppose this can be changed by some site-wide control
const userSettings = {
  locale: "en-US",
  colorMode: "dark",
};
const numberFormatter = new Intl.NumberFormat(userSettings.locale);
console.log(numberFormatter.format(1234567.89));
```

<!-- fala: Aqui as preferências do site guardam o idioma e o tema escuro. O formatador consulta só a propriedade locale, que está em inglês dos Estados Unidos. -->

Se o backend escolhe o idioma dinamicamente a partir do header [`Accept-Language`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Accept-Language) e devolve HTML diferente a cada escolha, outra saída é consultar [`HTMLElement.lang`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/lang) no elemento raiz com `new Intl.NumberFormat(document.documentElement.lang)`.

Se o site tem um único idioma, você pode até indicar o locale diretamente no código com `new Intl.NumberFormat("en-US")`.

Como vimos, o construtor também aceita um array de locales como lista de alternativas. É o caso do primeiro exemplo com `navigator.languages`. Se a operação não der suporte à primeira opção da pessoa, o ambiente tenta a seguinte e continua até achar uma opção para a qual tenha dados. Você também pode montar a lista à mão. No próximo exemplo as opções vão da mais específica para a mais geral. São idiomas que uma pessoa que fala chinês em Hong Kong provavelmente entende. O formatador escolhe o mais específico entre os que suporta.

```js
const numberFormatter = new Intl.NumberFormat([
  "yue-Hant",
  "zh-Hant-HK",
  "zh-Hant",
  "zh",
]);
```

<!-- fala: A lista começa pelo cantonês em escrita tradicional. Depois vem o chinês tradicional de Hong Kong, o chinês tradicional sem região e, por fim, o chinês sem outras especificações. -->

Não há uma API que liste todos os locales disponíveis. Alguns métodos ajudam a trabalhar com a lista.

- [`Intl.getCanonicalLocales()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/getCanonicalLocales) recebe uma lista de identificadores e devolve a lista na forma canônica. É útil para entender como cada construtor de `Intl` padroniza os identificadores.

- O método estático `supportedLocalesOf()` de cada objeto, como [`Intl.DateTimeFormat.supportedLocalesOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/supportedLocalesOf), recebe os mesmos argumentos do construtor, `locales` e `options`. Devolve o subconjunto das tags fornecidas que encontra correspondência nos dados. Assim você sabe quais locales o ambiente suporta para aquela operação. Pode, por exemplo, incluir no seletor de idioma só as opções disponíveis.

<a name="understanding_the_return_value"></a>
## Como interpretar o retorno

Outra dúvida comum a todos esses objetos é o que o método devolve. É difícil responder além do tipo e da estrutura do valor, porque a especificação não determina *exatamente* qual deve ser o conteúdo. Na maior parte das vezes o resultado é consistente. Ainda assim, duas implementações podem produzir saídas diferentes até para o mesmo locale. Essa liberdade é intencional e está prevista na especificação. O resultado pode fugir do que você imaginou. A string de `format()` pode conter espaços inseparáveis ou caracteres de controle bidirecional nas extremidades. Use o resultado dos métodos de `Intl` para exibir dados às pessoas. Evite comparar esse resultado com constantes escritas à mão no código.

É natural essa resposta deixar um gosto de quero mais. Quem desenvolve costuma querer controlar a aparência da saída e, no mínimo, evitar que alguém receba um resultado sem sentido. Algumas orientações ajudam nos testes manuais e automatizados.

- Teste todos os locales que o público pode usar. Fica mais fácil quando há um conjunto fixo, como num seletor de idioma. Se a escolha é livre, selecione alguns comuns entre os visitantes e lembre que o resultado pode variar. Em geral dá para simular a preferência na configuração do test runner ou com mocks dos construtores de `Intl`.

- Teste em várias engines de JavaScript. A engine implementa `Intl` diretamente. Node.js e Chrome usam V8 e tendem a dar a mesma saída. O Firefox usa SpiderMonkey e pode dar outra. Mesmo que todas usem dados do CLDR, elas costumam processá-los de maneiras diferentes. Até opções de build do navegador, como as que reduzem o tamanho da instalação, podem afetar quais locales e opções estão disponíveis.

- Evite presumir a saída. Em vez de digitar o texto esperado à mão, como em `expect(result).toBe("foo")`, use testes de snapshot ou copie o valor da string de uma execução do teste.

<a name="formatting_data"></a>
## Formatação de dados

Um uso importante de `Intl` é transformar dados estruturados em texto de acordo com o locale. Lembra um programa de tradução, com uma diferença importante no que você fornece. A entrada é uma data, um número ou uma lista, por exemplo. A API aplica as convenções locais para formatar esses dados. Ela não traduz texto livre.

Cada um dos objetos [`Intl.DateTimeFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat), [`Intl.DurationFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DurationFormat), [`Intl.ListFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/ListFormat), [`Intl.NumberFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat) e [`Intl.RelativeTimeFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/RelativeTimeFormat) cuida de um tipo de dado. As instâncias oferecem dois métodos.

- `format()` recebe o dado e produz uma string de acordo com as regras definidas pelo locale e pelas opções.

- `formatToParts()` recebe o mesmo dado e entrega a mesma string separada em partes. Cada parte é um objeto com `type` e `value`. Serve para situações mais elaboradas, como intercalar outros textos no resultado formatado.

Veja um uso típico de [`Intl.NumberFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat).

```js
// 1. Construct a formatter object, specifying the locale and formatting options:
const price = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

// 2. Use the `format` method of the formatter object to format a number:
console.log(price.format(5.259)); // $5.26

// Or, use the `formatToParts` method to get the formatted number
// broken down into parts:
console.table(price.formatToParts(5.259));
// |   | type       | value |
// | 0 | "currency" | "$"   |
// | 1 | "integer"  | "5"   |
// | 2 | "decimal"  | "."   |
// | 3 | "fraction" | "26"  |
```

<!-- fala: O valor de cinco dólares e vinte e seis centavos pode chegar pronto ou dividido em quatro partes. Primeiro vem o símbolo da moeda, depois a parte inteira, cinco, o ponto decimal usado nos Estados Unidos e a fração, vinte e seis. -->

Nem sempre é preciso criar um objeto formatador. Para um uso pontual, chame `toLocaleString()` no próprio dado e passe o locale e as opções como argumentos. Entre as implementações desse método estão [`Temporal.PlainDate.prototype.toLocaleString()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate/toLocaleString), [`Temporal.Duration.prototype.toLocaleString()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Duration/toLocaleString) e [`Number.prototype.toLocaleString()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toLocaleString). Consulte a documentação do tipo que você quer formatar para saber se ele oferece o método e a quais opções de formatação os argumentos correspondem.

```js
console.log(
  (5.259).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  }),
); // $5.26
```

<!-- fala: Agora o próprio número recebe a chamada de to locale string, com o idioma, o estilo de moeda e o código do dólar. O preço exibido é o mesmo. -->

`toLocaleString()` pode ser menos eficiente que um objeto formatador. A cada chamada ele precisa fazer uma busca numa grande base de strings de localização. Se vai repetir a operação com os mesmos argumentos, prefira criar um formatador e chamar `format()`. O objeto guarda os argumentos e pode manter em cache parte da base. Assim as próximas buscas por strings ficam restritas a um conjunto menor.

<a name="date_and_time_formatting"></a>
### Formatação de data e hora

[`Intl.DateTimeFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat) formata datas, horas e intervalos entre elas. O objeto `DateTimeFormat` aceita entradas dos tipos [`Date`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date), [`Temporal.PlainDateTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime), [`Temporal.PlainTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainTime), [`Temporal.PlainDate`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate), [`Temporal.PlainYearMonth`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainYearMonth) e [`Temporal.PlainMonthDay`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainMonthDay).

> **Observação.** Não dá para passar [`Temporal.ZonedDateTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime) diretamente porque o fuso já está definido no objeto. Use [`Temporal.ZonedDateTime.prototype.toLocaleString()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/toLocaleString) ou converta primeiro para [`Temporal.PlainDateTime`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDateTime).

Veja algumas situações comuns em que a formatação local de data e hora ajuda.

- Mostrar a mesma data e hora em outro calendário, como o islâmico, o hebraico ou o chinês.

- Mostrar o mesmo instante real em outro fuso horário.

- Exibir só certos componentes, como o ano e o mês, e escolher a representação de cada um, como “Thursday” ou “Thu” para quinta-feira.

- Seguir a convenção local de data, como MM/DD/AAAA nos Estados Unidos, DD/MM/AAAA no Reino Unido ou AAAA/MM/DD no Japão.

- Mostrar a hora segundo o costume local, com relógio de 12 ou 24 horas.

Para definir a aparência da string, comece pelo calendário, que afeta o cálculo de ano, mês, semana e dia, e pelo fuso, que pode mudar a hora e até a data. Use a opção `calendar` que vimos acima, ou a chave de extensão `-ca-` no identificador do locale, e a opção `timeZone`.

- Um objeto `Date` representa um instante único. Métodos como [`Date.prototype.getHours()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/getHours) e [`Date.prototype.getMonth()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/getMonth) mostram os componentes no fuso local e no calendário ISO 8601. A conversão para o `calendar` e o `timeZone` indicados preserva o instante. Os componentes da data e da hora podem mudar.

- Os tipos de [`Temporal`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal) que vimos acima já carregam um calendário. A opção `calendar` precisa ser compatível com ele. A exceção é uma data com calendário `"iso8601"`, que pode ser convertida para o calendário solicitado. Esses objetos não têm fuso. A exibição no `timeZone` escolhido usa os valores diretamente, sem conversão de fuso.

Acompanhe como as combinações de `calendar` e `timeZone` produzem representações diferentes do mesmo instante.

```js
// Assume that the local time zone is UTC
const targetDate = new Date(2022, 0, 1); // 2022-01-01 midnight in the local time zone
const results = [];

for (const calendar of ["gregory", "hebrew"]) {
  for (const timeZone of ["America/New_York", "Asia/Tokyo"]) {
    const df = new Intl.DateTimeFormat("en-US", {
      calendar,
      timeZone,
      // More on these later
      dateStyle: "full",
      timeStyle: "full",
    });
    results.push({ calendar, timeZone, output: df.format(targetDate) });
  }
}

console.table(results);
```

<!-- fala: Suponha que o relógio local esteja em tempo universal. É meia-noite de primeiro de janeiro de dois mil e vinte e dois. Cruzamos dois calendários com os fusos de Nova York e Tóquio. Em Nova York ainda são sete da noite do dia anterior. Em Tóquio já são nove da manhã. -->

A saída fica assim.

| calendar  | timeZone           | output                                                          |
| --------- | ------------------ | --------------------------------------------------------------- |
| 'gregory' | 'America/New_York' | 'Friday, December 31, 2021 at 7:00:00 PM Eastern Standard Time' |
| 'gregory' | 'Asia/Tokyo'       | 'Saturday, January 1, 2022 at 9:00:00 AM Japan Standard Time'   |
| 'hebrew'  | 'America/New_York' | 'Friday, 27 Tevet 5782 at 7:00:00 PM Eastern Standard Time'     |
| 'hebrew'  | 'Asia/Tokyo'       | 'Saturday, 28 Tevet 5782 at 9:00:00 AM Japan Standard Time'     |

Uma data com horário tem os componentes `weekday`, `era`, `year`, `month`, `day`, `dayPeriod`, `hour`, `minute`, `second`, `fractionalSecondDigits` e `timeZoneName`. Agora decida quais deles entram na saída e de que forma. Há duas opções.

- Configure cada componente à mão, com a opção de mesmo nome. Só entram na saída os componentes escolhidos e cada um fica na forma que você pediu.

- Use os atalhos `dateStyle` e `timeStyle`, que representam conjuntos predefinidos de componentes. O locale determina em quais opções de componentes cada atalho se desdobra.

Escolha um dos dois métodos. Eles se excluem mutuamente e tentar combinar os dois causa um erro.

Por dentro, quando você pede uma combinação de componentes, `DateTimeFormat` procura um modelo correspondente para preencher os valores um a um. Nem toda combinação tem um modelo pronto. A opção `formatMatcher` determina como ajustar o pedido. O formatador pode alongar ou encurtar componentes, retirar alguns ou acrescentar outros. Como esse mecanismo tem detalhes bem técnicos, vale consultar a [referência de `Intl.DateTimeFormat()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat#date-time_component_options).

Veja algumas maneiras comuns de formatar os componentes.

```js
const df1 = new Intl.DateTimeFormat("en-US", {
  // Include all components (usually)
  dateStyle: "full",
  timeStyle: "full",
});

const df2 = new Intl.DateTimeFormat("en-US", {
  // Display the calendar date
  era: "short",
  year: "numeric",
  month: "long",
  day: "numeric",
});

const df3 = new Intl.DateTimeFormat("en-US", {
  // Display a time like on a digital clock
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  timeZoneName: "shortOffset",
});

const targetDate = new Date(2022, 0, 1, 12, 34, 56); // 2022-01-01 12:34:56 in the local time zone
console.log(df1.format(targetDate));
// Saturday, January 1, 2022 at 12:34:56 PM Coordinated Universal Time
// January 1, 2022 AD
// 12:34:56 PM GMT
```

<!-- fala: O primeiro formatador usa os estilos completos de data e hora. O segundo mostra a data com a era abreviada. O terceiro fica com as horas, os minutos, os segundos, o período do dia e o fuso abreviado. Os três recebem o mesmo valor. -->

Existem outros ajustes. `hourCycle` permite escolher entre 12 e 24 horas e definir se meia-noite ou meio-dia aparecem como 12:00 ou 0:00. Com `numberingSystem`, você exibe os números em outro sistema de numeração.

Além de `format()`, outro método importante é [`formatRange()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/formatRange), para intervalos de data ou hora. Ele recebe duas datas com horários do mesmo tipo, formata cada uma, liga as duas por um separador de intervalo, como uma meia-risca, e elimina a repetição das partes em comum.

```js
const springBreak = {
  start: new Date(2023, 2, 10),
  end: new Date(2023, 2, 26),
};

const df = new Intl.DateTimeFormat("en-US", { dateStyle: "long" });
console.log(df.formatRange(springBreak.start, springBreak.end));
// March 10 – 26, 2023
```

<!-- fala: As férias vão de dez a vinte e seis de março de dois mil e vinte e três. Como o mês e o ano coincidem, o intervalo em inglês só precisa mostrar cada um deles uma vez. -->

<a name="number_formatting"></a>
### Formatação de números

Use [`Intl.NumberFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat) para formatar números. O objeto aceita números, strings e valores `BigInt`. Passar uma string ou um `BigInt` permite trabalhar com valores grandes ou pequenos demais para um número de JavaScript representar com precisão.

Estas são algumas aplicações comuns da formatação local de números.

- Mostrar o valor em outro sistema de numeração ou escrita, como o chinês, o árabe ou o romano.

- Seguir as convenções locais de separador decimal e agrupamento de dígitos. Em inglês, usa-se ponto decimal e grupos de três dígitos. Em muitos países da Europa, usa-se vírgula decimal. Outras culturas podem agrupar de quatro em quatro ou de dois em dois e separar os grupos com vírgula, espaço ou ponto.

- Mostrar a ordem de grandeza por meio de uma notação exponencial ou compacta, como “3,7 milhões” ou “2 mil”.

- Mostrar uma quantia em dinheiro com o símbolo da moeda e o arredondamento apropriados. Pode não fazer sentido exibir valores menores que um centavo nos Estados Unidos ou menores que um iene no Japão.

- Apresentar uma porcentagem com a conversão e a formatação locais.

- Exibir um número acompanhado de uma unidade, como metros ou litros, com o nome da unidade traduzido.

Para escolher a aparência do texto, comece pelo sistema de numeração, que determina os caracteres usados para os dígitos. Vimos sua função em [informações sobre o locale](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Internationalization#locale_information). Escolha também `style`, que indica o que o número representa e pode afetar os padrões de outras opções. Os valores possíveis são `"decimal"`, `"percent"`, `"currency"` e `"unit"`. Ao formatar moedas, informe também `currency`. Para unidades, informe `unit`.

```js
const results = [];
for (const options of [
  { style: "decimal" }, // Format the number as a dimensionless decimal
  { style: "percent" }, // Format the number as a percentage; it is multiplied by 100
  { style: "currency", currency: "USD" }, // Format the number as a US dollar amount
  { style: "unit", unit: "meter" }, // Format the number as a length in meters
]) {
  const nf = new Intl.NumberFormat("en-US", options);
  results.push({ style: options.style, output: nf.format(1234567.89) });
}
console.table(results);
```

<!-- fala: O laço recebe sempre o mesmo número. A cada passagem, muda o estilo. Como decimal, ele fica sem unidade. Como porcentagem, é multiplicado por cem. Depois aparece como preço em dólares e como comprimento em metros. -->

Esta é a saída.

| style      | output           |
| ---------- | ---------------- |
| 'decimal'  | '1,234,567.89'   |
| 'percent'  | '123,456,789%'   |
| 'currency' | '$1,234,567.89'  |
| 'unit'     | '1,234,567.89 m' |

O próximo grupo de opções define a aparência da parte numérica. Para facilitar a leitura de valores muito grandes, você pode definir `notation` como `"scientific"` ou `"engineering"`. As duas formas usam a notação `1.23e+6`. A de engenharia só usa múltiplos de três no expoente, mantendo a [mantissa](https://en.wikipedia.org/wiki/Scientific_notation), a parte antes do `e`, de 1 até menos de 1000. A científica aceita qualquer expoente inteiro, mantendo a mantissa de 1 até menos de 10. Também dá para usar `"compact"` em `notation` e obter uma representação mais próxima da linguagem do dia a dia.

```js
const results = [];
for (const options of [
  { notation: "scientific" },
  { notation: "engineering" },
  { notation: "compact", compactDisplay: "short" }, // "short" is default
  { notation: "compact", compactDisplay: "long" },
]) {
  const nf = new Intl.NumberFormat("en-US", options);
  results.push({
    notation: options.compactDisplay
      ? `${options.notation}-${options.compactDisplay}`
      : options.notation,
    output: nf.format(12000),
  });
}
console.table(results);
```

<!-- fala: Para doze mil, a notação científica usa um vírgula dois vezes dez à quarta. A de engenharia usa doze vezes dez ao cubo. Na compacta, o exemplo mostra as versões curta e longa em inglês. -->

A saída fica assim.

| notation        | output        |
| --------------- | ------------- |
| 'scientific'    | '1.2E4'       |
| 'engineering'   | '12E3'        |
| 'compact-short' | '12K'         |
| 'compact-long'  | '12 thousand' |

Depois, talvez você queira arredondar o número para a representação não ficar comprida demais. Se escolheu uma `notation` exponencial, arredonda só a mantissa. As opções de dígitos incluem as seguintes.

- `minimumIntegerDigits`

- `minimumFractionDigits`

- `maximumFractionDigits`

- `minimumSignificantDigits`

- `maximumSignificantDigits`

- `roundingPriority`

- `roundingIncrement`

- `roundingMode`

A interação exata entre essas opções é complexa e fica fora do escopo deste capítulo. Consulte a [referência das opções de dígitos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat#digit_options) para entender os detalhes. A ideia geral é simples. Primeiro descubra quantas casas decimais manter. Em seguida elimine as casas excedentes, arredondando para baixo ou para cima conforme o valor do último dígito e a regra escolhida.

```js
const results = [];
for (const options of [
  { minimumFractionDigits: 4, maximumFractionDigits: 4 },
  { minimumSignificantDigits: 4, maximumSignificantDigits: 4 },
  { minimumFractionDigits: 0, maximumFractionDigits: 0, roundingMode: "floor" },
  {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
    roundingMode: "floor",
    roundingIncrement: 10,
  },
]) {
  const nf = new Intl.NumberFormat("en-US", options);
  results.push({
    options,
    output: nf.format(1234.56789),
  });
}
console.table(results);
```

<!-- fala: Observe a diferença entre pedir quatro casas depois da vírgula e pedir quatro dígitos significativos no total. No terceiro caso, floor arredonda para baixo até a unidade. No quarto, o incremento de dez faz o arredondamento descer até a dezena. -->

Veja o resultado.

| options                                                                                                | output       |
| ------------------------------------------------------------------------------------------------------ | ------------ |
| `{ minimumFractionDigits: 4, maximumFractionDigits: 4 }`                                               | '1,234.5679' |
| `{ minimumSignificantDigits: 4, maximumSignificantDigits: 4 }`                                         | '1,235'      |
| `{ minimumFractionDigits: 0, maximumFractionDigits: 0, roundingMode: "floor" }`                        | '1,234'      |
| `{ minimumFractionDigits: 0, maximumFractionDigits: 0, roundingMode: "floor", roundingIncrement: 10 }` | '1,230'      |

Há outros ajustes. `useGrouping` e `signDisplay` controlam se e como aparecem os separadores de grupo, como as vírgulas de “1,234,567.89”, e o sinal. Os caracteres que representam o separador de grupo, o separador decimal e o sinal vêm do locale. Não dá para personalizá-los diretamente.

Além de `format()`, outro método importante é [`formatRange()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/formatRange), para intervalos numéricos. Ele recebe duas representações de números, formata cada uma, une as duas por um separador de intervalo, como uma meia-risca, e pode eliminar partes repetidas.

```js
const heightRange = {
  min: 1.63,
  max: 1.95,
};

const nf = new Intl.NumberFormat("en-US", { style: "unit", unit: "meter" });
console.log(nf.formatRange(heightRange.min, heightRange.max));
// 1.63–1.95 m
```

<!-- fala: A altura mínima é de um metro e sessenta e três e a máxima de um metro e noventa e cinco. O formatador em inglês dá o intervalo e só precisa acrescentar a unidade metro no fim. -->

<a name="list_formatting"></a>
### Formatação de listas

Talvez você já tenha escrito algo parecido.

```js
const fruits = ["apple", "banana", "cherry"];
console.log(`I like ${fruits.join(", ")}.`);
// I like apple, banana, cherry.
```

<!-- fala: Um array reúne três frutas em inglês. O método join liga os nomes com vírgula e espaço para completar uma frase sobre as frutas de que a pessoa gosta. -->

Esse código não está internacionalizado. Alguns idiomas usam outro separador de lista. Na *maioria* deles, inclusive no inglês, é preciso uma conjunção antes do último item. Mesmo acrescentar “and” à mão não resolve para todos os falantes de inglês, por causa da discussão sobre a [vírgula de Oxford](https://en.wikipedia.org/wiki/Serial_comma). Compare “apple, banana, and cherry” com “apple, banana and cherry”.

O objeto [`Intl.ListFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/ListFormat) resolve isso. Ele recebe um array de strings e une os itens de acordo com o locale para indicar uma conjunção, com “e”, uma disjunção, com “ou”, ou uma lista de unidades.

```js
const fruits = ["apple", "banana", "cherry"];
const lf = new Intl.ListFormat("en-US", { style: "long", type: "conjunction" });
console.log(`I like ${lf.format(fruits)}.`);
// I like apple, banana, and cherry.

const lf = new Intl.ListFormat("en-US", { style: "long", type: "disjunction" });
console.log(`I can give you ${lf.format(fruits)}.`);
// I can give you apple, banana, or cherry.
```

<!-- fala: A primeira lista diz que gosto de maçã, banana e cereja. A segunda oferece uma escolha entre maçã, banana ou cereja. Execute as duas partes em escopos separados, porque as duas declaram a mesma constante. -->

> **Ao testar.** O exemplo original declara `const lf` duas vezes. Rode cada versão separadamente com o array `fruits` ou troque o nome da segunda constante e da segunda chamada, por exemplo, para `alternativas` e `alternativas.format(fruits)`.

Veja mais opções e exemplos em [`Intl.ListFormat()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/ListFormat/ListFormat).

<a name="relative_time_formatting"></a>
### Formatação de tempo relativo

[`Intl.RelativeTimeFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/RelativeTimeFormat) formata uma diferença de tempo. Ele recebe dois argumentos, um número que pode ser positivo ou negativo e uma unidade de tempo, como `"day"`, `"hour"` ou `"minute"`.

O objeto resolve várias questões de uma vez.

- Traduz a unidade e escolhe o plural adequado, como em “1 dia” e “2 dias”, assim como na formatação de números.

- Escolhe a expressão adequada para o passado e o futuro, como em “daqui a 1 dia” e “há 1 dia”.

- Pode usar uma expressão especial para certas unidades de tempo, como “ontem” no lugar de “há 1 dia”.

```js
const rtf = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });
console.log(rtf.format(1, "day")); // tomorrow
console.log(rtf.format(2, "day")); // in 2 days
console.log(rtf.format(-1, "hour")); // 1 hour ago
```

<!-- fala: Com a opção numeric em auto, um dia no futuro vira amanhã. Dois dias viram daqui a dois dias. Ao passar menos um com a unidade hora, o resultado corresponde a uma hora atrás. -->

Confira mais exemplos e opções em [`Intl.RelativeTimeFormat()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/RelativeTimeFormat/RelativeTimeFormat).

<a name="duration_formatting"></a>
### Formatação de durações

[`Intl.DurationFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DurationFormat) formata durações, como “3 horas, 4 minutos e 5 segundos”. Essa operação combina outros formatadores por dentro. Ela usa [`Intl.NumberFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat) e [`Intl.ListFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/ListFormat) para formatar cada componente e juntar as partes com separadores de lista. O objeto `DurationFormat` aceita um [`Temporal.Duration`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/Duration) ou um objeto comum com as mesmas propriedades.

Além de ajustar o sistema de numeração, as opções de duração determinam quais componentes aparecem e qual a extensão do texto de cada um.

```js
console.log(
  new Intl.DurationFormat("en-US", {
    style: "long",
  }).format({ hours: 3, minutes: 4, seconds: 5 }),
);
// 3 hours, 4 minutes, and 5 seconds
```

<!-- fala: Com o estilo longo, o objeto que traz três horas, quatro minutos e cinco segundos vira uma lista com as três unidades escritas por extenso em inglês. -->

Veja mais exemplos e opções em [`Intl.DurationFormat()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DurationFormat/DurationFormat).

<a name="collation"></a>
## Ordenação e comparação de texto

O objeto [`Intl.Collator`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Collator) ajuda a comparar e ordenar strings. A comparação recebe duas strings e devolve um número que indica a ordem relativa das duas, como o argumento `compareFn` de [`Array.prototype.sort`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort).

Há vários motivos para evitar operadores de JavaScript como `===` e `>` na comparação de strings que as pessoas leem.

- **Variações de grafia irrelevantes.** Em inglês, “naïve” e “naive” são grafias alternativas da mesma palavra. Pode ser importante tratá-las como iguais.

- **Maiúsculas e minúsculas.** Muitas vezes você quer ignorar a diferença de caixa e considerar “apple” e “Apple” iguais.

- **Ordem Unicode diferente da ordem do dicionário.** Operadores como `>` seguem os valores da representação Unicode, mais precisamente as unidades de código UTF-16. Na ordem dos pontos de código, “ï” vem depois de “z”. No dicionário, você espera encontrá-lo perto de “i”.

- **Normalização Unicode.** Um caractere pode ter várias representações. Para “ñ”, pode ser um caractere único ou um “n” seguido de um til combinante. Veja [`String.prototype.normalize()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/normalize). As duas representações devem ser tratadas como iguais.

- **Comparação numérica.** Quando os números numa string representam quantidades ou posições, faz sentido comparar seus valores. Você provavelmente espera que “test-10” venha depois de “test-2”.

Existem dois usos distintos para *collation*. Na **ordenação**, você tem uma lista de strings e quer organizá-la segundo uma regra. Na **pesquisa**, procura na lista uma string que corresponda à consulta. Nesse segundo caso, só interessa saber se o resultado é zero, indicando igualdade, ou diferente de zero. Ignore o sinal do resultado.

Mesmo num único locale pode haver várias ordens. Em alemão, por exemplo, há a ordem de *lista telefônica* e a de *dicionário*. A lista telefônica valoriza o som. É como se “ä” virasse “ae”, “ö” virasse “oe” e assim por diante, antes de ordenar.

```js
const names = ["Hochberg", "Hönigswald", "Holzman"];

const germanPhonebook = new Intl.Collator("de-DE-u-co-phonebk");

// as if sorting ["Hochberg", "Hoenigswald", "Holzman"]:
console.log(names.sort(germanPhonebook.compare));
// ['Hochberg', 'Hönigswald', 'Holzman']
```

<!-- fala: Na ordem de lista telefônica, o sobrenome Hönigswald entra como se o ó com trema fosse seguido de um e. Por isso, fica entre Hochberg e Holzman. -->

Em alemão, algumas palavras ganham trema na conjugação. Faz sentido que o dicionário ignore o trema, exceto quando ele é a *única* diferença. Nesse caso, *schon* vem antes de *schön*.

```js
const germanDictionary = new Intl.Collator("de-DE-u-co-dict");

// as if sorting ["Hochberg", "Honigswald", "Holzman"]:
console.log(names.sort(germanDictionary.compare).join(", "));
// "Hochberg, Holzman, Hönigswald"
```

<!-- fala: Com a regra de dicionário, o ó com trema entra na comparação como um ó simples. Agora Holzman passa à frente de Hönigswald. -->

<a name="plural_rules"></a>
## Regras de plural

O objeto [`Intl.PluralRules`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules) ajuda a escolher a forma de plural de uma palavra. Ele indica a categoria adequada com base em um número. A palavra em si fica por sua conta. Não dá para passar “apple” e esperar “apples” de volta. Talvez você já faça algo assim.

```js
function formatMessage(n) {
  return `You have ${n} ${n === 1 ? "apple" : "apples"}.`;
}
```

<!-- fala: A função monta uma mensagem sobre quantas maçãs você tem. Se o número for exatamente um, escolhe a palavra em inglês no singular. Para qualquer outro número, escolhe o plural. -->

É difícil generalizar essa solução para outros idiomas, sobretudo os que têm muitas formas de plural. Consulte [`Intl.PluralRules`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules) para uma introdução às regras. Aqui vamos ver alguns usos comuns.

```js
const prCard = new Intl.PluralRules("en-US");
const prOrd = new Intl.PluralRules("en-US", { type: "ordinal" });

const englishOrdinalSuffixes = {
  one: "st",
  two: "nd",
  few: "rd",
  other: "th",
};

const catPlural = {
  one: "cat",
  other: "cats",
};

function formatMessage(n1, n2) {
  return `The ${n1}${englishOrdinalSuffixes[prOrd.select(n1)]} U.S. president had ${n2} ${catPlural[prCard.select(n2)]}.`;
}

console.log(formatMessage(42, 1)); // The 42nd U.S. president had 1 cat.
console.log(formatMessage(45, 0)); // The 45th U.S. president had 0 cats.
```

<!-- fala: Uma regra escolhe o sufixo de um número ordinal em inglês, como o que indica a posição de um presidente. Outra escolhe o singular ou o plural de gato. A função combina as duas em frases sobre quantos gatos cada presidente dos Estados Unidos teve. -->

<a name="segmentation"></a>
## Segmentação

[`Intl.Segmenter`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter) serve para dividir uma string em segmentos. Mesmo sem `Intl` já dá para separar uma string em [unidades de código UTF-16 e pontos de código Unicode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String#utf-16_characters_unicode_code_points_and_grapheme_clusters).

```js
const str = "🇺🇸🇨🇳🇷🇺🇬🇧🇫🇷";
console.log(str.split(""));
// Array(20) ['\uD83C', '\uDDFA', '\uD83C', ...]
console.log([...str]);
// Array(10) ['🇺', '🇸', '🇨', '🇳', '🇷', '🇺', '🇬', '🇧', '🇫', '🇷']
```

<!-- fala: Conte as cinco bandeiras. O método split com separador vazio encontra vinte unidades de código. Com spread, aparecem dez pontos de código, dois para cada bandeira. -->

Como você vê, os pontos de código Unicode nem sempre correspondem aos caracteres que a pessoa percebe individualmente. Isso é comum com emojis. Um único emoji pode ser formado por vários pontos de código. Na interação com o texto, o grafema é a menor unidade que a pessoa consegue manipular, por exemplo, para apagar ou selecionar. A segmentação por grafema de `Segmenter` ajuda a contar caracteres, medir a largura do texto e assim por diante. O método recebe uma string e devolve um objeto iterável [`Segments`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter/segment/Segments). Cada elemento tem uma propriedade `segment` com o texto daquele trecho.

```js
const segmenter = new Intl.Segmenter("en-US", { granularity: "grapheme" });
console.log([...segmenter.segment("🇺🇸🇨🇳🇷🇺🇬🇧🇫🇷")].map((s) => s.segment));
// ['🇺🇸', '🇨🇳', '🇷🇺', '🇬🇧', '🇫🇷']
```

<!-- fala: Escolha a granularidade de grafema, percorra o resultado e pegue a propriedade segment de cada item. Agora o array tem cinco bandeiras inteiras, como a gente vê na tela. -->

O segmentador também trabalha em níveis maiores, como palavras e frases. Nesses casos é indispensável levar o idioma em conta. Veja uma implementação bem frágil de contagem de palavras.

```js
const wordCount = (str) => str.split(/\s+/).length;
console.log(wordCount("Hello, world!")); // 2
```

<!-- fala: A função divide a string onde encontra espaços em branco e conta os pedaços. Para a saudação em inglês, o resultado é dois. -->

Há vários problemas nessa solução. Nem toda língua usa espaços para separar palavras. Nem todo espaço marca a divisão entre palavras. E nem toda palavra vem separada por espaços. Para resolver isso, use `Segmenter` com `granularity: "word"`. A string de entrada fica dividida em trechos que são palavras e trechos que não são. Para contar palavras, filtre o segundo grupo consultando a propriedade `isWordLike` de cada segmento.

```js
const segmenter = new Intl.Segmenter("en-US", { granularity: "word" });
const str = "It can even split non-space-separated words";
console.table([...segmenter.segment(str)]);
// ┌─────────────┬───────┬────────────┐
// │ segment     │ index │ isWordLike │
// ├─────────────┼───────┼────────────┤
// │ 'It'        │ 0     │ true       │
// │ ' '         │ 2     │ false      │
// │ 'can'       │ 3     │ true       │
// │ ' '         │ 6     │ false      │
// │ 'even'      │ 7     │ true       │
// │ ' '         │ 11    │ false      │
// │ 'split'     │ 12    │ true       │
// │ ' '         │ 17    │ false      │
// │ 'non'       │ 18    │ true       │
// │ '-'         │ 21    │ false      │
// │ 'space'     │ 22    │ true       │
// │ '-'         │ 27    │ false      │
// │ 'separated' │ 28    │ true       │
// │ ' '         │ 37    │ false      │
// │ 'words'     │ 38    │ true       │
// └─────────────┴───────┴────────────┘

console.log(
  [...segmenter.segment(str)].filter((s) => s.isWordLike).map((s) => s.segment),
);
// ['It', 'can', 'even', 'split', 'non', 'space', 'separated', 'words']
```

<!-- fala: O exemplo em inglês tem palavras ligadas por hífens. A tabela separa palavras, espaços e hífens, mostra o índice inicial e informa se cada trecho funciona como palavra. Depois do filtro, sobram oito palavras. -->

A segmentação de palavras também funciona em idiomas baseados em caracteres. Em chinês, por exemplo, vários caracteres podem formar uma palavra sem espaços entre eles. O segmentador segue o mesmo comportamento da seleção de palavras que o navegador faz quando você dá dois cliques numa delas.

```js
const segmenter = new Intl.Segmenter("zh-Hans", { granularity: "word" });
console.log([...segmenter.segment("我是这篇文档的作者")].map((s) => s.segment));
// ['我是', '这', '篇', '文', '档', '的', '作者']
```

<!-- fala: Na frase em chinês simplificado, que significa sou o autor desta documentação, o segmentador encontra grupos de caracteres mesmo sem espaços entre eles. -->

Separar frases é igualmente complexo. Em inglês, por exemplo, vários sinais podem marcar o fim da frase, como ponto final, exclamação e interrogação.

```js
const segmenter = new Intl.Segmenter("en-US", { granularity: "sentence" });
console.log(
  [...segmenter.segment("I ate a sandwich. Then I went to bed.")].map(
    (s) => s.segment,
  ),
);
// ['I ate a sandwich. ', 'Then I went to bed.']
```

<!-- fala: O texto conta que a pessoa comeu um sanduíche e depois foi dormir. Ao escolher a granularidade de frase, você recebe dois segmentos. Observe que o espaço antes da segunda frase fica no fim do primeiro segmento. -->

O segmentador preserva todos os caracteres. Ele só divide a string em segmentos, cada um correspondente a uma frase. Depois você pode remover a pontuação se quiser. Na implementação descrita pelo guia, ainda não há suporte às exceções que impedem uma quebra depois do ponto de abreviações como “Mr.” ou “Approx.”. Há trabalho em andamento para oferecer esse recurso.

<a name="display_names"></a>
## Nomes para exibição

Depois de tantas opções e comportamentos, como apresentar tudo isso para quem usa o programa? `Intl` oferece duas APIs úteis para montar interfaces, [`Intl.supportedValuesOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/supportedValuesOf) e [`Intl.DisplayNames`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DisplayNames).

A função [`Intl.supportedValuesOf()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/supportedValuesOf) devolve um array com os valores disponíveis para uma opção. Você pode usá-la, por exemplo, para preencher um menu suspenso com os calendários que a pessoa pode escolher para exibir as datas.

```js
const supportedCal = Intl.supportedValuesOf("calendar");
console.log(supportedCal);
// ['buddhist', 'chinese', 'coptic', 'dangi', ...]
```

<!-- fala: Ao pedir os valores disponíveis para calendar, a lista pode começar pelos identificadores dos calendários budista, chinês, copta e coreano dangi. -->

Esses identificadores muitas vezes são difíceis de entender. Talvez você queira mostrar os nomes dos calendários no idioma da pessoa ou escrevê-los por extenso. Use [`Intl.DisplayNames`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DisplayNames). Ele funciona de maneira parecida com um formatador, só que faz uma associação direta entre identificadores independentes do idioma e nomes locais, sem recorrer a modelos de texto. Aceita idiomas, regiões e sistemas de escrita, que são os três campos da tag BCP 47, além de moedas, calendários e campos de data e hora.

Experimente a [demonstração da página original](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Internationalization#display_names). Para reproduzi-la localmente, reúna o HTML, o CSS e o JavaScript a seguir.

```html
<select id="lang"></select>
<select id="calendar"></select>
<output id="output"></output>
```

<!-- fala: O HTML cria dois seletores, um para idioma e outro para calendário, e reserva uma área para o resultado. -->

```css
output {
  display: block;
  margin: 1em;
  font-size: x-large;
}

rt {
  font-weight: bold;
}

ruby {
  border-bottom: 1px dotted;
  ruby-position: under;
  ruby-align: center;
}
```

<!-- fala: O CSS dá destaque ao resultado e coloca uma legenda em negrito sob cada parte da data, com uma borda pontilhada. -->

```js
const langSelect = document.getElementById("lang");
const calSelect = document.getElementById("calendar");
const fieldset = document.querySelector("fieldset");
const output = document.getElementById("output");

// A few examples
const langs = [
  "en-US",
  "zh-Hans-CN",
  "ja-JP",
  "ar-EG",
  "ru-RU",
  "es-ES",
  "fr-FR",
  "de-DE",
  "hi-IN",
  "pt-BR",
  "bn-BD",
  "he-IL",
];
const calendars = Intl.supportedValuesOf("calendar");

for (const lang of langs) {
  const option = document.createElement("option");
  option.value = lang;
  option.textContent = new Intl.DisplayNames(lang, { type: "language" }).of(
    lang,
  );
  langSelect.appendChild(option);
}

function renderCalSelect() {
  const lang = langSelect.value;
  calSelect.innerHTML = "";
  const dn = new Intl.DisplayNames(lang, { type: "calendar" });
  const preferredCalendars = new Intl.Locale(lang).getCalendars?.() ?? [
    "gregory",
  ];
  for (const cal of [
    ...preferredCalendars,
    ...calendars.filter((c) => !preferredCalendars.includes(c)),
  ]) {
    const option = document.createElement("option");
    option.value = cal;
    option.textContent = dn.of(cal);
    calSelect.appendChild(option);
  }
}

function renderFieldInputs() {
  const lang = langSelect.value;
  fieldset.querySelectorAll("label").forEach((label) => label.remove());
  const dn = new Intl.DisplayNames(lang, { type: "dateTimeField" });
  for (const field of fields) {
    const label = document.createElement("label");
    label.textContent = dn.of(field);
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = field;
    label.appendChild(input);
    fieldset.appendChild(label);
  }
}

function renderTime() {
  const lang = langSelect.value;
  const cal = calSelect.value;
  const df = new Intl.DateTimeFormat(lang, {
    calendar: cal,
    dateStyle: "full",
    timeStyle: "full",
  });
  const now = new Date();
  const dn = new Intl.DisplayNames(lang, { type: "dateTimeField" });
  output.innerHTML = "";
  for (const component of df.formatToParts(now)) {
    const text = document.createElement("span");
    text.textContent = component.value;
    if (
      ![
        "era",
        "year",
        "quarter",
        "month",
        "weekOfYear",
        "weekday",
        "day",
        "dayPeriod",
        "hour",
        "minute",
        "second",
        "timeZoneName",
      ].includes(component.type)
    ) {
      output.appendChild(text);
      continue;
    }
    const title = dn.of(component.type);
    const field = document.createElement("ruby");
    field.appendChild(text);
    const rt = document.createElement("rt");
    rt.textContent = title;
    field.appendChild(rt);
    output.appendChild(field);
  }
}

renderCalSelect();
renderTime();
langSelect.addEventListener("change", renderCalSelect);
langSelect.addEventListener("change", renderTime);
calSelect.addEventListener("change", renderTime);
setInterval(renderTime, 500);
```

<!-- fala: O script preenche os seletores com os nomes locais e formata a hora atual em partes. Para cada campo reconhecido, ele coloca o nome traduzido por baixo do valor. Quando o idioma ou o calendário muda, ele redesenha a saída. Um timer também renova o relógio a cada meio segundo. -->

[Capítulo anterior](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Resource_management) · [Próximo capítulo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
