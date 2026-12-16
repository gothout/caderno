Registre hooks durante a parte síncrona do setup. O Vue associa cada callback à instância que estava ativa naquele momento. Uma função chamada dentro do setup também pode registrar hooks, o que permite encapsular o ciclo de um recurso em um composable.

## Entrada e saída da árvore

- [`onMounted()`](https://vuejs.org/api/composition-api-lifecycle.html#onmounted) roda quando o DOM do componente foi inserido no contêiner e os filhos síncronos foram montados. É um bom ponto para inicializar uma biblioteca de interface.
- [`onUpdated()`](https://vuejs.org/api/composition-api-lifecycle.html#onupdated) executa depois de uma atualização do DOM. Se precisar reagir a um dado específico, considere um watcher com `flush: 'post'`.
- [`onUnmounted()`](https://vuejs.org/api/composition-api-lifecycle.html#onunmounted) permite limpar recursos externos depois que os filhos foram desmontados e os efeitos da instância foram encerrados.
- [`onBeforeMount()`](https://vuejs.org/api/composition-api-lifecycle.html#onbeforemount) ocorre antes da primeira montagem. O estado reativo está pronto, mas os nós ainda não foram criados.
- [`onBeforeUpdate()`](https://vuejs.org/api/composition-api-lifecycle.html#onbeforeupdate) permite ler o DOM anterior à aplicação das mudanças pendentes.
- [`onBeforeUnmount()`](https://vuejs.org/api/composition-api-lifecycle.html#onbeforeunmount) permite desfazer uma integração enquanto a instância ainda funciona.

```vue
<script setup>
import { onBeforeUpdate, onUpdated, useTemplateRef, ref } from 'vue'
const painel = useTemplateRef('painel')
const aberto = ref(false)
let alturaAnterior
onBeforeUpdate(() => { alturaAnterior = painel.value.offsetHeight })
onUpdated(() => console.log(alturaAnterior, painel.value.offsetHeight))
</script>

<template>
  <section ref="painel">
    <button @click="aberto = !aberto">Sinopse</button>
    <p v-if="aberto">Uma travessia pelo litoral.</p>
  </section>
</template>
```

## Falhas, cache e servidor

- [`onErrorCaptured()`](https://vuejs.org/api/composition-api-lifecycle.html#onerrorcaptured) recebe erros de descendentes. Retornar `false` interrompe a propagação. Ao mostrar uma tela de erro, retire a subárvore que falhou.
- [`onRenderTracked()`](https://vuejs.org/api/composition-api-lifecycle.html#onrendertracked) revela em desenvolvimento as leituras acompanhadas pelo efeito de renderização.
- [`onRenderTriggered()`](https://vuejs.org/api/composition-api-lifecycle.html#onrendertriggered) mostra em desenvolvimento qual operação reativa provocou uma atualização.
- [`onActivated()`](https://vuejs.org/api/composition-api-lifecycle.html#onactivated) acompanha a entrada de uma instância mantida por `KeepAlive`, incluindo sua primeira montagem.
- [`onDeactivated()`](https://vuejs.org/api/composition-api-lifecycle.html#ondeactivated) acompanha a retirada dessa instância para o cache e também seu descarte.
- [`onServerPrefetch()`](https://vuejs.org/api/composition-api-lifecycle.html#onserverprefetch) registra trabalho assíncrono que o servidor deve aguardar antes de renderizar o componente. Transfira os dados iniciais necessários ao cliente para evitar uma segunda consulta.
