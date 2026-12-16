O valor de uma ref muda na própria atribuição. O Vue pode reunir várias alterações de DOM na mesma rodada. Espere essa rodada somente quando a próxima operação depende do resultado renderizado.

## Funções globais

- [`version`](https://vuejs.org/api/general.html#version) é a string de versão do Vue importado. Ajuda a reproduzir relatórios de erro e conferir compatibilidade.
- [`nextTick()`](https://vuejs.org/api/general.html#nexttick) devolve uma promessa resolvida após a atualização pendente do DOM. Também aceita um callback.
- [`defineComponent()`](https://vuejs.org/api/general.html#definecomponent) descreve um componente com inferência de tipos. Aceita um objeto de opções e, em versões recentes, uma função de setup com opções adicionais.
- [`defineAsyncComponent()`](https://vuejs.org/api/general.html#defineasynccomponent) recebe um carregador assíncrono ou opções de carregamento, espera, erro e tempo limite. Retorna um componente intermediário.

## Meça a lista depois da inclusão

```vue
<script setup>
import { nextTick, ref, useTemplateRef, version } from 'vue'
const filas = ref(1)
const lista = useTemplateRef('lista')
async function incluir() {
  filas.value++
  console.log('Estado', filas.value)
  await nextTick()
  console.log('Elementos', lista.value.childElementCount)
}
</script>

<template>
  <button @click="incluir">Incluir com Vue {{ version }}</button>
  <ol ref="lista"><li v-for="n in filas" :key="n">{{ n }}</li></ol>
</template>
```

Mova a leitura de `childElementCount` para antes da espera e compare os números. `nextTick` aguarda as mudanças que o Vue já agendou. Para esperar dados externos, aguarde primeiro a promessa do serviço. Para observar o término de uma transição, use o evento de conclusão apropriado.
