Com as declarações `import` e `export`, os módulos JavaScript formam um grafo complexo de dependências. Neste guia, vamos entender vários conceitos envolvidos no carregamento dos módulos e como eles influenciam as decisões que você toma ao estruturar e escrever o código.

<a name="what_is_the_module_graph"></a>
## O que é o grafo de módulos?

No guia [Módulos JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules), já vimos um exemplo básico de um grafo de módulos.

![Diagrama que mostra como os módulos se conectam a páginas da web](./biblioteca/javascript/module-loading.png)

Um grafo é formado por nós ligados por arestas. Neste grafo, os nós são os diferentes arquivos JavaScript importados. Todos os módulos aqui são de JavaScript, mas também poderiam ser de JSON, CSS, WebAssembly e outros formatos. Toda vez que você escreve `import ... from "module B"` ou `export ... from "module B"` no `module A`, cria uma aresta direcionada que sai de `module A` e vai até `module B`. O próprio arquivo HTML fica fora do grafo de módulos, mas define todos os _pontos de entrada_.

Todo grafo de módulos precisa de pelo menos um ponto de entrada, de onde o ambiente de execução, ou runtime, começa a descobrir as dependências. No exemplo, há vários pontos de entrada, um para cada elemento `<script>`. No [Node.js](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_across_platforms) e em outros runtimes do lado do servidor, o ponto de entrada é o arquivo que você passa ao executar o comando, como `node`. Em workers, é o arquivo passado ao construtor [`Worker()`](https://developer.mozilla.org/en-US/docs/Web/API/Worker/Worker). Os grafos que partem de pontos de entrada diferentes podem se cruzar. Se importarem o mesmo módulo ou se o próprio ponto de entrada já tiver sido importado, eles podem se unir em um grafo maior.

<a name="from_module_source_to_execution"></a>
## Do código-fonte do módulo à execução

Vamos usar o exemplo a seguir para entender o carregamento e a avaliação dos módulos. Suponha que ele rode no Node com `node main.js`. O código não depende de nenhum recurso exclusivo do Node, mas nele é mais fácil começar a executar módulos.

```js
// -- main.js --
import { greet } from "./formatters.js";
import config from "./config.js";

greet("Josh", config.locale);
```

<!-- fala: O ponto de entrada é main ponto JS. Ele importa a função greet do arquivo de formatação e a configuração de outro arquivo. Depois pede uma saudação para Josh no idioma indicado na configuração. -->

```js
// -- formatters.js --
import config from "./config.js";
import { log } from "./logger.js";

export function greet(name, localeName = config.defaultLocale) {
  const locale = new Intl.Locale(localeName);
  if (locale.language === "en") {
    log(`Hello, ${name}!`);
  } else if (locale.language === "fr") {
    log(`Bonjour, ${name} !`);
  } else {
    throw new Error(`Sorry, I don't speak ${locale}.`);
  }
}
```

<!-- fala: O módulo de formatação importa a configuração e a função log. A função greet usa o idioma padrão se você não passar um. Ela identifica o idioma com Intl ponto Locale, envia uma saudação em inglês ou francês para o log e lança um erro se não conhecer o idioma. -->

```js
// -- config.js --
export default {
  locale: "en-US",
  defaultLocale: "en-US",
};
```

<!-- fala: O arquivo de configuração exporta um objeto como valor padrão. Tanto a preferência atual quanto a opção padrão indicam o inglês dos Estados Unidos. -->

```js
// -- logger.js --
export function log(message) {
  console.log(`[${new Date().toISOString()}] ${message}`);
}
```

<!-- fala: O módulo de registro exporta a função log. Ela escreve no console a data e a hora no formato ISO, entre colchetes, seguidas pela mensagem recebida. -->

<a name="loading_the_graph"></a>
### Carregamento do grafo

Carregar módulos exige que o ambiente hospedeiro, aqui o Node, e o motor JavaScript, o V8, trabalhem em conjunto. O processo é recursivo. A cada nível da recursão, o ambiente recebe uma _solicitação de módulo_ com o especificador do módulo e os atributos de importação, se houver. A partir daí, acontece o seguinte.

- O ambiente carrega o código-fonte do módulo solicitado. Uma maneira de fazer isso é localizar o arquivo correspondente no sistema de arquivos e ler seu conteúdo.
  - Essa etapa se divide em duas partes. Primeiro vem a [resolução do especificador](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web#module_specifiers_on_the_web). Depois vem a solicitação em si, que pode ser uma requisição HTTP nos navegadores ou um acesso ao sistema de arquivos no Node.
  - O ponto de entrada funciona de um jeito um pouco diferente. Normalmente, não há um especificador para resolver. O argumento `main.js` da linha de comando é lido diretamente como caminho de arquivo, e o atributo `src` dos elementos `<script>` é lido diretamente como URL. Nenhum dos dois é um especificador de módulo. A própria busca do conteúdo também pode ser um pouco diferente.
- O ambiente entrega o código-fonte do módulo ao motor. O motor analisa a sintaxe e reúne todas as declarações `import` e `export from`, que geram novas solicitações de módulos. Se o conteúdo estiver em outra linguagem, o ambiente pode chamar outro analisador sintático, ou parser, para processá-lo.
- Todas essas solicitações voltam ao ambiente, que recomeça o processo. Ele pode lidar com várias solicitações de forma concorrente.
- Se o ambiente perceber que já carregou o módulo solicitado ou está carregando esse módulo, evita buscar o conteúdo e pedir ao motor que o analise de novo. Ele fornece o módulo existente e, se necessário, espera o carregamento em andamento terminar. Nos navegadores e no Node.js, o cache de módulos leva em conta tanto a URL resolvida quanto o tipo do módulo.

Veja o que acontece no nosso exemplo.

- O ambiente lê o arquivo `main.js` e pede ao motor que o analise.
- O motor encontra duas solicitações, uma para `./formatters.js` e outra para `./config.js`. Ele envia as duas ao ambiente.
- O ambiente lê os dois arquivos correspondentes. Digamos que `formatters.js` termine de carregar primeiro. Nesse caso, o ambiente envia primeiro o código-fonte dele ao motor.
- A análise de `formatters.js` revela outra solicitação para `./config.js` e uma nova dependência, `./logger.js`. O motor envia as duas ao ambiente.
- O ambiente percebe que `main.js` já solicitou `./config.js` e pula essa solicitação, mesmo que o carregamento ainda esteja em andamento. Em seguida, começa a carregar `logger.js`.
- Termina o carregamento de `logger.js` e `config.js`. Nenhum dos dois traz outras solicitações.

Ao fim dessa etapa, o grafo já está definido. Todos os módulos foram carregados e analisados, mas esse processo ainda não executou o corpo de nenhum módulo JavaScript.

![Grafo de dependências dos módulos main.js, formatters.js, config.js e logger.js](./biblioteca/javascript/module-graph.png)

<a name="linking_modules"></a>
### Vinculação dos módulos

Quando todo o grafo termina de carregar com sucesso, o ambiente pede ao motor que faça a _vinculação_, ou _linking_, do módulo de entrada. O objetivo principal é preparar o [ambiente do módulo](https://developer.mozilla.org/en-US/docs/Glossary/Scope), ou seja, os vários [vínculos entre nomes e valores](https://developer.mozilla.org/en-US/docs/Glossary/Binding), os _bindings_, inclusive os que serão exportados. Para cada nome importado, o motor encontra o ponto em que o nome é de fato definido e exportado. Pode ser necessário seguir várias camadas de declarações `export from`. Todos os módulos do grafo precisam estar vinculados antes da avaliação. Assim, se alguém importar um nome que o outro módulo não exporta, o problema aparece cedo, antes de qualquer código começar a rodar. A avaliação posterior também fica mais simples, pois o motor evita percorrer o grafo várias vezes a cada uso de um nome importado.

Durante a vinculação, o motor percorre o grafo com uma busca em profundidade, ou DFS, de _depth-first search_. O processo é recursivo. A cada nível da recursão, o motor visita um módulo, começando pelo ponto de entrada, e segue estes passos.

- Se o módulo já estiver vinculado ou em processo de vinculação, situação que ocorre com [importações cíclicas](#cyclic_imports), o motor não o processa novamente. Caso contrário, marca o módulo como “em vinculação”.
- O motor vincula recursivamente cada dependência do módulo pelo mesmo processo. Ao contrário do carregamento, a vinculação é totalmente síncrona e determinística. As dependências são visitadas na ordem em que suas solicitações aparecem no código-fonte.
- Depois de visitar todas as dependências, o motor prepara o ambiente do próprio módulo. Cria um binding para cada declaração no nível superior do módulo. Para cada nome importado, exceto quando a importação resulta em um objeto de namespace de módulo, ele localiza o binding no módulo que realmente declara o nome. Em seguida, cria um _binding indireto_, um nome no módulo importador que se refere permanentemente ao binding do outro módulo. As importações que resultam em um objeto de namespace criam bindings locais inicializados com esse objeto. Isso inclui as importações nomeadas de exportações feitas com `export * as ns from`. Se algum nome importado não puder ser resolvido, a vinculação falha.
- O motor marca o módulo como vinculado. Se houver um ciclo, os módulos dele são marcados como vinculados em conjunto. Vamos voltar a esse assunto mais adiante.

Como nas declarações comuns, a criação e a inicialização dos bindings exportados são etapas separadas. Veja também [hoisting](https://developer.mozilla.org/en-US/docs/Glossary/Hoisting). As declarações de função são inicializadas durante a vinculação, e as de `var` recebem `undefined`. Já uma expressão em `export default` e as declarações `let`, `const` e `class` ficam sem inicialização até a avaliação chegar a elas.

Acompanhe nosso exemplo.

- O motor começa em `main.js`, segue a dependência de `formatters.js` e chega a `config.js`. Ele marca `main.js` e `formatters.js` como “em vinculação”.

  > **Observação.** É daí que vem o nome “busca em profundidade”. O motor avança o máximo que puder, até encontrar um módulo sem outras solicitações por processar. Só então começa a fazer o caminho de volta.

- Para `config.js`, o motor cria o binding da exportação padrão, mas ainda não avalia o literal de objeto. Isso só acontece na fase seguinte. Por enquanto, o binding continua sem inicialização.
- Depois, vincula `logger.js`, a próxima dependência de `formatters.js`. O motor cria o binding `log` e o inicializa com o objeto da função.
- O motor volta a `formatters.js`. O binding importado `config` aponta para a exportação padrão de `config.js`, e o binding importado `log` aponta para o binding `log` de `logger.js`. O binding `greet`, do próprio módulo, é inicializado com o objeto da função.
- Por fim, o motor volta a `main.js`. A outra dependência, `config.js`, já está vinculada, então o motor pula essa etapa. Ele conecta as importações `greet` e `config` de `main.js` aos respectivos bindings exportados.

![Os identificadores importados apontam para as respectivas exportações nos módulos de que dependem.](./biblioteca/javascript/module-linking.png)

Na maioria dos casos, o nome importado é declarado diretamente no módulo de onde vem a importação, como no exemplo. Assim, as ligações entre bindings seguem os mesmos caminhos do grafo de dependências. Mas, se você usar `export from` ou exportar um identificador que importou, o mecanismo de vinculação vai seguir essas camadas até o lugar em que o identificador é de fato declarado.

![As setas contínuas vão de a.js até d.js, passando por b.js e c.js. As tracejadas ligam os bindings importados x de a.js e b.js diretamente à declaração de x em d.js.](./biblioteca/javascript/module-reexports.png)

Aqui, embora a sequência de importações seja `a.js → b.js → c.js → d.js`, todos os bindings de `x` nessa sequência apontam para a mesma declaração `const` em `d.js`. Já `c.js` não tem um binding no escopo do módulo. As conexões dos bindings vão direto a `d.js`, enquanto o grafo de dependências continua incluindo a sequência inteira de importações.

Uma declaração `export * from` reexporta todos os nomes de outro módulo, exceto `default`, como exportações nomeadas do módulo atual. Para resolver um nome importado, o motor primeiro procura uma exportação explícita desse nome. Se não a encontrar, segue as declarações `export * from` e procura o nome recursivamente nos módulos indicados.

Várias declarações `export * from` podem fazer o módulo atual exportar o mesmo nome mais de uma vez. Vale lembrar que uma exportação com asterisco nunca entra em conflito com uma exportação nomeada explícita, que sempre tem prioridade. Se as declarações com asterisco chegarem ao mesmo binding, não há ambiguidade. Se chegarem a bindings diferentes, o nome é ambíguo, mesmo que os dois contenham o mesmo valor. Veja um exemplo.

```js
// -- first.js --
export const x = 1;
```

<!-- fala: O primeiro arquivo exporta uma constante chamada x, com o valor um. -->

```js
// -- second.js --
export const x = 1;
```

<!-- fala: O segundo arquivo também exporta uma constante x com o valor um. É uma nova declaração, independente da primeira. -->

```js
// -- combined.js --
export * from "./first.js";
export * from "./second.js";
// Should "x" from this module resolve to first.js or second.js?
```

<!-- fala: O arquivo combined reexporta tudo dos dois arquivos com asteriscos. Se alguém pedir x, de qual dos dois arquivos ele deveria vir? -->

As exportações com asterisco, por si sós, não causam erro. Porém, `import { x } from "./combined.js"` ou `export { x } from "./combined.js"` causa um [`SyntaxError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SyntaxError) durante a vinculação. Uma importação de namespace, `import * as combined from "./combined.js"`, funciona, mas o objeto de namespace não tem a propriedade `x`.

