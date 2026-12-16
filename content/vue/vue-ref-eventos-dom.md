Um formulário pode ser enviado pelo teclado ou pelo botão. Tratar o evento `submit` no formulário atende aos dois caminhos. Acrescentar outro handler no clique do botão pode disparar uma segunda busca.

## Centralize o envio

```vue
<script setup>
import { ref } from 'vue'
const termo = ref('')
const pesquisa = ref('')
function pesquisar(evento) {
  if (!evento.currentTarget.checkValidity()) return
  pesquisa.value = termo.value.trim()
}
</script>

<template>
  <form @submit.prevent="pesquisar">
    <label>Pesquisar <input v-model="termo" required @keyup.esc="termo = ''"></label>
    <button>Buscar</button>
  </form>
  <p aria-live="polite">Última busca: {{ pesquisa }}</p>
</template>
```

Ao informar apenas o nome do método, o Vue entrega o evento nativo. Em uma expressão como `@click="abrir(livro, $event)"`, `$event` ocupa a posição escolhida. Reserve expressões curtas para ações locais.

## Leia os modificadores na ordem escrita

`.prevent` cancela a ação padrão e `.stop` interrompe a propagação. `.self` verifica se o elemento atual originou o evento. Em `.prevent.self` a ação padrão já terá sido cancelada quando a origem for testada. Inverta a ordem para restringir o cancelamento ao próprio elemento.

Use `.once` para ouvir uma vez e `.capture` para a fase de captura. `.passive` promete que o evento seguirá normalmente e conflita com `.prevent`. Os [modificadores de teclado](https://vuejs.org/guide/essentials/event-handling.html#key-modifiers) incluem `.enter`, `.ctrl` e `.exact`. Nos botões do mouse, `.left`, `.right` e `.middle` distinguem as ações. Garanta uma alternativa operável pelo teclado.
