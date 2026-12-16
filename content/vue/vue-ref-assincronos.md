Um gráfico consultado uma vez por mês pode aumentar o JavaScript necessário para abrir a página diária. Com `defineAsyncComponent`, o carregamento começa quando o componente intermediário precisa ser renderizado. Um `import()` dinâmico permite que o bundler separe o gráfico em outro arquivo.

## Prepare espera e falha

```vue
<script setup>
import { ref, defineAsyncComponent } from 'vue'
import Espera from './Espera.vue'
import Falha from './Falha.vue'
const aberto = ref(false)
const Grafico = defineAsyncComponent({
  loader: () => import('./Grafico.vue'),
  loadingComponent: Espera,
  delay: 200,
  errorComponent: Falha,
  timeout: 10000
})
</script>

<template>
  <button @click="aberto = true">Consultar histórico</button>
  <Grafico v-if="aberto" />
</template>
```

`Espera.vue` deve informar que a consulta está sendo preparada. `Falha.vue` pode indicar o que fazer quando o download falhar. O atraso de duzentos milissegundos evita uma piscada em conexões rápidas. Confira na aba Network quando o arquivo do gráfico aparece. Trocar `v-if` por `v-show` antecipa a montagem.

## Distinga baixar de hidratar

Na renderização no servidor, o HTML pode existir antes da interação. Desde o Vue 3.5, a [hidratação adiada](https://vuejs.org/guide/components/async.html#lazy-hydration) oferece estratégias por visibilidade, ociosidade, consulta de mídia ou interação. Por exemplo, passe `hydrate: hydrateOnVisible()` ao importar essa função de `vue`. Quando um `Suspense` ancestral controla a espera, ele assume os estados assíncronos, salvo se o componente usar `suspensible: false`.
