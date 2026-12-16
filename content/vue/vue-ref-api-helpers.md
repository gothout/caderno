Um componente de formulário precisa distinguir a identidade de cada controle e, às vezes, oferecer operações como mover o foco. O identificador HTML conecta rótulo e campo. A template ref entrega ao script o elemento daquela instância.

## Escolha o helper

- [`useAttrs()`](https://vuejs.org/api/composition-api-helpers.html#useattrs) consulta os atributos e listeners que sobraram depois da declaração de props e eventos. É útil no script setup quando o destino depende da renderização.
- [`useSlots()`](https://vuejs.org/api/composition-api-helpers.html#useslots) retorna as funções de slot oferecidas pelo pai. Em um componente TypeScript, `defineSlots` pode declarar o contrato dos dados.
- [`useModel()`](https://vuejs.org/api/composition-api-helpers.html#usemodel) liga uma prop ao seu evento de atualização em um setup comum. Declare a prop e o evento separadamente. A macro `defineModel` faz isso por você em script setup.
- [`useTemplateRef()`](https://vuejs.org/api/composition-api-helpers.html#usetemplateref) devolve uma shallow ref de leitura sincronizada com o elemento ou componente que usa aquele nome no template.
- [`useId()`](https://vuejs.org/api/composition-api-helpers.html#useid) gera um ID único dentro da aplicação, consistente entre SSR e hidratação. Chame no setup, fora de um computed.

## Relacione nome e ajuda

```vue
<script setup>
import { useId, useTemplateRef } from 'vue'
defineProps({ rotulo: String })
const valor = defineModel({ type: String })
const id = useId()
const campo = useTemplateRef('campo')
defineExpose({ focar: () => campo.value?.focus() })
</script>

<template>
  <label :for="id">{{ rotulo }}</label>
  <input ref="campo" :id="id" :aria-describedby="id + '-ajuda'" v-model="valor">
  <small :id="id + '-ajuda'">Preencha com o nome completo.</small>
</template>
```

Renderize dois campos e clique no segundo rótulo. O foco deve ir para o segundo input. Confira também o destino de `aria-describedby`. Os dois últimos helpers do exemplo exigem Vue 3.5 ou posterior. Se várias aplicações dividem o documento, configure um `idPrefix` diferente em cada uma.
