**JavaScript** (**JS**) é uma linguagem de programação leve, interpretada ou [compilada just-in-time](https://developer.mozilla.org/en-US/docs/Glossary/Just_In_Time_Compilation), em que [funções são valores de primeira classe](https://developer.mozilla.org/en-US/docs/Glossary/First-class_Function). Seu uso mais conhecido é como linguagem de script das páginas da web. Mas ela também aparece em [muitos ambientes fora do navegador](https://en.wikipedia.org/wiki/JavaScript#Other_usage), como [Node.js](https://developer.mozilla.org/en-US/docs/Glossary/Node.js), [Apache CouchDB](https://couchdb.apache.org/) e [Adobe Acrobat](https://opensource.adobe.com/dc-acrobat-sdk-docs/acrobatsdk/). JavaScript é uma linguagem [baseada em protótipos](https://developer.mozilla.org/en-US/docs/Glossary/Prototype-based_programming), com [coleta de lixo](https://developer.mozilla.org/en-US/docs/Glossary/Garbage_collection) e [tipagem dinâmica](https://developer.mozilla.org/en-US/docs/Glossary/Dynamic_typing). Ela aceita vários paradigmas de programação, entre eles o imperativo, o funcional e o orientado a objetos.

Entre as possibilidades dinâmicas do JavaScript estão a criação de objetos em tempo de execução, listas de parâmetros de tamanho variável e o uso de variáveis para guardar funções. Também é possível criar scripts dinamicamente com [`eval`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval), inspecionar objetos com [`for...in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in) e com os [métodos utilitários de `Object`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object#static_methods) e recuperar o código-fonte. As funções JavaScript guardam o texto que as define, que pode ser recuperado com [`toString()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/toString).

Esta seção trata da linguagem JavaScript em si. As funcionalidades específicas de páginas da web e de outros ambientes que executam JavaScript têm documentação própria. Para conhecer as [APIs](https://developer.mozilla.org/en-US/docs/Glossary/API) específicas de páginas web, consulte [Web APIs](https://developer.mozilla.org/en-US/docs/Web/API) e [DOM](https://developer.mozilla.org/en-US/docs/Glossary/DOM).

Dois padrões definem o JavaScript. São eles a [especificação da linguagem ECMAScript](https://tc39.es/ecma262/), ECMA-262, e a [especificação da API de internacionalização do ECMAScript](https://tc39.es/ecma402/), ECMA-402. A equipe da MDN procura documentar cada recurso assim que um navegador o implementa. Por isso, quando os navegadores já implementam algumas [propostas de novos recursos do ECMAScript](https://github.com/tc39/proposals), os artigos e exemplos da MDN podem usá-las. Na maioria das vezes isso ocorre entre os [estágios](https://tc39.es/process-document/) 3 e 4, geralmente antes da publicação oficial da especificação.

Cuidado para não confundir JavaScript com a [linguagem Java](https://en.wikipedia.org/wiki/Java_%28programming_language%29). **É incorreto chamar JavaScript de “Java interpretado”.** Tanto Java quanto JavaScript são marcas comerciais ou marcas registradas da Oracle nos Estados Unidos e em outros países. As duas linguagens têm sintaxe, semântica e usos bem diferentes.

A documentação dos recursos centrais da linguagem JavaScript, em sua maior parte [ECMAScript puro](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/JavaScript_technologies_overview), inclui duas partes.

- [Guia de JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)
- [Referência de JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference)

Para saber mais sobre as especificações e as tecnologias relacionadas ao JavaScript, consulte a [visão geral das tecnologias JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/JavaScript_technologies_overview).

<a name="beginners_tutorials"></a>
## Tutoriais para iniciantes

Os [módulos fundamentais de desenvolvimento web](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core) da MDN oferecem tutoriais atuais sobre os fundamentos de JavaScript.

- [Seu primeiro site, agora com interatividade](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website/Adding_interactivity). Se você está começando do zero no desenvolvimento web, este artigo dá uma primeira ideia do que é JavaScript e de como usá-lo.
- [Scripts dinâmicos com JavaScript](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting). O módulo se concentra no essencial da linguagem e em alguns temas importantes ao redor dela. Ao estudá-los, você constrói uma base sólida para continuar.
- [Frameworks e bibliotecas JavaScript](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Frameworks_libraries). Os frameworks JavaScript são uma parte essencial do front-end moderno. Eles oferecem ferramentas já testadas para construir aplicações web interativas que conseguem crescer. Muitas empresas os adotam como parte do conjunto padrão de ferramentas. É por isso que tantas vagas de front-end pedem experiência com frameworks. Esta série de artigos ajuda você a dar os primeiros passos nesse assunto.

<a name="javascript_guides"></a>
## Guias de JavaScript

<a name="fundamental_language_guides"></a>
### Fundamentos da linguagem

- [Guia de JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide). Um estudo bem mais detalhado da linguagem para quem já tem experiência em programação, seja em JavaScript ou em outra linguagem.

<a name="intermediate"></a>
### Nível intermediário

- [Objetos avançados em JavaScript](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Advanced_JavaScript_objects). Entender como funciona a orientação a objetos em JavaScript ajuda a aprofundar o conhecimento da linguagem e a escrever código mais eficiente. Este módulo acompanha você nesse processo.
- [JavaScript assíncrono](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS). Conheça a programação [assíncrona](https://developer.mozilla.org/en-US/docs/Glossary/Asynchronous) em JavaScript, por que ela importa e como usá-la para lidar com operações que poderiam bloquear a execução, como buscar recursos em um servidor.
- [APIs web do lado do cliente](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Client-side_APIs). Entenda o que são APIs e aprenda a usar algumas das mais comuns no trabalho de desenvolvimento.
- [Visão geral da linguagem JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Language_overview). Um panorama da sintaxe e da semântica fundamentais para quem vem de outras linguagens e quer começar rapidamente.
- [Estruturas de dados do JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures). Conheça as estruturas de dados disponíveis na linguagem.
- [Comparações de igualdade e identidade](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness). JavaScript oferece três maneiras de comparar valores. São a igualdade estrita com `===`, a igualdade com conversão de tipos usando `==` e o método [`Object.is()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is).
- [Enumeração e origem das propriedades](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Enumerability_and_ownership_of_properties). Entenda como cada método que percorre as propriedades de um objeto trata as propriedades enumeráveis, as que pertencem ao próprio objeto e as herdadas.
- [Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures). Uma closure combina uma função e o ambiente léxico em que essa função foi declarada.

<a name="advanced"></a>
### Nível avançado

- [Herança e cadeia de protótipos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain). Uma explicação da herança baseada em protótipos, um mecanismo muitas vezes mal compreendido e subestimado.
- [Gerenciamento de memória](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management). Conheça o ciclo de vida da memória e a coleta de lixo em JavaScript.
- [Comunicação e coordenação entre agentes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Agent_communication_and_coordination). Aprenda a compartilhar memória e coordenar o acesso a ela com `SharedArrayBuffer`, `Atomics` e `postMessage()`.

<a name="reference"></a>
## Referência

Explore a documentação completa na [referência de JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference).

- [Objetos padrão](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects). Conheça os objetos integrados à linguagem, entre eles [`Array`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array), [`Boolean`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Boolean), [`Error`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error), [`Function`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function), [`JSON`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON), [`Math`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math), [`Number`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number), [`Object`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object), [`RegExp`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp), [`String`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String), [`Map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map), [`Set`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set), [`WeakMap`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap) e [`WeakSet`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakSet).
- [Expressões e operadores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators). Veja como se comportam [`instanceof`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/instanceof), [`typeof`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof), [`new`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new), [`this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this) e outros operadores do JavaScript. Aprenda também como funciona a [precedência de operadores](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence).
- [Instruções e declarações](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements). Entenda como funcionam [`do...while`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/do...while), [`for...in`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in), [`for...of`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of), [`try...catch`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch), [`let`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let), [`var`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var), [`const`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const), [`if...else`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else), [`switch`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch) e várias outras instruções e palavras-chave da linguagem.
- [Funções](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions). Aprenda a trabalhar com funções de JavaScript para desenvolver suas aplicações.
- [Classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes). As classes são a forma mais indicada de aplicar a programação orientada a objetos em JavaScript.
