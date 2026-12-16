`Suspense` coordena componentes com setup assíncrono e componentes carregados sob demanda. O recurso continua experimental. Verifique o comportamento na versão usada pelo projeto antes de adotá-lo em uma tela essencial.

## Monte um limite de espera

Em `Resumo.vue`, faça a consulta no nível superior de `<script setup>`. Isso cria uma dependência assíncrona para o ancestral.

```vue
<script setup>
const resposta = await fetch('/api/resumo')
if (!resposta.ok) throw new Error('Resumo indisponível')
const resumo = await resposta.json()
</script>

<template><p>{{ resumo.total }} leituras</p></template>
```

Em `App.vue`, importe o resumo e separe o estado de espera da falha.

```vue
<script setup>
import { onErrorCaptured, ref } from 'vue'
import Resumo from './Resumo.vue'
const falhou = ref(false)
onErrorCaptured(() => {
  falhou.value = true
  return false
})
</script>

<template>
  <p v-if="falhou" role="alert">Tente abrir o resumo novamente.</p>
  <Suspense v-else>
    <Resumo />
    <template #fallback><p role="status">Preparando resumo…</p></template>
  </Suspense>
</template>
```

## Simule três resultados

Atrase a resposta, devolva um total válido e depois teste uma falha. O fallback indica espera. A [captura de erro](https://vuejs.org/guide/built-ins/suspense.html#error-handling) ocorre no ancestral. Cada slot precisa de uma raiz apropriada.

Os eventos `pending`, `fallback` e `resolve` ajudam a acompanhar a sequência. Após resolver, substituir a raiz do conteúdo pode iniciar nova espera. `timeout` controla quanto tempo o conteúdo anterior pode ficar visível. Uma requisição iniciada em `onMounted` precisa de seu próprio estado de carregamento.
