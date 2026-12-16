A MDN se concentra no JavaScript que roda no navegador, mas a maioria das pessoas que desenvolvem em JavaScript também vai trabalhar com outros ambientes de execução, como Node, Deno ou Bun. É fácil supor que as [regras da web](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web) valham em qualquer lugar. Na prática, cada ambiente tem regras próprias para resolver e interpretar módulos, assim como muitas ferramentas, entre elas os bundlers e os verificadores de tipos. Este capítulo apresenta um modelo para entender como os módulos funcionam em diferentes plataformas e orientações práticas para escrever código portável. Os detalhes específicos de cada ambiente fora do navegador vão além do escopo do guia.

<a name="other_module_formats"></a>
## Outros formatos de módulo

Os módulos ECMAScript, ou ESM, só foram padronizados e implementados quase 20 anos depois do surgimento do JavaScript. A essa altura, a maioria das aplicações já tinha complexidade suficiente para precisar de um sistema de módulos. Por isso, os ambientes de execução e os bundlers implementaram várias alternativas.

Em essência, todo sistema de módulos precisa de três partes.

- O código do módulo, com um escopo próprio para encapsular variáveis. Uma função que envolva esse código, por exemplo, pode fornecer o escopo.
- Uma convenção que permita ao módulo declarar o que exporta.
- Um mecanismo de importação para identificar outro módulo e acessar suas exportações.

<a name="commonjs"></a>
### CommonJS

