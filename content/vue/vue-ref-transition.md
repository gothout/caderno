`Transition` observa a entrada, a saída ou a troca de um único elemento ou componente com uma raiz apropriada. Durante a saída, o Vue mantém o elemento pelo tempo necessário para a animação terminar. Esse comportamento permite usar `v-if` sem gerenciar um atraso no JavaScript.

## Acompanhe as classes no inspetor

```vue
<script setup>
import { ref } from 'vue'
const salvo = ref(false)
</script>

<template>
  <button @click="salvo = !salvo">Alternar aviso</button>
  <Transition name="nota">
    <p v-if="salvo" role="status">Anotação salva</p>
  </Transition>
</template>

<style scoped>
.nota-enter-active, .nota-leave-active { transition: opacity .2s ease; }
.nota-enter-from, .nota-leave-to { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .nota-enter-active, .nota-leave-active { transition: none; }
}
</style>
```

As classes `from` e `to` definem os extremos. A classe `active` permanece durante o percurso. Experimente trocar a opacidade por `transform` e observe como os outros elementos mantêm suas posições.

## Coordene uma troca

Ao substituir duas mensagens, use chaves diferentes para que o Vue reconheça a troca. `mode="out-in"` aguarda a saída antes de iniciar a entrada. `appear` inclui a primeira montagem. Se combinar animação e transição CSS, indique `type` para escolher o evento de conclusão.

Uma animação guiada por JavaScript pode usar `:css="false"` e os [hooks de transição](https://vuejs.org/guide/built-ins/transition.html#javascript-hooks). Nesse caso, chame a função de conclusão ao terminar a entrada ou saída e trate o cancelamento se o usuário repetir a ação.
