Um arquivo `.vue` é uma unidade de compilação. O compilador lê os blocos de nível superior, identifica a linguagem de cada um e gera os módulos necessários para o navegador. Entender essas regras ajuda a interpretar erros que aparecem antes de qualquer componente executar.

## Estrutura e ferramentas

- [Visão geral](https://vuejs.org/api/sfc-spec.html#overview) Um SFC reúne os blocos de uma definição de componente. Arquivos compartilhados podem continuar separados em módulos JavaScript ou folhas de estilo.
- [Blocos de linguagem](https://vuejs.org/api/sfc-spec.html#language-blocks) Use no máximo um template, um script comum e um script setup. Podem existir vários blocos de estilo e blocos especiais tratados por plugins.
- [Nome automático](https://vuejs.org/api/sfc-spec.html#automatic-name-inference) O compilador pode inferir o nome pelo arquivo. Um nome explícito permite controlar o que aparece no Devtools e em filtros por nome.
- [Pré-processadores](https://vuejs.org/api/sfc-spec.html#pre-processors) O atributo `lang` seleciona uma linguagem, como `ts` ou `scss`. Instale a ferramenta necessária no projeto.
- [Importações com src](https://vuejs.org/api/sfc-spec.html#src-imports) Um bloco compatível pode apontar para arquivo externo. `<script setup>` precisa ficar no próprio SFC e há restrições ao combiná-lo com um script externo.
- [Comentários](https://vuejs.org/api/sfc-spec.html#comments) No nível superior use comentários HTML. Dentro de cada bloco, respeite a sintaxe da linguagem correspondente.

## Separe estilo local de tokens comuns

```vue
<script setup lang="ts">
defineProps<{ texto: string }>()
</script>

<template>
  <p class="recado">{{ texto }}</p>
</template>

<style>
:root { --cor-recado: #154454; }
</style>

<style scoped>
.recado { color: var(--cor-recado); }
</style>
```

O primeiro estilo declara uma variável para toda a página. O segundo restringe a regra do parágrafo. Em uma aplicação grande, mova variáveis globais para uma folha compartilhada no ponto de entrada. Assim, carregar um componente sob demanda não muda por surpresa as cores de outras páginas.
