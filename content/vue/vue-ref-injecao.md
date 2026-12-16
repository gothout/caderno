Quando uma sequência de componentes recebe uma prop apenas para repassá-la, fica mais difícil trocar o layout. Com `provide`, um ancestral disponibiliza um valor na própria subárvore. Um descendente pede a mesma chave com `inject` e recebe o provedor mais próximo.

## Mantenha a alteração junto dos dados

Em `preferencias.js` exporte uma chave única e uma função para o componente que fornece o estado.

```js
import { provide, readonly, ref } from 'vue'
export const chaveLeitura = Symbol('leitura')

export function fornecerLeitura() {
  const tamanho = ref(16)
  function ampliar() {
    tamanho.value = Math.min(28, tamanho.value + 2)
  }
  provide(chaveLeitura, { tamanho: readonly(tamanho), ampliar })
}
```

Chame `fornecerLeitura()` no setup do ancestral. Um descendente pode então usar o controle abaixo.

```vue
<script setup>
import { inject } from 'vue'
import { chaveLeitura } from './preferencias.js'
const preferencias = inject(chaveLeitura)
if (!preferencias) throw new Error('Falta o provedor de leitura')
const { tamanho, ampliar } = preferencias
</script>

<template>
  <button @click="ampliar">Ampliar fonte de {{ tamanho }} px</button>
</template>
```

A ref é entregue como ref. O botão lê o valor e solicita a alteração ao provedor. Como exercício, crie dois painéis irmãos com provedores próprios e confirme que o aumento fica restrito ao painel escolhido.

## Decida se a dependência é obrigatória

`inject(chave, padrao)` atende a configurações opcionais. `app.provide` disponibiliza um padrão para toda a aplicação. Reutilize o mesmo [Symbol exportado](https://vuejs.org/guide/components/provide-inject.html#working-with-symbol-keys), pois dois símbolos criados com a mesma descrição têm identidades diferentes.
