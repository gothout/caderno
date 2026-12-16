`TransitionGroup` acompanha cada filho identificado por uma chave. Além das entradas e saídas, ele pode animar a mudança de posição dos elementos que permaneceram na lista. Use o identificador do registro como chave para que o Vue reconheça quem se moveu.

## Inverta uma fila de leitura

```vue
<script setup>
import { ref } from 'vue'
const fila = ref(['Atlas', 'Contos', 'Poesia'])
</script>

<template>
  <button @click="fila.reverse()">Inverter</button>
  <TransitionGroup tag="ol" name="fila">
    <li v-for="titulo in fila" :key="titulo">
      {{ titulo }}
      <button @click="fila = fila.filter(t => t !== titulo)">Retirar</button>
    </li>
  </TransitionGroup>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .fila-move { transition: transform .3s; }
  .fila-leave-active { position: absolute; transition: opacity .2s; }
  .fila-leave-to { opacity: 0; }
}
</style>
```

Os títulos são únicos no exemplo. Em um catálogo real, obras com o mesmo nome precisam de IDs distintos. O atributo `tag` cria a lista ordenada. Sem ele, o grupo pode produzir um fragmento sem contêiner próprio.

## Observe os vizinhos

A classe de saída com posição absoluta retira a linha do fluxo. As outras linhas já podem ocupar as novas posições enquanto a antiga desaparece. Se a linha saltar para fora do painel, verifique o bloco de posicionamento do contêiner.

Para [escalonar entradas](https://vuejs.org/guide/built-ins/transition-group.html#staggering-list-transitions), exponha o índice em um atributo de dados e leia esse atraso no hook de entrada. O índice controla o tempo, enquanto a chave continua identificando o registro.