Para resolver a ambiguidade, acrescente `export { x } from "./first.js"` a `combined.js`. Exportações explícitas têm prioridade sobre as com asterisco, seja qual for a ordem das declarações.

<a name="evaluating_modules"></a>
### Avaliação dos módulos

Agora que todos os módulos têm o ambiente preparado, podemos finalmente avaliá-los. O ambiente hospedeiro pede ao motor que avalie o módulo de entrada. O motor percorre o grafo mais uma vez com a busca em profundidade. Por enquanto, suponha que nenhum módulo use [`await` no nível superior](#top-level_await_and_asynchronous_evaluation). A cada nível da recursão, o motor visita um módulo, começando pelo ponto de entrada, e segue estes passos.

- Se o módulo já foi avaliado com sucesso, o motor não o executa de novo. Se uma avaliação anterior falhou, propaga o erro registrado. Se o módulo já estiver em avaliação, o motor evita voltar às dependências dele, o que impede uma recursão infinita em caso de ciclo. Nos demais casos, marca o módulo como “em avaliação”.
- O motor avalia cada dependência recursivamente pelo mesmo processo, na ordem em que as solicitações aparecem no código-fonte.
- Depois de visitar todas as dependências, o motor executa o corpo do módulo. Os inicializadores de variáveis rodam, inicializando os bindings preparados na vinculação, e as demais instruções rodam na ordem do código-fonte. Os nomes importados acessam os bindings conectados durante a vinculação. Em um ciclo, o corpo de uma dependência talvez ainda não tenha rodado. Por isso, um binding importado ainda pode estar sem inicialização. Vamos discutir isso [mais adiante](#cyclic_imports).
- Quando o corpo do módulo termina com sucesso, o motor o marca como avaliado. Em um ciclo, os módulos de uma mesma [componente fortemente conexa](#errors_with_cyclic_imports) são marcados como avaliados em conjunto, depois que todos os respectivos corpos terminam de rodar.

No nosso exemplo, a sequência é a seguinte.

- O motor começa em `main.js`, segue a dependência de `formatters.js` e chega a `config.js`. Ele marca `main.js` e `formatters.js` como “em avaliação”.
- Em `config.js`, o motor avalia o literal de objeto e inicializa o binding da exportação padrão com o objeto resultante.
- Em seguida, avalia `logger.js`, a próxima dependência de `formatters.js`. A função `log` já foi criada durante a vinculação e o corpo dela só roda quando ela é chamada. Portanto, não há mais nada a avaliar aqui.
- O motor volta a `formatters.js`. A função `greet` também já foi criada durante a vinculação. Outra vez, não há mais nada a avaliar.
- Por fim, o motor volta a `main.js`. A outra dependência, `config.js`, já foi avaliada, então não roda de novo. O motor chama `greet("Josh", config.locale)`, que chama `log` e imprime a data e a hora seguidas de `Hello, Josh!`.

Se você mover as declarações `import` para depois da chamada a `greet()` e mantiver a ordem relativa das importações, a sequência descrita será a mesma. As dependências são avaliadas antes que o corpo do módulo importador comece a rodar, independentemente da posição dos imports entre as outras instruções.

Se a avaliação lançar um erro que ninguém capture, ele se propaga pelos módulos dependentes em avaliação, e a promise de avaliação do módulo de entrada é rejeitada. Os efeitos do código que já rodou permanecem. O erro fica registrado para impedir que tentativas posteriores de avaliação executem o módulo que falhou outra vez.

Com `await` no nível superior, um módulo pode suspender a execução e fazer os módulos que dependem dele esperarem, enquanto outros ramos do grafo continuam avançando. Vamos tratar disso na seção sobre [avaliação assíncrona](#top-level_await_and_asynchronous_evaluation).

<a name="errors_during_the_module_pipeline"></a>
## Erros nas etapas de processamento dos módulos

Qualquer etapa do processamento de módulos pode falhar, seja o carregamento, a vinculação ou a avaliação. Um erro pode deixar o grafo parcialmente processado.

<a name="errors_from_loading"></a>
### Erros de carregamento

Uma solicitação de módulo pode falhar durante o carregamento pelos motivos a seguir. Como o ambiente hospedeiro cuida dessa etapa, muitas causas dependem dele.

- Não foi possível resolver o especificador. Ele pode ser, por exemplo, uma URL inválida.
- A solicitação contém atributos de importação inválidos.
- A requisição devolveu um status de erro ou houve um erro no sistema de arquivos.
- A análise sintática do código-fonte falhou.

Se uma solicitação de módulo falhar, o carregamento desse grafo para imediatamente. As solicitações ainda não processadas ficam de fora. As que já estão em andamento podem terminar normalmente e ser aproveitadas depois.

Por exemplo, vamos adicionar uma importação a `config.js` no grafo anterior.

```js
// -- config.js --
import "./non-existent.js";

export default {
  locale: "en-US",
  defaultLocale: "en-US",
};
```

<!-- fala: Antes de exportar as configurações, o arquivo agora importa um módulo chamado non-existent ponto JS. Esse arquivo não existe. -->

1. `main.js` começa a carregar `formatters.js` e `config.js`.
2. `config.js` termina de carregar primeiro.
3. A solicitação de `non-existent.js` feita por ele falha enquanto `formatters.js` ainda está carregando. No Node.js, a resolução lança `ERR_MODULE_NOT_FOUND`.
4. A solicitação de `formatters.js` ainda pode terminar, mas o carregamento desse grafo já não percorre as dependências dele. Por isso, esse percurso nunca chega a solicitar `logger.js`.

Esse cenário pressupõe um carregamento novo, sem pré-carregamento e sem outro ponto de entrada solicitando esses módulos. Se `formatters.js` tivesse terminado antes, `logger.js` talvez já estivesse carregando também. Nenhum módulo desse exemplo chega a ser vinculado ou avaliado.

![O carregamento para após a falha de non-existent.js. main.js e config.js já foram obtidos e analisados, formatters.js ainda está carregando e logger.js ainda não foi descoberto nem solicitado.](./biblioteca/javascript/module-loading-error.png)

A possibilidade de tentar de novo depende do ambiente e do tipo de falha. Para o comportamento específico dos navegadores, consulte [Cache de módulos na web](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web#module_caching). No caso de [`fetch()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch), diferentemente do carregamento de módulos, um status HTTP de erro na resposta, por si só, não provoca a rejeição da promise.

A vinculação só começa quando _todos_ os módulos do grafo terminam de carregar. Um grafo que ficou parcialmente carregado por causa de erros nunca passa pela vinculação.

<a name="errors_from_linking"></a>
### Erros de vinculação

Uma importação pode falhar durante a vinculação pelas razões a seguir.

- A importação aponta para um binding que o módulo de destino não exporta.
- A importação aponta para um binding reexportado em ciclo e que nunca chega a ser definido. É o que acontece se `a.js` tiver `export { x } from "./b.js"` e `b.js` tiver `export { x } from "./a.js"`.
- A importação aponta para um binding ambíguo entre duas declarações `export * from`.

Voltemos ao grafo original, sem o erro de carregamento. Suponha que acrescentemos `missing` à lista de nomes que `formatters.js` importa de `logger.js`.

```js
// -- formatters.js --
import config from "./config.js";
import { log, missing } from "./logger.js";

// The rest of the module is unchanged.
```

<!-- fala: A configuração continua vindo de config. Do arquivo logger, pedimos log e também um nome chamado missing. O restante do módulo continua igual. -->

1. Os quatro módulos terminam de carregar e são marcados como ainda não vinculados.
2. A vinculação começa em `main.js`, passa por `formatters.js` e visita as dependências dele.
3. `config.js` e `logger.js` são vinculados com sucesso.
4. Ao preparar o ambiente de `formatters.js`, o motor cria as importações de `config` e `log`, mas não consegue resolver `missing`, pois `logger.js` não exporta esse nome. O motor lança um [`SyntaxError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SyntaxError).
5. `formatters.js` e `main.js`, que ainda estavam em vinculação, voltam ao estado de não vinculados. `config.js` e `logger.js` continuam vinculados. Nenhum corpo de módulo é avaliado.

![Todos os módulos carregaram. config.js e logger.js estão vinculados. A importação de missing falha em formatters.js, que volta com main.js ao estado de não vinculado.](./biblioteca/javascript/module-linking-error.png)

Observe que a vinculação é síncrona e não tem efeitos colaterais. O ambiente pode fazê-la depois do carregamento e antes da avaliação e até tentar novamente em caso de falha, embora o mesmo grafo de módulos JavaScript vá apresentar o mesmo erro de vinculação. Se a vinculação falhar, aquela importação não inicia a avaliação. Dependências compartilhadas já podem ter sido avaliadas por meio de outro ponto de entrada.

<a name="errors_from_evaluation"></a>
### Erros de avaliação

Os erros de avaliação são os erros comuns que surgem ao executar JavaScript. Podem vir de instruções `throw`, chamadas inválidas de funções, acesso a variáveis ainda não inicializadas, entre outros motivos. Se a avaliação de um módulo lançar uma exceção, o grafo também pode ficar parcialmente avaliado.

Voltemos ao grafo original, sem os erros de carregamento ou vinculação. Desta vez, vamos adicionar um `throw` no nível superior de `config.js`.

```js
// -- config.js --
export default {
  locale: "en-US",
  defaultLocale: "en-US",
};

throw new Error("Configuration unavailable");
```

<!-- fala: O módulo cria o objeto de configuração e depois lança explicitamente um erro com a mensagem de que a configuração está indisponível. -->

Também acrescentamos uma dependência antes das importações já presentes em `main.js`, só para mostrar um caso em que um módulo termina de ser avaliado com sucesso.

1. Os cinco módulos terminam de carregar e são vinculados com sucesso.
2. A avaliação começa por `main.js` e visita sua primeira dependência, `extra.js`, que termina a avaliação com sucesso.
3. O percurso chega a `formatters.js` e depois à primeira dependência dele, `config.js`. Esse módulo cria o objeto de configuração e chega à instrução `throw`.
4. O erro passa por `formatters.js` e chega a `main.js`. O corpo de nenhum dos dois começa a rodar. Por isso, a chamada `greet("Josh", config.locale)` nunca acontece.
5. `config.js`, `formatters.js` e `main.js` são marcados como avaliados, com o erro registrado. `extra.js` continua avaliado com sucesso. O percurso nunca chega a `logger.js`, que continua vinculado, mas sem avaliação.

![extra.js termina com sucesso. config.js lança um erro. config.js, formatters.js e main.js ficam avaliados com erro, enquanto logger.js permanece vinculado e ainda não avaliado.](./biblioteca/javascript/module-evaluation-error.png)

O estado _avaliado_ indica que a tentativa de avaliação terminou. Ele não garante que o corpo do módulo tenha rodado com sucesso, nem sequer que tenha começado a rodar. Como a avaliação tem efeitos colaterais, o motor garante uma única avaliação por módulo, mesmo em caso de erro, inclusive quando uma dependência falha. Importações posteriores que reutilizam o módulo expõem o mesmo objeto de namespace em caso de sucesso ou propagam o erro registrado em caso de falha. O objeto de namespace continua expondo bindings que acompanham os valores atuais. Um ambiente novo, como outra página ou outro worker, pode carregar e avaliar o código-fonte de novo. Os efeitos do código executado antes do erro permanecem.

<a name="cyclic_imports"></a>
## Importações cíclicas

A busca em profundidade, ou DFS, percorre o grafo de dependências duas vezes, uma para a vinculação e outra para a avaliação. Já o carregamento pode percorrer ramos de forma concorrente e em ordem não determinística. Para ele, os ciclos não trazem mais dificuldades do que as dependências compartilhadas comuns. A busca em profundidade funciona bem em grafos de dependências sem ciclos, como o do exemplo anterior. Mesmo quando dois módulos importam o mesmo módulo, não há grande complicação. Sempre existe um “fim” bem definido, como `config.js` e `logger.js`, a partir do qual podemos fazer o caminho de volta. Basta tomar cuidado para não vincular ou avaliar o mesmo módulo duas vezes.

Muitas vezes, porém, os ciclos são inevitáveis. Uma importação cíclica acontece quando o módulo `a` importa o módulo `b` e `b` depende direta ou indiretamente de `a`. Veja o ciclo mais simples possível entre dois módulos.

```js
// -- a.js --
import { b } from "./b.js";

export const a = 2;
```

<!-- fala: O arquivo a importa b do outro arquivo e exporta a constante a com o valor dois. -->

```js
// -- b.js --
import { a } from "./a.js";

export const b = 1;
```

<!-- fala: O arquivo b faz o caminho de volta. Importa a do primeiro arquivo e exporta b com o valor um. Formamos um ciclo. -->

![Ciclo de dependências em que a.js importa b.js e b.js importa a.js.](./biblioteca/javascript/module-cycle.png)

Se nenhum erro for lançado, nem mesmo por acesso a importações ainda não inicializadas, assunto que vamos ver em instantes, a versão mais simples da DFS ainda funciona. Tome como exemplo a vinculação.

- O motor visita `a.js` e o marca como “em vinculação”. Antes de preparar o ambiente desse módulo, precisa visitar as dependências dele.
- O motor visita `b.js` e o marca como “em vinculação”. Antes de preparar o ambiente desse módulo, também precisa visitar as dependências dele.
- O motor volta a `a.js` e vê que ele já está em vinculação. Não há outra dependência a seguir por esse caminho.
- O motor vincula `b.js`, fazendo `a` apontar para `export const a` em `a.js`.
- O motor vincula `a.js`, conectando `b` da mesma forma.
- Nenhum módulo anterior está esperando pela vinculação de `a.js` e `b.js`. O processamento do grafo inteiro termina.

Para a vinculação, a definição não precisa vir de um módulo já vinculado. Basta que seja possível seguir cada importação até uma definição concreta, sem ficar preso em uma reexportação cíclica. Um exemplo de reexportação cíclica seria `a.js` com `export { x } from "./b.js"` e `b.js` com `export { x } from "./a.js"`.

Na avaliação ocorre algo parecido. `b.js` é avaliado primeiro porque é uma dependência de `a.js`. Ele também depende de `a.js`, mas esse módulo já está marcado como “em avaliação”. Por isso, o motor não volta a `a.js` nesse ponto. O módulo `b.js` avalia a inicialização de `const b`. Finalmente, o módulo `a.js` é avaliado e inicializa `a = 2`.

O exemplo mostra que nem toda importação cíclica falha. O valor da variável importada só é lido quando ela é de fato usada. É isso que permite os [live bindings](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import#imported_values_can_only_be_modified_by_the_exporter), vínculos que acompanham o valor atual. Só haverá um [`ReferenceError`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Cant_access_lexical_declaration_before_init) se a variável ainda estiver sem inicialização nesse momento. Portanto, você pode usar os valores de `a` e `b` sem erros se garantir que a inicialização aconteça antes da leitura.

```js
// -- a.js --
import { b } from "./b.js";

setTimeout(() => {
  console.log(b); // 1
}, 10);

export const a = 2;
```

<!-- fala: No arquivo a, agendamos a leitura de b para dez milissegundos depois. Antes da leitura, exportamos a com o valor dois. -->

```js
// -- b.js --
import { a } from "./a.js";

setTimeout(() => {
  console.log(a); // 2
}, 10);

export const b = 1;
```

<!-- fala: No arquivo b, também usamos um temporizador de dez milissegundos para ler a e exportamos b com o valor um. Assim, quando os callbacks rodam, as duas constantes já existem. -->

Aqui, tanto `a` quanto `b` são usadas de forma assíncrona. Durante a avaliação de cada módulo, nem `b` nem `a` chega a ser lida. O restante do código roda normalmente, e as duas declarações `export` produzem os valores de `a` e `b`. Depois da espera dos temporizadores, os dois valores estão disponíveis e as duas instruções `console.log` também rodam normalmente.

Se mudarmos o código para usar `a` de forma síncrona, a avaliação do módulo falha.

```js
// -- a.js (entry module) --
import { b } from "./b.js";

export const a = 2;
```

<!-- fala: O ponto de entrada volta a importar b e a declarar a com o valor dois. Para chegar a essa declaração, o motor ainda precisa avaliar a dependência b. -->

```js
// -- b.js --
import { a } from "./a.js";

console.log(a); // ReferenceError: Cannot access 'a' before initialization
export const b = 1;
```

<!-- fala: No arquivo b, o console tenta ler a imediatamente. A inicialização de a ainda não aconteceu, por isso temos um ReferenceError antes de chegar à exportação de b. -->

Isso acontece porque, para avaliar `a.js`, o JavaScript precisa avaliar primeiro sua dependência `b.js`. Só que `b.js` usa `a`, que ainda não está disponível.

Por outro lado, se usarmos `b` de forma síncrona e `a` de forma assíncrona, a avaliação termina com sucesso.

```js
// -- a.js (entry module) --
import { b } from "./b.js";

console.log(b); // 1
export const a = 2;
```

<!-- fala: No módulo de entrada, lemos b assim que o corpo começa a rodar. O console mostra um. Na linha seguinte, inicializamos a com dois. -->

```js
// -- b.js --
import { a } from "./a.js";

setTimeout(() => {
  console.log(a); // 2
}, 10);
export const b = 1;
```

<!-- fala: O arquivo b, avaliado primeiro, adia a leitura de a por dez milissegundos e já inicializa b com um. Na hora em que o temporizador roda, a também está pronta e o console mostra dois. -->

Isso acontece porque a avaliação de `b.js` termina normalmente. Assim, o valor de `b` já está disponível quando `a.js` é avaliado.

Declarações de função resistem muito melhor a ciclos, pois são inicializadas durante a [vinculação](#linking_modules), antes de qualquer corpo de módulo rodar. Assim como o [hoisting](https://developer.mozilla.org/en-US/docs/Glossary/Hoisting) permite que duas funções chamem uma à outra independentemente da ordem de declaração, a inicialização durante a vinculação permite que isso aconteça entre módulos diferentes.

```js
// -- a.js (entry module) --
import { isEven } from "./b.js";

export function isOdd(n) {
  return n !== 0 && isEven(n - 1);
}
```

<!-- fala: A função isOdd verifica se um número é ímpar. Se for zero, a resposta é não. Para os demais inteiros positivos, ela pergunta à função do outro módulo se o número anterior é par. -->

```js
// -- b.js --
import { isOdd } from "./a.js";

console.log(isEven(5)); // false

export function isEven(n) {
  return n === 0 || isOdd(n - 1);
}
```

<!-- fala: A função isEven reconhece zero como par e, nos outros casos do exemplo, pergunta se o número anterior é ímpar. Chamamos isEven com cinco. As duas funções se alternam até chegar a zero, e o resultado é falso. -->

Mesmo sem uma espera assíncrona, o binding `isOdd` de `a.js` já foi inicializado com o objeto da função durante a vinculação, antes da execução do corpo de `a.js`. Esses módulos só exportam declarações de função, e as funções não leem nenhum estado inicializado durante a avaliação dos módulos. Por isso, podem chamar uma à outra com segurança. Ler um binding de `let`, `const` ou `class` ainda não inicializado continuaria lançando um erro, mesmo que esse binding fosse privado do módulo de uma função exportada.

<a name="errors_with_cyclic_imports"></a>
### Erros em importações cíclicas

O problema fica mais complicado quando há um erro de vinculação ou avaliação. Imagine que acrescentemos `throw new Error("Evaluation failed");` depois de `export const a = 2;` no ciclo de dois módulos que acabamos de ver. Uma implementação ingênua do percurso marcaria `b.js` como avaliado com sucesso antes de executar `a.js`, que lançaria um erro em seguida.

![Um percurso ingênuo marca b.js como avaliado antes do erro em a.js. Um ponto de interrogação em um círculo vermelho questiona o sucesso de b.js.](./biblioteca/javascript/module-cycle-error.png)

Nesse caso, se `a.js` falhar na vinculação ou avaliação, não queremos marcar `b.js` como bem-sucedido, ainda que ele já tenha concluído suas próprias etapas. Afinal, `b.js` depende de `a.js`, e seu sucesso também depende do sucesso de `a.js`. Por isso, em um ciclo, precisamos marcar os módulos em conjunto, seja no sucesso ou na falha.

O termo técnico para o conjunto que procuramos é _componente fortemente conexa_, ou SCC, de _strongly connected component_. Uma SCC é um grupo maximal de módulos em que é possível sair de qualquer módulo e chegar a qualquer outro. “Maximal” significa que não dá para acrescentar mais nenhum módulo e ainda manter essa propriedade. Uma SCC pode ser um único ciclo ou a união de ciclos que compartilham vértices, desde que o grupo seja maximal.

![Dois ciclos compartilham b.js e c.js e formam uma única componente fortemente conexa. Um percorre a.js → b.js → c.js → d.js → a.js. O outro percorre e.js → b.js → c.js → f.js → e.js.](./biblioteca/javascript/module-connected-cycles.png)

Na teoria dos grafos, qualquer grafo direcionado pode ser visto como um grafo sem ciclos de componentes fortemente conexas. Ao tratar cada SCC como um nó, obtemos o chamado “grafo de condensação”. Se processarmos cada componente como um nó, marcando o sucesso ou a falha de todos os seus módulos em conjunto, ficaremos com um grafo sem ciclos, que já vimos ser simples de processar.

Na prática, no caso anterior, quando `b.js` termina de executar o próprio corpo, ainda não recebe a marca de avaliado. Ele espera `a.js` terminar.

![b.js continua em avaliação depois que seu corpo termina. Quando a.js lança um erro, os dois módulos ficam marcados como avaliados com o erro registrado.](./biblioteca/javascript/module-cycle-error-correct.png)

<a name="avoiding_cyclic_imports"></a>
### Como evitar importações cíclicas

Em geral, evite importações cíclicas no projeto, pois elas deixam o código mais sujeito a erros. Algumas técnicas comuns para eliminar ciclos são as seguintes.

- Unir os dois módulos em um só.
- Mover o código compartilhado para um terceiro módulo.
- Transferir parte do código de um módulo para o outro.

Importações cíclicas também podem surgir quando bibliotecas dependem umas das outras. Esse caso é mais difícil de resolver.

<a name="top-level_await_and_asynchronous_evaluation"></a>
## Await no nível superior e avaliação assíncrona

Os módulos podem usar [`await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await#top-level_await) no nível superior, fora de qualquer função. Com isso, um módulo pode terminar uma inicialização assíncrona antes que os módulos que dependem dele rodem. Até agora, a [avaliação](#evaluating_modules) era síncrona. Precisamos permitir que ela também seja assíncrona, com várias consequências para a ordem dos efeitos colaterais e o tratamento dos erros.

Por exemplo, vamos mudar `config.js` para buscar a configuração em um servidor que devolve o mesmo objeto do exemplo original.

```js
// -- config.js --
const response = await fetch("https://example.com/config.json");
if (!response.ok) {
  throw new Error(`Failed to fetch configuration: ${response.status}`);
}
export default await response.json();
```

<!-- fala: O primeiro await espera pela resposta da requisição ao arquivo de configuração. Se o status indicar falha, o módulo lança um erro com esse código. Se der certo, outro await espera a leitura do JSON e o módulo exporta o resultado como padrão. -->

Os outros módulos podem continuar como estão. O sistema de módulos espera automaticamente que `config.js` termine antes de executar o corpo dos módulos que dependem dele e dos que dependem desses módulos, como `main.js`.

Antes, um módulo podia estar avaliado, ainda não avaliado ou dentro de uma componente fortemente conexa à espera da avaliação dos outros módulos. Agora ele também pode estar _em andamento_. Esse estado se aplica tanto a módulos em plena execução assíncrona quanto a módulos que estão esperando dependências assíncronas. Portanto, um módulo pode estar nesse estado mesmo sem ter nenhuma expressão `await`.

O motor continua percorrendo as dependências em profundidade, na ordem em que as solicitações aparecem no código-fonte. Mas ele já não precisa terminar a execução de um ramo inteiro para visitar outro. Em um grafo sem ciclos, funciona assim.

- O motor visita as dependências do módulo como antes. Se uma delas ainda estiver em andamento, registra que o módulo precisa esperar por ela e continua visitando as outras dependências.
- Depois de visitar todas as dependências, se nenhuma estiver em andamento, o motor inicia a execução do corpo do módulo. Um módulo com `await` no nível superior roda até chegar a um `await`. Nesse momento, a execução é suspensa até que a operação aguardada se conclua. O módulo permanece em andamento até o corpo inteiro terminar, inclusive as outras expressões `await` que houver.
- Um módulo com dependências ainda em andamento também fica em andamento, à espera. Nenhuma parte do corpo dele roda, nem mesmo o código anterior ao primeiro `await`. Isso também vale para módulos que não têm seu próprio `await` no nível superior.
- Quando um módulo termina com sucesso, o motor verifica quais dos módulos importadores que esperavam por ele já podem rodar. Um importador só começa depois que todas as dependências pelas quais esperava terminam com sucesso. Se vários módulos ficarem prontos ao mesmo tempo, o motor usa a ordem de avaliação estabelecida na busca em profundidade para decidir qual iniciar primeiro.

> **Observação.** Quando vários módulos assíncronos estão em execução ao mesmo tempo, por exemplo, se `logger.js` também tiver um `await` no nível superior, o comportamento equivale ao de executar duas funções assíncronas de forma concorrente. Cada `await` cede a vez da tarefa atual e permite que o outro módulo retome a execução. Veja [Efeitos de `await` no fluxo de controle](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await#control_flow_effects_of_await).

No exemplo, o motor chega a `config.js` passando por `main.js` e `formatters.js`. Inicia a requisição e suspende `config.js` no primeiro `await`. Em seguida, visita e avalia `logger.js`, que não depende da configuração. `formatters.js` precisa esperar por `config.js`, e `main.js` precisa esperar tanto por `formatters.js` quanto por `config.js`. Depois que o corpo da resposta é interpretado e `config.js` termina, roda `formatters.js` e, em seguida, `main.js`, que chama `greet()`.

![Enquanto config.js espera a requisição, config.js, formatters.js e main.js aparecem em âmbar, ainda em andamento. logger.js aparece em verde, já avaliado com sucesso.](./biblioteca/javascript/module-async-evaluation.png)

<a name="tainting_effects_of_top-level_await"></a>
### Como o efeito do await no nível superior se propaga

O `await` no nível superior afeta mais do que o módulo que o contém. A avaliação de todo módulo que o importa, direta ou indiretamente, também passa a ser assíncrona. No grafo a seguir, só `Config` e `Database` têm `await` no nível superior. Mesmo assim, `Auth`, `Reports`, `Documents`, `Router`, `Dashboard`, `Editor` e `App` dependem da conclusão assíncrona deles. Os outros ramos ainda podem ser avaliados de forma síncrona.

![Grafo da aplicação. Config e Database, em verde-azulado escuro, têm await no nível superior. Seus importadores diretos ou indiretos Auth, Reports, Documents, Router, Dashboard, Editor e App aparecem em tom claro. Help, Routes, Charts, Toolbar, Markdown, Tokens, Format, Icons, Parse e Codec estão em cinza e têm subgrafos de dependências síncronas.](./biblioteca/javascript/module-async-propagation.png)

Isso importa quando uma API exige que a avaliação termine de forma síncrona. No Node.js, [`require()` só consegue carregar um módulo ES](https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require) se o grafo inteiro de dependências dele for síncrono. Um módulo com `await` no nível superior transmite essa característica assíncrona a todos os que ficam acima dele, ou seja, a todos que o importam. Por isso, eles não podem ser importados de forma síncrona com `require()`. No grafo anterior, `require()` consegue carregar `Help`, mas não `Router`, mesmo que o próprio `Router` não contenha `await`.

Outro exemplo é a declaração [`import defer`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import/defer#top-level_await), tratada em [Controle das fases de importação](#controlling_import_phases). Nesse caso, o acesso a uma propriedade do objeto de namespace dispara a avaliação adiada. Como o acesso precisa terminar de forma síncrona, não dá para adiar toda a avaliação de um subgrafo assíncrono. Mesmo assim, o mecanismo não abandona o adiamento nem lança um erro como `require()`. Ele antecipa apenas a avaliação das partes que impedem o grafo de ser síncrono, ou seja, os módulos com `await` no nível superior e todas as dependências deles. Por exemplo, se outro módulo usar `import defer` para importar `App` no grafo anterior, `Config` e `Database` serão avaliados com suas dependências `Parse` e `Codec` antes de o corpo desse importador rodar. Já os corpos de `App` e de suas outras dependências podem esperar. Na prática, no lugar das dependências assíncronas, o grafo passa a ter resultados disponíveis de forma síncrona. Com isso, a característica assíncrona deixa de se propagar e a avaliação adiada pode prosseguir de forma síncrona mais tarde.

Acrescentar `await` no nível superior de um módulo existente pode quebrar o código que o importa, mesmo que as exportações continuem iguais. A mudança atrasa a execução do corpo inteiro dos importadores, inclusive das instruções escritas antes das declarações `import`. Enquanto isso, módulos independentes podem continuar rodando. A ordem de execução dos módulos que ficam no mesmo nível do grafo pode mudar.

Por exemplo, estes módulos contam com a ordem de importação de dois módulos do mesmo nível para inicializar uma variável global antes de fazer a leitura.

```js
// -- entry.js --
import "./setup.js";
import "./display.js";
```

<!-- fala: O ponto de entrada importa setup primeiro e display logo depois. A intenção é fazer a configuração antes de mostrar o valor. -->

```js
// -- setup.js --
import { locale } from "./settings.js";

globalThis.appLocale = locale;
```

<!-- fala: O arquivo setup importa a preferência de idioma do arquivo settings e a grava na variável global appLocale. -->

```js
// -- settings.js --
export const locale = "en-US";
```

<!-- fala: O arquivo settings exporta diretamente a string que identifica o inglês dos Estados Unidos. -->

```js
// -- display.js --
console.log(globalThis.appLocale); // "en-US"
```

<!-- fala: Ao ler a variável global, display mostra o código de idioma esperado, inglês dos Estados Unidos. -->

Imagine agora que `settings.js` passe a usar `await` no nível superior.

```js
// -- settings.js --
export const locale = await Promise.resolve("en-US");
```

<!-- fala: O valor final continua sendo o mesmo código de idioma, mas agora usamos await em uma promise já resolvida. Ainda assim, a avaliação passa a ser assíncrona. -->

Agora `setup.js` espera `settings.js` terminar antes de atribuir um valor a `globalThis.appLocale`. Enquanto isso, `display.js` roda e imprime `undefined`, se `appLocale` ainda não estiver definida. A ordem das importações em `entry.js` não obriga `display.js` a esperar que `setup.js` termine.

Para garantir a ordem necessária, faça `display.js` depender explicitamente de `setup.js`. Isso é seguro porque cada módulo é avaliado uma única vez por aplicação.

```js
// -- display.js --
import "./setup.js";

console.log(globalThis.appLocale); // "en-US"
```

<!-- fala: Incluímos uma importação de setup dentro de display. Assim, a leitura da variável global só acontece depois de a configuração terminar. Voltamos a ver o código de idioma esperado. -->

O mesmo problema pode ocorrer se `setup.js` e `display.js` forem pontos de entrada de elementos `<script type="module">` separados, nessa ordem. A importação explícita garante que `display.js` espere pela configuração também nesse caso.

<a name="handling_cycles_with_top-level_await"></a>
### Como lidar com ciclos quando há await no nível superior

Para entender os ciclos, precisamos distinguir o grafo de dependências estáticas das dependências que a avaliação de fato espera. Veja o [exemplo assíncrono da especificação](https://tc39.es/ecma262/multipage/ecmascript-language-scripts-and-modules.html#sec-example-cyclic-module-record-graphs), em que `a.js` é o ponto de entrada e os cinco módulos têm `await` no nível superior.

![Grafo assíncrono em que a.js importa b.js e c.js, b.js importa d.js, c.js importa d.js e e.js, e d.js importa a.js. Todos os módulos têm await no nível superior.](./biblioteca/javascript/module-async-cycle.png)

Os módulos `a.js`, `b.js`, `c.js` e `d.js` formam uma componente fortemente conexa. O motor visita primeiro `a.js`, `b.js` e `d.js`. Ao encontrar a importação de `a.js` por `d.js`, ele interrompe a volta pelo ciclo como antes. Nesse ponto, ainda não há um registro de que `a.js` espera por uma conclusão assíncrona. Por isso, essa aresta não faz `d.js` esperar por `a.js`. A execução de `d.js` começa. Em seguida, o motor visita o outro ramo por `c.js`, encontra `d.js` ainda pendente e inicia `e.js`.

Suponha que as operações assíncronas terminem na ordem a seguir.

- `e.js` termina. Como `c.js` ainda espera por `d.js`, nenhum outro módulo começa por enquanto.
- `d.js` termina. Agora `b.js` e `c.js` estão prontos. Pela ordem de avaliação do percurso, `b.js` começa primeiro, mas assim que ele é suspenso em um `await`, `c.js` também pode começar.
- `c.js` termina. `a.js` ainda espera por `b.js`.
- `b.js` termina. Agora `a.js` pode começar a executar seu corpo.
- `a.js` termina. A promise de avaliação do ponto de entrada se conclui com sucesso.

Nos ciclos síncronos que vimos antes, os módulos da componente passavam juntos ao estado _avaliado_. Em uma componente assíncrona, cada um pode terminar em um momento diferente. Para preservar o resultado do conjunto, o motor associa os módulos a uma _raiz do ciclo_. É o primeiro módulo visitado nessa componente, `a.js` no nosso caso. As importações que chegam à componente depois do percurso inicial usam essa raiz para esperar a conclusão do conjunto e verificar se houve erro de avaliação. O fato de o corpo de um módulo terminar com sucesso, por si só, não garante que seja possível importar a componente inteira com sucesso.

Por exemplo, suponha que `c.js` falhe enquanto `b.js` ainda espera. O erro se propaga a `a.js`, cujo corpo nunca começa a rodar, e a promise de avaliação do ponto de entrada é rejeitada. `b.js` continua em execução. Mesmo assim, uma importação dinâmica posterior de `b.js` será rejeitada com o erro registrado na raiz do ciclo, `a.js`. O sucesso da execução de `b.js` não apaga a falha da componente.

![Depois da falha de c.js, a.js e c.js estão avaliados com erro. A avaliação de b.js continua em andamento. d.js e e.js terminaram com sucesso.](./biblioteca/javascript/module-async-cycle-error.png)

<a name="deadlocks"></a>
### Deadlocks

Módulos com `await` no nível superior podem entrar em um _deadlock_, situação em que cada operação espera pela outra e nenhuma consegue avançar.

```js
// -- a.js --
import { resolve } from "./b.js";

resolve();
```

<!-- fala: O arquivo a importa a função resolve de b e pretende chamá-la assim que seu corpo começar a rodar. -->

```js
// -- b.js --
const { promise, resolve } = Promise.withResolvers();
export { resolve };
await promise;
```

<!-- fala: O arquivo b cria uma promise e a função que pode resolvê-la. Ele exporta a função e depois espera pela promise. Quem deveria chamar resolve? Justamente o arquivo a, que ainda não pôde começar. -->

Se a avaliação começar por `a.js`, o módulo espera `b.js` terminar antes de executar o próprio corpo. Mas `b.js` espera uma promise que só a chamada a `resolve()` em `a.js` pode concluir com sucesso. Nenhuma das duas avaliações consegue terminar. O algoritmo de módulos não rejeita as promises automaticamente para desfazer esse deadlock.

O exemplo pode parecer artificial. Um caso mais próximo do dia a dia é esperar pela importação dinâmica de um módulo que depende do módulo atual.

```js
// -- a.js --
await import("./b.js");
```

<!-- fala: O arquivo a usa await para esperar a importação dinâmica de b antes de concluir sua própria avaliação. -->

```js
// -- b.js --
import "./a.js";
```

<!-- fala: Por sua vez, o arquivo b tem uma importação estática de a. Para executar seu corpo, ele espera que a termine. -->

Também nesse caso, `b.js` espera pela conclusão da importação dinâmica em `a.js`, mas a importação dinâmica só pode terminar quando `b.js` acabar de rodar.

<a name="dynamic_imports"></a>
## Importações dinâmicas

Até aqui, trabalhamos principalmente com `import` estático a partir do ponto de entrada da aplicação inteira, como a linha de comando com `node` ou o arquivo HTML. Nesse caso, o carregamento e a vinculação acontecem antes que qualquer código do usuário rode. Já uma [importação dinâmica](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import), `import()`, começa quando a execução do código chega à expressão. O módulo solicitado passa a ser o ponto de entrada dessa importação. Isso permite _ampliar_ o grafo dinamicamente quando o grafo inicial já está funcionando ou, com `await` no nível superior, até mesmo _enquanto_ o grafo inicial está em avaliação.

Por exemplo, podemos mudar o `main.js` original para escutar os dados de [`process.stdin`](https://nodejs.org/api/process.html#processstdin) no Node.js e importar `formatters.js` somente quando a pessoa digitar `Hi` e pressionar Enter.

```js
// -- main.js --
import config from "./config.js";

process.stdin.on("data", async (data) => {
  if (data.toString().trim() !== "Hi") return;
  const { greet } = await import("./formatters.js");
  greet("Josh", config.locale);
});
```

<!-- fala: O programa importa a configuração na inicialização e registra um ouvinte para os dados da entrada padrão. Ele remove os espaços das pontas do texto recebido. Se a mensagem for Hi, importa o módulo de formatação, espera pela função greet e a chama para saudar Josh. -->

De início, o carregamento de `main.js` descobre `config.js`. O registro do ouvinte conclui a avaliação de `main.js` sem carregar `formatters.js`. Quando o ouvinte recebe `Hi`, um novo carregamento começa por `formatters.js` e descobre as importações de `config.js` e `logger.js`. Nesse caso, `config.js` já está disponível e é reutilizado. Já `logger.js` também precisa ser carregado, supondo que ninguém mais o tenha solicitado. Assim, o novo ramo se une ao grafo existente em `config.js` e reutiliza o mesmo módulo.

![Uma seta dupla mostra a importação dinâmica de formatters.js por main.js. Setas simples mostram as dependências estáticas. Os novos módulos formatters.js e logger.js estão em verde-azulado. main.js e config.js já existiam e estão em cinza-claro. formatters.js importa o mesmo config.js usado por main.js.](./biblioteca/javascript/module-dynamic-import.png)

Ao ampliar o grafo, o novo percurso pode encontrar módulos existentes em qualquer estado. Esse estado é preservado. Módulos em carregamento continuam carregando. Os já carregados não são buscados de novo, os já vinculados não passam por nova vinculação e os já avaliados nunca são reavaliados, mesmo que a avaliação anterior tenha lançado um erro. No exemplo, `config.js` já foi avaliado. Portanto, só `logger.js` e `formatters.js` precisam rodar. O próprio módulo solicitado pela importação dinâmica também pode já existir no grafo e ser reutilizado.

A importação dinâmica é assíncrona porque o carregamento pode precisar buscar novos módulos e a avaliação pode precisar esperar por um `await` no nível superior. A promise de `import()` se resolve quando a avaliação do módulo solicitado termina com sucesso.

O novo percurso pode até chegar ao módulo que chamou `import()`, como `main.js`. Como as importações dinâmicas só definem pontos de entrada, sem formar arestas de dependência estática, isso não cria um ciclo no grafo estático. Porém, se o módulo que fez a chamada usar `await` no nível superior para esperar pela importação, nenhum dos dois conseguirá terminar, como vimos no [exemplo de deadlock](#deadlocks).

<a name="module_caching"></a>
## Cache de módulos

O _cache de módulos_ permite reutilizar a identidade e o estado de um módulo. Solicitações bem-sucedidas feitas pelo mesmo importador com o mesmo especificador e os mesmos atributos de importação precisam apontar para o mesmo módulo. Solicitações diferentes também podem apontar para o mesmo módulo, por exemplo, quando dois módulos importam uma dependência em comum. O ambiente hospedeiro determina como cada solicitação corresponde à identidade de um módulo. Para as regras específicas dos navegadores, consulte [Cache de módulos na web](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web#module_caching).

Isso significa que os importadores compartilham os bindings do módulo, inclusive as mudanças feitas depois da avaliação. Por exemplo, o módulo `counter.js` a seguir mantém uma contagem.

```js
export let count = 0;

export function increment() {
  count++;
}
```

<!-- fala: O módulo exporta count, uma variável que começa em zero, e a função increment, que aumenta essa variável em uma unidade a cada chamada. -->

Outro módulo pode acessar o mesmo contador tanto por uma importação estática quanto por uma dinâmica. O objeto de namespace também é compartilhado.

```js
import * as counter from "./counter.js";

counter.increment();

const sameCounter = await import("./counter.js");
console.log(sameCounter === counter); // true
console.log(sameCounter.count); // 1

sameCounter.increment();
console.log(counter.count); // 2
```

<!-- fala: Importamos o contador de forma estática e incrementamos uma vez. Ao importar o mesmo arquivo dinamicamente, a comparação confirma que o objeto é o mesmo e a contagem já vale um. Incrementamos pelo segundo nome e, pelo primeiro, lemos dois. -->

O JavaScript não oferece uma API padrão para limpar o cache de módulos. Se cada parte do programa precisar de um estado independente, o módulo pode exportar uma função que crie esse estado.

```js
export function createCounter() {
  let count = 0;
  return {
    increment() {
      return ++count;
    },
  };
}
```

<!-- fala: A função createCounter cria uma variável local iniciada em zero e devolve um objeto com o método increment. Cada chamada a createCounter dá origem a um contador independente. O método aumenta e devolve a contagem daquele contador. -->

Outra possibilidade é acrescentar uma string de consulta ou um fragmento de sua escolha ao especificador em forma de URL. Veja [`import()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import#module_namespace_object).

<a name="controlling_import_phases"></a>
## Controle das fases de importação

As declarações `import` comuns disparam o [processo inteiro de carregamento, vinculação e avaliação](#from_module_source_to_execution). Com os _modificadores de fase de importação_, quem importa o módulo pode pausar o processo em determinada etapa. As fases seguintes podem ser disparadas mais tarde, durante a execução, só quando houver necessidade.

Com [`import source`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import/source), o processo para no meio do _carregamento_. O próprio módulo solicitado é obtido e analisado, mas suas dependências ainda não são solicitadas. O valor importado é um [_objeto de código-fonte do módulo_](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AbstractModuleSource), que pode ser vinculado e avaliado por outros mecanismos. O exemplo a seguir usa importações de código-fonte JavaScript.

> **Observação.** Importar o código-fonte de módulos JavaScript e passar um objeto de código-fonte de módulo para `import()` ainda são recursos em fase de proposta. A definição está na [proposta de importações por fase para módulos ECMAScript](https://github.com/tc39/proposal-esm-phase-imports).

```js
// -- main.js --
import source formattersSource from "./formatters.js";
import config from "./config.js";

process.stdin.on("data", async (data) => {
  if (data.toString().trim() !== "Hi") return;
  const { greet } = await import(formattersSource);
  greet("Josh", config.locale);
});
```

<!-- fala: Usamos import source para obter o código-fonte do módulo de formatação e um import comum para a configuração. Quando chega a mensagem Hi, o ouvinte passa o objeto de código-fonte à importação dinâmica. Depois de esperar o resultado, chama greet para Josh. -->

Depois da avaliação de `main.js`, o motor já analisou `formatters.js`, mas a importação de código-fonte não percorreu suas dependências. `logger.js` ainda não foi solicitado. `config.js` foi avaliado porque `main.js` o importa da forma comum.

![main.js e config.js já foram avaliados. A importação de código-fonte chega a formatters.js, que foi analisado, mas ainda não vinculado nem avaliado. Suas dependências ainda não foram percorridas. logger.js não foi carregado e config.js já está disponível por meio de main.js.](./biblioteca/javascript/module-source-phase.png)

Quando o ouvinte recebe `Hi`, ele passa o objeto de código-fonte do módulo a `import()`. Começa então o carregamento das dependências de `formatters.js`. O mecanismo reutiliza `config.js`, carrega `logger.js` e, em seguida, vincula e avalia os módulos restantes. Quando a avaliação termina com sucesso, a promise se conclui com o namespace. Se a pessoa digitar `Hi` de novo, a mesma instância do módulo será reutilizada, sem outra avaliação.

Com [`import defer`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import/defer), o processo para antes da _avaliação_. Se houver uma parte assíncrona, a avaliação dessa parte continua sendo antecipada. O valor importado é um [_objeto de namespace de módulo com avaliação adiada_](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import/defer#deferred_module_namespace_object). Veja um exemplo.

```js
// -- main.js --
import defer * as formatters from "./formatters.js";
import config from "./config.js";

process.stdin.on("data", (data) => {
  if (data.toString().trim() !== "Hi") return;
  formatters.greet("Josh", config.locale);
});
```

<!-- fala: Com import defer, recebemos o namespace formatters e importamos a configuração normalmente. Quando o ouvinte recebe Hi, basta acessar o método greet desse namespace. O próprio acesso dispara a avaliação que estava adiada. -->

Supondo que sejam os módulos síncronos originais e que não haja outras importações, `main.js` pode terminar a avaliação com `formatters.js` e `logger.js` ainda vinculados, mas não avaliados. `config.js` é avaliado porque `main.js` também o importa da forma comum.

![main.js e config.js já foram avaliados. formatters.js e logger.js estão vinculados, mas não avaliados. O ramo adiado para antes da avaliação, enquanto config.js, a dependência em comum, já foi avaliado pela importação comum de main.js.](./biblioteca/javascript/module-defer-phase.png)

Quando o ouvinte recebe `Hi`, a leitura de `formatters.greet` dispara a avaliação síncrona de `logger.js` e depois de `formatters.js`, reutilizando `config.js`, já avaliado. Se a avaliação lançar um erro, o acesso à propriedade também lança. Já os erros de carregamento e vinculação foram verificados antes da execução de `main.js`.

Importações adiadas também podem ficar aninhadas. Cada `defer` marca um novo ponto de pausa. No próximo exemplo, `a.js` adia `b.js`, que adia `c.js`, que por sua vez adia `d.js`. As outras importações são comuns. Todos os módulos são síncronos. Cada temporizador lê uma propriedade de um namespace adiado e dispara a próxima etapa da avaliação. Cada um espera um segundo a partir do momento em que é agendado. Assim, as etapas acontecem aproximadamente 1, 2 e 3 segundos depois do início.

Na inicialização, os sete módulos são carregados e vinculados, mas só `a.js` é avaliado. Ele agenda um temporizador sem acessar propriedades de `b`.

![Após a inicialização, a.js foi avaliado. b.js, c.js, d.js, e.js, f.js e g.js estão vinculados e ainda não avaliados.](./biblioteca/javascript/module-defer-nested-1.png)

Quando o primeiro temporizador roda, a leitura de `b.x` provoca a avaliação de `e.js`, `f.js` e, por fim, `b.js`. A avaliação de `b.js` agenda outro temporizador. A importação adiada de `c.js` ainda não o avalia. Por isso, `c.js`, `d.js` e `g.js` continuam apenas vinculados.

![Depois do primeiro temporizador, a.js, e.js, f.js e b.js já foram avaliados. c.js, d.js e g.js continuam apenas vinculados.](./biblioteca/javascript/module-defer-nested-2.png)

Quando o segundo temporizador roda, a leitura de `c.x` provoca a avaliação de `g.js` e depois de `c.js`. A avaliação de `c.js` agenda o terceiro temporizador, ainda sem acessar as propriedades de `d`.

![Depois do segundo temporizador, g.js e c.js também já foram avaliados. Só d.js continua vinculado sem ter sido avaliado.](./biblioteca/javascript/module-defer-nested-3.png)

Quando o terceiro temporizador roda, a leitura de `d.x` provoca a avaliação de `d.js`. Ele reutiliza `e.js` e `g.js`, que já foram avaliados. Agora todos os módulos passaram pela avaliação.

![Depois do terceiro temporizador, todos os sete módulos já foram avaliados. d.js reutiliza e.js e g.js.](./biblioteca/javascript/module-defer-nested-4.png)

Como vimos em [Como o efeito do await no nível superior se propaga](#tainting_effects_of_top-level_await), os módulos que contêm `await` no nível superior e suas dependências precisam rodar logo depois da vinculação inicial. Só a parte síncrona restante pode ficar adiada.

Nos dois tipos de modificador de fase, lembre que o modificador atua sobre a _importação_, e não sobre o _módulo de destino_. Assim, outra importação comum pode provocar a avaliação do mesmo módulo mais cedo. Uma importação adiada e uma imediata do mesmo módulo não criam entradas separadas no cache. Para saber mais, veja as regras de cache de [`import defer`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import/defer#caching_semantics) e de [`import source`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import/source#caching_semantics).

Assim como `import` tem a forma dinâmica `import()`, as declarações `import source` e `import defer` também têm as formas dinâmicas [`import.source()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import/source) e [`import.defer()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import/defer). Cada uma inicia sua solicitação quando a expressão é avaliada.

<a name="see_also"></a>
## Veja também

- [Módulos JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
- [Como usar módulos na web](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web)
- [Módulos em diferentes plataformas](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_across_platforms)
