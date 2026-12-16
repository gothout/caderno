Agora o catálogo recebe dados reais da rota em Go. O Vue vai controlar os estados de carregamento, erro, catálogo vazio e busca sem resultado. As conclusões deste exercício duram até recarregar a página.

## Reúna os arquivos

Use `src/main.js` da primeira aula, `src/useAulas.js` da aula de composables e a configuração de encaminhamento da aula anterior. Mantenha o servidor Go e o Vite ativos. Substitua `src/App.vue` pelo componente completo.

```vue
<script setup>
import { computed, ref } from "vue";
import { useAulas } from "./useAulas.js";

const { aulas, carregando, erro, carregar } = useAulas();
const termo = ref("");
const feitas = ref([]);
const visiveis = computed(() => {
  const busca = termo.value.trim().toLocaleLowerCase("pt-BR");
  return aulas.value.filter(a => a.titulo.toLocaleLowerCase("pt-BR").includes(busca));
});
const restantes = computed(() => aulas.value
  .filter(a => !feitas.value.includes(a.id))
  .reduce((total, a) => total + a.minutos, 0));
</script>

<template>
  <main>
    <h1>Minha estante</h1>
    <p v-if="carregando" role="status">Carregando aulas…</p>
    <div v-else-if="erro" role="alert">
      <p>{{ erro }}</p>
      <button type="button" @click="carregar">Tentar novamente</button>
    </div>
    <p v-else-if="!aulas.length">O catálogo está vazio.</p>
    <template v-else>
      <label for="busca">Buscar aula</label>
      <input id="busca" v-model="termo" type="search">
      <p role="status">
        {{ visiveis.length }} resultado(s) · {{ restantes }} min restantes no catálogo
      </p>
      <p v-if="!visiveis.length">Tente outro termo.</p>
      <ul v-else>
        <li v-for="aula in visiveis" :key="aula.id">
          <h2>{{ aula.titulo }}</h2>
          <p>{{ aula.minutos }} minutos</p>
          <label>
            <input type="checkbox" v-model="feitas" :value="aula.id">
            Concluí {{ aula.titulo }}
          </label>
        </li>
      </ul>
    </template>
  </main>
</template>

<style scoped>
main { margin: 2rem auto; max-width: 60rem; padding: 1rem; font: 1rem/1.6 system-ui; }
ul { padding: 0; list-style: none; display: grid; gap: 1rem;
     grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); }
li { border: 1px solid currentColor; border-radius: 1rem; padding: 1rem; }
input, button { font: inherit; }
input[type="search"] { width: 100%; padding: 0.65rem; }
label { display: block; padding-block: 0.5rem; }
</style>
```

Com `v-model` associado a um array, cada caixa marcada acrescenta seu valor e cada caixa desmarcada remove esse valor. O total usa o catálogo inteiro, inclusive os itens temporariamente ocultos pela busca. A lista visível responde apenas ao termo escolhido.

### Experimente e confira

Comece com a API de três aulas. O tempo inicial será de 60 minutos. Marque HTML e pesquise CSS. Você deve ver um resultado e 45 minutos restantes. Procure “banco” e confira a sugestão de trocar o termo. Para calcular o tempo apenas dos resultados visíveis, use `visiveis.value` no início do cálculo de `restantes` e atualize o rótulo para explicar o novo critério.
