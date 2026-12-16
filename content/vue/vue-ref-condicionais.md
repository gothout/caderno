Uma área de notas pode desaparecer de duas maneiras. `v-if` cria o trecho quando a condição se torna verdadeira e o desmonta quando ela deixa de valer. `v-show` mantém os nós montados e controla a exibição com CSS.

## Compare o estado do navegador

```vue
<script setup>
import { ref } from 'vue'
const aberto = ref(true)
</script>

<template>
  <button :aria-expanded="aberto" @click="aberto = !aberto">
    Alternar notas
  </button>
  <label v-if="aberto">Rascunho A <input></label>
  <label v-show="aberto">Rascunho B <input></label>
</template>
```

Digite algo em cada campo e alterne duas vezes. O segundo campo mantém o texto. O primeiro foi criado novamente. Se precisar desmontar a área e preservar o rascunho, guarde o valor com `v-model` em uma ref do componente que continua montado.

## Considere o custo inicial

Use `v-if` quando o painel pode nunca ser aberto e sua criação exige trabalho. `v-show` costuma servir a alternâncias frequentes em conteúdo simples. Um componente escondido dessa forma continua executando timers e watchers.

Para exibir carregamento, falha ou resultado, coloque `v-if`, `v-else-if` e `v-else` em elementos vizinhos. Agrupe vários irmãos em `<template v-if>` para evitar um contêiner extra. Essa técnica não serve com `v-show`, que exige um elemento real. Separe [condição e repetição](https://vuejs.org/guide/essentials/conditional.html#v-if-with-v-for) se a condição depender do item atual.
