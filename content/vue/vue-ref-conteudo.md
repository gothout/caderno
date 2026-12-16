Um slot é uma posição em que o filho apresenta conteúdo definido pelo pai. O conteúdo consegue ler as variáveis do pai, assim como qualquer trecho do template dele. Para disponibilizar um dado que existe apenas no filho, passe esse dado como propriedade do slot.

## Ofereça um formato padrão

Em `Lista.vue`, deixe a lista cuidar das chaves e da estrutura semântica. Um cabeçalho opcional só deve ocupar espaço quando for fornecido.

```vue
<script setup>
defineProps({ livros: { type: Array, required: true } })
</script>

<template>
  <header v-if="$slots.topo"><slot name="topo" /></header>
  <ul>
    <li v-for="livro in livros" :key="livro.id">
      <slot name="linha" :item="livro">{{ livro.titulo }}</slot>
    </li>
  </ul>
</template>
```

No pai, importe a lista e forneça o formato da linha.

```html
<Lista :livros="catalogo">
  <template #topo><h2>Leituras da semana</h2></template>
  <template #linha="{ item }">
    <a :href="'/livros/' + item.id">{{ item.titulo }}</a>
  </template>
</Lista>
```

Retire o segundo template. A linha continua mostrando o título graças ao conteúdo de fallback.

## Identifique o escopo

`#linha` abrevia `v-slot:linha`. O nome `item` só está disponível naquele bloco. O slot sem nome corresponde a `default`. Ao combinar vários slots com [scoped slots](https://vuejs.org/guide/components/slots.html#scoped-slots), dê ao padrão seu próprio `<template #default>`. Se o nome depender de configuração, `#[nome]` seleciona o destino em tempo de execução.
