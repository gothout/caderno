O campo de busca da aula anterior atualizava o estado à medida que você digitava. Agora use o mesmo mecanismo para cadastrar uma aula com título e duração.

## Mantenha os campos sincronizados

```vue
<script setup>
import { ref } from "vue";

const titulo = ref("");
const duracao = ref(15);
const aulas = ref([]);
const aviso = ref("");
let proximoId = 1;

function cadastrar() {
  if (!titulo.value || !Number.isInteger(duracao.value) || duracao.value < 1) {
    aviso.value = "Informe um título e uma duração inteira positiva.";
    return;
  }
  aulas.value.push({
    id: proximoId++,
    titulo: titulo.value,
    minutos: duracao.value
  });
  aviso.value = titulo.value + " foi adicionada.";
  titulo.value = "";
  duracao.value = 15;
}
</script>

<template>
  <main>
    <form @submit.prevent="cadastrar">
      <label>Título <input v-model.trim="titulo" required></label>
      <label>Minutos <input type="number" min="1" step="1"
        v-model.number="duracao" required></label>
      <button type="submit">Adicionar aula</button>
    </form>
    <p role="status">{{ aviso }}</p>
    <ul>
      <li v-for="a in aulas" :key="a.id">{{ a.titulo }} · {{ a.minutos }} min</li>
    </ul>
  </main>
</template>
```

A diretiva `v-model` liga o valor atual à interação do usuário. O modificador `trim` remove espaços nas extremidades. O modificador `number` tenta converter a entrada, mas limpar o campo ainda pode produzir uma string vazia. A validação confere o tipo e o intervalo antes de incluir o item.

O modificador `prevent` impede a navegação após o envio. A lista permanece apenas na memória desta tela. O identificador incremental atende a esta sessão local. Ao gravar em uma API, use o identificador atribuído pelo servidor.

### Experimente e confira

Limite a duração a 120 minutos. Acrescente `max="120"` ao campo e `|| duracao.value > 120` à condição de erro. Atualize a mensagem para informar a faixa. Teste com 120, 121, um campo vazio e um título com apenas espaços.
