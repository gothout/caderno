Pense no cartão de cada livro. Ele precisa exibir um título, oferecer uma ação e reservar espaço para uma informação escolhida por quem o utiliza. Esse contrato cabe em uma prop, um evento e um slot.

## Escreva o cartão e use duas instâncias

Salve em `Cartao.vue` um componente que devolva a decisão de reservar ao pai.

```vue
<script setup>
defineProps({ titulo: { type: String, required: true } })
const emit = defineEmits(['reservar'])
</script>

<template>
  <article>
    <h2>{{ titulo }}</h2>
    <slot></slot>
    <button @click="emit('reservar')">Reservar</button>
  </article>
</template>
```

No arquivo vizinho `App.vue`, identifique o livro no próprio listener.

```vue
<script setup>
import { ref } from 'vue'
import Cartao from './Cartao.vue'
const escolhido = ref('')
</script>

<template>
  <Cartao titulo="Marés" @reservar="escolhido = 'Marés'">Poesia</Cartao>
  <Cartao titulo="Dunas" @reservar="escolhido = 'Dunas'">Contos</Cartao>
  <p>Escolha atual: {{ escolhido }}</p>
</template>
```

O pai mantém uma única escolha. Um estado criado dentro de cada cartão seria independente. Teste alternar as reservas e veja qual texto pertence ao slot.

## Troque o componente em execução

`<component :is="painel" />` aceita a definição de um componente importado ou um nome registrado. A troca normalmente desmonta o painel anterior. Se o template estiver no [HTML analisado pelo navegador](https://vuejs.org/guide/essentials/component-basics.html#in-dom-template-parsing-caveats), use tags com hífens, feche cada uma e respeite as restrições dos elementos de tabela.
