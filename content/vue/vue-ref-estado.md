Um `ref` guarda o valor em `.value`. Ler essa propriedade durante a renderização cria uma dependência. Escrever nela avisa que uma nova renderização pode ser necessária. No template, uma ref exposta diretamente pelo componente costuma ser desembrulhada automaticamente.

## Observe onde está a ligação

```vue
<script setup>
import { reactive, ref, nextTick } from 'vue'

const pagina = ref(1)
const filtro = reactive({ busca: 'Go' })
const inicial = filtro.busca

async function limpar() {
  filtro.busca = ''
  pagina.value = 1
  await nextTick()
  console.log('A interface já recebeu a mudança')
}
</script>

<template>
  <input v-model="filtro.busca" aria-label="Busca">
  <p>Página {{ pagina }}. Busca original: {{ inicial }}</p>
  <button @click="limpar">Limpar</button>
</template>
```

`reactive` devolve um Proxy. A leitura de `filtro.busca` ao criar `inicial` copia uma string. Edite a busca e confira que o texto original permanece igual. Se quiser um segundo nome ligado à mesma propriedade, use `toRef(filtro, 'busca')`.

## Saiba quando trocar o objeto

Uma ref pode receber outro objeto inteiro. Ao usar `reactive`, mantenha a referência do Proxy e altere as propriedades dele. Escrever diretamente no objeto bruto evita a interceptação. Para um documento grande tratado como imutável, `shallowRef` reduz o acompanhamento interno e reage quando você substitui a raiz.

Propriedades de objetos profundamente reativos desembrulham refs. Em posições de arrays reativos e entradas de `Map`, consulte `.value` explicitamente. Revise os [casos de desembrulhamento](https://vuejs.org/guide/essentials/reactivity-fundamentals.html#additional-ref-unwrapping-details) ao mover valores entre essas estruturas.
