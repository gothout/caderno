Imagine que a mesma caixa de leitura aparece em dois lugares. Em um deles, o rodapé precisa de um link para continuar. No outro, aparece um botão para repetir o exercício. Você pode reaproveitar a estrutura e deixar o conteúdo a cargo de quem usa o componente.

## Abra espaços para conteúdo

Salve o componente abaixo como `src/PainelLeitura.vue`. O slot sem nome recebe o conteúdo principal. O slot nomeado recebe o rodapé.

```vue
<template>
  <section class="painel">
    <h2><slot name="titulo">Revisão</slot></h2>
    <slot />
    <footer v-if="$slots.acoes">
      <slot name="acoes" />
    </footer>
  </section>
</template>

<style scoped>
.painel { padding: 1rem; border: 1px solid currentColor; }
footer { margin-top: 1rem; }
</style>
```

## Preencha a estrutura no pai

```vue
<script setup>
import { ref } from "vue";
import PainelLeitura from "./PainelLeitura.vue";

const tentativas = ref(0);
</script>

<template>
  <PainelLeitura>
    <template #titulo>Teste de memória</template>
    <p>Você praticou {{ tentativas }} vez(es).</p>
    <template #acoes>
      <button type="button" @click="tentativas++">Praticar novamente</button>
    </template>
  </PainelLeitura>
</template>
```

O prefixo `#` abrevia `v-slot:`. A expressão de tentativas pertence ao escopo do pai, onde o conteúdo foi definido. O painel controla sua disposição visual. Quando um valor simples como uma duração resolve a necessidade, uma propriedade costuma bastar. Um slot vale a pena quando o chamador precisa fornecer marcação ou controles.

### Experimente e confira

Remova o bloco de título e o bloco de ações. A palavra “Revisão” deve aparecer como padrão. O rodapé deixa de ocupar espaço porque a condição verifica se o slot de ações foi fornecido.
