Um evento de componente descreve algo que aconteceu. O pai decide se deve atualizar a tela, gravar no servidor ou pedir confirmação. Inclua no payload apenas o necessário para essa decisão, como o identificador estável do item.

## Declare a mensagem de saída

Em `LinhaLeitura.vue`, use a forma de objeto para documentar e verificar os argumentos em desenvolvimento.

```vue
<script setup>
const props = defineProps({ id: { type: Number, required: true } })
const emit = defineEmits({
  concluir: id => Number.isInteger(id) && id > 0
})
</script>

<template>
  <button @click="emit('concluir', props.id)">Concluir</button>
</template>
```

Na lista, `<LinhaLeitura :id="42" @concluir="registrar" />` chama `registrar(42)`. Se o filho passar vários argumentos depois do nome do evento, o método do pai poderá recebê-los na mesma ordem. Um validador que devolve falso gera um aviso, sem bloquear o envio.

## Confira o alcance do listener

Eventos emitidos pelo filho chegam ao componente que o escuta diretamente. Para envolver a linha em outro componente, repasse o evento de forma explícita ou escolha um estado comum. O modificador `.once` limita o listener à primeira emissão.

Declarar `click` em `emits` muda o tratamento de `@click` no componente. O listener passa a aguardar a emissão do componente em vez de ser herdado pela raiz como evento nativo. Confira a [declaração de eventos](https://vuejs.org/guide/components/events.html#declaring-emitted-events) ao investigar cliques ausentes ou duplicados.
