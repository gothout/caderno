O pai pode fornecer `id`, `class`, `aria-describedby` e um listener de foco ao chamar um componente de campo. Os atributos e listeners que ficaram de fora de `props` e `emits` formam os fallthrough attributes. Com uma única raiz, eles normalmente seguem para ela.

## Escolha o elemento que recebe os atributos

```vue
<script setup>
defineOptions({ inheritAttrs: false })
defineProps({ rotulo: String })
const texto = defineModel({ type: String })
</script>

<template>
  <label class="campo">
    {{ rotulo }}
    <input v-bind="$attrs" v-model="texto">
  </label>
</template>
```

Experimente `<Campo rotulo="Autor" id="autor" required @focus="registrar" />`. O inspector deve mostrar `id` e `required` no input. O listener acompanha o controle que realmente recebe foco. A opção `inheritAttrs: false` evita aplicar os mesmos dados também ao label.

## Revise componentes com várias raízes

Em um componente que retorna cabeçalho, conteúdo e rodapé como irmãos, o Vue não escolhe sozinho onde aplicar atributos externos. Direcione `v-bind="$attrs"` ao nó correto. Se só alguns devem passar, selecione os campos necessários.

No script, [useAttrs](https://vuejs.org/guide/components/attrs.html#accessing-fallthrough-attributes-in-javascript) oferece acesso aos atributos mais recentes. Chaves como `data-teste` preservam a grafia e listeners aparecem como `onClick`. O objeto acompanha as atualizações da instância sem funcionar como fonte reativa para watchers. Quando um dado dirige a lógica do componente, prefira declará-lo como prop.
