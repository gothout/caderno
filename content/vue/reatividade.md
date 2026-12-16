Vamos controlar o número de minutos estudados. Um valor reativo permite ao Vue registrar quem lê esse número e atualizar a interface quando ele muda.

## Guarde um valor com ref

```vue
<script setup>
import { ref } from "vue";

const minutos = ref(0);
const meta = 30;

function avancar() {
  minutos.value = Math.min(meta, minutos.value + 5);
}
</script>

<template>
  <main>
    <h1>Estudo de hoje</h1>
    <p aria-live="polite">{{ minutos }} de {{ meta }} minutos</p>
    <progress :value="minutos" :max="meta" aria-label="Tempo estudado"></progress>
    <button type="button" :disabled="minutos >= meta" @click="avancar">
      Somar cinco minutos
    </button>
  </main>
</template>
```

O script acessa o valor da referência por `.value`. No template, o Vue desembrulha referências de primeiro nível. Os dois pontos em `:value` indicam um vínculo com a expressão JavaScript. O prefixo `@` registra um ouvinte. O botão fica indisponível ao completar a meta, e a função também limita o resultado.

## Entenda o momento da atualização

O valor muda durante a chamada da função, mas o Vue agrupa alterações de tela para evitar trabalho repetido. Quando precisar medir um elemento depois de mudar os dados, importe `nextTick` e use `await nextTick()` dentro de uma função assíncrona antes de consultar o DOM.

### Experimente e confira

Crie um botão para voltar ao início. Uma solução é inserir `<button type="button" @click="minutos = 0">Reiniciar</button>`. Ao chegar aos trinta minutos, reinicie. O aviso, a barra e a disponibilidade do botão devem mudar juntos.
