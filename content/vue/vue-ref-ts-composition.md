Na Composition API, declare os dados recebidos e o formato dos eventos nos argumentos de tipo das macros. Isso permite ao editor verificar o template e os pontos do script que emitem um evento.

## Modele a escolha de um livro

```vue
<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
type Livro = { id: number; titulo: string }
const props = defineProps<{ livros: Livro[] }>()
const emit = defineEmits<{ escolher: [id: number] }>()
const escolhido = ref<number | null>(null)
const filtro = useTemplateRef<HTMLInputElement>('filtro')
const total = computed(() => props.livros.length)

function selecionar(livro: Livro) {
  escolhido.value = livro.id
  emit('escolher', livro.id)
  filtro.value?.focus()
}
</script>

<template>
  <input ref="filtro" aria-label="Pesquisar">
  <p>{{ total }} livros. Seleção: {{ escolhido }}</p>
  <button v-for="livro in livros" :key="livro.id" @click="selecionar(livro)">
    {{ livro.titulo }}
  </button>
</template>
```

Substitua `livro.id` por `livro` na emissão e confira o diagnóstico. O campo recebe foco apenas se a referência estiver disponível. Em handlers nativos, use `event.currentTarget instanceof HTMLInputElement` para confirmar o elemento antes de ler `value`.

## Transporte o tipo entre componentes

Uma chave `InjectionKey<Livro>` compartilhada por `provide` e `inject` permite inferir o tipo do livro. A injeção ainda pode retornar `undefined` sem um provedor. Para slots, declare o formato das propriedades com `defineSlots`. Para uma [ref de componente](https://vuejs.org/guide/typescript/composition-api.html#typing-component-template-refs), use a interface pública exposta pelo filho. Uma ref de DOM e uma instância de componente oferecem operações diferentes.
