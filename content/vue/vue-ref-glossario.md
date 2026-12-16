Leia este trecho como uma pequena revisão do vocabulário. O arquivo define um componente. Cada vez que a aplicação o monta, nasce uma instância com a própria ref. A função de renderização cria uma descrição do botão e o renderizador mantém o elemento correspondente atualizado.

```vue
<script setup>
import { ref } from 'vue'
const visitas = ref(0)
</script>

<template>
  <button @click="visitas++">Visitas: {{ visitas }}</button>
</template>
```

## Da definição do componente ao evento

- [`async component`](https://vuejs.org/glossary/#async-component) é um componente cuja definição pode ser carregada quando a tela precisa dele.
- [`compiler macro`](https://vuejs.org/glossary/#compiler-macro) é uma instrução reconhecida pelo compilador, como `defineProps` em script setup.
- [`component`](https://vuejs.org/glossary/#component) é uma definição reutilizável de interface. Duas instâncias do contador acima podem manter totais diferentes.
- [`composable`](https://vuejs.org/glossary/#composable) é uma função que organiza lógica com recursos da Composition API, como `useContagem`.
- [`Composition API`](https://vuejs.org/glossary/#composition-api) é o conjunto de funções que permite agrupar estado, efeitos e hooks conforme uma responsabilidade.
- [`custom element`](https://vuejs.org/glossary/#custom-element) é uma tag registrada na plataforma do navegador, por exemplo `<leitura-cartao>`.
- [`directive`](https://vuejs.org/glossary/#directive) é um comportamento indicado na marcação do Vue. `v-if` controla a existência de uma parte da árvore.
- [`dynamic component`](https://vuejs.org/glossary/#dynamic-component) é escolhido durante a execução por um valor em `is`.
- [`effect`](https://vuejs.org/glossary/#effect) é uma função cujo trabalho pode ser repetido quando dados acompanhados mudam.
- [`event`](https://vuejs.org/glossary/#event) é uma notificação. O clique do navegador e uma emissão de `reservar` pelo componente têm origens e regras de propagação distintas.

## Estrutura, escopo e composição

- [`fragment`](https://vuejs.org/glossary/#fragment) representa um grupo de nós sem exigir um elemento extra ao redor.
- [`functional component`](https://vuejs.org/glossary/#functional-component) gera a interface por uma função de props e contexto, sem o estado de uma instância convencional.
- [`hoisting`](https://vuejs.org/glossary/#hoisting) é o deslocamento de uma definição ou cálculo para um escopo externo. Pode evitar recriar algo que permanece igual.
- [`cache static`](https://vuejs.org/glossary/#cache-static) é a reutilização pelo compilador de partes estáticas entre renderizações.
- [`in-DOM template`](https://vuejs.org/glossary/#in-dom-template) é uma marcação que o navegador já analisou como HTML antes de o Vue compilá-la. A capitalização e a estrutura permitida pelo HTML importam.
- [`inject`](https://vuejs.org/glossary/#inject) recupera um valor disponibilizado por um ancestral ou pela aplicação.
- [`lifecycle hooks`](https://vuejs.org/glossary/#lifecycle-hooks) são pontos do ciclo da instância em que uma ação pode ser registrada, como montagem e descarte.
- [`macro`](https://vuejs.org/glossary/#macro) é uma construção transformada pelo compilador. A disponibilidade depende do contexto em que o código é compilado.
- [`named slot`](https://vuejs.org/glossary/#named-slot) é uma posição identificada por nome no conteúdo do componente, como `#rodape`.
- [`Options API`](https://vuejs.org/glossary/#options-api) organiza o componente em opções como `data`, `methods` e `computed`.
- [`plugin`](https://vuejs.org/glossary/#plugin) é uma extensão instalada por `app.use` que pode configurar serviços e recursos de uma aplicação.
- [`prop`](https://vuejs.org/glossary/#prop) é uma entrada declarada para um componente, fornecida por quem o utiliza.
- [`provide / inject`](https://vuejs.org/glossary/#provide-inject) é o mecanismo que disponibiliza e recupera dependências ao longo de uma árvore.

## Estado, renderização e agendamento

- [`reactive effect`](https://vuejs.org/glossary/#reactive-effect) é uma execução que registra leituras reativas e pode responder a mudanças futuras. A renderização do contador depende da ref de visitas.
- [`reactivity`](https://vuejs.org/glossary/#reactivity) é a capacidade de manter consumidores sincronizados com as mudanças das fontes acompanhadas.
- [`Reactivity API`](https://vuejs.org/glossary/#reactivity-api) reúne funções para criar, converter e observar estado reativo.
- [`ref`](https://vuejs.org/glossary/#ref) é um recipiente reativo com `.value` no JavaScript. Também é o nome do atributo usado para acessar um elemento no template.
- [`render function`](https://vuejs.org/glossary/#render-function) é uma função que produz os nós virtuais que descrevem a saída.
- [`scheduler`](https://vuejs.org/glossary/#scheduler) organiza trabalhos pendentes e agrupa atualizações para reduzir renderizações repetidas.
- [`scoped slot`](https://vuejs.org/glossary/#scoped-slot) permite ao pai preencher uma posição recebendo dados que o filho fornece.
- [`SFC`](https://vuejs.org/glossary/#sfc) abrevia Single-File Component.
- [`side effect`](https://vuejs.org/glossary/#side-effect) é uma ação observável fora de um cálculo, como uma consulta à API ou uma gravação.
- [`Single-File Component`](https://vuejs.org/glossary/#single-file-component) é um arquivo Vue que pode conter template, script e estilos da mesma definição.
- [`slot`](https://vuejs.org/glossary/#slot) é um ponto de inserção de conteúdo fornecido pelo componente pai.
- [`template ref`](https://vuejs.org/glossary/#template-ref) associa um elemento ou componente montado a uma referência acessível no script.
- [`VDOM`](https://vuejs.org/glossary/#vdom) abrevia virtual DOM.
- [`virtual DOM`](https://vuejs.org/glossary/#virtual-dom) é uma representação em memória da interface que serve de base para comparar mudanças e aplicar atualizações.
- [`VNode`](https://vuejs.org/glossary/#vnode) é um nó dessa representação. Um VNode de botão descreve, entre outras coisas, a tag, as propriedades e o conteúdo.
- [`Web Component`](https://vuejs.org/glossary/#web-component) é um componente baseado em tecnologias padronizadas do navegador, incluindo Custom Elements e, conforme o caso, Shadow DOM.

Para praticar, substitua a contagem por uma prop e comunique o clique com um evento. Identifique quem passa a possuir o estado e em qual componente o valor precisa ser atualizado.
