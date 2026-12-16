Uma biblioteca mostra o número de reservas no cabeçalho e no botão de cada livro. Se você alterar só o botão, o total fica errado. Com Vue, os dois lugares podem ler o mesmo **estado**, o conjunto de dados que descreve a tela naquele momento. O template indica qual conteúdo exibir e o Vue acompanha as leituras para atualizar a interface.

## Experimente uma interação

Abra o [Vue Playground](https://play.vuejs.org/) e substitua o conteúdo de `App.vue`. Um arquivo que reúne a lógica, a marcação e, se necessário, o estilo de um componente recebe o nome de Single-File Component ou SFC.

```vue
<script setup>
import { ref } from 'vue'
const reservado = ref(false)
</script>

<template>
  <p>Reservas em aberto: {{ reservado ? 1 : 0 }}</p>
  <button @click="reservado = !reservado">
    {{ reservado ? 'Cancelar reserva' : 'Reservar livro' }}
  </button>
</template>
```

Clique duas vezes. O texto e o total voltam juntos ao início. Recarregue a página depois de reservar. O valor se perde porque só existe na memória daquele componente. Para preservá-lo entre dispositivos, registre a operação no servidor.

## Escolha como organizar a lógica

Na [Composition API](https://vuejs.org/guide/introduction.html#api-styles), funções como `ref` agrupam dados e operações por assunto. A Options API organiza o mesmo trabalho em opções como `data` e `methods`. As duas usam o mesmo sistema de atualização e componentes dos dois estilos podem conviver.

Se uma página do Laravel Go já traz o catálogo pronto, você pode montar Vue apenas no controle de reservas. Se filtros, navegação e edição também dependem do mesmo estado, avalie uma árvore de componentes para a tela inteira.
