Se a tarefa envolve apenas aplicar um comportamento físico a um elemento, uma diretiva pode servir. Para compor uma interface com conteúdo e eventos, crie um componente. Para compartilhar estado sem depender de um nó específico, considere um composable.

## Selecione o texto ao receber foco

O exemplo registra uma diretiva local chamada `v-selecionar`. A função usada para remover o listener é a mesma que fez o registro.

```vue
<script setup>
function selecionar(evento) {
  evento.currentTarget.select()
}
const vSelecionar = {
  mounted(el) { el.addEventListener('focus', selecionar) },
  unmounted(el) { el.removeEventListener('focus', selecionar) }
}
</script>

<template>
  <label>Código de empréstimo
    <input v-selecionar value="A-102" readonly>
  </label>
</template>
```

Avance com Tab até o campo e confira a seleção. Ao retirar o campo com `v-if`, a diretiva encerra o vínculo.

## Leia os argumentos de um hook

Em `v-destaque:fundo.suave="cor"`, `binding.arg` contém o argumento, `binding.modifiers.suave` indica o modificador e `binding.value` contém a cor. Em uma atualização, compare com `binding.oldValue` para evitar trabalho redundante. Um objeto literal também pode agrupar opções.

A [forma abreviada](https://vuejs.org/guide/reusability/custom-directives.html#function-shorthand) com uma função atende à montagem e à atualização. Escolha os hooks explícitos quando houver limpeza. Aplique a diretiva ao elemento apropriado. Em componentes com várias raízes não há um único nó evidente para esse comportamento.
