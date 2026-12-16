Os componentes integrados abaixo estão disponíveis no template sem importação local. Cada um atua sobre uma parte diferente do processo de renderização. Identifique se quer controlar tempo, posição física ou duração de uma instância.

## Escolha o componente

- [`<Transition>`](https://vuejs.org/api/built-in-components.html#transition) coordena entrada e saída de um filho. `name` determina as classes CSS e `mode` controla a sequência de troca. Os eventos de conclusão ajudam a coordenar foco e animação.
- [`<TransitionGroup>`](https://vuejs.org/api/built-in-components.html#transitiongroup) anima filhos com chaves individuais, incluindo mudanças de posição. `tag` define o contêiner e `move-class` personaliza o movimento.
- [`<KeepAlive>`](https://vuejs.org/api/built-in-components.html#keepalive) mantém em memória a instância de um componente retirado da tela. `include` e `exclude` filtram nomes, enquanto `max` limita o cache.
- [`<Teleport>`](https://vuejs.org/api/built-in-components.html#teleport) coloca conteúdo em outro destino indicado por `to`. `disabled` o mantém no local original e `defer` posterga a resolução dentro da mesma atualização em Vue 3.5 ou posterior.
- [`<Suspense>`](https://vuejs.org/api/built-in-components.html#suspense) coordena dependências assíncronas dos filhos e conteúdo de fallback. Expõe eventos de espera e resolução. Continua experimental.

## Combine transição e cache

```vue
<script setup>
import { ref } from 'vue'
import Notas from './Notas.vue'
import Historico from './Historico.vue'
const notas = ref(true)
</script>

<template>
  <button @click="notas = !notas">Mudar painel</button>
  <Transition name="aba" mode="out-in">
    <KeepAlive :max="2">
      <component :is="notas ? Notas : Historico" />
    </KeepAlive>
  </Transition>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .aba-enter-active, .aba-leave-active { transition: opacity .15s; }
  .aba-enter-from, .aba-leave-to { opacity: 0; }
}
</style>
```

Use painéis com uma raiz que possa ser animada. Digite uma nota, mude de painel e volte. Retire primeiro a transição e depois o cache para observar quais comportamentos cada componente controla.