O Node.js popularizou o sistema [CommonJS](https://nodejs.org/api/modules.html). Na implementação de CommonJS do Node.js, uma função envolve implicitamente cada módulo. Ela disponibiliza cinco elementos no escopo do módulo, `exports`, `module`, `require`, `__dirname` e `__filename`. Cada módulo exporta um único valor JavaScript, armazenado em `module.exports`. Para obtê-lo, chame `require()` com o identificador do módulo.

```js
// -- rectangle.cjs --
module.exports = {
  area: (a, b) => a * b,
};
```

<!-- fala: O arquivo rectangle, com extensão CJS, atribui um objeto a module ponto exports. O objeto tem um método chamado area que multiplica a largura pela altura do retângulo. -->

```js
// -- square.cjs --
const rectangle = require("./rectangle.cjs");
// `rectangle` contains the `module.exports` object of rectangle.cjs

module.exports = {
  area: (side) => rectangle.area(side, side),
};
```

<!-- fala: O módulo do quadrado usa require para receber o objeto exportado pelo módulo do retângulo. Seu próprio método area chama o do retângulo passando o lado do quadrado duas vezes. -->

No ESM, a [resolução do especificador](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web#module_specifiers_on_the_web) fica inteiramente a cargo do ambiente hospedeiro. O CommonJS define [algumas regras](https://wiki.commonjs.org/wiki/Modules/1.1.1#Module_Identifiers) para o identificador do módulo. Identificadores relativos, que começam com `.` ou `..`, devem ser resolvidos em relação ao módulo atual. Os de nível superior, que não começam com nenhuma dessas formas, devem ser resolvidos em relação a uma espécie de “raiz do espaço de nomes dos módulos”. O Node.js parte desse ponto da especificação CommonJS e define um [algoritmo formal de resolução](https://nodejs.org/api/modules.html#all-together). Muitas ferramentas que reconhecem CJS usam esse algoritmo como base, entre elas os bundlers e o TypeScript. Em especial, a lógica de resolução do Node.js define a pasta `node_modules` e como importar caminhos que apontam para diretórios. Nesse caso, ela usa o `package.json` ou o `index.js` do diretório.

<a name="amd"></a>
### AMD

O CommonJS funciona bem no Node.js, mas é síncrono. Isso é um problema nos navegadores porque o carregamento de dependências pode envolver requisições de rede. A [Asynchronous Module Definition (AMD)](https://github.com/amdjs/amdjs-api/blob/master/AMD.md) ganhou mais espaço nos navegadores por ter importações assíncronas. Em AMD, cada módulo chama `define()` com um array de identificadores das dependências e uma função de fábrica, ou _factory_. O carregador, ou _loader_, resolve as dependências antes de chamar a função de fábrica. Passa a ela, como argumentos e na mesma ordem, os valores exportados pelas dependências. A função pode devolver um valor para o módulo exportar.

```js
// -- rectangle.js --
define([], function () {
  return {
    area: (a, b) => a * b,
  };
});
```

<!-- fala: O módulo do retângulo chama define com um array vazio, porque não depende de outros módulos. A função de fábrica devolve o objeto com o método que calcula a área. -->

```js
// -- square.js --
define(["./rectangle"], function (rectangle) {
  // `rectangle` contains the value returned by rectangle.js's factory
  return {
    area: (side) => rectangle.area(side, side),
  };
});
```

<!-- fala: Para o quadrado, a lista de dependências inclui o módulo do retângulo. A função de fábrica recebe o objeto daquele módulo e devolve o método que calcula a área usando dois lados iguais. -->

Quem fornece `define()` é um loader AMD, como o [RequireJS](https://requirejs.org/docs/api.html). Os navegadores não entendem AMD nativamente. Assim como o CommonJS, o AMD aceita identificadores de módulo relativos e de nível superior. A correspondência entre esses identificadores e os arquivos depende do loader e de sua configuração. Por exemplo, o RequireJS normalmente resolve os identificadores de nível superior a partir de uma `baseUrl` configurada e acrescenta a extensão `.js`. Por isso, é comum omitir a extensão nos identificadores.

<a name="umd"></a>
### UMD

Mesmo antes do ESM, já havia interesse em usar os mesmos módulos em várias plataformas. A [Universal Module Definition (UMD)](https://github.com/umdjs/umd) reúne padrões de código que envolvem um módulo para permitir que o mesmo arquivo funcione em sistemas de módulos diferentes. Um wrapper UMD típico procura primeiro um loader AMD e depois um ambiente CommonJS. Se não encontrar nenhum dos dois, expõe o módulo como variável global. Os três caminhos usam a mesma função de fábrica para criar o valor exportado pelo módulo.

```js
// -- rectangle.js --
(function (root, factory) {
  if (typeof define === "function" && define.amd) {
    define([], factory);
  } else if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.rectangle = factory();
  }
})(globalThis, function () {
  return {
    area: (a, b) => a * b,
  };
});
```

<!-- fala: Para o retângulo, o código verifica se existe uma função define com suporte a AMD. Se existir, registra a fábrica com ela. Se encontrar CommonJS, grava o resultado em module ponto exports. Na terceira opção, coloca o objeto rectangle no escopo global. O cálculo da área é o mesmo nos três casos. -->

```js
// -- square.js --
(function (root, factory) {
  if (typeof define === "function" && define.amd) {
    define(["./rectangle"], factory);
  } else if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./rectangle.js"));
  } else {
    root.square = factory(root.rectangle);
  }
})(globalThis, function (rectangle) {
  return {
    area: (side) => rectangle.area(side, side),
  };
});
```

<!-- fala: O arquivo do quadrado também atende aos três ambientes. O AMD recebe o nome da dependência, o CommonJS busca o retângulo com require e o terceiro caminho usa o retângulo global. A mesma função de fábrica aproveita o método de área do retângulo. -->

Agora o mesmo arquivo pode ser importado no Node.js com CommonJS e em navegadores com AMD, sem nenhuma mudança no código-fonte. No caminho que usa variáveis globais, você precisa carregar as dependências por conta própria e na ordem correta, como nos [bons e velhos scripts globais](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules#whats_a_module).

O UMD não define regras próprias para resolver dependências. Os caminhos AMD e CommonJS cuidam disso. É raro escrever UMD à mão. Em geral, [bundlers](#bundlers) e [transpiladores](#transpilers) geram esse código.

<a name="using_modules_in_node.js"></a>
## Como usar módulos no Node.js

O Node.js aceita tanto ESM quanto CommonJS. Antes de executar um arquivo, ele precisa decidir se está em CJS ou ESM. Para manter a compatibilidade com código antigo, na ausência de outras pistas o Node.js assume CJS. Se o arquivo tiver sintaxe exclusiva de ESM, como as declarações `import` e `export`, ele passa a tratá-lo como ESM. Para marcar explicitamente um arquivo como ESM, use a extensão `.mjs` ou use `.js` com `"type": "module"` no `package.json` mais próximo, procurando a partir do diretório do arquivo e subindo na árvore de pastas.

```json
{
  "type": "module"
}
```

<!-- fala: No arquivo package ponto JSON, definimos a propriedade type como module. Assim, o Node trata os arquivos com extensão JS desse pacote como módulos ECMAScript. -->

Para marcar explicitamente um arquivo como CJS, use a extensão `.cjs` ou defina `"type": "commonjs"` no `package.json` mais próximo na hierarquia de diretórios.

Por exemplo, crie os dois arquivos a seguir no mesmo diretório do `package.json` que contém `"type": "module"`.

```js
// -- square.js --
export const area = (side) => side ** 2;
```

<!-- fala: Em square ponto JS, exportamos uma função area. Ela recebe o lado do quadrado e o eleva à segunda potência. -->

```js
// -- main.js --
import { area } from "./square.js";

console.log(area(4)); // 16
```

<!-- fala: Em main ponto JS, importamos area do arquivo square, incluindo a extensão. A área de um quadrado com lado quatro é dezesseis. É esse o número que aparece no console. -->

Execute o módulo de entrada com `node main.js`. O Node.js carrega os arquivos diretamente do sistema de arquivos. Você pode fazer isso sem página HTML nem servidor HTTP.

No ESM do Node, as variáveis de escopo de módulo do CJS, `__dirname`, `__filename`, `exports`, `module` e `require`, não ficam disponíveis. Com as declarações `export`, você provavelmente pode dispensar `exports` e `module`. Mas `__dirname` e `__filename` podem ser úteis para descobrir o caminho do módulo atual, e `require` ajuda a carregar uma dependência de forma síncrona fora do nível superior. O objeto [`import.meta`](https://nodejs.org/api/esm.html#importmeta) atende a grande parte dos usos de `__dirname` e `__filename` com propriedades específicas do Node, como `import.meta.dirname` e `import.meta.filename`. Se precisar de carregamento síncrono, o Node também oferece a função [`createRequire`](https://nodejs.org/api/module.html#modulecreaterequirefilename) para obter uma função `require` no contexto desse módulo.

O Node usa regras diferentes para resolver especificadores de módulos ESM e CJS. Sua implementação de ESM é mais próxima [da dos navegadores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web#module_specifiers_on_the_web). Por isso, você precisa manter as extensões dos arquivos e escrever `"./square.js"` em vez de `"./square"`. Para continuar compatível com o ecossistema existente, o Node.js ainda resolve nomes de pacotes sem prefixo, os _bare specifiers_, procurando os pacotes instalados em `node_modules`. Os módulos nativos ficam disponíveis pelo protocolo `node:`.

```js
import { readFile } from "node:fs/promises"; // Import from built-in module
import _ from "lodash"; // Import from package in node_modules

const text = await readFile(new URL("./data.txt", import.meta.url), "utf8");
const wordCounts = _.countBy(_.words(text));
```

<!-- fala: A função readFile vem do módulo nativo de arquivos do Node. O Lodash vem de um pacote instalado. Montamos o endereço de data ponto TXT em relação ao módulo atual, lemos o arquivo em UTF oito e usamos o Lodash para separar as palavras e contar quantas vezes cada uma aparece. -->

O que determina as regras de resolução, ESM ou CJS, é a forma de importar, independentemente do formato do módulo de destino. Com `require`, você usa os especificadores de CJS, inclusive nas funções criadas com `createRequire` em módulos ES. Com `import`, usa os de ESM, inclusive nas importações dinâmicas feitas em módulos CJS.

A resolução de especificadores do Node oferece outros recursos, como aliases de importação definidos em `"imports"` no `package.json`. Para conhecer as regras de carregamento e as APIs, consulte a [documentação de módulos ES do Node.js](https://nodejs.org/api/esm.html).

<a name="esmcjs_interop"></a>
### Interoperabilidade entre ESM e CJS

No Node.js, um módulo ES pode importar um módulo CJS. Nesse caso, o valor de `module.exports` é carregado como exportação padrão.

```js
// -- main.mjs --
import square from "./square.cjs";

console.log(square.area(4)); // 16
```

<!-- fala: No arquivo com extensão MJS, importamos o módulo CommonJS do quadrado com o nome square. Chamamos o método area desse objeto com o lado quatro e obtemos dezesseis. -->

No sentido inverso, o código CommonJS pode usar a função assíncrona [`import()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import) para carregar módulos ES. O Node.js também permite [usar `require()` com grafos síncronos de módulos ES](https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require).

```js
const square = require("./square.mjs");
// Assuming square.mjs and its dependencies do not use top-level await

console.log(square.area(4));

import("./module-with-top-level-await.mjs").then((mod) => {
  mod.foo();
});
```

<!-- fala: Para o módulo síncrono do quadrado, chamamos require e já podemos calcular a área. Para o módulo com await no nível superior, usamos a importação dinâmica. Assim que a promise se resolve, o callback de then chama a função foo. -->

A restrição é que `require()` não consegue carregar um grafo que use [`await` no nível superior](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules#top-level_await).

```js
const mod = require("./module-with-top-level-await.mjs");
// Error [ERR_REQUIRE_ASYNC_MODULE]: require() cannot be used on an ESM graph with top-level await. Use import() instead.
```

<!-- fala: Se tentarmos carregar esse módulo assíncrono com require, o Node acusa o erro de módulo assíncrono e orienta a usar import com parênteses. -->

Em muitos pacotes CJS, a expectativa é que você possa extrair nomes individuais da exportação, como neste exemplo.

```js
const { area } = require("./square.cjs");
```

<!-- fala: A chamada a require devolve o objeto exportado por square. Com a desestruturação entre chaves, extraímos a propriedade area. -->

Isso _nem sempre_ se traduz em uma importação nomeada em ESM.

```js
import { area } from "./square.cjs";
```

<!-- fala: Tentamos importar area entre chaves diretamente do arquivo CommonJS. Essa versão depende de o Node conseguir reconhecer o nome exportado antes da execução. -->

O motivo é que os [módulos precisam ser vinculados antes da avaliação](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Module_graph#from_module_source_to_execution). Portanto, o Node precisa descobrir se existe uma exportação chamada `area` antes de rodar `square.cjs`. Ele só consegue procurar certos padrões de código, como `module.exports = { area }` ou `module.exports.area = ...`. A análise pode falhar, principalmente quando o CJS foi escrito à mão e modifica `module.exports` de um jeito complicado. O Node consegue analisar corretamente a maioria dos padrões de CJS comuns gerados por compiladores.

No pior caso, talvez você precise importar o objeto `module.exports` inteiro e só depois desestruturá-lo.

```js
import square from "./square.cjs";

const { area } = square;
```

<!-- fala: Primeiro recebemos a exportação inteira com o nome square. Na linha seguinte, extraímos a propriedade area desse objeto. A desestruturação ocorre quando o valor já está disponível. -->

Repare que o CJS não tem um conceito próprio de “exportação padrão”. Ao fazer uma importação padrão de um módulo CJS, você carrega, na prática, o objeto `module.exports` inteiro. As propriedades dele podem representar o que você entende por “exportações nomeadas”. Compiladores costumam transformar uma declaração `export default` em código CJS equivalente a `module.exports.default = ...`. Um módulo ES nativo não consegue importar diretamente esse valor pela sintaxe de importação padrão. Escrever `import { default as area }` equivale a `import area`, que carrega o objeto `module.exports` inteiro.

```js
// -- square.js --
// This file will be compiled into CJS
export default function area(side) {
  return side ** 2;
}
// Compiled code:
// module.exports.default = function area(side) ...
```

<!-- fala: A função de área é a exportação padrão no código original. Depois de compilar para CommonJS, a função fica em uma propriedade chamada default dentro do objeto exportado. -->

```js
// -- main.mjs --
import square from "./square.js";

// Can't avoid this!
const { default: area } = square;
```

<!-- fala: O módulo ES nativo recebe o objeto todo com o nome square. Ainda precisamos ler a propriedade default. A desestruturação dá a essa função o nome local area. -->

Por isso, se você escreve em ESM e o código será compilado para CJS e depois importado por módulos ES nativos, evite exportações padrão ou ofereça também um nome para o mesmo valor.

```js
// -- square.js --
// Export the exact same value as the default export
export { area };
```

<!-- fala: Acrescentamos uma exportação nomeada da própria função area. Ela continua sendo o mesmo valor que já exportamos como padrão. -->

<a name="packages"></a>
### Pacotes

Ao publicar um pacote, você define no [campo `"exports"`](https://nodejs.org/api/packages.html#package-entry-points) quais pontos de entrada as pessoas poderão importar. As [exportações condicionais](https://nodejs.org/api/packages.html#conditional-exports) permitem selecionar implementações diferentes conforme o ambiente ou o sistema de módulos. Essas configurações do pacote são independentes das declarações `export` do JavaScript, que determinam os bindings expostos por cada módulo. O [campo `"main"`](https://nodejs.org/api/packages.html#main) já pode ser substituído por `"exports"`.

Durante muito tempo, quem usava CJS no Node só conseguia importar pacotes ESM por meio da função assíncrona `import()`. O suporte para carregar ESM com `require()` veio bem mais tarde. Por isso, quem queria publicar um pacote em ESM nativo precisava distribuir também uma cópia CJS para as pessoas que ainda usavam esse formato.

```json
{
  "name": "dual-package",
  "type": "module",
  "exports": {
    ".": {
      "import": "./dist/esm/index.js",
      "require": "./dist/cjs/index.cjs",
      "default": "./dist/esm/index.js"
    }
  }
}
```

<!-- fala: No pacote dual-package, a configuração de exports oferece duas versões para a entrada principal. A condição import aponta para a versão ESM. A condição require aponta para a cópia CommonJS. A alternativa padrão volta à versão ESM. -->

Essa prática, conhecida como _dual packaging_, é dispensável no Node.js atual se o grafo de dependências do pacote não usar `await` no nível superior. Se partes diferentes da aplicação carregarem o mesmo pacote nos formatos CJS e ESM, talvez não compartilhem o mesmo estado do módulo. Isso pode gerar bugs difíceis de perceber.

<a name="transpilers"></a>
## Transpiladores

Já mencionamos de passagem os transpiladores, ou _transpilers_. Essas ferramentas convertem certas formas de escrever JavaScript em outras sintaxes de JavaScript. Converter formatos de módulos também faz parte desse trabalho. Transpiladores conhecidos, como [Babel](https://babeljs.io/), [SWC](https://swc.rs/) e [tsc](https://www.typescriptlang.org/), conseguem receber módulos escritos em ESM nativo e gerar código em um dos [formatos que vimos antes](#other_module_formats).

Considere o código-fonte a seguir.

```js
// -- src/square.js --
import * as rectangle from "./rectangle";

export function area(side) {
  return rectangle.area(side, side);
}
```

<!-- fala: O arquivo de origem importa todas as exportações do retângulo no namespace rectangle. A função area do quadrado usa o método de área do retângulo com dois lados iguais. -->

Agora execute um transpilador para produzir CJS. A saída pode ser parecida com esta.

```js
// -- dist/square.js --
"use strict";
Object.defineProperty(exports, "__esModule", {
  value: true,
});
Object.defineProperty(exports, "area", {
  enumerable: true,
  get: function () {
    return area;
  },
});
const _rectangle = /*#__PURE__*/ _interop_require_wildcard(
  require("./rectangle"),
);
// ... definition for _interop_require_wildcard ...
function area(side) {
  return _rectangle.area(side, side);
}
```

<!-- fala: A saída ativa o modo estrito, registra o marcador de módulo ES e define um getter para a exportação area. A importação de rectangle vira uma chamada a require envolvida por uma função auxiliar de interoperabilidade. A conta da área continua igual. -->

Ao escrever `import` e `export`, você pode ter a impressão de estar produzindo ESM. Se o transpilador não estiver configurado para emitir ESM nativo, porém, o código que roda no fim ainda pode ser CJS ou estar em outro formato. Normalmente, transpiladores trabalham em um arquivo por vez e preservam os especificadores dos módulos. É por isso que um trecho como `import * as rectangle from "./rectangle"` pode funcionar mesmo sem a extensão. Ele acaba compilado como `require("./rectangle")`, que é CJS válido.

Quando tanto o módulo importado quanto o importador passam pelo transpilador, a intenção é que a experiência de escrever o código fique o mais próxima possível da de usar ESM nativo. Em especial, a maioria dos transpiladores nem sempre traduz `import rectangle from "./rectangle";` como uma leitura do objeto `module.exports` inteiro. Repare no marcador `__esModule` da saída anterior. Ele indica que esse módulo CJS foi produzido pela transpilação de código escrito em ESM. Na presença desse marcador, a maioria dos transpiladores traduz as importações padrão como leituras de `module.exports.default`, o valor exportado por uma declaração `export default` transpilada. Na ausência dele, lê `module.exports`.

A desvantagem aparece quando só um lado passa pelo transpilador e o outro roda no ESM nativo do Node. Podem surgir incompatibilidades como as que vimos em [Interoperabilidade entre ESM e CJS](#esmcjs_interop). Por exemplo, o valor de um `export default` transpilado deixa de poder ser obtido diretamente por uma importação padrão no ESM nativo.

Para entender as regras exatas de transformação de cada tipo de declaração `import` e `export`, consulte a documentação do seu transpilador ou faça alguns testes.

<a name="bundlers"></a>
## Bundlers

Os bundlers geralmente vêm com transpiladores para converter formatos de módulos, mas o trabalho deles vai além. Eles analisam o próprio grafo de dependências para transformá-lo e otimizá-lo.

A partir de um ou mais módulos de entrada, um bundler segue as dependências e reúne o código em arquivos de saída. O tipo mais simples de bundler produz um único arquivo JavaScript, o _bundle_, mas uma ferramenta também pode gerar vários arquivos, em especial quando o código usa `import()` dinâmico. Mesmo que você queira executar ESM diretamente, os bundlers continuam úteis pelas transformações e otimizações que fazem. Por exemplo, o [Vite](https://vite.dev/guide/) permite que aplicações escritas em ESM usem dependências CommonJS e UMD por meio do [pré-empacotamento das dependências](https://vite.dev/guide/dep-pre-bundling.html). Durante o desenvolvimento, o Vite serve os módulos transformados usando ESM nativo. No build de produção, empacota a aplicação para o deploy. Bundlers também têm utilidade fora dos navegadores. Mesmo desenvolvendo uma biblioteca ou aplicação para Node, você pode usar um bundler para reduzir o tamanho do código, usar sintaxe fora do padrão ou as duas coisas.

Bundlers não são ambientes de execução JavaScript, pois seu trabalho é analisar os arquivos estaticamente, sem _executar_ o código da aplicação. Ainda assim, têm conjuntos inteiros de regras para lidar com módulos, comparáveis aos dos navegadores ou do Node.

<a name="module_resolution"></a>
### Resolução de módulos

Um transpilador pode manter os especificadores como foram escritos. Já um bundler precisa localizar as dependências que vai incluir.

A maioria dos pacotes de front-end também é gerenciada com ferramentas do ecossistema Node na pasta `node_modules`. Por isso, os bundlers entendem por padrão as importações de pacotes no estilo Node. Também costumam aceitar as regras de resolução de ESM e CJS ao mesmo tempo, inclusive importações de diretórios e caminhos sem extensão. Podem optar por seguir mais de perto um dos formatos quando, por exemplo, o módulo tem uma extensão explícita `.mjs` ou `.cjs`.

As regras de resolução dos bundlers muitas vezes são configuráveis. A opção [`resolve.alias`](https://vite.dev/config/shared-options.html#resolve-alias) do Vite, por exemplo, permite definir um alias, um nome alternativo para um caminho.

```js
// -- vite.config.js --
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  resolve: {
    alias: {
      "@shapes": fileURLToPath(new URL("./src/shapes", import.meta.url)),
    },
  },
});
```

<!-- fala: No arquivo de configuração do Vite, criamos o alias arroba shapes. Usamos a URL do módulo de configuração como base para encontrar a pasta de formas dentro de src e convertemos a URL em um caminho do sistema de arquivos. -->

Com isso, seu código-fonte pode usar o alias.

```js
import { area } from "@shapes/square";
```

<!-- fala: A importação pede a função area no módulo square usando o atalho arroba shapes, sem repetir o caminho da pasta. -->

Com essa configuração, o Vite consegue resolver a importação como `src/shapes/square.js`. O navegador não precisa entender o alias porque o Vite reescreve a importação durante o desenvolvimento e a resolve no empacotamento. Para rodar o código-fonte original diretamente no navegador, porém, você precisaria de um import map com um mapeamento equivalente.

<a name="optimizing_the_module_graph"></a>
### Otimização do grafo de módulos

Bundlers reúnem os arquivos do grafo de módulos. Se você importar `lodash` e copiar todo o código-fonte do [Lodash](https://lodash.com/) para o bundle, serão mais de 100 funções utilitárias, com um custo alto. Os bundlers podem remover o código que a aplicação não usa. Essa técnica é conhecida como [tree shaking](https://developer.mozilla.org/en-US/docs/Glossary/Tree_shaking). As importações e exportações estáticas do ESM ajudam a ferramenta a identificar quais bindings estão em uso.

> **Observação.** Esse é um dos principais motivos para publicar em ESM um pacote que vai passar por bundlers, sem ser executado diretamente. Com essa sintaxe, fica mais fácil para as ferramentas entenderem o que o pacote oferece.

Veja um exemplo.

```js
// -- big-library --
export function map() {}

export function filter() {}

export function reduce() {}
```

<!-- fala: A biblioteca do exemplo exporta três funções, map, filter e reduce. -->

```js
// -- my-app.js --
import { map } from "big-library";
```

<!-- fala: A aplicação importa apenas map da biblioteca. O trecho termina sem chamar essa função. -->

O bundler consegue perceber que a aplicação nunca usa as exportações `filter` e `reduce` e removê-las do bundle final. Pode até ir além e notar que, apesar de importada, `map` nunca é chamada. É o chamado “código morto”. Assim, a ferramenta pode evitar incluir a biblioteca `big-library` inteira.

> **Observação.** Por que manter uma importação que ninguém usa? Pode ser que seu uso dependa de uma condição que só se torna conhecida durante o build. Veja este exemplo.

```js
if (import.meta.env.PROD) {
  map();
} else {
  someOtherCode();
}
```

<!-- fala: Se a configuração indicar produção, o código chama map. Caso contrário, chama someOtherCode. O bundler consegue decidir entre esses dois caminhos durante o build. -->

> O bundler define o valor de `import.meta.env.PROD` estaticamente durante o build. Se o valor for `false`, o bundle final só vai conter o caminho com `someOtherCode()`. Com isso, o `import` fica sem uso.

Isso não significa que seja sempre possível descartar o módulo inteiro. Executá-lo pode ter efeitos colaterais, como registrar um ouvinte de eventos ou modificar um objeto global. Mesmo depois da eliminação de código morto, pode sobrar uma importação só pelos efeitos colaterais, como `import "big-library";`, com todas as declarações não usadas removidas do módulo. Alguns bundlers reconhecem um campo `"sideEffects"` no `package.json` que identifica os arquivos cuja execução deve ser preservada. Se importar o pacote não tiver efeitos colaterais, inclusive a aplicação de arquivos CSS necessários, você pode definir `"sideEffects": false`. Isso permite que o bundler remova a importação inteira.

O empacotamento não precisa gerar um arquivo único. Com o _code splitting_, o bundler pode colocar o código importado dinamicamente em arquivos separados, chamados _chunks_, carregados quando necessário. Isso reduz o volume de código na inicialização e evita carregar recursos que a pessoa talvez nunca use. Alguns bundlers conseguem dividir o código automaticamente, mas em geral você precisa indicar onde fazer a divisão por meio de [importações dinâmicas](https://vite.dev/guide/features.html#dynamic-import).

```js
button.addEventListener("click", async () => {
  const { showChart } = await import("./chart.js");
  showChart();
});
```

<!-- fala: Registramos uma função assíncrona para o clique no botão. Só quando houver um clique vamos buscar o módulo de gráfico, esperar pela importação e chamar showChart para exibir o gráfico. -->

Conforme a configuração do build, `chart.js` e suas dependências podem sair em arquivos separados do código inicial da aplicação. O bundler reescreve a importação para carregar o chunk gerado.

```js
button.addEventListener("click", async () => {
  // A unique hash is appended for caching purposes
  const { showChart } = await import("./chart-ABCDEF.js");
  showChart();
});
```

<!-- fala: O ouvinte do clique continua fazendo a mesma coisa. O nome do arquivo agora contém um hash, aqui representado pelas letras de A a F. Ele identifica a versão do arquivo para o cache. -->

No deploy, inclua também esses arquivos adicionais junto com o arquivo de entrada.

Durante o build, o bundler precisa conseguir descobrir quais módulos deve incluir. A função nativa `import()` aceita qualquer string durante a execução. Mas, se você escrever `import(someVariable)` e o bundler não conseguir deduzir estaticamente os possíveis valores de `someVariable`, alguns arquivos necessários podem ficar fora do bundle. O suporte a [especificadores de módulo variáveis](https://vite.dev/guide/features.html#dynamic-import) muda de uma ferramenta para outra. Quando o conjunto de módulos é conhecido, listar as importações explicitamente deixa claras as dependências.

```js
// A bundler may need to bundle everything under shapes/
const shape = await import(`./shapes/${shapeName}.js`);
```

<!-- fala: Neste primeiro caso, o caminho inclui uma variável com o nome da forma. Sem saber que nomes podem chegar, o bundler talvez precise incluir todos os arquivos da pasta shapes. -->

```js
// The bundler knows exactly which files to bundle
const loaders = {
  square: () => import("./shapes/square.js"),
  circle: () => import("./shapes/circle.js"),
};

const shape = await loaders[shapeName]();
```

<!-- fala: Agora listamos dois carregadores, um para o quadrado e outro para o círculo. A variável escolhe qual deles chamar na execução. Já no build, o bundler conhece os dois caminhos exatos. -->

Bundlers também podem deixar dependências como _externas_, ou seja, sem incluir o código delas no bundle. O [modo de biblioteca](https://vite.dev/guide/build.html#library-mode) do Vite oferece essa opção para você publicar uma biblioteca cuja dependência deve ser fornecida por quem a utiliza. Se a saída ainda contiver importações com `import` ou chamadas a `require()` para essas dependências, o runtime precisa conseguir resolvê-las. Um especificador de pacote sem prefixo que permaneça na saída ESM destinada ao navegador ainda exige um import map, mesmo que o bundler tenha encontrado o pacote durante o build.

<a name="non-javascript_resources"></a>
### Recursos em outras linguagens e formatos

Os bundlers podem interpretar importações de outros tipos de recurso com funcionalidades internas ou plugins. O Vite, por exemplo, aceita [importações de CSS](https://vite.dev/guide/features.html#css) e [importações de arquivos estáticos](https://vite.dev/guide/assets.html#importing-asset-as-url).

```js
import "./styles.css";
import logoURL from "./logo.svg";
```

<!-- fala: A primeira linha importa a folha de estilos para aplicá-la à página. A segunda importa o arquivo vetorial do logotipo e guarda seu endereço na variável logoURL. -->

Durante o desenvolvimento, o Vite insere o CSS na página. No build de produção, normalmente o extrai para uma folha de estilos separada. A importação do SVG devolve uma URL do recurso. Ela pode apontar para uma imagem gerada ou ser uma URL do tipo `data:` com o conteúdo incorporado. Quem define esses significados é a ferramenta de build. Com loaders personalizados, você também pode criar sua própria lógica para mapear `especificador de módulo → objeto de módulo`. Essas importações são diferentes das [importações nativas de módulos de outros tipos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web#loading_non-javascript_resources), que usam atributos de importação e seguem as regras do runtime para cada tipo de módulo.

Consulte a documentação do seu bundler quando depender das regras dele para resolver módulos ou processar recursos. Uma importação que funciona com um bundler pode precisar de outra configuração se for carregada diretamente pelo runtime. Para código que vai rodar diretamente nos navegadores, consulte [Como usar módulos na web](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web).

<a name="how_typescript_understands_modules"></a>
## Como o TypeScript interpreta os módulos

O [TypeScript](https://www.typescriptlang.org/docs/handbook/modules/theory.html) analisa os módulos para verificar os tipos dos valores importados e, ao compilar, produzir JavaScript adequado ao runtime ou ao bundler. Para isso, precisa entender tanto o código-fonte TypeScript quanto a maneira como o JavaScript resultante será carregado. As opções de compilação `module` e `moduleResolution` descrevem o formato dos módulos e as regras de resolução do ambiente. Essas configurações importam mesmo quando outra ferramenta gera o JavaScript e o TypeScript só verifica tipos.

No TypeScript, um arquivo é um script ou um módulo, como no [próprio JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules#whats_a_module). Aqui, “módulo” pode significar um módulo ES, um CJS ou outro formato. A principal diferença é que as declarações de variáveis nos scripts ficam automaticamente visíveis no projeto inteiro, enquanto os módulos criam um escopo próprio. Por padrão, qualquer arquivo com `import` ou `export` no nível superior é um módulo. Por isso, às vezes basta acrescentar um `export {}` vazio para marcar o arquivo como módulo e impedir que suas variáveis se tornem globais. A opção [`moduleDetection`](https://www.typescriptlang.org/tsconfig/moduleDetection.html) pode forçar o tratamento de todos os arquivos como módulos, com exceção dos arquivos de declaração.

<a name="the_module_format"></a>
### Formato dos módulos

Arquivos que o TypeScript entende como “módulos” ainda podem ser compilados para diferentes [formatos](#other_module_formats), principalmente ESM e CJS. AMD e UMD têm menos relevância no desenvolvimento atual porque é comum deixar que o bundler cuide dessas escolhas diretamente a partir do código-fonte TypeScript. O `tsc` foi projetado como compilador e não realiza as otimizações de um bundler para publicar seu código na web.

Como o `tsc` é um transpilador, consegue compilar a sintaxe ESM para CJS. A documentação do TypeScript recomenda a opção [`verbatimModuleSyntax`](https://www.typescriptlang.org/tsconfig/#verbatimModuleSyntax), que facilita entender o que acontece com a sintaxe dos módulos. Assim, por exemplo, você não precisa se preocupar em descobrir em que código `import x from "mod"` vai se transformar. Daqui em diante, vamos considerar essa opção ativada.

O TypeScript oferece dois conjuntos de sintaxes de módulos. Há a sintaxe conhecida de ES com [`import`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import) e [`export`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export), que lidam com exportações individuais, nomeadas ou padrão. E há uma sintaxe especial de CJS, que lida com o objeto `module.exports` inteiro.

```ts
import x = require("mod");
// Compiled to: const x = require("mod");

export = x;
// Compiled to: module.exports = x;
```

<!-- fala: A forma import x igual a require de mod gera uma constante que recebe o resultado de require. Em seguida, export igual a x vira a atribuição de x a module ponto exports. -->

Com `verbatimModuleSyntax`, o TypeScript informa um erro se a sintaxe de importação ou exportação ES tiver de ser compilada para CJS. Nas opções de módulo do Node.js, a sintaxe `import = require()` funciona tanto em CJS quanto em ESM. No segundo caso, o compilador gera uma chamada a `createRequire`. Já `export =` só funciona em CJS.

Você declara o tipo de módulo com a opção [`module`](https://www.typescriptlang.org/tsconfig/#module). Há muitos valores disponíveis, como seria de esperar de um transpilador, mas provavelmente vai preferir um destes.

- `"nodenext"`, para gerar código que vai rodar em runtimes compatíveis com Node.js. Essa opção usa o [algoritmo de detecção do Node.js](#using_modules_in_node.js) para escolher entre CJS e ESM. Ele considera, por exemplo, a extensão `.mts`, equivalente em TypeScript à `.mjs`, e a configuração `"type": "module"`. Também há opções vinculadas a versões, como `"node16"`. Use-as apenas se a intenção for evitar comportamentos mais recentes. O TypeScript também [recomenda](https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html#im-writing-es-modules-for-the-browser-with-no-bundler-or-module-compiler) `"nodenext"` para o código que vai rodar nativamente em navegadores, pois a configuração recomendada `"moduleResolution": "nodenext"` exige essa opção.
- `"preserve"`, para gerar código destinado a bundlers ou ao Bun. Essa opção mantém o formato dos módulos como foi escrito, com `import = require()` e `export =` compilados para CJS.
- `"esnext"`, para exigir a sintaxe ESM sem transformações. Essa opção só gera ESM e informa erros em `import = require()` e `export =`. Há também valores vinculados a versões, como `"es2020"`. Use-os apenas se quiser evitar algum comportamento novo específico.

A opção `module` também determina se você pode acessar `import.meta`, usar `await` no nível superior, importar outros módulos ES e assim por diante. Em ambientes típicos, só de definir essa opção você provavelmente já terá padrões razoáveis para a maioria das demais configurações.

<a name="specifier_resolution"></a>
### Resolução de especificadores

O TypeScript reproduz a lógica de resolução de especificadores do ambiente em que o JavaScript gerado vai rodar. Por isso, você precisa indicar qual mecanismo de resolução usar com [`moduleResolution`](https://www.typescriptlang.org/tsconfig/#moduleResolution). Atualmente, os valores recomendados são os seguintes.

- `"nodenext"`, para gerar código que vai rodar em runtimes compatíveis com Node.js. Usa o [algoritmo de resolução do Node.js](#using_modules_in_node.js). Também há valores vinculados a versões, como `"node16"`. Use-os apenas quando quiser evitar um comportamento mais recente.
- `"bundler"`, para gerar código destinado a bundlers ou ao Bun. Usa as [regras de resolução comuns à maioria dos bundlers](#module_resolution), que, em essência, são as regras do Node sem a exigência de extensões explícitas.

Para código que vai rodar diretamente nos navegadores, o TypeScript não tem um mecanismo dedicado de resolução. A [aproximação recomendada](https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html#im-writing-es-modules-for-the-browser-with-no-bundler-or-module-compiler) usa `"nodenext"` em `moduleResolution`, o que também exige `module: "nodenext"`. Porém, tanto `"nodenext"` quanto `"bundler"` aceitam mais recursos do que o navegador. Cuidado para não depender de recursos específicos do Node que os navegadores não entendem nativamente, como a importação de pacotes ou de módulos CommonJS.

O TypeScript não consulta as configurações do seu bundler nem seus import maps para reproduzir regras de resolução personalizadas. Para isso, você pode usar a opção [`paths`](https://www.typescriptlang.org/tsconfig/#paths). No caso do alias do Vite que vimos antes, garanta que o TypeScript e o Vite resolvam `@shapes/square` para o mesmo módulo. Existem ainda outras [opções de configuração](https://www.typescriptlang.org/tsconfig/#Modules_6244), todas com o objetivo de fazer o TypeScript reproduzir a resolução dos especificadores que ocorre durante a execução.

Como acontece com os transpiladores, por padrão os especificadores são mantidos como foram escritos. O TypeScript não reescreve os aliases de caminho configurados com `paths`. Só use essa opção se a ferramenta ou o ambiente que vai receber o código já entender os aliases. E você continua usando `.js` para se referir a um arquivo `.ts` porque o arquivo importado de fato na execução será o JavaScript.

```ts
// -- src/main.ts --
import { area } from "./square.js";
// TypeScript can check this import against src/square.ts
// The emitted JavaScript still imports ./square.js
```

<!-- fala: Dentro de main ponto TS, a importação aponta para square ponto JS. O TypeScript encontra square ponto TS para conferir os tipos. O JavaScript gerado mantém a referência ao arquivo com extensão JS. -->

Na verdade, por padrão o TypeScript informa erro em importações com extensão `.ts`, pois é provável que elas não funcionem depois da compilação para JavaScript. Se você não precisa compilar e pretende executar TypeScript diretamente, por meio de um bundler ou de um runtime compatível, pode ativar [`allowImportingTsExtensions`](https://www.typescriptlang.org/tsconfig/#allowImportingTsExtensions) para suprimir esses erros. Há ainda a opção [`rewriteRelativeImportExtensions`](https://www.typescriptlang.org/tsconfig/#rewriteRelativeImportExtensions), que reescreve as extensões `.ts`, `.tsx`, `.mts` e `.cts` em importações relativas para as extensões JavaScript correspondentes na geração dos arquivos. Em geral, ela só é usada quando você quer tanto rodar TypeScript diretamente quanto gerar JavaScript executável.

<a name="type_importexport"></a>
### Importação e exportação de tipos

Em um módulo, o TypeScript permite importar e exportar tipos, além dos valores JavaScript. As formas [`import type` e `export type`](https://www.typescriptlang.org/docs/handbook/2/modules.html#typescript-specific-es-module-syntax) desaparecem do JavaScript gerado. Se importar tipos e valores juntos, você pode marcar bindings individuais com `type` para que só eles sejam removidos.

```ts
import { area, type Shape } from "./shapes.js"; // Only "type Shape" removed
import type { Square } from "./square.js"; // Entire declaration removed
```

<!-- fala: Na primeira linha, importamos a função area junto com o tipo Shape. Só o tipo desaparece. A segunda linha importa exclusivamente o tipo Square, então a declaração inteira desaparece na saída. -->

Já `import { type Shape }` deixa uma declaração `import {} from "./shapes.js"` no JavaScript. Ela ainda carrega e avalia o módulo.

<a name="module_declarations"></a>
### Declarações de módulos

Quando você importa algo de arquivos locais, o TypeScript lê diretamente o código-fonte TypeScript do módulo de destino para descobrir os tipos. Esse trabalho tem um custo alto. Para bibliotecas publicadas, o TypeScript recomenda gerar _arquivos de declaração_ com a extensão `.d.ts`. Assim, ele dispensa a leitura do código-fonte inteiro. Em geral, quem gera o arquivo `.d.ts` é o `tsc`. O arquivo contém declarações de tipos, sem as implementações executáveis.

```ts
// -- src/square.ts --
export function area(side: number) {
  return side ** 2;
}
```

<!-- fala: No arquivo de origem, a função area recebe um lado do tipo number e devolve o lado elevado ao quadrado. O corpo da função mostra como fazer a conta. -->

```ts
// -- dist/square.d.ts --
export function area(side: number): number;
```

<!-- fala: No arquivo de declaração, fica apenas a assinatura. A função area recebe um número e devolve um número. A fórmula não precisa aparecer ali. -->

Mesmo em um projeto JavaScript, considere publicar um `.d.ts` escrito à mão para oferecer as definições de tipos corretas a quem usa o pacote. Em geral, quando você importa o código do pacote, o TypeScript encontra automaticamente o arquivo `.d.ts` correspondente. Para saber mais, leia o guia de [arquivos de declaração do TypeScript](https://www.typescriptlang.org/docs/handbook/declaration-files/introduction.html).

<a name="isomorphic_modules"></a>
## Módulos “isomórficos”

A chegada dos módulos estimula o ecossistema JavaScript a distribuir e reutilizar código de forma modular. Mas isso não garante que determinado trecho de JavaScript rode em qualquer ambiente. Imagine que você encontrou um módulo que calcula hashes SHA das senhas dos usuários. Dá para usá-lo no front-end, dentro do navegador? E no servidor Node.js? Depende.

Os módulos continuam tendo acesso a variáveis globais, como vimos em [O que é um módulo?](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules#whats_a_module). Se o módulo fizer referência a globais como `window`, pode rodar no navegador, mas vai lançar um erro no servidor Node.js porque `window` não está disponível ali. Da mesma forma, se o código precisar acessar `process` para funcionar, vai depender do Node.js ou de um ambiente compatível.

Para aproveitar um módulo no maior número possível de ambientes, é comum recomendar um código “isomórfico”, ou seja, que se comporte da mesma forma em todos os runtimes. Há três maneiras comuns de fazer isso.

- Separe os módulos em um núcleo, ou _core_, e uma parte de integração com o ambiente, o _binding_. No núcleo, concentre a lógica em JavaScript puro, como o cálculo do hash, sem acessar o DOM, a rede ou o sistema de arquivos, e exponha funções utilitárias. Na parte de integração, você pode ler e escrever no contexto global. A integração com o navegador pode ler o valor de um campo de entrada. A do Node pode buscá-lo em `process.env`. O valor lido em qualquer uma das origens vai para a mesma função do núcleo e recebe o mesmo tratamento. Você pode importar e usar o núcleo da mesma forma em qualquer ambiente. Só a integração, que costuma ser pequena, precisa ser específica de cada plataforma.
- Verifique se determinada variável global existe antes de usá-la. O exemplo a seguir confere se `process` está definido antes de ler `process.env`, próprio do Node.js e de ambientes semelhantes. Se não estiver, o código verifica se `window` está definido antes de ler o DOM, disponível nos navegadores e em ambientes semelhantes.

```js
// myModule.js
let password;
if (typeof process !== "undefined") {
  // We are running in Node.js; read it from `process.env`
  password = process.env.PASSWORD;
} else if (typeof window !== "undefined") {
  // We are running in the browser; read it from the input box
  password = document.getElementById("password").value;
}
```

<!-- fala: Primeiro o código usa typeof para conferir se process existe. Nesse caso, lê o valor da variável de ambiente do exemplo. Se não encontrar process, procura window e, no navegador, lê o valor do campo de entrada correspondente. -->

Essa opção é preferível quando os dois caminhos realmente levam ao mesmo comportamento, ou seja, quando são isomórficos. Se for impossível oferecer a mesma funcionalidade ou se isso exigir carregar muito código que em boa parte ficará sem uso, prefira integrações separadas.

- Use um _polyfill_ para suprir recursos ausentes. Por exemplo, a API [`DOMParser`](https://developer.mozilla.org/en-US/docs/Web/API/DOMParser) permite analisar XML e está disponível nos navegadores, mas não faz parte dos recursos nativos do Node.js. Você pode usar uma API semelhante, como a oferecida por [`@xmldom/xmldom`](https://github.com/xmldom/xmldom). Com importações dinâmicas, dá para fazer isso só quando necessário.

```js
// myModule.js
if (typeof DOMParser === "undefined") {
  // Use @xmldom/xmldom when no native DOMParser is available
  globalThis.DOMParser = (await import("@xmldom/xmldom")).DOMParser;
}
// …
```

<!-- fala: Se DOMParser já existir, nada muda. Se estiver ausente, o código importa o pacote de análise de XML, espera a conclusão e disponibiliza a implementação de DOMParser em globalThis. -->

A variável [`globalThis`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/globalThis) dá acesso ao objeto global em qualquer ambiente. Ela é útil para ler ou criar variáveis globais dentro de módulos.

Essas práticas também se aplicam fora dos módulos. Ainda assim, com a tendência de modularização e reutilização de código, vale a pena desenvolver para várias plataformas, para que o maior número possível de pessoas possa aproveitar seu trabalho. Runtimes como o Node.js também vêm implementando Web APIs sempre que possível para melhorar a interoperabilidade com a web.

<a name="see_also"></a>
## Veja também

- [Módulos JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
- [Como usar módulos na web](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web)
- [Como funciona o grafo de módulos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Module_graph)
- [Especificação de módulos CommonJS](https://wiki.commonjs.org/wiki/Modules/1.1.1)
- [Especificação AMD](https://github.com/amdjs/amdjs-api/blob/master/AMD.md)
- [Padrões UMD](https://github.com/umdjs/umd)
- [API do RequireJS](https://requirejs.org/docs/api.html)
- Documentação do Node.js sobre [módulos ECMAScript](https://nodejs.org/api/esm.html), [módulos CommonJS](https://nodejs.org/api/modules.html) e [pacotes](https://nodejs.org/api/packages.html)
- [Módulos no Deno](https://docs.deno.com/runtime/fundamentals/modules/)
- [Resolução de módulos no Bun](https://bun.sh/docs/runtime/module-resolution)
- [Transformação de módulos CommonJS no Babel](https://babeljs.io/docs/babel-plugin-transform-modules-commonjs)
- [Configuração de módulos no SWC](https://swc.rs/docs/configuration/modules)
- Documentação do TypeScript sobre [teoria dos módulos](https://www.typescriptlang.org/docs/handbook/modules/theory.html), [referência de módulos](https://www.typescriptlang.org/docs/handbook/modules/reference.html) e [escolha das opções do compilador](https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html)
- Documentação do Vite sobre [pré-empacotamento de dependências](https://vite.dev/guide/dep-pre-bundling.html), [recursos](https://vite.dev/guide/features.html) e [modo de biblioteca](https://vite.dev/guide/build.html#library-mode)
