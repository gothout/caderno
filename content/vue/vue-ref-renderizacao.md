Uma descrição em memória de um elemento recebe o nome de VNode. Uma árvore desses nós representa a interface desejada. O compilador transforma o template em uma função de renderização. Na montagem, a função produz a árvore inicial e o renderizador cria os nós reais.

## Compare o trabalho estático e o dinâmico

Cole o exemplo no [Playground](https://play.vuejs.org/) e abra a visualização do JavaScript gerado.

```vue
<script setup>
import { ref } from 'vue'
const pagina = ref(1)
</script>

<template>
  <article>
    <h1>Guia de leitura</h1>
    <p>Escolha uma página para continuar.</p>
    <button @click="pagina++">Página {{ pagina }}</button>
  </article>
</template>
```

O título e a orientação permanecem constantes. O texto do botão depende de `pagina`. Quando o valor muda, o efeito de renderização pode produzir a nova descrição e aplicar as diferenças ao DOM existente. No inspetor, selecione o título antes de clicar. O elemento deve permanecer o mesmo.

## Entenda as pistas do compilador

O compilador pode guardar conteúdo estático para reutilização. Patch flags indicam partes dinâmicas, como texto, classe ou propriedades. Blocos permitem acompanhar descendentes relevantes sem visitar todos os detalhes estáticos a cada atualização.

As [otimizações do virtual DOM](https://vuejs.org/guide/extras/rendering-mechanism.html#compiler-informed-virtual-dom) dependem do que o compilador consegue deduzir. Uma render function escrita à mão oferece liberdade para estruturas variáveis, enquanto um template costuma deixar a estrutura visível para análise. Compare os dois formatos antes de escolher o mais complexo.
