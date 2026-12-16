Envolva as opções em `defineComponent` e habilite a verificação estrita do TypeScript. A função reúne o tipo das props, os dados e os métodos para calcular o que está disponível em `this`. Funções de seta não recebem a instância como `this` nesses métodos.

## Declare uma prop estruturada

```vue
<script lang="ts">
import { defineComponent, type PropType } from 'vue'

type Livro = { titulo: string; paginas: number }

export default defineComponent({
  props: {
    livro: { type: Object as PropType<Livro>, required: true }
  },
  emits: { avancar: (pagina: number) => pagina > 0 },
  data() { return { pagina: 1 } },
  computed: {
    restantes(): number { return this.livro.paginas - this.pagina }
  },
  methods: {
    avancar() {
      if (this.restantes <= 0) return
      this.pagina++
      this.$emit('avancar', this.pagina)
    }
  }
})
</script>

<template>
  <button :disabled="restantes <= 0" @click="avancar">
    {{ livro.titulo }} · Página {{ pagina }}
  </button>
</template>
```

Troque `paginas` por uma propriedade inexistente e execute a verificação de tipos. Anotar o retorno de uma propriedade calculada ajuda quando várias opções dependem umas das outras.

## Saiba o que o tipo garante

`PropType` orienta o compilador. A verificação `Object` em execução é ampla e não confere cada propriedade da resposta. Valide os dados na entrada.

Se um plugin adiciona um serviço em `app.config.globalProperties`, descreva-o com [ampliação de módulo](https://vuejs.org/guide/typescript/options-api.html#augmenting-global-properties) em `ComponentCustomProperties` dentro de um arquivo de declarações importável. A declaração só informa o tipo. Instale o plugin também na aplicação de teste.
