Leia a diretiva procurando o alvo da operação. Algumas escrevem conteúdo, outras determinam se um trecho existe e outras ligam o estado a eventos. As abreviações `:`, `@` e `#` continuam obedecendo às regras das diretivas completas.

## Conteúdo, visibilidade e listas

- [`v-text`](https://vuejs.org/api/built-in-directives.html#v-text) substitui todo o conteúdo textual do elemento. Use interpolação quando precisar preservar outros filhos.
- [`v-html`](https://vuejs.org/api/built-in-directives.html#v-html) interpreta HTML como marcação. Restrinja a conteúdo confiável. A string inserida não é compilada como template Vue.
- [`v-show`](https://vuejs.org/api/built-in-directives.html#v-show) alterna a exibição com CSS e mantém o elemento montado.
- [`v-if`](https://vuejs.org/api/built-in-directives.html#v-if) cria ou desmonta o ramo conforme a condição.
- [`v-else`](https://vuejs.org/api/built-in-directives.html#v-else) oferece a última alternativa, imediatamente após um ramo condicional.
- [`v-else-if`](https://vuejs.org/api/built-in-directives.html#v-else-if) testa outra condição quando os ramos anteriores não foram escolhidos.
- [`v-for`](https://vuejs.org/api/built-in-directives.html#v-for) repete uma estrutura para itens de uma coleção ou intervalo. Associe chaves estáveis às linhas.

## Eventos e dados

- [`v-on`](https://vuejs.org/api/built-in-directives.html#v-on) registra listeners. `@click.stop` trata o clique e impede que continue subindo pela árvore do DOM.
- [`v-bind`](https://vuejs.org/api/built-in-directives.html#v-bind) liga atributos e props a expressões. `:disabled="ocupado"` recebe um booleano e `v-bind="opcoes"` distribui o objeto.
- [`v-model`](https://vuejs.org/api/built-in-directives.html#v-model) sincroniza controles de formulário ou um par de prop e evento de componente.
- [`v-slot`](https://vuejs.org/api/built-in-directives.html#v-slot) associa conteúdo ao slot de um componente e permite receber parâmetros do filho.

```vue
<script setup>
import { computed, ref } from 'vue'
const termo = ref('')
const livros = ['Marés', 'Atlas', 'Contos']
const lista = computed(() => livros.filter(t => t.includes(termo.value)))
</script>

<template>
  <input v-model.trim="termo" aria-label="Filtrar">
  <button :disabled="!termo" @click="termo = ''">Limpar</button>
  <ul v-if="lista.length">
    <li v-for="nome in lista" :key="nome" v-text="nome"></li>
  </ul>
  <p v-else>Nenhuma correspondência.</p>
</template>
```

## Controle do compilador

- [`v-pre`](https://vuejs.org/api/built-in-directives.html#v-pre) preserva um trecho sem interpretar a sintaxe do Vue. Ajuda a mostrar exemplos com chaves duplas.
- [`v-once`](https://vuejs.org/api/built-in-directives.html#v-once) renderiza a subárvore uma única vez. Mudanças posteriores no estado não atualizam esse trecho.
- [`v-memo`](https://vuejs.org/api/built-in-directives.html#v-memo) pode reutilizar uma subárvore quando suas dependências declaradas continuam iguais. Uma dependência omitida pode deixar conteúdo desatualizado.
- [`v-cloak`](https://vuejs.org/api/built-in-directives.html#v-cloak) permanece no elemento até o fim da compilação inicial. Em HTML compilado no navegador, uma regra CSS para `[v-cloak]` pode ocultar a marcação inicial.

No exemplo, procure uma palavra ausente e limpe o filtro. Verifique a diferença entre retirar a lista do DOM e apenas alterar sua visibilidade.
