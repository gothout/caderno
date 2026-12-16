Um Single-File Component reúne as decisões de uma unidade de interface em blocos com linguagens diferentes. O bloco de template descreve o resultado, o script prepara os dados e o estilo define a apresentação. Quando mudar o cartão de um livro, os três trechos estão próximos.

## Examine a transformação

Crie `Selo.vue` e importe-o em uma tela com `<Selo texto="Lido" />`.

```vue
<script setup>
defineProps({
  texto: { type: String, required: true }
})
</script>

<template>
  <span class="selo">{{ texto }}</span>
</template>

<style scoped>
.selo { padding: .2rem .5rem; background: #def; color: #123; }
</style>
```

O plugin de Vue para Vite encaminha os blocos ao compilador. O template se transforma em uma função de renderização. O CSS com `scoped` ganha seletores relacionados a atributos gerados no HTML. Abra o inspetor e procure esses atributos. O navegador recebe JavaScript e CSS utilizáveis.

## Decida o que deve morar junto

O conteúdo de `<script setup>` roda para cada instância. Código de módulo compartilhado merece atenção quando usuários diferentes usam o mesmo processo no servidor. Extraia regras de cálculo para módulos ou composables e mantenha o componente responsável pela aparência e pelas interações.

No [Playground](https://play.vuejs.org/), compare o código gerado antes e depois de trocar a prop por uma frase fixa. Veja [como funciona a compilação](https://vuejs.org/guide/scaling-up/sfc.html#how-it-works) para relacionar esse resultado ao custo de atualização.
