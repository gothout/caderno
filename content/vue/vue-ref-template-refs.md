Durante o setup, um elemento do template ainda pode não existir. Uma template ref ganha o elemento após a montagem e volta a ser nula quando ele sai da árvore. No Vue 3.5 ou posterior, `useTemplateRef` identifica o elemento pelo nome dado a `ref`.

## Espere o campo entrar no documento

```vue
<script setup>
import { nextTick, ref, useTemplateRef } from 'vue'
const editando = ref(false)
const campo = useTemplateRef('titulo')

async function editar() {
  editando.value = true
  await nextTick()
  campo.value?.focus()
}
</script>

<template>
  <button @click="editar">Editar título</button>
  <input v-if="editando" ref="titulo" aria-label="Título">
</template>
```

Ao clicar pela primeira vez, `nextTick` espera a atualização causada por `editando`. Tire essa espera e verifique o foco na primeira abertura. Em versões anteriores, use `const titulo = ref(null)` com o mesmo nome do atributo e consulte `titulo.value`.

## Limite o acesso entre componentes

Uma ref em um componente aponta para a instância pública. Um filho com `<script setup>` pode expor uma operação curta com `defineExpose({ focar })`. Para sincronizar dados, prefira props e eventos.

Dentro de `v-for`, o [array de refs](https://vuejs.org/guide/essentials/template-refs.html#refs-inside-v-for) pode ter ordem diferente da lista. Quando a identidade importa, use uma função em `:ref` que associe o nó ao identificador do item. Remova a entrada quando a função receber `null`.
