Quando dois cartões usam a classe `titulo`, uma regra global pode atingir os dois. O Vue oferece mecanismos que limitam o alcance de seletores ou dão nomes locais às classes. Para um valor escolhido durante a execução, o compilador pode ligar o estado a uma variável CSS.

## Três mecanismos

- [Scoped CSS](https://vuejs.org/api/sfc-css-features.html#scoped-css) Acrescenta atributos gerados aos seletores e elementos. A raiz de um filho pode receber estilos de layout do pai. Use `:deep()`, `:slotted()` e `:global()` para alvos específicos.
- [CSS Modules](https://vuejs.org/api/sfc-css-features.html#css-modules) O atributo `module` cria nomes de classe locais consultáveis por `$style` no template ou por `useCssModule` no setup. É possível nomear módulos separadamente.
- [v-bind no CSS](https://vuejs.org/api/sfc-css-features.html#v-bind-in-css) Liga uma expressão do script à folha de estilo por uma propriedade CSS gerada. Expressões mais longas devem ficar entre aspas.

## Experimente as três ligações

```vue
<script setup>
import { computed, ref } from 'vue'
const destaque = ref(false)
const tom = computed(() => destaque.value ? '#783600' : '#105550')
</script>

<template>
  <article :class="$style.cartao">
    <h2>Próxima leitura</h2>
    <button @click="destaque = !destaque">Trocar destaque</button>
  </article>
</template>

<style module>
.cartao { padding: 1rem; border: 1px solid currentColor; }
</style>

<style scoped>
h2 { color: v-bind(tom); }
</style>
```

Inspecione a classe do artigo e as propriedades CSS aplicadas à raiz. Ao clicar, apenas a cor muda. O seletor de título permanece estável. Para conteúdo inserido por HTML dinâmico, os atributos de escopo podem estar ausentes. Limite seletores profundos ao trecho em que forem realmente necessários.
