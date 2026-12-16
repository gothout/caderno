Ao pesquisar no catálogo, a lista visível e a soma dos minutos dependem dos mesmos dados. Guardar três versões independentes aumentaria a chance de mostrar uma contagem desatualizada.

## Calcule a partir do estado essencial

```vue
<script setup>
import { computed, ref } from "vue";

const termo = ref("");
const aulas = ref([
  { id: "links", titulo: "Links", minutos: 10 },
  { id: "grade", titulo: "Grade", minutos: 20 }
]);

const visiveis = computed(() => {
  const q = termo.value.trim().toLowerCase();
  return aulas.value.filter(a => a.titulo.toLowerCase().includes(q));
});
const minutos = computed(() =>
  visiveis.value.reduce((soma, aula) => soma + aula.minutos, 0)
);
</script>

<template>
  <main>
    <label>Buscar <input v-model="termo" type="search"></label>
    <p role="status">{{ visiveis.length }} aula(s) em {{ minutos }} minutos</p>
    <ul>
      <li v-for="aula in visiveis" :key="aula.id">{{ aula.titulo }}</li>
    </ul>
  </main>
</template>
```

O Vue acompanha as dependências reativas lidas por cada cálculo. Enquanto elas permanecem iguais, o valor calculado pode ser reutilizado. Quando o termo muda, o próximo acesso recebe um resultado atualizado.

Uma função de cálculo deve apenas produzir o valor. Gravações no navegador e requisições têm efeitos externos e serão tratadas em outra aula. Se você ordenar os resultados, faça uma cópia antes de chamar `sort` para preservar a sequência original.

### Experimente e confira

Crie um cálculo que indique se todas as aulas visíveis cabem em vinte minutos. Use `const cabe = computed(() => visiveis.value.length > 0 && minutos.value <= 20)`. Mostre a frase com `v-if="cabe"`. Pesquise “Grade”, depois apague a busca e compare os resultados.
