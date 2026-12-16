Cada linha pode conter estado que o array não representa, como o foco ou um campo ainda sem ligação. `key` ajuda o Vue a reconhecer a mesma linha depois de uma troca de posição. Prefira uma chave primitiva, única entre os irmãos e estável entre renderizações.

## Faça o teste de identidade

```vue
<script setup>
import { computed, ref } from 'vue'
const livros = ref([{ id: 8, nome: 'Sol' }, { id: 3, nome: 'Lua' }])
const ordenar = ref(false)
const lista = computed(() => ordenar.value
  ? [...livros.value].sort((a, b) => a.nome.localeCompare(b.nome))
  : livros.value)
</script>

<template>
  <button @click="ordenar = !ordenar">Alternar ordem</button>
  <ol>
    <li v-for="livro in lista" :key="livro.id">
      <label>{{ livro.nome }} <input></label>
    </li>
  </ol>
</template>
```

Escreva uma observação para Sol e ordene. Ela acompanha o livro. Repita usando o índice como chave e observe qual título aparece ao lado da anotação. O índice identifica a posição que acabou de trocar de dono.

## Escolha o conjunto antes de renderizar

Use `filter` em um `computed` para selecionar os itens visíveis. `sort` e `reverse` alteram o array original, por isso o exemplo ordena uma cópia. `push` e `splice` em um array reativo também provocam atualizações.

Para vários elementos por item, coloque a [chave no template](https://vuejs.org/guide/essentials/list.html#v-for-on-template) que carrega `v-for`. Em objetos, `(valor, chave, indice)` dá acesso às propriedades. Uma repetição numérica como `n in 5` começa em um. Ao repetir componentes, passe os dados de cada item explicitamente pelas props.
