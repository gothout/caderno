Um composable é uma função que organiza uma parte da lógica reativa. Para reconhecê-lo nas importações, use um nome iniciado por `use`. Declare o estado dentro da função quando dois componentes precisarem de contagens independentes.

## Extraia um temporizador

Crie `useContagem.js`. As datas de início e fim ficam em milissegundos. A diferença é calculada pelo relógio para evitar acumular atraso quando o navegador reduz a frequência do timer.

```js
import { computed, onMounted, onUnmounted, ref, toValue } from 'vue'

export function useContagem(fim) {
  const agora = ref(null)
  let timer
  function atualizar() { agora.value = Date.now() }
  onMounted(() => {
    atualizar()
    timer = setInterval(atualizar, 1000)
  })
  onUnmounted(() => clearInterval(timer))
  const segundos = computed(() => agora.value === null
    ? null
    : Math.max(0, Math.ceil((toValue(fim) - agora.value) / 1000)))
  return { segundos }
}
```

No setup, use `const { segundos } = useContagem(() => props.fim)`. O getter é avaliado dentro do cálculo reativo. Se o pai mudar o prazo, a contagem acompanha a mudança. `toValue` também aceita uma ref ou um valor direto.

## Desenhe uma interface pequena

Devolver um objeto simples de refs permite desestruturar sem perder a ligação. Um composable assíncrono pode devolver `dados`, `erro` e `carregando` e cancelar trabalho obsoleto na limpeza de um watcher. Chame o composable durante o setup, inclusive na Options API. Confira as [convenções de uso](https://vuejs.org/guide/reusability/composables.html#conventions-and-best-practices) antes de mover estado para o escopo do módulo.
