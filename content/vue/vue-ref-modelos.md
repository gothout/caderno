O binding de duas vias combina dados que descem com um aviso de atualização que sobe. O `v-model` sem argumento usa a prop `modelValue` e o evento `update:modelValue`. Um argumento troca esse par de nomes. Desde o Vue 3.4, `defineModel` declara o par e devolve uma ref para o campo.

## Crie o editor

Salve o componente em `EditorFicha.vue`. Cada ref representa um contrato independente.

```vue
<script setup>
const titulo = defineModel('titulo', { type: String, required: true })
const autoria = defineModel('autoria', { type: String, required: true })
</script>

<template>
  <label>Título <input v-model="titulo"></label>
  <label>Autoria <input v-model="autoria"></label>
</template>
```

No componente pai, inicialize `nome` e `autor` com `ref('')`. Depois importe o editor e use os dois modelos.

```html
<EditorFicha v-model:titulo="nome" v-model:autoria="autor" />
<p>{{ nome }} — {{ autor }}</p>
```

Digite apenas no segundo campo. A mudança deve chegar por `update:autoria` e manter `nome` intacto. Definir um valor inicial apenas no filho quando o pai passa `undefined` pode deixar as duas telas em desacordo.

## Trate modificadores de forma previsível

A desestruturação `const [texto, mods] = defineModel()` separa a ref e os modificadores recebidos. Para um modificador próprio, forneça uma função `set` nas opções e devolva o valor transformado quando a opção estiver ativa. Consulte os [modificadores de componentes](https://vuejs.org/guide/components/v-model.html#handling-v-model-modifiers). Evite normalizar a cada tecla se a transformação remover caracteres que a pessoa ainda está digitando.
