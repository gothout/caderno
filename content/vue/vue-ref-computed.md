Um painel informa quantos minutos ainda faltam para a meta diária. Guardar esse número separadamente exige atualizá-lo quando a meta ou o tempo lido mudarem. Um `computed` permite descrever a relação uma vez.

## Compare o cálculo com um método

```vue
<script setup>
import { ref, computed } from 'vue'

const meta = ref(30)
const lidos = ref(12)
const restantes = computed(() => Math.max(0, meta.value - lidos.value))
</script>

<template>
  <p>Faltam {{ restantes }} minutos.</p>
  <button :disabled="restantes === 0" @click="lidos += 5">
    Registrar cinco minutos
  </button>
</template>
```

O parágrafo e o botão consultam o mesmo resultado. O getter é recalculado sob demanda quando muda alguma dependência reativa. Um método chamado no template roda a cada avaliação daquele trecho. Uma função que lê apenas `Date.now()` em `computed` não avança sozinha. Para um relógio, atualize uma ref com um temporizador e limpe o temporizador ao desmontar.

## Quando o usuário edita o resultado

Para editar uma duração em horas e armazenar minutos, defina um getter que divide por sessenta e um setter que converte de volta.

```js
const horas = computed({
  get: () => meta.value / 60,
  set: valor => { meta.value = Math.round(valor * 60) }
})
```

Experimente atribuir `1.5` a `horas.value`. A meta deve virar noventa minutos. Desde o Vue 3.4, o getter da Composition API também pode consultar o [resultado anterior](https://vuejs.org/guide/essentials/computed.html#previous) pelo primeiro argumento. Mantenha o getter livre de requisições e alterações de estado. Um efeito de persistência pertence a um watcher ou a uma ação explícita.
