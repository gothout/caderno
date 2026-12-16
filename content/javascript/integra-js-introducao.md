Neste capítulo, você vai conhecer o JavaScript e entender alguns conceitos fundamentais da linguagem.

<a name="what_you_should_already_know"></a>
## O que você já deve saber

Para acompanhar este guia, é bom ter alguns conhecimentos básicos.

- Uma noção geral de como funcionam a internet e a World Wide Web ([WWW](https://developer.mozilla.org/en-US/docs/Glossary/World_Wide_Web)).
- Familiaridade com o uso da linguagem de marcação de hipertexto ([HTML](https://developer.mozilla.org/en-US/docs/Glossary/HTML)).
- Alguma experiência com programação. Se você está começando agora, experimente um dos tutoriais indicados na página principal de [JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript).

<a name="where_to_find_javascript_information"></a>
## Onde encontrar informações sobre JavaScript

A documentação de JavaScript da MDN conta com os seguintes materiais.

- [Páginas dinâmicas com JavaScript](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting) reúne guias em uma sequência pensada para quem está começando e apresenta os conceitos básicos de programação e da internet.
- O [Guia de JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide), que você está lendo agora, dá uma visão geral da linguagem e dos seus objetos.
- A [Referência de JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference) apresenta em detalhes os recursos da linguagem para você consultar.

<a name="what_is_javascript"></a>
## O que é JavaScript?

JavaScript é uma linguagem de script orientada a objetos que roda em diferentes plataformas. Ela permite dar interatividade às páginas da web com animações complexas, botões que respondem a cliques, menus pop-up e outros recursos. Também há ambientes avançados para usar JavaScript no servidor, como o Node.js. Com eles, um site pode fazer muito mais do que disponibilizar arquivos para download. Pode, por exemplo, permitir que pessoas em vários computadores trabalhem juntas em tempo real. Dentro de um ambiente que executa JavaScript, como o navegador, é possível conectar a linguagem aos objetos desse ambiente e controlá-los por meio de código.

JavaScript traz uma biblioteca padrão de objetos, como `Array`, `Map` e `Math`, e um núcleo de recursos da linguagem, como operadores, estruturas de controle e instruções. Com objetos adicionais, é possível estender esse núcleo para vários usos.

- O _JavaScript no cliente_ acrescenta objetos para controlar o navegador e o _Document Object Model_ (DOM). Com essas extensões, uma aplicação pode, por exemplo, inserir elementos em um formulário HTML e reagir a eventos provocados pelo usuário, como cliques do mouse, o preenchimento de campos e a navegação entre páginas.
- O _JavaScript no servidor_ acrescenta objetos que ajudam a executar código nesse ambiente. As extensões do lado do servidor permitem que uma aplicação se comunique com um banco de dados, mantenha informações entre uma chamada da aplicação e a seguinte ou manipule arquivos no servidor.

Isso quer dizer que, no navegador, o JavaScript pode alterar a aparência da página ao modificar o DOM. Da mesma forma, o código JavaScript que roda com Node.js no servidor pode responder a requisições específicas enviadas pelo código que está em execução no navegador.

<a name="javascript_and_java"></a>
## JavaScript e Java

JavaScript e Java têm alguns pontos em comum e diferenças fundamentais em outros. JavaScript lembra Java, mas dispensa a tipagem estática e a verificação rígida de tipos de Java. O JavaScript segue boa parte da sintaxe das expressões, das convenções de nomes e das estruturas básicas de controle de fluxo de Java. Foi por causa dessas semelhanças que a linguagem, antes chamada LiveScript, passou a se chamar JavaScript.

Em Java, declarações estabelecem um sistema de classes durante a compilação. Já o sistema de JavaScript atua durante a execução e se apoia em um conjunto pequeno de tipos de dados que representam valores numéricos, booleanos e strings. O modelo de objetos de JavaScript se baseia em protótipos, uma alternativa ao modelo mais comum, baseado em classes. Os protótipos permitem herança dinâmica. Isso significa que os recursos herdados podem variar de um objeto para outro. JavaScript também aceita funções sem exigências especiais de declaração. Uma função pode ser propriedade de um objeto e atuar como um método com tipagem flexível.

JavaScript dá bastante liberdade a quem programa, em comparação com Java. Você dispensa a declaração prévia de todas as variáveis, classes e métodos. Pode trabalhar sem se preocupar em classificar os métodos como públicos, privados ou protegidos e sem precisar implementar interfaces. As variáveis, os parâmetros e os valores de retorno das funções ficam sem indicação explícita do tipo.

Java é uma linguagem baseada em classes, projetada para oferecer rapidez de execução e segurança de tipos. Essa segurança impede, por exemplo, transformar por um cast um número inteiro em referência a um objeto ou acessar memória privada corrompendo o bytecode de Java. Nesse modelo, os programas são compostos inteiramente de classes e seus métodos. A herança entre classes e a tipagem forte de Java geralmente exigem hierarquias de objetos com alto grau de acoplamento. Essas exigências tornam a programação em Java mais complexa do que a programação em JavaScript.

Em sua concepção, o JavaScript segue a tradição de linguagens menores e de tipagem dinâmica, como HyperTalk e dBase. Essas linguagens de script colocam ferramentas de programação ao alcance de um público muito mais amplo. A sintaxe é mais fácil, várias funcionalidades especializadas já vêm prontas e a criação de objetos exige poucos passos.

| JavaScript | Java |
| --- | --- |
| Segue a orientação a objetos, sem uma separação rígida entre tipos de objeto. A herança acontece por protótipos. É possível adicionar propriedades e métodos dinamicamente aos objetos. | Baseia-se em classes. Há uma divisão entre classes e instâncias e toda a herança passa pela hierarquia de classes. Essas classes e instâncias não admitem a adição dinâmica de propriedades ou métodos. |
| Você não declara o tipo de dado das variáveis. A tipagem é dinâmica e fraca. | É obrigatório definir o tipo de dado das variáveis. A tipagem é estática e forte. |
| No contexto de uma página no navegador, o script não pode gravar automaticamente no disco rígido. | Pode gravar automaticamente no disco rígido. |

<a name="javascript_and_the_ecmascript_specification"></a>
## JavaScript e a especificação ECMAScript

A [Ecma International](https://ecma-international.org/), associação europeia para a padronização dos sistemas de informação e comunicação, é responsável pela padronização do JavaScript. A sigla ECMA originalmente significava _European Computer Manufacturers Association_, a associação europeia de fabricantes de computadores. O objetivo da iniciativa é oferecer uma linguagem de programação internacional padronizada, baseada no JavaScript. Essa versão padronizada se chama ECMAScript e tem o mesmo comportamento em todas as aplicações que seguem o padrão. Por ser um padrão aberto, empresas podem usá-lo para desenvolver suas próprias implementações de JavaScript. O padrão ECMAScript está documentado na especificação ECMA-262.

A [ISO](https://www.iso.org/home.html), Organização Internacional de Normalização, também aprovou o padrão ECMA-262 com o nome ISO-16262. A especificação está disponível no [site da Ecma International](https://ecma-international.org/publications-and-standards/standards/ecma-262/). O Document Object Model (DOM) fica fora do escopo da especificação ECMAScript. A padronização do DOM cabe ao [World Wide Web Consortium (W3C)](https://www.w3.org/) e ao [WHATWG (Web Hypertext Application Technology Working Group)](https://whatwg.org/), em conjunto ou separadamente. O DOM define como os objetos de um documento HTML ficam disponíveis para o seu script. Para conhecer melhor as tecnologias envolvidas na programação em JavaScript, consulte o artigo [Visão geral das tecnologias de JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/JavaScript_technologies_overview).

<a name="javascript_documentation_versus_the_ecmascript_specification"></a>
### Quando consultar a documentação de JavaScript e quando usar a especificação ECMAScript

A especificação ECMAScript estabelece uma série de requisitos para implementar a linguagem. Ela é útil para quem quer implementar recursos de acordo com o padrão em sua própria implementação ou em um motor de execução de ECMAScript, como o SpiderMonkey do Firefox ou o V8 do Chrome.

A especificação ECMAScript tem um público diferente de quem programa scripts. Para tirar dúvidas ao escrever um script, consulte a documentação de JavaScript.

A terminologia e a sintaxe usadas na especificação ECMAScript podem parecer estranhas a quem programa em JavaScript. A forma de descrever a linguagem pode mudar na especificação, mas a linguagem continua a mesma. JavaScript oferece todas as funcionalidades previstas na especificação ECMAScript.

A documentação de JavaScript aborda os aspectos da linguagem relevantes para quem desenvolve em JavaScript.

<a name="getting_started_with_javascript"></a>
## Primeiros passos com JavaScript

Para começar a usar JavaScript, basta ter um navegador moderno. As versões recentes de [Firefox](https://www.firefox.com/en-US/), [Chrome](https://www.google.com/chrome/index.html), [Microsoft Edge](https://explore.microsoft.com/en-us/edge) e [Safari](https://www.apple.com/safari/) oferecem suporte aos recursos estudados neste guia.

Uma ferramenta muito útil para explorar a linguagem é o console de JavaScript, às vezes chamado de console web ou simplesmente console. Nele você pode digitar código JavaScript e executá-lo na página que está aberta.

As capturas de tela deste capítulo mostram o [console web do Firefox](https://firefox-source-docs.mozilla.org/devtools-user/web_console/). Todos os navegadores modernos vêm com um console que funciona de maneira parecida.

<a name="opening_the_console"></a>
### Como abrir o console

O caminho exato para abrir o console varia conforme o navegador.

- [Abrir o console no Firefox](https://firefox-source-docs.mozilla.org/devtools-user/web_console/#opening-the-web-console)
- [Abrir o console no Chrome](https://developer.chrome.com/docs/devtools/open)
- [Abrir o console no Microsoft Edge](https://learn.microsoft.com/en-us/microsoft-edge/devtools/console/)

<a name="entering_and_running_javascript"></a>
### Como digitar e executar JavaScript

O console aparece na parte inferior da janela do navegador. Na parte de baixo do próprio console, há uma linha para digitar o código JavaScript. O resultado aparece no painel logo acima.

![Janela do navegador com o console web aberto embaixo. Duas linhas mostram a entrada e a saída. Abaixo delas, há um espaço para digitar.](./biblioteca/javascript/2019-04-04_00-15-29.png)

O console funciona como `eval` ao devolver o resultado da última expressão digitada. Para simplificar, imagine que, sempre que você digita algo no console, ele envolve o texto em uma chamada a `eval` e passa o resultado para `console.log`. O efeito seria parecido com o deste código.

```js
console.log(eval("3 + 5"));
```

<!-- fala: A expressão recebida como texto diz três mais cinco. A função eval calcula a soma, e o console mostra oito. -->

<a name="multi-line_input_in_the_console"></a>
### Como digitar várias linhas no console

Por padrão, quando você digita uma linha de código e pressiona **Enter** ou **Return**, dependendo do teclado, o console executa o texto digitado. Há algumas maneiras de escrever várias linhas antes de executar.

- Se o que você digitou estiver incompleto, por exemplo, `function foo() {`, o console interpreta **Enter** como uma quebra de linha e deixa você continuar a digitar na linha seguinte.
- Se você segurar **Shift** ao pressionar **Enter**, o console também insere uma quebra de linha e permite continuar na próxima.
- No Firefox, há ainda o [modo de entrada em várias linhas](https://firefox-source-docs.mozilla.org/devtools-user/web_console/the_command_line_interpreter/index.html#multi-line-mode). Esse modo abre um pequeno editor para você escrever várias linhas e executar tudo de uma vez quando terminar.

Para começar a escrever JavaScript, abra o console, copie o código abaixo e cole-o no prompt de entrada.

```js
(function () {
  "use strict";
  /* Start of your code */
  function greetMe(yourName) {
    alert(`Hello ${yourName}`);
  }

  greetMe("World");
  /* End of your code */
})();
```

<!-- fala: Uma função sem nome é definida e chamada na mesma hora. Dentro dela, ativamos o modo estrito. A função greet Me recebe um nome e abre um alerta com a saudação Hello seguida desse nome. Ao chamar a função com a palavra World, aparece a mensagem Hello World. -->

Pressione **Enter** e veja o que acontece no navegador!

<a name="whats_next"></a>
## Próximos passos

Nas próximas páginas, o guia apresenta a sintaxe e os recursos de JavaScript para que você possa escrever aplicações mais complexas.

Por enquanto, lembre-se de incluir sempre `(function(){"use strict";` antes do seu código e `})();` no final. Os artigos sobre [strict mode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode) e [IIFE](https://developer.mozilla.org/en-US/docs/Glossary/IIFE) explicam em detalhes para que isso serve. Por ora, pense em dois efeitos.

1. Evitar certos comportamentos da linguagem que costumam confundir quem está começando.
2. Evitar que trechos de código executados no console interfiram uns nos outros. Isso impede, por exemplo, que algo criado em uma execução seja usado em outra sem você perceber.
