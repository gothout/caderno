A mesma rotina de carregamento serve para um catálogo e para uma agenda. Em ambos os casos, a tela precisa conhecer os dados, o andamento, a mensagem de erro e a ação de tentar outra vez. Uma função que reúne estado reativo e comportamento reutilizável é chamada de composable.

## Escreva a função de consulta

Salve o trecho em `src/useAulas.js`. Ele será usado no projeto integrado. A função recebe um endereço, verifica o formato das aulas e encerra uma busca anterior quando começa outra.

```js
import { onMounted, onUnmounted, ref } from "vue";

function aulaValida(a) {
  return typeof a?.id === "string" && a.id.length > 0 &&
    typeof a.titulo === "string" &&
    Number.isInteger(a.minutos) && a.minutos > 0;
}

export function useAulas(url = "/api/aulas") {
  const aulas = ref([]);
  const carregando = ref(false);
  const erro = ref("");
  let atual;

  async function carregar() {
    atual?.abort();
    const controle = new AbortController();
    atual = controle;
    carregando.value = true;
    erro.value = "";
    try {
      const res = await fetch(url, { signal: controle.signal });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const dados = await res.json();
      if (!Array.isArray(dados) || !dados.every(aulaValida)) {
        throw new Error("Formato inválido");
      }
      if (new Set(dados.map(a => a.id)).size !== dados.length) {
        throw new Error("Identificador repetido");
      }
      if (!controle.signal.aborted) aulas.value = dados;
    } catch (e) {
      if (!controle.signal.aborted) erro.value = "Erro ao carregar. " + e.message;
    } finally {
      if (controle === atual) carregando.value = false;
    }
  }

  onMounted(carregar);
  onUnmounted(() => atual?.abort());
  return { aulas, carregando, erro, carregar };
}
```

Cada chamada cria referências independentes. A comparação no bloco final evita que uma transferência cancelada apague o indicador da consulta atual. O endereço padrão será servido pelo Laravel Go.

## Teste antes de ligar o servidor

Copie o `aulas.json` da aula de requisições em JavaScript para `public/aulas.json` no projeto Vue. Em `App.vue`, execute o exemplo abaixo.

```vue
<script setup>
import { useAulas } from "./useAulas.js";
const { aulas, carregando, erro, carregar } = useAulas("/aulas.json");
</script>

<template>
  <p v-if="carregando">Carregando…</p>
  <p v-else-if="erro">{{ erro }} <button @click="carregar">Repetir</button></p>
  <p v-else>{{ aulas.length }} aulas disponíveis</p>
</template>
```

### Experimente e confira

Repita um identificador no arquivo e recarregue. A mensagem deve indicar a duplicação. Restaure o identificador e clique em “Repetir”. O componente volta a exibir a contagem com os dados válidos.
