Esta página explica como os módulos JavaScript se integram à plataforma web. Os recursos daqui são definidos na especificação HTML e em outras especificações da web, fora do núcleo da linguagem. Em geral, só interessam a quem escreve páginas web. Para trabalhar em outros ambientes, consulte os guias [Módulos JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules) e [Módulos em diferentes plataformas](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_across_platforms).

<a name="server_configuration"></a>
## Configuração do servidor

Ao migrar uma página para módulos, a primeira diferença aparece na hora de abrir o HTML. Acessar o arquivo pelo protocolo `file://` deixa de funcionar para esse uso. Sirva a pasta que contém o HTML e os módulos com um [servidor HTTP local](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Tools_and_setup/set_up_a_local_testing_server). Depois abra a página pelo endereço do servidor, como `http://localhost:8000/`.

Isso acontece porque as requisições de módulos usam [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) e URLs `file://` não são tratadas como de mesma origem nesse cenário. Quando a importação vem de outra origem, o servidor de lá precisa permitir a origem da sua página por meio dos headers CORS da resposta, como [`Access-Control-Allow-Origin`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Allow-Origin). Por padrão, as requisições de módulos entre origens vão sem credenciais, como cookies. Para enviá-las, defina [`crossorigin="use-credentials"`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/crossorigin) no elemento `<script>`. Os headers CORS do servidor precisam permitir esse uso. A configuração vale para todo o grafo buscado a partir desse script.

O servidor precisa enviar os módulos JavaScript com um [tipo MIME](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/MIME_types) de JavaScript, como `Content-Type: text/javascript`. Confira os arquivos `.js` e `.mjs`. Se uma importação falhar com erro de tipo MIME, examine a resposta na aba de rede das ferramentas do navegador. No lugar do módulo, o servidor pode ter devolvido uma página de arquivo inexistente ou um HTML de fallback.

<a name="applying_modules_to_your_html"></a>
## Como incluir módulos no HTML

Para declarar que um script é um módulo, inclua `type="module"` no elemento [`<script>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script). Para carregar `main.js`, por exemplo, fazemos assim.

```html
<script type="module" src="main.js"></script>
```

<!-- fala: O atributo type indica módulo e o atributo de origem aponta para o arquivo principal. -->

Só o ponto de entrada precisa de um elemento `<script type="module">`. Tudo o que ele importar será carregado como módulo automaticamente. Você não precisa acrescentar um elemento `<script>` só para declarar cada dependência como módulo.

Também é possível escrever o módulo diretamente no HTML, colocando o JavaScript no corpo do elemento `<script>`.

```html
<script type="module">
  /* JavaScript module code here */
</script>
```

<!-- fala: A tag de abertura continua indicando o tipo module. Agora o código fica entre a abertura e o fechamento do elemento, sem arquivo de origem. -->

Em geral, prefira definir os módulos em arquivos separados. Módulos escritos dentro do HTML podem importar outros módulos, mas outros módulos não conseguem acessar o que eles exportam porque eles não têm URL própria.

As declarações `import` e `export` só funcionam em módulos. Se você tentar importar outro módulo por declaração num `<script>` sem `type="module"`, vai receber um erro. Veja os dois casos.

```html
<script>
  import mod from "./mod.js"; // SyntaxError: import declarations may only appear at top level of a module
  // ...
</script>
<script src="a-module-using-import-statements.js"></script>
<!-- SyntaxError: import declarations may only appear at top level of a module -->
```

<!-- fala: Tanto o script escrito no HTML como o arquivo externo tentam usar a declaração import em um script clássico. Nos dois casos há erro de sintaxe, porque essa declaração só pode aparecer no nível superior de um módulo. -->

A [integridade de sub-recursos](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity) por meio do atributo [`integrity`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/integrity) também funciona em scripts de módulo. O atributo só cobre o módulo de entrada. Para indicar os metadados de integridade das dependências, use a chave `integrity` de um import map.

> **Observação.** Você pode pré-carregar módulos e dependências com elementos [`<link>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/link) que tenham [`rel="modulepreload"`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/modulepreload). Isso pode reduzir bastante o tempo de espera quando os módulos forem usados.

Se você já conhece os elementos `<script>` tradicionais, preste atenção a mais algumas diferenças.

