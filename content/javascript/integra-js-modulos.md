Este guia reúne o que você precisa para começar a usar a sintaxe de módulos em JavaScript.

<a name="module_philosophy"></a>
## A ideia por trás dos módulos

Antes de entrar na sintaxe disponível dentro de um módulo, vale entender o que é um módulo, como ele se diferencia de um script tradicional e quando faz sentido usá-lo.

<a name="a_background_on_modules"></a>
### Um pouco de história

Os primeiros programas em JavaScript eram pequenos. No começo, quase todo o trabalho se resumia a tarefas isoladas que davam um pouco de interatividade a um ponto da página. Raramente havia motivo para escrever scripts grandes. Alguns anos depois, já temos aplicações inteiras rodando no navegador, com muito JavaScript. Também usamos a linguagem em outros ambientes, como o [Node.js](https://developer.mozilla.org/en-US/docs/Glossary/Node.js).

Em projetos complexos, é preciso uma maneira de separar o programa em módulos, unidades de código que você importa quando precisa. O Node.js oferece isso há muito tempo. Várias bibliotecas e ferramentas de JavaScript também permitem trabalhar com módulos. É o caso de carregadores [AMD](https://github.com/amdjs/amdjs-api/blob/master/AMD.md) como o [RequireJS](https://requirejs.org/), de bundlers como o [webpack](https://webpack.js.org/) e de compiladores como o [Babel](https://babeljs.io/).

Todos os navegadores modernos dão suporte nativo a módulos sem exigir transpilação. É uma vantagem e tanto. O próprio navegador consegue cuidar do carregamento sem depender de uma biblioteca. Bundlers como o webpack continuam úteis. Eles dividem bem o código em partes de tamanho adequado e ainda fazem otimizações como minificação, eliminação de código morto e [tree shaking](https://developer.mozilla.org/en-US/docs/Glossary/Tree_shaking).

<a name="whats_a_module"></a>
### O que é um módulo?

O código JavaScript pode ser avaliado como *script*, também chamado de script clássico ou tradicional, ou como *módulo*. Há duas diferenças principais.

1. Na análise sintática, o parser aplica regras um pouco diferentes aos módulos. Eles já entram em [strict mode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode) e são o único lugar em que você pode usar as declarações [`import`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import) e [`export`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export).

2. Na execução, cada módulo tem seu próprio escopo, separado do global. Variáveis, funções, classes e outros nomes declarados nele ficam restritos a esse escopo. Para dar acesso a outro módulo, exporte o que ele precisa importar. Outra possibilidade é tornar um valor global colocando-o no objeto global, como `window` no navegador. Erros que escapam do módulo continuam aparecendo no DevTools, mas o console de JavaScript não tem acesso direto às variáveis locais do módulo.

Há outras diferenças específicas da web. Veja [Como usar módulos na web](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web).

Tradicionalmente, incluímos scripts nas páginas assim.

```html
<head>
  <script src="external-script.js"></script>
</head>
<body>
  <!-- page content -->
  <script src="external-script-2.js"></script>
  <script>
    // inline script
  </script>
</body>
```

<!-- fala: No cabeçalho do HTML, carregamos um script externo. No fim do corpo da página, vem outro arquivo, seguido por um script escrito no próprio HTML. -->

```js
// -- external-script.js --
function $() {
  // …
}
// …
```

<!-- fala: O primeiro arquivo declara uma função cujo nome é o símbolo do cifrão. -->

```js
// -- external-script-2.js --
$.ajax(/* … */);
// …
```

<!-- fala: O segundo arquivo já usa o cifrão para chamar o método ajax. -->

![Como os scripts entram na página e compartilham o escopo global](./biblioteca/javascript/script-loading.png)

O ponto importante é que todos os scripts clássicos da página são executados no mesmo escopo, o global. Uma variável que não esteja dentro de uma função ou de um bloco pode ser acessada de qualquer ponto posterior na página. Isso traz conveniência e risco. No diagrama, o segundo e o terceiro scripts conseguem usar a variável `$` declarada no primeiro porque os três compartilham o escopo global.

Esse padrão é bem prático no começo e fica difícil de administrar quando o projeto cresce.

- A poluição do escopo e os conflitos de identificadores viram uma preocupação séria. Bibliotecas populares como [jQuery](https://jquery.com/) e [Underscore](https://underscorejs.org/) concentram seus recursos em nomes especiais, como `$` e `_`, para reduzir o risco. Mas muitas bibliotecas de terceiros disputam nomes comuns, como `map`, `merge` e `debounce`.

- Quem escreve a aplicação precisa declarar e gerenciar cada dependência explicitamente. Se a biblioteca A importa a B, cabe a você incluir um elemento `<script>` para carregar B e garantir que isso aconteça antes de A.

- Carregar bibliotecas sob demanda é difícil. Tudo é carregado e inicializado assim que a página abre.

Agora pense no mesmo código com módulos. O primeiro script, `external-script.js`, quer compartilhar a variável `$` com os outros. Acima ele fez isso colocando a variável no escopo global. Com módulos, podemos exportá-la e importá-la nos demais scripts.

```html
<head>
  <script type="module" src="external-script-2.js"></script>
  <script type="module">
    import { $ } from "./external-script.js";
    // inline script
  </script>
</head>
<body>
  <!-- page content -->
</body>
```

<!-- fala: No HTML, os dois elementos script indicam que carregam módulos. Um aponta para o segundo arquivo e o outro importa a função diretamente no cabeçalho da página. -->

```js
// -- external-script.js --
function $() {
  // …
}
// …
export { $ };
```

<!-- fala: O primeiro arquivo define a função e inclui seu nome entre as exportações. -->

```js
// -- external-script-2.js --
import { $ } from "./external-script.js";

$.ajax(/* … */);
// …
```

<!-- fala: O segundo declara de qual arquivo quer importar a função. A chamada de ajax continua como antes. -->

![Como os módulos se ligam à página por dependências explícitas](./biblioteca/javascript/module-loading.png)

Com scripts, as dependências seguiam uma ordem *linear*. Cada trecho tinha acesso a todo o código que vinha antes. Com módulos, forma-se um [*grafo de dependências*](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Module_graph). Cada módulo declara de quais outros módulos depende e quais variáveis precisa obter de cada um.

Como o parser trata módulos e scripts de formas diferentes, a engine precisa saber que regras aplicar. Os ambientes costumam usar um [mecanismo de sinalização externo ao código](https://github.com/tc39/how-we-work/blob/main/terminology.md#out-of-band), em inglês *out-of-band*. Alguma informação fora do código define como interpretá-lo. É diferente do [strict mode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode), que você ativa dentro de um script com `"use strict"`. Existem várias formas de sinalizar um módulo.

- Se uma tag `<script>` aponta para o módulo, use o atributo `type="module"`. Veja também [Como usar módulos na web](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web).

- Em Node.js, use a extensão `.mjs` ou acrescente `"type": "module"` no `package.json` mais próximo. Veja também [Módulos em diferentes plataformas](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_across_platforms).

- Para usar o módulo como worker, passe `type: "module"` ao chamar o construtor [`Worker()`](https://developer.mozilla.org/en-US/docs/Web/API/Worker/Worker).

> **Observação.** Quando falta uma indicação explícita, certos runtimes, como o Node.js, conseguem detectar um módulo pela presença de uma sintaxe exclusiva de módulos, como as declarações `import` e `export`. Os navegadores não fazem essa detecção.

Os módulos continuam com acesso às variáveis globais. Um módulo pode, por exemplo, ler uma variável declarada por um script clássico.

```html
<script>
  var text = "Hello";
</script>
<script type="module" src="render.js"></script>
```

<!-- fala: Um script clássico cria a variável global text com uma saudação. Logo depois, a página carrega o módulo render. -->

```js
// -- render.js --
document.body.textContent = text;
```

<!-- fala: Dentro do módulo, a atribuição ao conteúdo do corpo da página usa a saudação que o script clássico definiu. -->

<a name="aside__.mjs_versus_.js"></a>
### Um detalhe sobre .mjs e .js

Neste artigo usamos `.js` nos arquivos de módulo. Em outros materiais você pode encontrar `.mjs`. É o que a [documentação do V8 recomenda](https://v8.dev/features/modules#mjs), por exemplo. Os motivos são os seguintes.

- Basta olhar o nome do arquivo para identificar um módulo, sem procurar pistas no HTML ou no package.json.

- Fora do navegador, quase todo ambiente reconhece essa extensão como uma indicação direta para entrar no modo de módulo. Isso inclui runtimes como [Node.js](https://nodejs.org/api/esm.html#esm_enabling) e ferramentas de build como [Babel](https://babeljs.io/docs/options#sourcetype).

Para o navegador a diferença é só visual. Na web, a extensão do arquivo não importa para essa decisão. O header [`Content-Type`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Type) identifica o JavaScript e o atributo `type="module"` da tag `<script>` indica o módulo. Para o módulo funcionar, configure o servidor para enviar um `Content-Type` com um tipo MIME de JavaScript, como `text/javascript`. Do contrário, a verificação estrita do tipo MIME vai gerar um erro como “The server responded with a non-JavaScript MIME type”. Significa que o servidor respondeu com um tipo incompatível e o navegador vai recusar a execução.

Aqui optamos por `.js`. A principal vantagem é o suporte mais amplo. Mesmo com a adoção crescente de `.mjs`, você ainda pode encontrar programas que desconhecem essa extensão.

- A maioria dos servidores configura o tipo certo automaticamente para `.js`. Alguns ainda não fazem isso para `.mjs`. Entre os que já servem `.mjs` corretamente estão o [GitHub Pages](https://pages.github.com/) e o [`http-server`](https://github.com/http-party/http-server#readme) do Node.js. Se você já usa um ambiente assim ou tem acesso à configuração para definir o `Content-Type` correto de `.mjs`, tudo bem. A dificuldade aparece quando você não controla o servidor ou publica arquivos para outras pessoas usarem, como fazemos aqui.

- Além do servidor HTTP, várias ferramentas se orientam pela extensão do arquivo. Seu editor, o sistema operacional, ferramentas de análise estática, formatadores e outros programas podem ter suporte limitado a `.mjs`. Alguns sistemas podem não reconhecer o arquivo ou tentar mudar seu nome, por exemplo, acrescentando `.js` implicitamente quando você tenta abri-lo.

Se acha importante deixar clara a distinção entre `.mjs` para módulos e `.js` para JavaScript convencional, mas quer evitar esses problemas, uma saída é trabalhar com `.mjs` durante o desenvolvimento e converter para `.js` no build.

<a name="working_with_examples"></a>
## Como acompanhar os exemplos

Para mostrar o uso de módulos, a equipe do MDN publicou um [conjunto simples de exemplos](https://github.com/mdn/js-examples/tree/main/module-examples) no GitHub. Os módulos criam um elemento [`<canvas>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/canvas) na página. Depois desenham diferentes formas no canvas e mostram informações sobre elas.

Os exemplos são bem básicos de propósito. Assim fica mais fácil enxergar o papel dos módulos.

No primeiro exemplo, [basic-modules](https://github.com/mdn/js-examples/tree/main/module-examples/basic-modules), os arquivos estão organizados assim.

```plain
index.html
main.js
modules/
    canvas.js
    square.js
```

<!-- fala: Na raiz ficam o HTML de entrada e o arquivo main de JavaScript. A pasta modules contém os arquivos canvas e square. -->

> **Observação.** Todos os exemplos deste guia seguem basicamente essa estrutura.

O `index.html` só declara a estrutura do DOM e [inclui](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web#applying_modules_to_your_html) o módulo `main.js`. Daqui em diante o código que vamos examinar fica nos arquivos `.js`.

A pasta `modules` contém dois módulos.

- `canvas.js` reúne as funções de preparação do canvas.

  - `create()` cria um canvas com a largura `width` e a altura `height` indicadas. Ele fica dentro de uma [`<div>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/div) com o ID informado, que por sua vez é adicionada ao elemento pai escolhido. A função devolve um objeto com o contexto 2D do canvas e o ID da div que o envolve.

  - `createReportList()` cria uma lista não ordenada no elemento indicado para receber os dados do relatório. Devolve o ID da lista.

- `square.js` reúne os recursos do quadrado.

  - `name` é uma constante com a string `'square'`.

  - `draw()` desenha um quadrado no canvas indicado, com tamanho, posição e cor definidos na chamada. Devolve um objeto com o tamanho, a posição e a cor do quadrado.

  - `reportArea()` recebe a medida do lado e escreve a área do quadrado na lista indicada.

  - `reportPerimeter()` recebe a medida do lado e escreve o perímetro do quadrado na lista indicada.

Depois de baixar os exemplos, [inicie um servidor local](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Tools_and_setup/set_up_a_local_testing_server) e abra `index.html` por ele.

<a name="named_exports"></a>
## Exportações nomeadas

Num script clássico, as variáveis declaradas no nível superior ficam disponíveis implicitamente para os scripts seguintes. Num módulo, é preciso indicar com [`export`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export) quais variáveis os outros módulos poderão acessar. A palavra-chave pode vir antes de uma [declaração](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements#what_are_statements_declarations_and_expressions), incluindo `var`, `let`, `const`, `function` e `class`. Essas declarações precisam estar no nível superior. Por exemplo, você não pode usar `export` dentro de uma função.

```js
export const name = "square";

export function draw(ctx, length, x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, length, length);

  return { length, x, y, color };
}
```

<!-- fala: Exportamos a constante name com o nome do quadrado e a função draw. Ela escolhe a cor de preenchimento, desenha um retângulo de lados iguais e devolve o lado, as coordenadas e a cor. -->

Uma forma equivalente de exportar itens já declarados em outro ponto do módulo é escrever `export` e, entre chaves, uma lista de nomes separados por vírgulas.

```js
export { name, draw, reportArea, reportPerimeter };
```

<!-- fala: A lista publica o nome, a função de desenho e as duas funções do relatório, uma para a área e a outra para o perímetro. -->

<a name="named_imports"></a>
## Importações nomeadas

Depois de exportar as variáveis de um módulo, importe-as no módulo que vai usá-las. Escreva a declaração [`import`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import), os nomes separados por vírgulas entre chaves, a palavra-chave `from` e o *module specifier*, o identificador que indica de onde vem o módulo.

```js
import { name, draw, reportArea, reportPerimeter } from "./modules/square.js";
```

<!-- fala: O módulo principal pede os quatro nomes entre chaves e informa, depois de from, o caminho relativo até square, na pasta modules. -->

Você encontra declarações assim em [`main.js`](https://github.com/mdn/js-examples/blob/main/module-examples/basic-modules/main.js).

> **Observação.** O *module specifier* é uma string que aponta para o módulo que exporta essas variáveis. No navegador, em geral é uma URL relativa à URL do módulo atual, de modo semelhante ao atributo [`href`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a#href) dos elementos [`<a>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a). Imagine que o módulo acima está em `https://example.com/basic-modules/main.js` e `square.js` em `https://example.com/basic-modules/modules/square.js`. Nesse caso as três formas a seguir são equivalentes.

```plain
"https://example.com/basic-modules/modules/square.js"
"/basic-modules/modules/square.js"
"./modules/square.js"
```

<!-- fala: É possível usar a URL completa, o caminho a partir da raiz do site ou o caminho a partir da pasta do módulo atual. Aqui os três levam ao mesmo arquivo. -->

> Navegadores, Node, bundlers e outros ambientes adotam regras diferentes para o formato desse identificador. Veja [Como usar módulos na web](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web#module_specifiers_on_the_web) e [Módulos em diferentes plataformas](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_across_platforms).

Depois de importar os recursos, você pode usá-los como se tivessem sido definidos no mesmo arquivo. Este trecho de `main.js` fica logo abaixo das importações.

```js
const myCanvas = create("myCanvas", document.body, 480, 320);
const reportList = createReportList(myCanvas.id);

const square = draw(myCanvas.ctx, 50, 50, 100, "blue");
reportArea(square.length, reportList);
reportPerimeter(square.length, reportList);
```

<!-- fala: Primeiro criamos um canvas de quatrocentos e oitenta por trezentos e vinte e a lista do relatório. Depois desenhamos um quadrado azul de lado cinquenta nas coordenadas cinquenta e cem e registramos sua área e seu perímetro. -->

> **Observação.** Os valores importados funcionam como visualizações somente para leitura do que foi exportado. Como acontece com `const`, você não pode reatribuir a variável importada, mas ainda pode alterar propriedades se o valor for um objeto mutável. Só o módulo que exporta pode reatribuir o valor. Confira o exemplo na [referência de `import`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import#imported_values_can_only_be_modified_by_the_exporter).

<a name="default_exports_and_imports"></a>
## Exportações e importações padrão

Até aqui exportamos e importamos variáveis pelo nome. O nome exportado precisa corresponder ao solicitado por quem importa. É possível escrever módulos funcionais usando apenas importações e exportações nomeadas. Mas talvez você queira importar de [módulos fora do padrão ESM](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_across_platforms), como CommonJS ou arquivos escritos em outras linguagens. Nesses sistemas, cada módulo pode corresponder a um único valor JavaScript, sem exportações nomeadas. Para representar esses módulos, a linguagem oferece a *exportação padrão*, ou *default export*. Ela também é útil quando o módulo gira em torno de um valor principal, como uma única classe ou função. Quem importa pode escolher o nome local sem saber o nome que o módulo de origem usa.

A exportação padrão dispensa um nome específico para quem a importa. Cada módulo pode ter no máximo uma. Para criá-la, coloque `export default` antes de uma *expressão*, em vez de exportar uma *declaração* como `const` ou `function`. Cada uma das alternativas abaixo funcionaria em seu próprio módulo.

```js
// An object literal is an expression
export default {
  some: "object",
};

// An addition is an expression
export default 1 + 1;

// An identifier is also an expression
export default randomSquare;
```

<!-- fala: Há três alternativas independentes. Você pode exportar um objeto literal, o resultado de uma soma ou o valor de um identificador, como random square. Escolha uma por módulo. -->

A última forma aparece no `square.js` de basic-modules. A função `randomSquare()` cria um quadrado com cor, tamanho e posição aleatórios. Repare que o identificador aparece sem chaves.

Funções e classes são um caso especial. Podem ser exportadas como *declarações* e essas declarações podem até ser anônimas. Dá para exportar uma função como padrão no momento em que você a declara.

```js
export default function randomSquare(ctx) {
  // …
}
```

<!-- fala: A declaração de função random square vem logo depois de export default e recebe o contexto de desenho. -->

```js
// -- main.js --
import randomSquare from "./modules/square.js";
```

<!-- fala: No arquivo principal, importamos o valor padrão com o nome local random square, sem usar chaves. -->

De novo, repare na ausência de chaves. Como só existe uma exportação padrão por módulo, sabemos qual valor a importação `randomSquare` representa. Você pode dar a ela o nome que preferir, mesmo que seja diferente do nome da função no arquivo de origem.

Exportações nomeadas e uma exportação padrão podem coexistir no mesmo módulo.

<a name="avoiding_naming_conflicts"></a>
## Como evitar conflitos de nomes

Até aqui os módulos de desenho no canvas parecem funcionar bem. Mas o que acontece quando acrescentamos um módulo para outra forma, como um círculo ou triângulo? Essas formas provavelmente também terão funções como `draw()` e `reportArea()`. Tentar importar funções diferentes com o mesmo nome no nível superior do mesmo arquivo gera conflitos e erros.

Vamos examinar um caso concreto. Na pasta [renaming](https://github.com/mdn/js-examples/tree/main/module-examples/renaming), você encontra o mesmo sistema de antes com dois módulos a mais. `circle.js` e `triangle.js` desenham círculos e triângulos e informam as respectivas medidas.

Como os recursos exportados têm os mesmos nomes, todos os módulos de formas terminam com a mesma declaração `export`.

```js
export { name, draw, reportArea, reportPerimeter };
```

<!-- fala: Cada arquivo publica o nome da forma, a função de desenho e as funções que registram a área e o perímetro. -->

Imagine que tentamos importar tudo em `main.js` desta forma.

```js
import { name, draw, reportArea, reportPerimeter } from "./modules/square.js";
import { name, draw, reportArea, reportPerimeter } from "./modules/circle.js";
import { name, draw, reportArea, reportPerimeter } from "./modules/triangle.js";
```

<!-- fala: As três linhas pedem os mesmos quatro identificadores, primeiro ao arquivo de quadrados, depois ao de círculos e por último ao de triângulos. Pense em qual função seria chamada se você escrevesse apenas draw. -->

O navegador daria um erro. No Firefox, por exemplo, a mensagem pode ser `SyntaxError: redeclaration of import name`, que indica uma tentativa de declarar outra vez um nome importado.

Felizmente existem várias saídas para esse problema. Vamos examinar cada uma nas próximas seções.

<a name="renaming_imports_and_exports"></a>
### Como renomear importações e exportações

Dentro das chaves de `import` e `export` você pode escrever a palavra-chave `as` seguida do novo nome do recurso. Assim muda o identificador usado para aquele recurso no módulo principal.

No exemplo renaming, podemos dar um nome exclusivo a cada importação.

```js
import {
  name as squareName,
  draw as drawSquare,
  reportArea as reportSquareArea,
  reportPerimeter as reportSquarePerimeter,
} from "./modules/square.js";

import {
  name as circleName,
  draw as drawCircle,
  reportArea as reportCircleArea,
  reportPerimeter as reportCirclePerimeter,
} from "./modules/circle.js";

import {
  name as triangleName,
  draw as drawTriangle,
  reportArea as reportTriangleArea,
  reportPerimeter as reportTrianglePerimeter,
} from "./modules/triangle.js";
```

<!-- fala: Em cada grupo, o nome original fica antes de as e o nome local vem depois. Assim, draw passa a ser draw square, draw circle ou draw triangle. A mesma técnica distingue os nomes, as áreas e os perímetros. -->

Você também poderia resolver o problema nos próprios arquivos dos módulos.

```js
// -- square.js --
export {
  name as squareName,
  draw as drawSquare,
  reportArea as reportSquareArea,
  reportPerimeter as reportSquarePerimeter,
};
```

<!-- fala: No arquivo do quadrado, os quatro recursos já saem com nomes específicos graças aos apelidos que a declaração export define. -->

```js
// -- main.js --
import {
  squareName,
  drawSquare,
  reportSquareArea,
  reportSquarePerimeter,
} from "./modules/square.js";
```

<!-- fala: No arquivo principal, basta pedir os quatro nomes novos exatamente como foram publicados. -->

O efeito é o mesmo. Você escolhe o estilo, mas muitas vezes faz mais sentido preservar o código dos módulos e ajustar só as importações. Isso é particularmente útil quando os módulos vêm de terceiros e você não tem controle sobre eles.

Aliás, a mesma sintaxe funciona com exportações padrão. Use o nome de exportação `default`. Ele é uma [palavra reservada](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#reserved_words) e não pode ser usado como um identificador comum. Há uma diferença em relação a `export default randomSquare;`. A forma com `as default` exporta o vínculo existente, um *live binding*. A forma com a expressão captura o valor dela naquele momento. Se o módulo de origem reatribuir `randomSquare`, o vínculo vivo permite que quem importa veja o novo valor. Declarações nomeadas de função e classe exportadas como padrão, como `export default function randomSquare() {}`, também exportam vínculos vivos.

```js
import { default as randomSquare } from "./modules/square.js";

export { randomSquare as default };
```

<!-- fala: Na importação, default recebe o nome local random square. Na exportação, invertemos a ordem para expor o vínculo de random square como padrão. -->

<a name="creating_a_module_namespace_object"></a>
### Como criar um objeto de namespace do módulo

A solução anterior funciona, mas fica um pouco longa e confusa. Outra saída é importar os recursos de cada módulo dentro de um *objeto de namespace do módulo*. A sintaxe é a seguinte.

```js
import * as Module from "./modules/module.js";
```

<!-- fala: A combinação de asterisco e as reúne as exportações em um objeto que escolhemos chamar de Module. -->

A declaração pega todas as exportações disponíveis em `module.js` e as disponibiliza como membros do objeto `Module`. Na prática, cada módulo ganha seu próprio namespace. Por exemplo, você pode fazer as duas chamadas abaixo.

```js
Module.function1();
Module.function2();
```

<!-- fala: Para acessar a primeira ou a segunda função, escreva o nome do objeto seguido de ponto e do nome da função. -->

Vamos voltar ao caso concreto. A pasta [module-objects](https://github.com/mdn/js-examples/tree/main/module-examples/module-objects) mostra outra versão do mesmo exemplo, agora com essa sintaxe. Nos módulos de formas, todas as exportações seguem este formato simples.

```js
export { name, draw, reportArea, reportPerimeter };
```

<!-- fala: Cada arquivo pode continuar exportando os mesmos quatro nomes, sem precisar dizer no nome qual forma desenha. -->

As importações ficam assim.

```js
import * as Canvas from "./modules/canvas.js";

import * as Square from "./modules/square.js";
import * as Circle from "./modules/circle.js";
import * as Triangle from "./modules/triangle.js";
```

<!-- fala: O arquivo principal cria quatro namespaces. Um para o canvas e um para cada forma, quadrado, círculo e triângulo. -->

Agora, para cada módulo, acesse os recursos importados pelo nome de objeto escolhido.

```js
const square = Square.draw(myCanvas.ctx, 50, 50, 100, "blue");
Square.reportArea(square.length, reportList);
Square.reportPerimeter(square.length, reportList);
```

<!-- fala: Square ponto draw desenha o quadrado azul. As duas funções que emitem o relatório também vêm do objeto Square e recebem a medida do lado e a lista de destino. -->

Assim dá para escrever o código como antes, acrescentando os nomes dos objetos onde for preciso. As importações ficam mais organizadas.

<a name="modules_and_classes"></a>
### Módulos e classes

Como adiantamos, classes também podem ser exportadas e importadas. É outra forma de evitar conflitos e é especialmente útil quando o código dos módulos já segue a orientação a objetos.

Na pasta [classes](https://github.com/mdn/js-examples/tree/main/module-examples/classes), o exemplo de desenho foi reescrito com classes do ECMAScript. O arquivo [`square.js`](https://github.com/mdn/js-examples/blob/main/module-examples/classes/modules/square.js), por exemplo, concentra todas as funcionalidades em uma única classe.

```js
class Square {
  constructor(ctx, listId, length, x, y, color) {
    // …
  }

  draw() {
    // …
  }

  // …
}
```

<!-- fala: A classe Square recebe no construtor o contexto, o identificador da lista, o tamanho, a posição e a cor. O desenho passa a ser um método da classe. -->

Em seguida, exportamos a classe.

```js
export { Square };
```

<!-- fala: A declaração de exportação agora contém só o nome da classe Square. -->

```js
// -- main.js --
import { Square } from "./modules/square.js";
```

<!-- fala: No arquivo principal, importamos a classe pelo nome, a partir do módulo do quadrado. -->

Por fim, usamos essa classe para desenhar o quadrado.

```js
const square = new Square(myCanvas.ctx, myCanvas.listId, 50, 50, 100, "blue");
square.draw();
square.reportArea();
square.reportPerimeter();
```

<!-- fala: Criamos uma instância com new e chamamos os métodos de desenho, área e perímetro. Eles já têm acesso aos dados da instância. Por isso não precisamos passar as medidas de novo. -->

<a name="aggregating_modules"></a>
## Como reunir módulos

Agora temos vários módulos com tarefas semelhantes. Quem quiser usar mais de um terá de escrever uma declaração de importação para cada um deles.

```js
import { Square } from "./modules/square.js";
import { Circle } from "./modules/circle.js";
import { Triangle } from "./modules/triangle.js";
```

<!-- fala: O código importa as classes do quadrado, do círculo e do triângulo, cada uma de um arquivo diferente. -->

Seria mais prático reunir essas exportações em um único módulo. Assim, seja qual for a quantidade de recursos de que alguém precise, basta uma declaração `import`.

```js
import { Square, Circle, Triangle } from "./modules/shapes.js";
```

<!-- fala: Agora uma única lista entre chaves pede as três classes ao arquivo shapes. -->

O exemplo [module-aggregation](https://github.com/mdn/js-examples/tree/main/module-examples/module-aggregation) parte da versão com classes e acrescenta `shapes.js`. Esse módulo reúne os recursos de `circle.js`, `square.js` e `triangle.js`. Em inglês, recebe o nome de *barrel module* porque sua única tarefa é reunir as exportações dos demais. Também movemos os submódulos para uma subpasta `shapes` dentro de `modules`. A estrutura fica assim.

```plain
modules/
  canvas.js
  shapes.js
  shapes/
    circle.js
    square.js
    triangle.js
```

<!-- fala: A pasta modules contém o arquivo do canvas, o arquivo que reúne as formas e a pasta shapes. Nessa pasta ficam os três arquivos das formas individuais. -->

```js
// -- shapes.js --
import { Circle } from "./shapes/circle.js";
import { Square } from "./shapes/square.js";
import { Triangle } from "./shapes/triangle.js";

export { Circle, Square, Triangle };
```

<!-- fala: O arquivo shapes importa as três classes dos submódulos e depois as exporta juntas. -->

Essas linhas pegam as exportações de cada submódulo e as deixam disponíveis por `shapes.js`. Mas não é preciso escrever um `import` só para depois fazer um `export`. Use `export ... from` para importar e reexportar diretamente em uma linha.

```js
export { Square } from "./shapes/square.js";
export { Triangle } from "./shapes/triangle.js";
export { Circle } from "./shapes/circle.js";
```

<!-- fala: Agora cada linha indica qual classe deve ser reexportada e de qual arquivo ela vem. -->

> **Observação.** Quando você usa essa forma, `shapes.js` apenas encaminha as exportações. Os nomes não são criados no escopo local do arquivo. Se quiser escrever código que use essas classes ali mesmo, importe-as também.

Outra possibilidade é trocar o conteúdo de `shapes.js` pela sintaxe especial `export * from`.

```js
export * from "./shapes/square.js";
export * from "./shapes/triangle.js";
export * from "./shapes/circle.js";
```

<!-- fala: O asterisco encaminha todas as exportações nomeadas de cada um dos três módulos. -->

Isso reexporta *todas* as exportações do módulo de destino, com exceção da padrão, como exportações nomeadas do módulo atual. Se você passar a exportar outro recurso em `square.js`, não precisa editar `shapes.js` junto. Só faça isso se a intenção for mesmo reexportar tudo de `square.js`. Do contrário, você pode expor algo sem querer.

Quase todas as formas de `import` que vimos têm um equivalente com `export ... from`. A exceção é a importação padrão `import x from "mod"`. A forma `export x from "mod"` não existe. É preciso usar a sintaxe especial `export { default } from`.

```js
export { x } from "mod";
export { x as v } from "mod";
export * as ns from "mod";
export { default } from "mod";
```

<!-- fala: As quatro linhas ilustram a reexportação pelo mesmo nome, com outro nome, como um namespace e, por último, como exportação padrão. -->

<a name="importing_a_module_for_its_side_effects"></a>
## Como importar um módulo pelos efeitos colaterais

Às vezes você quer executar a inicialização de um módulo sem importar nenhuma das exportações dele. Instalar um polyfill é um exemplo. Nesse caso, deixe apenas o identificador do módulo depois de `import`.

```js
import "./modules/polyfills.js";
```

<!-- fala: Esta linha carrega o arquivo de polyfills para executar seu código, sem criar nomes locais. -->

Para mais detalhes, consulte a [referência de `import`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import#import_a_module_for_its_side_effects_only).

<a name="import_declarations_are_hoisted"></a>
## Declarações de importação passam por hoisting

As declarações de importação passam por [hoisting](https://developer.mozilla.org/en-US/docs/Glossary/Hoisting). Aqui isso significa que os valores importados ficam disponíveis no código do módulo mesmo antes da linha que os declara. Os efeitos colaterais do módulo importado também ocorrem antes de começar a execução do restante do código de quem importa.

Em `main.js`, por exemplo, importar `Canvas` no meio do código ainda funcionaria.

```js
// …
const myCanvas = new Canvas("myCanvas", document.body, 480, 320);
myCanvas.create();
import { Canvas } from "./modules/canvas.js";
myCanvas.createReportList();
// …
```

<!-- fala: Primeiro aparece o uso de new Canvas e a criação da área de desenho. A declaração de importação só aparece mais abaixo no arquivo. Mesmo assim, a classe já está disponível quando a primeira linha é executada. -->

Ainda assim, é uma boa prática manter todas as importações no início do código. Isso facilita a análise das dependências.

<a name="importing_json_modules"></a>
## Como importar módulos JSON

Até agora importamos de módulos JavaScript que publicam seus dados com declarações `export`. Também dá para importar valores de módulos escritos em outras linguagens, desde que o runtime saiba interpretá-los. A especificação só define outros dois tipos de recurso, os módulos JSON e os [módulos de texto](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import/with#text_modules_type_text). Vamos examinar os módulos JSON, que são mais comuns.

Um módulo JSON é basicamente um arquivo JSON independente. Ao ser importado, fornece uma única exportação padrão com o valor obtido pela interpretação do JSON. A importação tem esta forma.

```js
import data from "./data.json" with { type: "json" };
```

<!-- fala: Importamos o valor padrão do arquivo de dados com o nome data e declaramos o tipo JSON depois da palavra with. -->

Repare no trecho extra `with { type: "json" }` no fim. É um [atributo de importação](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import/with) que pede ao runtime que verifique se o arquivo carregado é mesmo JSON. Como a linguagem central não define toda a semântica desses atributos, vamos detalhá-los no guia [Como usar módulos na web](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web#loading_non-javascript_resources). Em alguns ambientes pode ser possível importar JSON sem `with { type: "json" }`. A exigência é que, quando esse atributo é especificado, o módulo carregado precisa ser interpretado como JSON. Para o código funcionar em diferentes ambientes, é uma boa prática declarar sempre o tipo que você está importando.

Módulos de texto funcionam de forma parecida e produzem strings.

```js
import text from "./text.txt" with { type: "text" };
```

<!-- fala: Trocamos o caminho por um arquivo de texto e o atributo de tipo por text. O valor que chega é uma string. -->

<a name="dynamic_module_loading"></a>
## Carregamento dinâmico de módulos

Outra possibilidade é carregar módulos dinamicamente, só quando forem necessários. Evitar o carregamento de tudo logo no início pode melhorar bastante o desempenho. Vamos ver como funciona.

O operador [`import()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import) aceita como parâmetro o caminho do módulo e devolve uma [`Promise`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise). Quando ela se resolve com sucesso, o valor é um objeto de namespace que dá acesso às exportações. Veja [Como criar um objeto de namespace do módulo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules#creating_a_module_namespace_object). Um exemplo simples é este.

```js
import("./modules/myModule.js").then((module) => {
  // Do something with the module.
});
```

<!-- fala: A chamada de import recebe o caminho. No callback de then, o parâmetro module representa o objeto com as exportações que acabaram de chegar. -->

> **Observação.** No navegador, você pode usar a importação dinâmica na thread principal e em workers dedicados ou compartilhados. Se chamar `import()` em um service worker ou worklet, a promise será rejeitada.

Vamos a um exemplo. Na pasta [dynamic-module-imports](https://github.com/mdn/js-examples/tree/main/module-examples/dynamic-module-imports), partimos de novo da versão com classes. Desta vez, o canvas começa vazio. A página tem três botões, “Circle”, “Square” e “Triangle”. Quando alguém aperta um deles, o código carrega dinamicamente o módulo necessário e o usa para desenhar a forma correspondente.

Só alteramos os arquivos [`index.html`](https://github.com/mdn/js-examples/blob/main/module-examples/dynamic-module-imports/index.html) e [`main.js`](https://github.com/mdn/js-examples/blob/main/module-examples/dynamic-module-imports/main.js). As exportações dos módulos continuam iguais.

Em `main.js`, usamos uma chamada a [`document.querySelector()`](https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelector) para obter uma referência a cada botão. Veja o do quadrado.

```js
const squareBtn = document.querySelector(".square");
```

<!-- fala: Procuramos o elemento com a classe CSS square e guardamos a referência ao botão. -->

Depois, associamos um event listener a cada botão. Quando a pessoa clica, o módulo certo é carregado dinamicamente e desenha a forma.

```js
squareBtn.addEventListener("click", () => {
  import("./modules/square.js").then((Module) => {
    const square = new Module.Square(
      myCanvas.ctx,
      myCanvas.listId,
      50,
      50,
      100,
      "blue",
    );
    square.draw();
    square.reportArea();
    square.reportPerimeter();
  });
});
```

<!-- fala: Só no clique o código pede o módulo do quadrado. Quando ele chega, a função cria um quadrado azul, desenha a forma e registra a área e o perímetro. -->

O valor de sucesso da promise é o namespace do módulo. A classe agora é um membro desse objeto. Por isso o acesso ao construtor precisa do prefixo `Module.`, como em `Module.Square( /* … */ )`.

Outra vantagem da importação dinâmica é que ela está disponível até no contexto de um script clássico. Se o seu HTML tem uma tag `<script>` sem `type="module"`, você ainda pode reaproveitar código distribuído como módulos importando-o dinamicamente.

```html
<script>
  import("./modules/square.js").then((module) => {
    // Do something with the module.
  });
  // Other code that operates on the global scope and is not
  // ready to be refactored into modules yet.
  var btn = document.querySelector(".square");
</script>
```

<!-- fala: O script tradicional pede o módulo do quadrado com import e then. O restante do script continua usando o escopo global para procurar o botão, mesmo sem ter sido migrado para módulos. -->

<a name="top-level_await"></a>
## Await no nível superior do módulo

Dentro de um módulo existe o recurso chamado *top-level await*. Você pode usar a palavra-chave `await` no nível superior, fora de qualquer função assíncrona. Assim o módulo pode funcionar como uma grande [função assíncrona](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS/Introducing). Ele termina o trabalho assíncrono antes de os módulos que dependem dele executarem, sem bloquear a avaliação de módulos vizinhos independentes.

Vamos examinar um caso. Todos os arquivos e trechos desta seção estão na pasta [`top-level-await`](https://github.com/mdn/js-examples/tree/main/module-examples/top-level-await), que dá continuidade aos exemplos anteriores.

Primeiro vamos declarar a paleta em um arquivo [`colors.json`](https://github.com/mdn/js-examples/blob/main/module-examples/top-level-await/data/colors.json) separado.

```json
{
  "yellow": "#F4D03F",
  "green": "#52BE80",
  "blue": "#5499C7",
  "red": "#CD6155",
  "orange": "#F39C12"
}
```

<!-- fala: A paleta associa cinco nomes de cores em inglês a seus códigos hexadecimais. Temos amarelo, verde, azul, vermelho e laranja. -->

Depois criamos o módulo [`getColors.js`](https://github.com/mdn/js-examples/blob/main/module-examples/top-level-await/modules/getColors.js). Ele faz uma requisição com fetch para carregar [`colors.json`](https://github.com/mdn/js-examples/blob/main/module-examples/top-level-await/data/colors.json) e devolver os dados como objeto.

```js
// fetch request
const colors = fetch(
  "https://mdn.github.io/js-examples/module-examples/top-level-await/data/colors.json",
).then((response) => response.json());

export default await colors;
```

<!-- fala: Fetch busca o arquivo. O método json da resposta converte o conteúdo. A constante colors guarda a promise dessa operação e a exportação padrão aguarda seu resultado. -->

Preste atenção à última linha, a da exportação.

Colocamos `await` antes da constante `colors` que queremos exportar. Com isso, os outros módulos que incluem este vão esperar o download e a interpretação dos dados antes de usá-los.

```js
// -- main.js --
import colors from "./modules/getColors.js";
import { Canvas } from "./modules/canvas.js";

const circleBtn = document.querySelector(".circle");

// …
```

<!-- fala: O arquivo principal importa as cores e a classe Canvas. Quando chega a vez de procurar o botão do círculo, a paleta já está pronta. -->

Nas chamadas que criam as formas, vamos usar `colors` no lugar das strings de antes.

```js
const square = new Module.Square(
  myCanvas.ctx,
  myCanvas.listId,
  50,
  50,
  100,
  colors.blue,
);

const circle = new Module.Circle(
  myCanvas.ctx,
  myCanvas.listId,
  75,
  200,
  100,
  colors.green,
);

const triangle = new Module.Triangle(
  myCanvas.ctx,
  myCanvas.listId,
  100,
  75,
  190,
  colors.yellow,
);
```

<!-- fala: O quadrado usa a propriedade blue, o círculo usa green e o triângulo usa yellow. As três cores vêm do objeto que foi carregado do JSON. -->

Isso é útil porque o código de [`main.js`](https://github.com/mdn/js-examples/blob/main/module-examples/top-level-await/main.js) só começa a executar depois que [`getColors.js`](https://github.com/mdn/js-examples/blob/main/module-examples/top-level-await/modules/getColors.js) termina. A avaliação dos módulos independentes segue normalmente. Por exemplo, [`canvas.js`](https://github.com/mdn/js-examples/blob/main/module-examples/top-level-await/modules/canvas.js) ainda pode ser avaliado enquanto a busca pelas cores está em andamento.

Usar `await` no nível superior tem um custo e consequências importantes. Parte do [grafo de módulos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Module_graph) só poderá ser avaliada de forma assíncrona. Para saber mais, consulte a [seção do guia sobre avaliação assíncrona](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Module_graph#top-level_await_and_asynchronous_evaluation).

<a name="module_metadata"></a>
## Metadados do módulo

Scripts são executados no contexto global. Para obter informações do ambiente, podem recorrer a variáveis globais como [`window.document`](https://developer.mozilla.org/en-US/docs/Web/API/Window/document) e [`window.location`](https://developer.mozilla.org/en-US/docs/Web/API/Window/location). Cada módulo também tem seu contexto de execução, acessível por meio de um objeto [`import.meta`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import.meta) próprio. O ambiente hospedeiro define as propriedades desse objeto. A especificação central da linguagem não define nenhuma. Para saber como funciona nos navegadores, consulte [Como usar módulos na web](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web#the_import.meta_object). Para Node.js, bundlers e outros ambientes, consulte [Módulos em diferentes plataformas](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_across_platforms).

Na maioria dos ambientes com comportamento semelhante ao da web, como navegadores, Node.js e bundlers, `import.meta.url` fornece a URL do módulo. Você pode usá-la para localizar um recurso em relação ao próprio módulo.

```js
// -- modules/getColors.js --
const colorsURL = new URL("../data/colors.json", import.meta.url);
```

<!-- fala: Em get colors, usamos a URL do próprio módulo como base. Subimos uma pasta e entramos na pasta data para encontrar o arquivo de cores. -->

Assim a URL do recurso continua relativa a `getColors.js`, mesmo quando a página ou o módulo que o importa fica em outro diretório.

<a name="language_versus_host_responsibilities"></a>
## Responsabilidades da linguagem e do ambiente

Este artigo apresenta os módulos como definidos na especificação ECMAScript. Módulos JavaScript estão intimamente ligados ao ambiente que os executa. Precisam se adaptar a condições diferentes de entrada e saída, a arquiteturas variadas e às necessidades de cada projeto. Por isso, a linguagem em si define apenas estes pontos.

- A sintaxe dos recursos de módulos, como as declarações [`import`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import) e [`export`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export), [`import.meta`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import.meta) e a expressão [`import()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import).

- A construção, a vinculação e a avaliação do [grafo de módulos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Module_graph), inclusive a detecção de ciclos.

- A estrutura do [objeto de namespace do módulo](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules#creating_a_module_namespace_object).

Os pontos a seguir ficam fora das responsabilidades centrais da linguagem.

- A ideia de “arquivo”. Por convenção cada módulo costuma ter seu arquivo, mas também pode ser um objeto na memória, uma string buscada dinamicamente ou qualquer coisa que possa ser representada por um valor JavaScript.

- A estrutura da string que identifica o módulo. Pode ser uma URL, um caminho no sistema de arquivos ou qualquer outro identificador que o ambiente reconheça.

- As propriedades de `import.meta`. Todas vêm do ambiente, inclusive `import.meta.url`.

- O processo de carregamento. Cabe ao ambiente buscar os módulos e aplicar os [atributos de importação](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import/with), respeitando as exigências da linguagem, como as que se aplicam aos módulos JSON.

Na prática, navegadores, Node.js e Deno muitas vezes implementam o mesmo conjunto de recursos, o que aumenta a chance de o código funcionar em várias plataformas. Embora o exemplo deste guia rode no navegador, os conceitos centrais valem para todos os ambientes. Em [Como usar módulos na web](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web) vamos examinar os detalhes do carregamento nos navegadores, especialmente os identificadores de importação. Em [Módulos em diferentes plataformas](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_across_platforms) veremos como o sistema se integra aos demais ambientes.

<a name="see_also"></a>
## Veja também

- [Como usar módulos na web](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web)

- [Como funciona o grafo de módulos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Module_graph)

- [Módulos em diferentes plataformas](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_across_platforms)

- [Módulos JavaScript](https://v8.dev/features/modules) no v8.dev, de 2018.

- [Um mergulho ilustrado nos módulos ES](https://hacks.mozilla.org/2018/03/es-modules-a-cartoon-deep-dive/) no hacks.mozilla.org, de 2018.

- [ES6 em profundidade sobre módulos](https://hacks.mozilla.org/2015/08/es6-in-depth-modules/) no hacks.mozilla.org, de 2015.

- [Exploring JS, capítulo 16, sobre módulos](https://exploringjs.com/es6/ch_modules.html), do Dr. Axel Rauschmayer.

[Capítulo anterior](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Internationalization)
