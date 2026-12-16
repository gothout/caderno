Nem toda animação exige a entrada ou a saída de um elemento. Uma barra de progresso pode permanecer montada e mudar de tamanho quando a leitura avança. O Vue calcula o valor e o CSS interpola a mudança visual.

## Mantenha o dado e a aparência sincronizados

```vue
<script setup>
import { ref } from 'vue'
const progresso = ref(0)
</script>

<template>
  <div class="trilho" aria-hidden="true">
    <div class="barra" :style="{ transform: 'scaleX(' + progresso / 100 + ')' }"></div>
  </div>
  <p>{{ progresso }}% concluído</p>
  <button @click="progresso = Math.min(100, progresso + 20)">Avançar</button>
</template>

<style scoped>
.trilho { background: #eee; }
.barra { background: teal; height: .5rem; transform-origin: left; }
@media (prefers-reduced-motion: no-preference) {
  .barra { transition: transform .25s ease-out; }
}
</style>
```

Clique várias vezes em sequência. O texto acompanha o dado imediatamente e a barra se aproxima do último valor. Com movimento reduzido, a indicação continua disponível sem transição.

## Escolha o mecanismo pelo efeito

Uma classe pode iniciar uma animação curta de confirmação. Se desejar repeti-la, retire a classe ao terminar e cuide do caso em que a animação esteja desabilitada. Para valores contínuos, use uma propriedade CSS ligada ao estado.

Um [watcher de animação](https://vuejs.org/guide/extras/animation.html#animating-with-watchers) pode disparar uma biblioteca de interpolação quando o alvo muda. Interrompa a execução antiga antes de iniciar outra e libere recursos ao desmontar. Mantenha separado o valor real usado para salvar do valor intermediário exibido durante a animação.
