Uma marcação conhecida de antemão costuma ficar mais clara em um arquivo Vue. Se o componente monta uma estrutura definida em tempo de execução, uma função de renderização pode expressar o algoritmo diretamente.

## Quatro opções da renderização

- [`template`](https://vuejs.org/api/options-rendering.html#template) recebe uma string de template ou um seletor que indica a fonte do template. A compilação no navegador requer uma distribuição com compilador. Use apenas marcação controlada pela aplicação.
- [`render`](https://vuejs.org/api/options-rendering.html#render) produz a árvore de saída em JavaScript. Tem precedência quando o componente também define `template`. Em um SFC, o build já costuma produzir essa função.
- [`compilerOptions`](https://vuejs.org/api/options-rendering.html#compileroptions) personaliza a compilação local em execução, incluindo delimitadores, espaços e identificação de Custom Elements. Para SFCs, aplique os ajustes ao compilador do projeto.
- [`slots`](https://vuejs.org/api/options-rendering.html#slots) em TypeScript, auxilia a inferência dos argumentos recebidos pelas funções de slot. Seu valor não cria conteúdo em execução.

## Ofereça uma saída alternativa

```ts
import { defineComponent, h, type SlotsType } from 'vue'

export default defineComponent({
  props: { total: { type: Number, required: true } },
  slots: Object as SlotsType<{ resumo: { quantidade: number } }>,
  render() {
    const conteudo = this.$slots.resumo?.({ quantidade: this.total })
    return h('aside', conteudo ?? ['Total de livros: ' + this.total])
  }
})
```

Use o componente primeiro sem slot. Depois acrescente `<template #resumo="{ quantidade }">{{ quantidade }} disponíveis</template>`. A função recebe o total e o pai escolhe a apresentação. A opção de tipos ajuda o editor a detectar uma grafia incorreta como `quantidades` antes de abrir o navegador.
