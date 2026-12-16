Um componente dinâmico normalmente perde a instância anterior ao trocar de tipo. `KeepAlive` guarda instâncias inativas em memória. Quando uma delas volta à tela, o estado local acompanha a instância recuperada.

## Compare duas abas

Crie `Notas.vue` com um campo de texto e `Historico.vue` com uma lista. No pai, escolha a definição ativa.

```vue
<script setup>
import { shallowRef } from 'vue'
import Notas from './Notas.vue'
import Historico from './Historico.vue'
const aba = shallowRef(Notas)
</script>

<template>
  <button @click="aba = Notas">Notas</button>
  <button @click="aba = Historico">Histórico</button>
  <KeepAlive :max="2">
    <component :is="aba" />
  </KeepAlive>
</template>
```

Digite um rascunho em Notas, visite Histórico e volte. Agora reduza `max` para um. Ao atingir o limite, a instância usada há mais tempo é descartada. Uma recarga completa também elimina esse cache. Grave rascunhos importantes em armazenamento persistente.

## Suspenda trabalho fora da tela

Use `onActivated` para iniciar uma atualização quando o painel entra em cena e `onDeactivated` para pausá-la quando sai. O primeiro também roda na montagem inicial e o segundo participa do descarte. Evite iniciar o mesmo timer em dois hooks.

Os filtros [include e exclude](https://vuejs.org/guide/built-ins/keep-alive.html#include-exclude) comparam o nome do componente. Em SFCs com script setup, o nome pode ser inferido do arquivo. Um valor de `key` diferente para cada documento permite manter instâncias separadas, respeitando o limite definido.
