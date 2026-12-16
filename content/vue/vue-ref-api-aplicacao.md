Uma página pode hospedar duas aplicações Vue independentes. A configuração, os registros e as dependências de cada uma acompanham a instância de aplicação. Prepare essas opções antes de montar o primeiro componente.

## Montagem e descarte

- [`createApp()`](https://vuejs.org/api/application.html#createapp) recebe o componente raiz e, opcionalmente, suas props iniciais. Devolve o objeto de aplicação.
- [`createSSRApp()`](https://vuejs.org/api/application.html#createssrapp) prepara a hidratação de uma árvore gerada no servidor.
- [`app.mount()`](https://vuejs.org/api/application.html#app-mount) recebe um seletor ou elemento e devolve a instância pública da raiz. Chame uma vez por aplicação.
- [`app.unmount()`](https://vuejs.org/api/application.html#app-unmount) desmonta a árvore e executa os hooks de descarte associados.
- [`app.onUnmount()`](https://vuejs.org/api/application.html#app-onunmount) registra uma função de limpeza da aplicação. Está disponível desde o Vue 3.5.

```js
import { createApp, inject } from 'vue'
import App from './App.vue'

const app = createApp(App)
app.config.idPrefix = 'catalogo'
app.provide('idioma', 'pt-BR')
const idioma = app.runWithContext(() => inject('idioma'))
const aoMudar = () => console.log(idioma, navigator.onLine)
window.addEventListener('online', aoMudar)
app.onUnmount(() => window.removeEventListener('online', aoMudar))
app.mount('#catalogo')
```

Remova a aplicação com `app.unmount()` antes de retirar seu contêiner. O callback solta o listener externo. Em outra área da mesma página, escolha outro prefixo para os identificadores gerados.

## Registros e contexto

- [`app.component()`](https://vuejs.org/api/application.html#app-component) registra um componente pelo nome. Com um único argumento, consulta uma definição já registrada.
- [`app.directive()`](https://vuejs.org/api/application.html#app-directive) registra uma diretiva da aplicação ou recupera sua definição pelo nome.
- [`app.use()`](https://vuejs.org/api/application.html#app-use) instala um plugin com opções e evita instalar o mesmo plugin duas vezes.
- [`app.mixin()`](https://vuejs.org/api/application.html#app-mixin) adiciona opções a todos os componentes. Em código novo, composables deixam a origem das dependências mais visível.
- [`app.provide()`](https://vuejs.org/api/application.html#app-provide) associa uma chave a uma dependência disponível aos descendentes.
- [`app.runWithContext()`](https://vuejs.org/api/application.html#app-runwithcontext) executa uma função síncrona permitindo consultar injeções fora de um componente. Resolva a dependência antes de qualquer suspensão.
- [`app.version`](https://vuejs.org/api/application.html#app-version) informa a versão do Vue usada pela aplicação.

## Diagnóstico e compilação

- [`app.config`](https://vuejs.org/api/application.html#app-config) reúne as opções globais dessa aplicação. Configure propriedades individuais antes da montagem.
- [`app.config.errorHandler`](https://vuejs.org/api/application.html#app-config-errorhandler) recebe erros não tratados da árvore, a instância associada quando disponível e a origem informada pelo Vue.
- [`app.config.warnHandler`](https://vuejs.org/api/application.html#app-config-warnhandler) filtra avisos de desenvolvimento. Retire o filtro após investigar o problema.
- [`app.config.performance`](https://vuejs.org/api/application.html#app-config-performance) ativa marcações de desempenho do Vue em ambientes de desenvolvimento compatíveis.
- [`app.config.compilerOptions`](https://vuejs.org/api/application.html#app-config-compileroptions) personaliza o compilador usado em execução. Para SFCs pré-compilados, configure o plugin de build.
- [`app.config.globalProperties`](https://vuejs.org/api/application.html#app-config-globalproperties) disponibiliza propriedades nas instâncias. Um dado local de mesmo nome tem precedência.
- [`app.config.optionMergeStrategies`](https://vuejs.org/api/application.html#app-config-optionmergestrategies) define como opções personalizadas de componentes são combinadas com opções herdadas.
- [`app.config.idPrefix`](https://vuejs.org/api/application.html#app-config-idprefix) personaliza os IDs de `useId`. Use o mesmo prefixo no servidor e no cliente da mesma aplicação.
- [`app.config.throwUnhandledErrorInProduction`](https://vuejs.org/api/application.html#app-config-throwunhandlederrorinproduction) permite relançar erros ainda sem tratamento na distribuição de produção. Avalie como a infraestrutura captura esses erros antes de ativá-la.
