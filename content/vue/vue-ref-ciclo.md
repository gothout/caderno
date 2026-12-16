Uma instância começa preparando estado e dependências. Depois renderiza, monta os nós e volta a renderizar quando dados relevantes mudam. Ao sair da árvore, o componente precisa liberar recursos que criou fora do Vue.

## Acompanhe a largura da janela

```vue
<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
const largura = ref(null)
function medir() {
  largura.value = window.innerWidth
}
onMounted(() => {
  medir()
  window.addEventListener('resize', medir)
})
onUnmounted(() => window.removeEventListener('resize', medir))
</script>

<template>
  <output v-if="largura !== null">{{ largura }} px</output>
</template>
```

O acesso a `window` acontece na montagem no navegador. O renderizador do servidor pode executar o setup sem encontrar essa variável. A mesma função `medir` precisa chegar ao registro e à remoção do listener.

## Escolha o instante da leitura

`onBeforeUpdate` permite consultar o DOM anterior. Em `onUpdated` o componente já recebeu a atualização. Alterar ali uma dependência da própria renderização pode iniciar uma sequência sem fim. Para medir uma alteração específica, aguarde `nextTick` logo após mudar o dado.

Registre os hooks durante o setup síncrono para ligá-los à instância correta. Compare com o [diagrama do ciclo](https://vuejs.org/guide/essentials/lifecycle.html#lifecycle-diagram). Como exercício, mostre o componente com `v-if` e depois com `v-show`. O segundo continua montado mesmo quando invisível e ainda escuta mudanças de tamanho.
