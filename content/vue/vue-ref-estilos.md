Use classes para estados com nome, como concluído ou indisponível. Quando o valor varia de forma contínua, como a largura de uma barra, passe o dado para o CSS por uma propriedade de estilo. As duas ligações podem ficar no mesmo elemento.

## Monte uma indicação de leitura

```vue
<script setup>
import { ref, computed } from 'vue'
const lidas = ref(3)
const total = 5
const percentual = computed(() => Math.min(100, lidas.value / total * 100))
</script>

<template>
  <p class="progresso" :class="{ completa: percentual === 100 }"
     :style="{ '--progresso': percentual + '%' }">
    {{ lidas }} de {{ total }} páginas
  </p>
  <button :disabled="lidas >= total" @click="lidas++">Avançar</button>
</template>

<style scoped>
.progresso { border-bottom: 4px solid transparent;
  border-image: linear-gradient(to right, teal var(--progresso), #ddd 0) 1; }
.completa { font-weight: bold; }
</style>
```

A classe estática permanece ativa quando a segunda entra. O texto comunica a quantidade mesmo sem cor. Abra o inspetor e acompanhe a variável `--progresso` até chegar a cem por cento.

## Organize as combinações

`:class="[tema, { completa: terminou }]"` mistura uma classe variável com uma condição. `:style="[base, ajustes]"` combina objetos em ordem. A última definição de uma propriedade prevalece. Use `fontSize` ou a chave entre aspas `'font-size'`.

Ao aplicar classes a um componente de raiz única, o Vue combina as classes externas com as da raiz. Quando houver várias raízes, escolha o destino de `$attrs`. Confira os [formatos de binding](https://vuejs.org/guide/essentials/class-and-style.html#binding-html-classes) antes de criar um componente que repassa estilos.
