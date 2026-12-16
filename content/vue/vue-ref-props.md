Em `<Resumo limite="5" />` o valor recebido é uma string. Com `:limite="5"`, a expressão produz um número. Declare os tipos e indique quais informações são obrigatórias para o componente. O Vue usa esse contrato para distinguir props de atributos que podem chegar ao elemento raiz.

## Trate os dados recebidos como entrada

```vue
<script setup>
import { computed } from 'vue'

const props = defineProps({
  titulos: { type: Array, default: () => [] },
  limite: { type: Number, default: 3, validator: n => n > 0 },
  compacto: Boolean
})
const amostra = computed(() => props.titulos.slice(0, props.limite))
</script>

<template>
  <p v-if="!compacto">Total de títulos: {{ titulos.length }}</p>
  <p>{{ amostra.join(', ') }}</p>
</template>
```

A função de valor padrão cria um array para cada instância. A prop booleana `compacto` fica verdadeira ao escrever apenas o nome e falsa quando ausente. Para passar falso explicitamente, escreva `:compacto="false"`. A validação produz avisos de desenvolvimento. Valide também os dados externos antes de usá-los.

## Mantenha a origem identificável

O pai atualiza as props. Um filho que altera o interior de um objeto recebido também pode mudar dados do pai. Prefira emitir uma solicitação de mudança. No Vue 3.5 ou posterior, a [desestruturação de defineProps](https://vuejs.org/guide/components/props.html#reactive-props-destructure) conserva leituras reativas dentro do mesmo script setup. Ao passar a prop para um watcher, forneça um getter como `() => props.limite`.
