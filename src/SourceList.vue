<script setup>
import { ref, computed } from 'vue'
import { ExternalLink, ChevronDown, Check, BookOpenText } from 'lucide-vue-next'
import { link } from './store'
const props = defineProps({ track: Object, pages: Array })
const list = ref(null)
const failed = ref(false)
const chosen = ref('')
const search = ref('')
const limit = ref(20)
const normalize = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
const matches = computed(() => new Map(props.pages.map((l) => [l.source, l])))
async function open() {
  if (list.value) return
  failed.value = false
  try {
    const res = await fetch('./biblioteca/' + props.track.id + '/fontes.json')
    if (!res.ok) throw Error()
    list.value = (await res.json()).sections
  } catch {
    failed.value = true
  }
}
function selectGroup(name) {
  chosen.value = chosen.value === name ? '' : name
  limit.value = 20
}
const groups = computed(() =>
  Object.entries(list.value || {}).map(([title, urls]) => ({
    title,
    urls,
    ready: urls.filter((u) => matches.value.has(u)).length,
  })),
)
const rows = computed(() => {
  const q = normalize(search.value.trim())
  return groups.value
    .filter((g) => !chosen.value || chosen.value === g.title)
    .flatMap((g) =>
      g.urls.map((url) => {
        const article = matches.value.get(url)
        const name =
          article?.title ||
          url
            .replace(
              /^https:\/\/(developer\.mozilla\.org\/en-US\/docs\/Web\/JavaScript\/|go\.dev\/|pkg\.go\.dev\/)/,
              '',
            )
            .replaceAll('_', ' ')
        return { article, name, url }
      }),
    )
    .filter((r) => !q || normalize(r.name + ' ' + r.url).includes(q))
})
</script>
<template>
  <div class="source-list">
    <p>
      Cada página desta seção tem tradução integral e um episódio com a voz Santa. A coleção está em
      andamento.
    </p>
    <details @toggle="$event.target.open && open()">
      <summary><BookOpenText />Mapa das fontes <ChevronDown /></summary>
      <p v-if="failed">
        Erro ao abrir o mapa. <button class="text-link" @click="open">Tentar de novo</button>
      </p>
      <template v-else-if="list">
        <p>
          {{
            track.id === 'go'
              ? 'O mapa acompanha o Tour, os tutoriais, os pacotes e uma seleção de guias do Go.'
              : 'O mapa acompanha a seção JavaScript da MDN, incluindo o guia e a referência.'
          }}
          Os números mostram páginas traduzidas e páginas mapeadas. Os links em inglês abrem o
          original.
        </p>
        <div class="source-filters">
          <button
            v-for="g in groups"
            :key="g.title"
            :aria-pressed="chosen === g.title"
            @click="selectGroup(g.title)"
          >
            <span>{{ g.title }}</span
            ><b>{{ g.ready }} / {{ g.urls.length }}</b>
          </button>
        </div>
        <input
          class="field"
          v-model="search"
          type="search"
          @input="limit = 20"
          aria-label="Buscar páginas mapeadas"
          placeholder="Buscar página…"
        />
        <ul>
          <li v-for="r in rows.slice(0, limit)" :key="r.url">
            <a v-if="r.article" :href="link(r.article)"
              ><Check /><span>{{ r.name }}</span
              ><small>PT-BR</small></a
            >
            <a v-else :href="r.url" target="_blank" rel="noopener"
              ><ExternalLink /><span>{{ r.name }}</span
              ><small>Inglês</small></a
            >
          </li>
        </ul>
        <p v-if="!rows.length">Nenhuma página encontrada com este filtro.</p>
        <button v-if="limit < rows.length" class="text-link" @click="limit += 40">
          Ver mais páginas <ChevronDown />
        </button>
      </template>
      <p v-else>Carregando as fontes…</p>
    </details>
  </div>
</template>
<style scoped>
.source-list {
  margin: 12px 0 28px;
}
p {
  color: var(--muted);
  font-size: 15px;
  line-height: 1.55;
  margin: 9px 0 15px;
}
summary,
li a,
.source-filters button {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  min-height: 48px;
  text-align: left;
}
details {
  border-radius: 14px;
  background: var(--panel);
  border: 1px solid var(--stroke);
  padding: 4px 17px;
}
details[open] {
  padding-bottom: 16px;
}
summary {
  list-style: none;
}
summary svg:last-child,
small,
b {
  margin-left: auto;
  flex-shrink: 0;
  color: var(--muted);
}
details[open] summary svg:last-child {
  transform: rotate(180deg);
}
svg {
  color: var(--accent);
  width: 18px;
  flex: none;
}
.source-filters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr));
  gap: 6px;
}
.source-filters button {
  border-radius: 10px;
  border: 1px solid var(--stroke);
  padding: 6px 12px;
  font-size: 14px;
  line-height: 1.3;
}
button[aria-pressed='true'] {
  color: var(--accent);
  border-color: currentColor;
}
.field {
  display: block;
  width: 100%;
  margin: 16px 0 8px;
  font-size: 16px;
}
ul {
  max-height: 50vh;
  overflow: auto;
  padding: 0 4px;
}
li {
  border-top: 1px solid var(--stroke);
  list-style: none;
}
li a {
  font-size: 14px;
  padding-block: 8px;
  overflow-wrap: anywhere;
}
a:hover {
  color: var(--accent);
}
a[target],
a[target] svg {
  color: var(--muted);
}
</style>
