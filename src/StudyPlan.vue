<script setup>
import { computed } from 'vue'
import { Check, ArrowRight, Clock3 } from 'lucide-vue-next'
import { byId, state, link } from './store'
const phases = [
  ['Conheça o Laravel Go', 'laravel', 0, 5],
  ['Fundamentos de Go', 'go', 0, 17],
  ['Estrutura com HTML', 'html'],
  ['Layout com CSS', 'css'],
  ['Interatividade com JavaScript', 'javascript'],
  ['Servidor e rotas', 'laravel', 5, 24],
  ['Aplicações com Vue.js', 'vue'],
  ['Laravel Go na prática', 'laravel', 24],
  ['Go em profundidade', 'go', 17],
].map(([name, id, start = 0, end]) => ({ name, id, list: byId[id].lessons.slice(start, end) }))
const today = computed(() => {
  const remaining = phases.flatMap((p) => p.list).filter((l) => !state.done[l.key])
  let minutes = 0,
    items = []
  for (const l of remaining) {
    if (items.length && minutes + l.minutes > state.goal) break
    items.push(l)
    minutes += l.minutes
  }
  return { minutes, items }
})
</script>
<template>
  <p class="intro">
    Comece pela arquitetura, pratique Go e siga de HTML até Vue. Você pode abrir qualquer etapa e
    voltar quando quiser.
  </p>
  <div class="section-heading">
    <h2>Sugestão para hoje</h2>
    <span><Clock3 /> {{ today.minutes }} min</span>
  </div>
  <div class="rows" v-if="today.items.length">
    <a v-for="l in today.items" :key="l.key" class="row" :href="link(l)"
      ><img class="logo" :src="'./marcas/' + l.id + '.svg'" alt="" /><span class="grow"
        >{{ l.title }}<small>{{ byId[l.id].title }}</small></span
      ><span class="time">{{ l.minutes }} min</span><ArrowRight
    /></a>
  </div>
  <p class="info-line" v-else>Você concluiu todas as trilhas. Escolha uma etapa para revisar.</p>
  <div class="section-heading next-heading"><h2>Ordem de estudo</h2></div>
  <div class="rows">
    <details v-for="(p, i) in phases" :key="p.name" class="phase">
      <summary class="row">
        <span class="num">{{ i + 1 }}</span
        ><span class="grow">{{ p.name }}</span
        ><span class="time"
          >{{ p.list.filter((l) => state.done[l.key]).length }} / {{ p.list.length }}</span
        ><ArrowRight />
      </summary>
      <a v-for="l in p.list" :key="l.key" :href="link(l)" class="row"
        ><Check v-if="state.done[l.key]" /><span v-else>{{ l.number }}</span
        ><span class="grow">{{ l.title }}</span
        ><span class="time">{{ l.minutes }} min</span></a
      >
    </details>
  </div>
</template>
