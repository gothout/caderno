Em uma lista de aulas, a pessoa precisa distinguir a seleção atual e entender o que acontece quando nada foi escolhido. O template consegue representar os dois estados e repetir a mesma estrutura para cada registro.

## Use uma identidade estável

```vue
<script setup>
import { ref } from "vue";

const aulas = [
  { id: "html", titulo: "Estrutura" },
  { id: "css", titulo: "Grade" }
];
const selecionada = ref(null);
</script>

<template>
  <main>
    <h1>Escolha sua aula</h1>
    <ul>
      <li v-for="aula in aulas" :key="aula.id">
        <button type="button"
          :aria-pressed="selecionada?.id === aula.id"
          @click="selecionada = aula">
          {{ aula.titulo }}
        </button>
      </li>
    </ul>
    <p v-if="selecionada">Seleção atual — {{ selecionada.titulo }}</p>
    <p v-else>Escolha uma aula para começar.</p>
  </main>
</template>
```

A diretiva `v-for` cria uma entrada para cada aula. A chave identifica o registro entre atualizações e ajuda o Vue a preservar o estado correto quando a ordem muda. Um índice de posição poderia apontar para outra aula depois de um filtro.

## Controle a presença na página

A diretiva `v-if` monta ou remove o trecho conforme a condição. Coloque `v-else` imediatamente depois do bloco correspondente. Quando algo precisa apenas alternar a visibilidade com frequência, `v-show` mantém o elemento montado e altera sua exibição por CSS.

### Experimente e confira

Permita desfazer a seleção tocando no mesmo botão. Troque a expressão do clique por `selecionada = selecionada?.id === aula.id ? null : aula`. Teste selecionar, trocar de aula e desmarcar. O texto final deve voltar à instrução inicial.
