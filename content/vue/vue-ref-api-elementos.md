O compilador reconhece algumas tags como instruções estruturais. Elas descrevem qual elemento produzir, onde inserir conteúdo ou como organizar irmãos. O DOM final mostra o resultado dessas decisões.

## Três formas de estruturar uma tela

- [`<component>`](https://vuejs.org/api/built-in-special-elements.html#component) escolhe a tag ou o componente por meio de `is`. Uma definição importada pode ser passada diretamente. Para um nome registrado, use uma string.
- [`<slot>`](https://vuejs.org/api/built-in-special-elements.html#slot) marca onde apresentar o conteúdo vindo do pai. Aceita nome, dados para o conteúdo e filhos de fallback.
- [`<template>`](https://vuejs.org/api/built-in-special-elements.html#template) agrupa conteúdo para diretivas estruturais como `v-if` e `v-for` ou para definir slots. Sem essas diretivas especiais, um template HTML comum preserva seu significado nativo.

## Uma lista com saída variável

```vue
<script setup>
defineProps({
  ordenada: Boolean,
  livros: { type: Array, required: true }
})
</script>

<template>
  <component :is="ordenada ? 'ol' : 'ul'">
    <template v-for="livro in livros" :key="livro.id">
      <li v-if="livro.publicado">
        <slot :livro="livro">{{ livro.titulo }}</slot>
      </li>
    </template>
  </component>
</template>
```

Monte a lista com um livro publicado e outro em revisão. Em seguida, forneça `<template #default="{ livro }"><strong>{{ livro.titulo }}</strong></template>` no pai. A estrutura de lista continua sob responsabilidade do filho e a apresentação do título muda.

Para milhares de itens, considere filtrar os publicados em um computed. Ao alternar entre tipos de elemento, confira se campos de edição internos precisam preservar estado além da troca da raiz.
