Para decidir entre as funções reativas, comece pela responsabilidade do valor. A quantidade de páginas lidas é uma entrada. A porcentagem de conclusão é uma relação matemática. Guardar a página no dispositivo é um efeito que depende de uma mudança.

## Estado e projeções

- [`ref()`](https://vuejs.org/api/reactivity-core.html#ref) cria uma referência mutável acessada por `.value` em JavaScript. Objetos comuns recebem conversão reativa profunda.
- [`computed()`](https://vuejs.org/api/reactivity-core.html#computed) produz um valor derivado com cache. Um par de funções `get` e `set` permite escrita controlada.
- [`reactive()`](https://vuejs.org/api/reactivity-core.html#reactive) envolve um objeto em um Proxy reativo profundo. Altere o Proxy devolvido para que os efeitos percebam a mudança.
- [`readonly()`](https://vuejs.org/api/reactivity-core.html#readonly) oferece uma visão de leitura profunda. Mudanças feitas pela origem reativa continuam chegando a quem consulta essa visão.

```js
import { ref, computed, readonly, watch } from 'vue'

const pagina = ref(1)
const progresso = computed(() => Math.round(pagina.value / 80 * 100))
const leitura = readonly(pagina)
const parar = watch(pagina, (atual, anterior) => {
  console.log('Movimento', anterior, atual, progresso.value)
})
function avancar() {
  if (leitura.value < 80) pagina.value++
}
avancar()
```

Chame `parar()` quando encerrar a sessão. Se fizer várias alterações síncronas, o watcher padrão pode apresentar o resultado agrupado.

## Ações e momento da execução

- [`watchEffect()`](https://vuejs.org/api/reactivity-core.html#watcheffect) executa a função imediatamente e acompanha as dependências lidas na parte síncrona. Uma função de limpeza pode liberar o trabalho anterior.
- [`watchPostEffect()`](https://vuejs.org/api/reactivity-core.html#watchposteffect) programa esse efeito para depois da atualização do DOM do componente.
- [`watchSyncEffect()`](https://vuejs.org/api/reactivity-core.html#watchsynceffect) executa sem agrupamento a cada mudança observada. Evite usar em listas que recebem muitas alterações.
- [`watch()`](https://vuejs.org/api/reactivity-core.html#watch) observa fontes explícitas. O callback recebe o valor novo, o anterior e uma função de registro de limpeza. Opções como `immediate`, `deep`, `once` e `flush` controlam o comportamento.
- [`onWatcherCleanup()`](https://vuejs.org/api/reactivity-core.html#onwatchercleanup) associa uma limpeza ao watcher ativo desde a versão 3.5. Registre durante a parte síncrona da execução, antes de aguardar uma promessa.

Para suspender temporariamente um watcher em versões recentes, use `pause()` e `resume()` no controle retornado. `stop()` encerra a observação.
