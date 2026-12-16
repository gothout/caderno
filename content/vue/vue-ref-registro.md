Um arquivo `.vue` precisa estar ao alcance do template que o usa. Em `<script setup>`, importar o componente torna o identificador disponível no próprio template. Esse registro local deixa explícito quais dependências formam cada tela.

## Dê um nome local a cada papel

```vue
<script setup>
import CapaLivro from './Capa.vue'
import CapaRevista from './revistas/Capa.vue'
</script>

<template>
  <CapaLivro />
  <CapaRevista />
</template>
```

Os dois arquivos se chamam `Capa.vue`, mas os nomes das importações distinguem seus papéis. Na Options API, declare `components: { CapaLivro, CapaRevista }` depois dos imports. Filhos desse componente precisam dos próprios registros se também usarem essas capas.

## Quando registrar para a aplicação inteira

No arquivo de entrada, antes de montar, `app.component('IconeBase', IconeBase)` disponibiliza o componente em todas as telas daquela aplicação. É útil para uma biblioteca interna de controles muito frequentes. Um registro global desnecessário pode incluir no pacote componentes que nenhuma página utiliza.

Em SFCs, prefira PascalCase para reconhecer componentes de imediato. Em templates escritos diretamente no documento, use `<icone-base></icone-base>`. Confira as [regras de nomes](https://vuejs.org/guide/components/registration.html#component-name-casing). Se surgir um aviso de resolução, verifique a grafia, a capitalização do arquivo e qual instância de aplicação montou aquela parte da página.
