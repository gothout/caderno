Um `computed` responde qual é o valor atual. Um watcher executa uma ação em reação a uma mudança. Ao buscar sugestões, a resposta de uma consulta anterior pode chegar depois. Associe cada requisição à execução que a criou.

## Cancele o trabalho vencido

```vue
<script setup>
import { ref, watch } from 'vue'
const termo = ref('')
const resultado = ref([])
const erro = ref('')

watch(termo, async (texto, anterior, limpar) => {
  resultado.value = []
  erro.value = ''
  if (!texto.trim()) return
  const controle = new AbortController()
  limpar(() => controle.abort())
  try {
    const r = await fetch('/api/livros?q=' + encodeURIComponent(texto), {
      signal: controle.signal
    })
    if (!r.ok) throw new Error('Busca indisponível')
    const lista = await r.json()
    if (!controle.signal.aborted) resultado.value = lista
  } catch (e) {
    if (!controle.signal.aborted) erro.value = e.message
  }
})
</script>

<template>
  <input aria-label="Busca" v-model="termo">
  <p role="status">{{ erro || resultado.length + ' resultados' }}</p>
</template>
```

O exemplo espera uma resposta em array. Simule uma rede lenta e digite dois termos. A consulta cancelada deve sair sem mostrar falha. No Vue 3.5 ou posterior, `onWatcherCleanup` também registra a limpeza, desde que chamado durante a execução síncrona, antes do primeiro `await`.

## Defina o gatilho

`watch` aceita ref, fonte reativa, getter ou array de fontes. Para observar uma propriedade, passe `() => filtro.busca`. `watchEffect` roda imediatamente e acompanha as leituras reativas feitas antes da primeira suspensão. `immediate` inicia um `watch` no registro e `once` limita as mudanças atendidas.

Em uma observação profunda, objetos novo e antigo podem apontar à mesma referência. Prefira campos específicos. Para ler o DOM atualizado, use [flush post](https://vuejs.org/guide/essentials/watchers.html#callback-flush-timing). Guarde a função de parada quando criar observadores fora do ciclo síncrono de setup.
