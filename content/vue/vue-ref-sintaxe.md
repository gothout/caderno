No texto entre duas tags, `{{ livro.titulo }}` imprime o valor de uma expressão. Se o título incluir sinais de menor e maior, eles aparecem como texto. Para atualizar um atributo, use `v-bind:href` ou a abreviação `:href`. Escrever chaves duplas dentro de `href` deixaria as chaves no atributo.

## Leia a marcação de fora para dentro

```vue
<script setup>
const livro = { id: 42, titulo: 'Marés', exemplares: 0 }
const atributo = 'aria-label'
</script>

<template>
  <article :[atributo]="livro.titulo">
    <a :href="'/livros/' + livro.id">{{ livro.titulo }}</a>
    <button :disabled="livro.exemplares === 0">Reservar</button>
  </article>
</template>
```

Inspecione o botão e troque zero por um. Como `disabled` é booleano, o atributo desaparece quando o resultado é falso. Fornecer a string `"false"` em HTML ainda deixa o botão desabilitado.

## Identifique as partes de uma diretiva

Em `@submit.prevent="salvar"`, `@` significa `v-on`, o argumento é `submit` e o modificador `prevent` evita o envio tradicional. Em `:[atributo]`, o argumento é calculado e precisa resultar em um nome válido ou em `null` para remover a ligação. Veja outros [formatos de diretiva](https://vuejs.org/guide/essentials/template-syntax.html#directives).

A interpolação aceita uma expressão, como uma escolha com operador ternário. Mova cálculos extensos para `computed`. Reserve `v-html` para HTML confiável que realmente precisa ser interpretado. Esse conteúdo substitui os filhos do elemento e não passa pelo compilador de templates do Vue.