- Dentro do mesmo ambiente, um módulo só é executado uma vez, mesmo que apareça em várias importações ou em várias tags `<script>`.

- Ao carregar um módulo você pode dispensar `defer`. Veja os [atributos de `<script>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script#attributes). A execução dos módulos declarados no documento sem `async` já é adiada automaticamente.

- Ao acrescentar `async`, a avaliação do grafo começa assim que o carregamento termina. Ela não espera a análise do HTML acabar e não há garantia de ordem em relação aos demais scripts. Nos módulos, `async` funciona inclusive quando o código está diretamente no HTML, algo que não acontece com scripts clássicos.

<a name="modules_in_workers"></a>
## Módulos em workers

Além de documentos, [workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API) também podem executar módulos. Para ativar esse modo, passe `type: "module"` ao construtor [`Worker()`](https://developer.mozilla.org/en-US/docs/Web/API/Worker/Worker) ou [`SharedWorker()`](https://developer.mozilla.org/en-US/docs/Web/API/SharedWorker/SharedWorker), ou à chamada [`navigator.serviceWorker.register()`](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register).

```js
const worker = new Worker("./worker.js", { type: "module" });
```

<!-- fala: Ao criar o worker, passe o caminho do arquivo como primeiro argumento e um objeto com o tipo module como segundo. -->

O arquivo do worker se torna a entrada de seu próprio [grafo de módulos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Module_graph).

Dentro de um worker em modo de módulo, para importar outros módulos use as declarações `import` ou o operador `import()`. Chamar [`importScripts()`](https://developer.mozilla.org/en-US/docs/Web/API/WorkerGlobalScope/importScripts) causa um `TypeError`. Lembre que a importação dinâmica com `import()` não está disponível em service workers. Por isso, todo o código de um service worker em modo de módulo precisa estar ao alcance de importações estáticas. [Worklets](https://developer.mozilla.org/en-US/docs/Web/API/Worklet) carregam código com `addModule()`, sempre como módulo.

<a name="module_specifiers_on_the_web"></a>
## Identificadores de módulo na web

O *module specifier*, ou identificador de módulo, é a string que vem depois de `from`.

```js
import { name } from "./module.js";
```

<!-- fala: Neste exemplo, name é o nome importado. O identificador do módulo é o caminho para module ponto jota ésse, na pasta atual. -->

No guia de [módulos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules#named_imports), vimos que o formato desse identificador depende do ambiente de execução. Vamos entender as regras dos navegadores.

Para começar, a web se organiza em torno de URLs. Cada módulo tem sua URL, então você pode importá-lo diretamente pelo endereço absoluto.

```js
import { name } from "https://example.com/js/modules/module.js";
```

<!-- fala: A importação usa o endereço completo, com protocolo HTTPS, domínio e caminho até o arquivo. -->

O navegador envia uma requisição HTTP para a URL indicada. Se o servidor responder com sucesso e `Content-Type: text/javascript`, o carregamento continua.

> **Observação.** É comum ouvir que “ESM exige extensão no identificador de módulo”. Isso é uma meia verdade. O runtime de JavaScript não *acrescenta* uma extensão para você. Se escrever `import { name } from "https://example.com/modules/module";`, o navegador vai pedir essa URL sem `.js`. Se a resposta for bem-sucedida e contiver JavaScript com o tipo certo, o módulo carrega normalmente. A dificuldade é que muitos servidores interpretam caminhos sem extensão como pedidos de HTML. Quase sempre é preciso configurar o servidor para devolver JavaScript ali.

Outros esquemas de URL que apontam para recursos também funcionam, como [`data:`](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Schemes/data). Leia a [referência de `import`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import#module_specifier_resolution) para saber mais.

Usar sempre URLs absolutas nas importações traz os mesmos problemas de usá-las nos links. Elas são compridas e deixam de apontar para o lugar desejado se você mudar o domínio ou mover todo o diretório de arquivos JavaScript. O identificador também pode ser uma URL relativa, como o atributo [`href`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a#href) de um elemento [`<a>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a). A diferença é que a URL relativa do identificador precisa começar por `/`, `./` ou `../`. Para expressar o caminho `modules/module.js`, escreva `./modules/module.js`. Isso deixa os nomes sem prefixo, chamados *bare specifiers*, livres para outros significados. Uma convenção popularizada pelo Node.js é usar um nome como `"jquery"` para indicar um pacote. Na web, os [import maps](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web#importing_modules_using_import_maps) dão esse significado aos nomes. Um nome sem prefixo que o mapa não resolver causa um `TypeError`.

A base para resolver a URL do identificador é a URL do módulo atual. O endereço do documento HTML não entra nessa conta. Por exemplo, de dentro de `https://example.com/js/main.js`, para importar `https://example.com/js/modules/module.js`, escreva o seguinte.

```js
import { name } from "./modules/module.js";
```

<!-- fala: O ponto e a barra começam na pasta do arquivo principal. Dali o navegador entra na pasta modules e procura o arquivo indicado. -->

<a name="importing_modules_using_import_maps"></a>
## Como importar módulos com import maps

Além das URLs relativas e absolutas, os [import maps](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap) permitem usar quase qualquer texto como identificador na importação. O mapa fornece o valor que substitui aquele texto na hora de resolver a URL do módulo. Defina o mapa com um [objeto JSON](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap#import_map_json_representation) dentro de um elemento `<script>` cujo atributo `type` tenha o valor [`importmap`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap).

> **Observação.** O mapa se aplica apenas ao documento. A especificação não descreve como aplicar um import map no contexto de um worker ou worklet.

Neste exemplo, a chave `imports` define um objeto JSON que funciona como mapa de identificadores de módulos. Os nomes das propriedades servem como identificadores. O navegador usa os valores correspondentes quando resolve a URL do módulo.

```html
<script type="importmap">
  {
    "imports": {
      "shapes": "./shapes/square.js",
      "shapes/square": "./modules/shapes/square.js",
      "https://example.com/shapes/square.js": "./shapes/square.js",
      "https://example.com/shapes/": "/shapes/square/",
      "../shapes/square": "./shapes/square.js"
    }
  }
</script>
```

<!-- fala: O mapa associa o nome shapes e o nome shapes barra square a caminhos de arquivos. Também aceita uma URL completa, um prefixo de URL e um caminho relativo como chaves. -->

> **Observação.** Daqui para a frente, vamos omitir o elemento `<script type="importmap">` em volta do exemplo e mostrar o JSON diretamente. Lembre que o JSON precisa ficar dentro do HTML. Não dá para usar `src` para apontar para um arquivo externo.

Com esse mapa, já podemos usar nomes sem prefixo como `shapes` e `shapes/square`, que por padrão seriam rejeitados.

```js
// Bare module names as module specifiers
import { name as squareNameOne } from "shapes";
import { name as squareNameTwo } from "shapes/square";

// Remap a URL to another URL
import { name as squareNameThree } from "https://example.com/shapes/square.js";
```

<!-- fala: As duas primeiras importações usam os nomes curtos. A terceira usa um endereço completo que o mapa redireciona para outra URL. Cada uma dá um nome local diferente ao valor importado. -->

Há vários usos para os import maps.

- Eles permitem importar módulos pelo nome do pacote, como no Node.js. Com isso, módulos que importam pacotes npm podem ir diretamente para a web, desde que os pacotes também estejam disponíveis em alguma URL. Veja [Correspondência literal](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web#literal_matching) e [Correspondência por prefixo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web#prefix_matching).

- Você pode trocar URLs completas de módulos por outras sem alterar o código-fonte. Veja [Redirecionamento geral de URLs](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web#general_url_remapping).

- É possível escolher a versão de uma biblioteca conforme o caminho do script que a importa. Veja [O objeto `scopes`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web#the_scopes_object).

Isso pode reduzir o trabalho necessário para usar as mesmas bibliotecas JavaScript no navegador e no servidor.

O import map também permite indicar hashes de integridade para as dependências. O atributo [`integrity`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/integrity) em `<script>` só se aplica ao módulo de entrada. Como esses hashes não interferem na resolução dos identificadores, o assunto fica para a seção sobre [mapa de metadados de integridade](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap#integrity_metadata_map).

<a name="feature_detection"></a>
### Como verificar o suporte

Para verificar se há suporte aos import maps, use o método estático [`HTMLScriptElement.supports()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLScriptElement/supports_static), que já é amplamente suportado.

```js
if (HTMLScriptElement.supports?.("importmap")) {
  console.log("Browser supports import maps.");
}
```

<!-- fala: A chamada usa encadeamento opcional para consultar se o navegador reconhece importmap. Se a resposta for positiva, aparece uma mensagem no console. -->

<a name="the_imports_object"></a>
### O objeto imports

A propriedade `imports` contém um objeto cujos valores devem ser strings. Valores de outros tipos viram `null`. Outras situações que veremos a seguir também produzem `null`. Quando o mecanismo de resolução encontra uma entrada correspondente cujo valor é `null`, a resolução daquele identificador falha imediatamente.

Há dois tipos de chave.

- Uma chave que termina sem `/` é comparada ao identificador inteiro.

- Uma chave que termina em `/` também pode corresponder ao prefixo do identificador. Nesse caso, o valor precisa terminar em `/` ou vira `null`. Daqui a pouco veremos como isso funciona.

O valor precisa ser uma URL, resolvida com base na [URL base](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/base) do documento que contém o mapa. Se a análise da URL falhar, o valor vira `null`. A restrição a nomes sem prefixo se refere ao identificador de uma importação. Uma URL relativa usada como valor no mapa pode aparecer sem aquele prefixo.

A ordem em que você escreve as propriedades de `imports` não faz diferença. Internamente elas sempre ficam em ordem lexicográfica decrescente pela chave. A resolução testa as propriedades nessa ordem.

<a name="literal_matching"></a>
#### Correspondência literal

Imagine que o elemento `<script>` a seguir esteja na página `https://example.com/welcome`.

```json
{
  "imports": {
    "square": "./shapes/square.js"
  }
}
```

<!-- fala: O mapa associa o nome square ao arquivo do quadrado na pasta shapes. -->

O valor é uma URL relativa à base do documento, então equivale a `https://example.com/shapes/square.js`. Se a página que contém o `<script>` fosse `https://example.com/welcome/`, com uma barra no fim, o valor equivaleria a `https://example.com/welcome/shapes/square.js`.

Agora imagine que o navegador encontre este identificador.

```js
import { name, draw, reportArea, reportPerimeter } from "square";
```

<!-- fala: Pedimos o nome da forma e as funções de desenho, área e perímetro usando apenas a palavra square. -->

O mecanismo percorre as entradas de `imports` uma a uma. Só há uma neste exemplo. A chave `"square"` é igual ao identificador solicitado, então o navegador usa o valor dela e pede o módulo em `https://example.com/shapes/square.js`.

<a name="prefix_matching"></a>
#### Correspondência por prefixo

Se a chave termina em `/`, o valor também precisa terminar em barra. Além da correspondência literal, essa chave admite correspondência por prefixo.

Considere o seguinte import map.

```json
{
  "imports": {
    "shapes/": "./shapes/"
  }
}
```

<!-- fala: A chave shapes com barra final aponta para a pasta shapes, também com barra no fim. -->

Novamente, o valor relativo é resolvido na leitura do mapa a partir da URL do documento. Aqui equivale a `https://example.com/shapes/`.

Agora o navegador encontra a seguinte importação.

```js
import { name as squareNameFour } from "shapes/square.js";
```

<!-- fala: O identificador começa com shapes e barra e termina com o nome do arquivo do quadrado. -->

O mecanismo percorre as entradas de `imports`, aqui uma só. A chave `"shapes/"` é um prefixo do identificador pedido, então o valor correspondente é usado. Depois de remover o prefixo, sobra `square.js`. O navegador resolve essa parte usando o valor do mapa, `https://example.com/shapes/`, como URL base. A requisição vai para `https://example.com/shapes/square.js`.

O restante do identificador não pode “escapar” do caminho indicado no mapa. Imagine que você escreva isto.

```js
import { name as squareNameFour } from "shapes/../square.js";
```

<!-- fala: Logo depois do prefixo shapes, o caminho com dois pontos e uma barra tenta subir para a pasta anterior. -->

Sobra `../square.js`. Quando resolvido a partir de `https://example.com/shapes/`, esse caminho resulta em `https://example.com/square.js`. Como o endereço mapeado deixou de ser prefixo da URL final, o mecanismo de resolução lança um erro.

Chaves terminadas em `/` continuam aceitando uma correspondência literal. Veja este exemplo.

```js
import { name as squareNameFour } from "shapes/";
```

<!-- fala: Agora o identificador é exatamente a chave shapes com barra, sem nenhum trecho depois dela. -->

O navegador resolve o identificador para `https://example.com/shapes/` e pede essa URL.

Lembre que o objeto `imports` é ordenado de modo que, se a chave A é prefixo da chave B, a chave B vem antes da A. Considere este mapa.

```json
{
  "imports": {
    "shapes/": "./shapes/",
    "shapes/square/": "./squares/"
  }
}
```

<!-- fala: A primeira chave cobre tudo que começa com shapes e barra. A segunda é mais específica, cobre shapes barra square barra e leva à pasta squares. -->

O identificador `shapes/square/index.js` dá prioridade a `shapes/square/`, que é o prefixo mais específico, mesmo que `shapes/` tenha sido escrito primeiro.

<a name="mixing_literal_matching_and_prefix_matching"></a>
#### Como combinar correspondência literal e por prefixo

No Node, você pode importar o próprio pacote, o que carrega o arquivo indicado por [`main`](https://docs.npmjs.com/cli/configuring-npm/package-json/#main), ou um arquivo interno do pacote. Aqui estamos supondo que o package.json não tenha um campo [`exports`](https://docs.npmjs.com/cli/configuring-npm/package-json/#exports).

```js
import _ from "lodash";
import fp from "lodash/fp.js";
```

<!-- fala: Na primeira linha, a importação pede o pacote lodash. Na segunda, pede o arquivo específico da versão funcional dentro dele. -->

Nesse caso, forneça entradas separadas para `lodash` e para o prefixo `lodash/`.

```json
{
  "imports": {
    "lodash": "/node_modules/lodash-es/lodash.js",
    "lodash/": "/node_modules/lodash-es/"
  }
}
```

<!-- fala: O nome exato aponta para o arquivo principal de lodash, na versão para módulos ES. A chave com a barra aponta para a pasta que contém os outros arquivos. -->

<a name="general_url_remapping"></a>
#### Redirecionamento geral de URLs

A chave também pode ser uma URL absoluta ou relativa, além de um nome sem prefixo. Considere este mapa.

```json
{
  "imports": {
    "https://www.unpkg.com/lodash/": "/node_modules/lodash-es/"
  }
}
```

<!-- fala: A chave é o endereço completo de uma pasta de lodash num serviço externo. O valor aponta para uma pasta do próprio site. -->

Agora o navegador encontra o seguinte identificador.

```js
import { name as squareNameFour } from "https://www.unpkg.com/lodash/fp.js";
```

<!-- fala: A importação pede o arquivo f p ponto jota ésse a partir do endereço externo. O que queremos observar aqui é a escolha da URL. -->

O navegador usa a entrada de prefixo correspondente e chega a `https://example.com/node_modules/lodash-es/fp.js`. Isso é especialmente útil em testes. Você pode usar uma implementação alternativa como mock do módulo.

O redirecionamento também ajuda a tirar os hashes dos nomes que aparecem nas importações. É comum os sites colocarem hashes nos nomes dos arquivos de script para facilitar o uso de cache. O problema é que, quando o módulo muda, os módulos que o importam pelo nome com hash também precisam ser atualizados ou gerados de novo. Isso pode criar uma cascata de atualizações e desperdiçar recursos de rede.

Um import map resolve o problema de forma prática. Aplicações e scripts dependem do nome estável do módulo, sem o hash. Um mapa como o de baixo faz a associação com o arquivo real.

```json
{
  "imports": {
    "/node/srcs/application.js": "/node/srcs/application-fg7744e1b.js",
    "/node/srcs/dependency.js": "/node/srcs/dependency-3qn7e4b1q.js"
  }
}
```

<!-- fala: O mapa tem duas entradas, uma para a aplicação e outra para a dependência. À esquerda ficam os nomes estáveis. À direita, os nomes que o build gerou com hash. -->

Se `dependency.js` mudar, o hash no nome do arquivo também muda. Agora basta atualizar o mapa para refletir o novo nome do módulo. O código JavaScript continua importando de `"/node/srcs/dependency.js"`.

Infelizmente, import maps não oferecem correspondência por *sufixo*. Não dá para pedir que o navegador “troque `application.js` por `application-fg7744e1b.js`, seja qual for o caminho anterior”. Use consistentemente o caminho mapeado `/node/srcs/application.js`. Grafias como `./application.js` e `https://example.com/node/srcs/application.js` só terão o mesmo efeito quando corresponderem à mesma URL após a resolução. No fim das contas, talvez você ainda ache mais prático usar um bundler para compilar o código e reescrever as importações.

<a name="the_scopes_object"></a>
### O objeto scopes

O objeto `imports` é global. Suas regras se aplicam a todos os módulos da aplicação, onde quer que estejam. O mesmo nome `lodash` sempre aponta para o mesmo módulo.

Na prática, módulos diferentes podem precisar de versões diferentes do pacote `lodash`. O pacote A pode depender de `lodash` na versão 3 e o B na versão 4. No Node, cada pacote pode ter a própria pasta `node_modules` para atender a esse cenário.

```plain
https://example.com
└── node_modules
    ├── lodash          <-- v4; your application and package B will use this
    ├── package-a
    │   └── node_modules
    │       └── lodash  <-- v3; package A will use this
    └── package-b
```

<!-- fala: A aplicação e o pacote B encontram a versão quatro na pasta de dependências principal. O pacote A tem uma pasta de dependências dentro dele com a versão três. -->

Para publicar essa estrutura de `node_modules` diretamente no site sem reescrever o código-fonte, monte o mapa de modo que `lodash` tenha um endereço para módulos que ficam em `package-a` e outro para os que ficam em `package-b`. Use o objeto `scopes`, como no exemplo.

```json
{
  "imports": {
    "lodash": "/node_modules/lodash/lodash.js"
  },
  "scopes": {
    "/node_modules/package-a/": {
      "lodash": "/node_modules/package-a/lodash/lodash.js"
    }
  }
}
```

<!-- fala: A regra geral direciona lodash para a versão compartilhada. Em scopes, o caminho do pacote A ganha uma regra própria. É ela que permite escolher uma versão diferente para aquele pacote. -->

> **Nota do Caderno.** O caminho mostrado no mapa da fonte omite a pasta intermediária `node_modules` da árvore anterior. Para testar com aquela estrutura exata, use `/node_modules/package-a/node_modules/lodash/lodash.js` como valor da regra específica de A.

Em `scopes`, cada chave é um escopo e cada valor é um mapa de identificadores de módulo, como `imports`. Valem regras semelhantes às das chaves de `imports`.

- Se o escopo termina sem `/`, precisa corresponder literalmente à URL do módulo que faz a importação. Se termina em `/`, também pode corresponder ao prefixo dessa URL.

- Depois de resolver as URLs, o navegador ordena as chaves dos escopos em ordem lexicográfica decrescente. Assim os prefixos mais específicos têm prioridade.

A diferença é que os escopos precisam ser URLs válidas e são resolvidos em relação à URL base do documento.

Os escopos são testados em ordem. Se um escopo não tiver uma regra para o identificador solicitado, o mecanismo de resolução passa ao próximo escopo correspondente, se houver. Se nenhuma chave de escopo corresponder à URL de quem importa ou se nenhum dos escopos correspondentes fornecer a regra, vale o mapa global `imports`. Porém, se em qualquer etapa o mecanismo encontrar uma entrada correspondente com valor `null`, por exemplo por causa de uma URL inválida, a resolução falha imediatamente, sem tentar uma alternativa.

No exemplo, a chave de escopo é `/node_modules/package-a/`. Com o domínio do exemplo, ela se resolve para `https://example.com/node_modules/package-a/`. Imagine que o módulo em `https://example.com/node_modules/package-a/index.js` contenha a linha a seguir.

```js
import _ from "lodash";
```

<!-- fala: O código importa lodash e dá ao valor padrão o nome local de sublinhado. Não há indicação explícita de versão nessa linha. -->

O mecanismo consulta primeiro `scopes`. A chave do escopo é prefixo da URL de quem importa, então ele usa o mapa desse escopo. No JSON apresentado, `lodash` aponta para `https://example.com/node_modules/package-a/lodash/lodash.js`, que representa a versão 3.

Se a mesma linha estiver no módulo `https://example.com/node_modules/package-b/index.js`, a busca em `scopes` não encontra uma chave correspondente. O mapa global `imports` entra em ação e importa `https://example.com/node_modules/lodash/lodash.js`, a versão 4.

A chave de escopo só serve para identificar a URL de quem importa. Ela não fornece uma URL base para resolver ou validar outros endereços. A URL final pode estar fora do caminho do escopo. Os valores relativos do mapa continuam sendo resolvidos em relação à URL base do script que contém o import map.

<a name="loading_non-javascript_resources"></a>
## Carregamento de recursos de outros tipos

O guia de [módulos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules#importing_json_modules) apresentou a sintaxe dos [atributos de importação](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import/with), que permite importar recursos escritos em outras linguagens. Os tipos de recurso definidos no núcleo da linguagem são `type: "json"` e `type: "text"`.

```js
import colors from "./colors.json" with { type: "json" };
```

<!-- fala: A importação do arquivo de cores declara o tipo JSON e recebe os dados pelo nome colors. -->

Na web também existe `type: "css"`, que importa arquivos CSS como objetos [`CSSStyleSheet`](https://developer.mozilla.org/en-US/docs/Web/API/CSSStyleSheet).

```js
import styles from "./styles.css" with { type: "css" };

document.adoptedStyleSheets = [styles];
```

<!-- fala: Importamos a folha de estilos com o tipo CSS e a colocamos no array de folhas de estilo adotadas pelo documento. -->

A especificação central da linguagem diz pouco sobre o atributo `type` em geral. Ela exige que `type: "json"` resulte em um módulo JSON e `type: "text"` em um módulo de texto. Já a especificação HTML exige, por segurança, que os navegadores verifiquem o tipo do módulo de forma estrita. Para `type: "json"` ou `type: "css"`, a resposta precisa ter o `Content-Type` correspondente, como `application/json` ou `text/css`. Sem um tipo explícito, ela precisa ser servida como JavaScript ou WebAssembly, com `text/javascript` ou `application/wasm`.

No exemplo com `type: "css"`, se o arquivo vier como JavaScript com `Content-Type` igual a `text/javascript`, a importação falhará. Isso evita executar código por acidente quando a intenção era carregar uma folha de estilos. Consulte a [referência de atributos de importação](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import/with) para saber mais.

Outros ambientes, como Node.js e Deno, muitas vezes seguem a semântica da web e também exigem correspondência estrita de tipos.

Na web, `type` também muda o [destino da requisição](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Sec-Fetch-Dest). Assim, até a mesma string de identificação pode resultar em conteúdos de módulo diferentes.

```js
import code from "./module";
// This sends a request with Sec-Fetch-Dest: script
// The server may respond with JavaScript: `export default 1;`

import data from "./module" with { type: "json" };
// This sends a request with Sec-Fetch-Dest: json
// The server may respond with JSON: `{ "value": 1 }`

import styles from "./module" with { type: "css" };
// This sends a request with Sec-Fetch-Dest: style
// The server may respond with CSS: `.value { color: green; }`

import text from "./module" with { type: "text" };
// This sends a request with Sec-Fetch-Dest: text
// The server may respond with text: `Hello world!`
```

<!-- fala: O caminho é o mesmo nas quatro importações. O que muda é o destino indicado na requisição. O servidor pode devolver código JavaScript, dados JSON, uma folha de estilos ou texto simples conforme o tipo solicitado. -->

<a name="module_caching"></a>
## Cache de módulos

O [cache de módulos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Module_graph#module_caching) permite reaproveitar um módulo e seu estado em várias importações. Na web, a especificação HTML define quais requisições compartilham um módulo.

Nos navegadores, a chave do [mapa de módulos](https://html.spec.whatwg.org/multipage/webappapis.html#module-map) combina a URL resolvida da requisição com o tipo do módulo. Por isso, strings diferentes podem identificar o mesmo módulo. Por exemplo, as duas importações a seguir usam identificadores escritos de formas diferentes e apontam para o mesmo módulo, supondo que nenhum import map altere a resolução.

```js
// -- https://example.com/main.js --
import * as config1 from "./config.js";
import * as config2 from "https://example.com/config.js";

console.log(config1 === config2); // true
```

<!-- fala: A primeira importação usa o caminho relativo até config. A segunda usa o endereço absoluto correspondente. Os dois namespaces são o mesmo objeto. A comparação por igualdade estrita devolve verdadeiro. -->

O tipo selecionado pelos [atributos de importação](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import/with) também faz parte da chave. Pedir uma URL com `{ type: "json" }` não reaproveita a entrada da mesma URL sem `type`, que nesse caso indica JavaScript implicitamente. Documentos distintos e workers têm mapas de módulos separados. Importar um módulo na página e no worker dela não faz os dois compartilharem as variáveis do módulo.

O cache de módulos é independente do [cache HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching). O HTTP pode reaproveitar os bytes da resposta. O cache de módulos reaproveita a identidade e o estado do módulo. Um documento novo pode avaliar o módulo de novo mesmo que o código venha do cache HTTP. Da mesma forma, `Cache-Control: no-store` não faz um módulo já avaliado executar de novo a cada importação.

Navegadores tratam URLs com query strings ou fragmentos diferentes como identidades de módulo distintas, mesmo que o código-fonte obtido seja idêntico.

```js
import * as config1 from "./config.js?version=1";
import * as config2 from "./config.js?version=2";

console.log(config1 === config2); // false
```

<!-- fala: Um endereço pede a versão um na query string e o outro pede a versão dois. Agora os namespaces são objetos diferentes e a comparação por igualdade estrita devolve falso. -->

Isso cria duas instâncias de módulo a partir do mesmo código. Dependências seguintes ainda podem ser compartilhadas. Se ambas importarem `"./logger.js"`, esse identificador continuará levando à mesma URL nos dois casos. Assim elas compartilham `logger.js`.

Para [erros de carregamento](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Module_graph#errors_from_loading), a [especificação HTML](https://html.spec.whatwg.org/multipage/webappapis.html#fetch-a-single-module-script) exige que buscas malsucedidas, inclusive respostas de erro HTTP, sejam removidas do mapa de módulos. Assim uma importação posterior pode tentar de novo. O cache HTTP ainda pode devolver uma resposta de erro armazenada. Já os erros de análise sintática ficam registrados no mapa de módulos. Tentar importar outra vez o mesmo módulo não busca o código corrigido.

<a name="the_import.meta_object"></a>
## O objeto import.meta

O guia de [módulos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules#module_metadata) também apresentou o objeto [`import.meta`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import.meta) e explicou que *todas* as suas propriedades vêm do ambiente hospedeiro.

Quando um recurso está localizado em relação ao módulo, combine [`import.meta.url`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import.meta) com o construtor [`URL()`](https://developer.mozilla.org/en-US/docs/Web/API/URL/URL).

```js
// -- modules/set-user.js --
const apiURL = new URL("../api/set-user", import.meta.url);

export async function setUser(name) {
  const response = await fetch(apiURL, {
    method: "POST",
    body: JSON.stringify({ name }),
  });
  if (!response.ok) {
    throw new Error(`Unable to set user: ${response.status}`);
  }
}
```

<!-- fala: O módulo monta a URL da API a partir do próprio endereço. A função assíncrona recebe o nome e envia um pedido POST com o dado em JSON. Se a resposta indicar falha, a função lança um erro com o status recebido. -->

No contexto de uma janela, passar uma URL relativa diretamente para `fetch()`, como em `fetch("../api/set-user")`, usa a URL base do documento. A localização do módulo JavaScript que contém a chamada não entra na resolução. Construir a URL de forma explícita deixa a localização do recurso independente da página que importa o módulo.

Para resolver um identificador pelas regras de módulos do ambiente, use [`import.meta.resolve()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import.meta/resolve). Por exemplo, num navegador com um import map que define `"shapes"`, `import.meta.resolve("shapes")` devolve a URL resolvida. Essa operação só resolve o endereço. O carregamento e a avaliação que ocorreriam com `import()` ficam de fora.

<a name="see_also"></a>
## Veja também

- [O elemento HTML `<script>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)

- [`<script type="importmap">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap)

- [Módulos JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
