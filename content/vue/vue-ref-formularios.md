`v-model` liga uma propriedade do controle ao estado e escuta o evento apropriado. Um campo de texto usa `value` e `input`. Checkboxes e botões de rádio usam `checked` e `change`. O select sincroniza a seleção em `change`. Inicialize o estado em JavaScript, pois ele determina o valor inicial dos campos ligados.

## Monte os filtros do catálogo

```vue
<script setup>
import { ref } from 'vue'
const busca = ref('')
const paginas = ref(50)
const idiomas = ref([])
const formato = ref(null)
</script>

<template>
  <label>Título <input v-model.trim="busca"></label>
  <label>Páginas <input type="number" min="1" v-model.number="paginas"></label>
  <label><input type="checkbox" value="pt" v-model="idiomas"> Português</label>
  <label><input type="checkbox" value="es" v-model="idiomas"> Espanhol</label>
  <select aria-label="Formato" v-model="formato">
    <option disabled :value="null">Escolha</option>
    <option :value="1">Livro</option>
    <option :value="2">Áudio</option>
  </select>
  <pre>{{ { busca, paginas, idiomas, formato } }}</pre>
</template>
```

Marque as duas opções e confira o array. Retire os dois pontos de `:value="1"` e veja a seleção mudar de número para string. Um checkbox isolado aceita um booleano ou valores configurados com `true-value` e `false-value`.

## Valide antes de enviar

`.trim` remove espaços nas pontas, `.lazy` espera o evento de mudança e `.number` tenta converter para número. Apagar o conteúdo pode produzir uma string vazia. Confira tipo, intervalo e obrigatoriedade também no servidor. Consulte os [modificadores disponíveis](https://vuejs.org/guide/essentials/forms.html#modifiers) antes de implementar conversões manuais.
