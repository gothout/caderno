<script setup>
import { ref } from 'vue'
import {
  Globe,
  Waypoints,
  ListTree,
  ShieldCheck,
  Braces,
  Database,
  Send,
  ArrowRight,
  ArrowLeft,
} from 'lucide-vue-next'
const stops = [
  [
    Globe,
    'Navegador',
    'GET /api/livros/42',
    'Você toca no livro. O navegador pede ao servidor os dados do livro 42.',
  ],
  [
    Waypoints,
    'Kernel',
    'web.Request',
    'O servidor recebe o pedido HTTP. O Laravel cria o contexto da requisição e associa um identificador a ela.',
  ],
  [
    ListTree,
    'Rota',
    'routes/api.go',
    'Depois dos middlewares globais, o roteador encontra a rota /livros/{livro} e associa o parâmetro livro ao valor 42.',
  ],
  [
    ShieldCheck,
    'Middleware',
    'bootstrap/app.go',
    'Um middleware da rota pode exigir login antes de deixar o pedido passar. Nesta consulta pública, a leitura está liberada.',
  ],
  [
    Braces,
    'Handler',
    'handlers/livros/livros.go',
    'A função livros.Show coordena a busca. Ela passa a requisição e o nome do parâmetro para model.FromRoute.',
  ],
  [
    Database,
    'Banco',
    'models/book.go',
    'O modelo Book descreve a linha. A consulta procura pelo identificador 42 na tabela books e encontra o título.',
  ],
  [
    Send,
    'Resposta',
    '200 OK · application/json',
    'O handler devolve o livro como JSON. Depois dos middlewares de saída, o navegador recebe os dados e mostra “O jardim das ideias”.',
  ],
]
const pos = ref(0)
</script>
<template>
  <section class="journey">
    <div class="route-stops" aria-label="Etapas da requisição">
      <button
        v-for="([Icon, label], i) in stops"
        :key="label"
        :title="label"
        :aria-label="label"
        :aria-pressed="pos === i"
        @click="pos = i"
      >
        <component :is="Icon" />
      </button>
    </div>
    <div aria-live="polite">
      <small>Etapa {{ pos + 1 }} de {{ stops.length }}</small>
      <h2>{{ stops[pos][1] }}</h2>
      <code>{{ stops[pos][2] }}</code>
      <p>{{ stops[pos][3] }}</p>
    </div>
    <div class="between">
      <button class="icon" :disabled="pos === 0" aria-label="Etapa anterior" @click="pos--">
        <ArrowLeft />
      </button>
      <button class="btn secondary" @click="pos = (pos + 1) % stops.length">
        {{ pos === 6 ? 'Recomeçar' : 'Próxima etapa' }}<ArrowRight />
      </button>
    </div>
  </section>
</template>
