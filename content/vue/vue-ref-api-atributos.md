Três atributos mudam a maneira como o Vue trabalha com um nó sem representar campos comuns do HTML. Para entender o efeito de cada um, acompanhe o que acontece durante a seleção de um registro.

## Identidade e destino

- [`key`](https://vuejs.org/api/built-in-special-attributes.html#key) representa a identidade entre irmãos durante a comparação. Alterar a chave pode forçar uma nova instância quando o tipo continua igual.
- [`ref`](https://vuejs.org/api/built-in-special-attributes.html#ref) associa o elemento ou componente montado a uma referência. Também aceita uma função que recebe o nó na montagem e `null` na retirada.
- [`is`](https://vuejs.org/api/built-in-special-attributes.html#is) indica ao elemento dinâmico qual tipo usar. Em templates analisados pelo navegador, o prefixo `vue:` permite usar um componente no lugar de um elemento permitido pela estrutura HTML.

## Troque de ficha e reposicione o foco

```vue
<script setup>
import { ref, nextTick, useTemplateRef } from 'vue'
const id = ref(10)
const campo = useTemplateRef('nota')
async function proximo() {
  id.value++
  await nextTick()
  campo.value?.focus()
}
</script>

<template>
  <button @click="proximo">Próximo livro</button>
  <label>Nota de {{ id }}
    <input :key="id" ref="nota">
  </label>
</template>
```

Digite uma anotação e avance. A troca da chave substitui o campo e o foco passa ao novo elemento. Tire `:key` para observar a reutilização do input. Em uma aplicação real, guarde a anotação antes de trocar a ficha. Nunca use um valor aleatório como chave para resolver uma atualização incorreta, pois o componente perderia seu estado a cada renderização.
