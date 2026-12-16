`<script setup>` é uma sintaxe de compilação para a Composition API. O compilador reconhece macros especiais e prepara o contrato do componente. Funções comuns do Vue, como `ref` e `computed`, continuam sendo importadas normalmente.

## Escopo e nomes

- [Sintaxe básica](https://vuejs.org/api/sfc-script-setup.html#basic-syntax) Declarações no nível superior ficam disponíveis ao template. O corpo do setup é executado por instância.
- [Reatividade](https://vuejs.org/api/sfc-script-setup.html#reactivity) Uma variável comum não ganha rastreamento só porque está no script setup. Declare refs ou objetos reativos quando o dado precisar mudar na tela.
- [Componentes](https://vuejs.org/api/sfc-script-setup.html#using-components) Importe a definição e use o identificador como tag ou em `:is`. Um componente recursivo pode se referir ao nome do próprio arquivo.
- [Diretivas locais](https://vuejs.org/api/sfc-script-setup.html#using-custom-directives) Uma variável `vFocar` corresponde à diretiva `v-focar`. Renomeie uma importação quando necessário.

## Macros e helpers

- [`defineProps() & defineEmits()`](https://vuejs.org/api/sfc-script-setup.html#defineprops-defineemits) declaram entradas e eventos por opções em execução ou por tipos. As opções elevadas para fora do setup não podem capturar variáveis locais criadas por instância.
- [`defineModel()`](https://vuejs.org/api/sfc-script-setup.html#definemodel) declara uma prop de modelo e o evento de atualização. Pode receber nome, tipo, modificadores e transformações.
- [`defineExpose()`](https://vuejs.org/api/sfc-script-setup.html#defineexpose) define o que uma ref do pai consegue consultar na instância pública do filho.
- [`defineOptions()`](https://vuejs.org/api/sfc-script-setup.html#defineoptions) declara opções como `name` e `inheritAttrs` sem exigir um segundo script.
- [`defineSlots()`](https://vuejs.org/api/sfc-script-setup.html#defineslots) informa ao TypeScript os nomes e as propriedades dos slots esperados.
- [`useSlots() & useAttrs()`](https://vuejs.org/api/sfc-script-setup.html#useslots-useattrs) consultam as funções de slot e os atributos residuais durante a execução. Importe esses helpers de `vue`.

```vue
<script setup lang="ts">
defineOptions({ inheritAttrs: false })
const props = defineProps<{ maximo: number }>()
const pagina = defineModel<number>({ required: true })
const emit = defineEmits<{ fim: [] }>()
function avancar() {
  if (pagina.value >= props.maximo) return
  pagina.value++
  if (pagina.value === props.maximo) emit('fim')
}
defineExpose({ avancar })
</script>

<template>
  <button v-bind="$attrs" :disabled="pagina >= maximo" @click="avancar">
    Avançar de {{ pagina }}
  </button>
</template>
```

## Casos especiais

- [Script comum ao lado do setup](https://vuejs.org/api/sfc-script-setup.html#usage-alongside-normal-script) Reserve o módulo para exports nomeados e operações que devem acontecer uma vez por módulo. Não dependa de variáveis locais do setup nas opções comuns.
- [Await no nível superior](https://vuejs.org/api/sfc-script-setup.html#top-level-await) Torna o setup assíncrono. No cliente, coordene o componente com um limite de `Suspense`.
- [Imports](https://vuejs.org/api/sfc-script-setup.html#imports-statements) Os nomes importados ficam disponíveis ao template e seguem a semântica de módulos.
- [Tipos genéricos](https://vuejs.org/api/sfc-script-setup.html#generics) O atributo `generic="T"` permite relacionar tipos de props, eventos e slots sem perder a identidade de cada item.
- [Restrições](https://vuejs.org/api/sfc-script-setup.html#restrictions) Essa sintaxe depende do contexto do SFC. Use o próprio bloco para o código de setup e importe lógica compartilhada de módulos externos.
