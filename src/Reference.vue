<script setup>
import { ref, computed, shallowRef, watch } from 'vue'
import { Search, ExternalLink, ArrowRight, ChevronDown, BookOpen, ListTree } from 'lucide-vue-next'
import { byKey, link } from './store'
const props = defineProps({ id: String })
const loaded = shallowRef()
const query = ref(''),
  category = ref(''),
  limit = ref(15),
  failed = ref(false),
  busy = ref(false)
const names = {
  go: ['Pacotes e assinaturas', 'Ex. net/http, ListenAndServe, strings.Cut'],
  laravel: ['Pacotes do framework', 'Ex. routing, web.JSON, Session'],
  html: ['Elementos e atributos', 'Ex. input, required, lang'],
  css: ['Propriedades, seletores e funções', 'Ex. display, :hover, clamp'],
  javascript: ['Objetos, métodos e sintaxe', 'Ex. Array.map, Promise, await'],
  vue: ['API do Vue', 'Ex. ref(), computed(), v-model'],
}
const normalize = (t) =>
  t
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\.prototype\./g, '.')
    .replace(/\(\)$/, '')
    .trim()
const groups = computed(() => [...new Set(loaded.value?.rows.map((r) => r.group))])
const rows = computed(() => {
  const q = normalize(query.value)
  const parts = q.split(/[.\s]+/).filter(Boolean)
  return (loaded.value?.rows || [])
    .flatMap((item) => {
      if (category.value && category.value !== item.group) return []
      const name = normalize(item.name)
      if (!q) return [item]
      if (item.symbols) {
        const needles = parts.filter((w) => !name.includes(w))
        if (!needles.length || normalize(item.text || '').includes(q)) return [item]
        const symbols = item.symbols.filter((line) =>
          needles.every((w) => line.toLowerCase().includes(w)),
        )
        return symbols.length ? [{ ...item, matched: symbols }] : []
      }
      return name.includes(q) ||
        normalize(item.example || '').includes(q) ||
        normalize(item.group).includes(q) ||
        normalize(item.text || '').includes(q)
        ? [item]
        : []
    })
    .sort((a, b) => score(b, q) - score(a, q) || a.name.localeCompare(b.name, 'pt-BR'))
})
function score(row, q) {
  if (!q) return 0
  const name = normalize(row.name)
  if (row.example && normalize(row.example) === q) return 115
  if (row.name.toLowerCase() === query.value.trim().toLowerCase()) return 120
  if (row.symbols && (q.startsWith(name + '.') || q.startsWith(name.split('/').at(-1) + '.')))
    return 90
  if (name === q || name === '<' + q + '>' || name === 'go.laravel.com/' + q) return 100
  if (name.startsWith(q)) return 20
  if (name.includes(q)) return 10
  return 0
}
async function load() {
  if (loaded.value || busy.value) return
  busy.value = true
  failed.value = false
  try {
    const result = await fetch('./biblioteca/' + props.id + '/indice-tecnico.json')
    if (!result.ok) throw Error()
    loaded.value = await result.json()
  } catch {
    failed.value = true
  } finally {
    busy.value = false
  }
}
watch([category, query], () => {
  limit.value = 15
})
</script>
<template>
  <details class="reference" @toggle="$event.target.open && load()">
    <summary>
      <ListTree /><strong>{{ names[id][0] }}</strong
      ><ChevronDown />
    </summary>
    <p v-if="failed">
      Não consegui abrir o índice. <button class="text-link" @click="load">Tentar novamente</button>
    </p>
    <template v-else-if="loaded">
      <div class="ref-controls">
        <label
          ><Search /><input
            type="search"
            v-model="query"
            aria-label="Consultar índice técnico"
            :placeholder="names[id][1]"
            autocapitalize="none"
            spellcheck="false"
        /></label>
        <select v-if="groups.length > 1" aria-label="Filtrar por assunto" v-model="category">
          <option value="">Todos os assuntos</option>
          <option v-for="group of groups" :key="group" :value="group">{{ group }}</option>
        </select>
      </div>
      <p class="ref-count" role="status">
        {{ rows.length }} de {{ loaded.rows.length }} entradas · {{ loaded.version }}
      </p>
      <p v-if="id === 'go' || id === 'laravel'">
        Selecione um pacote para ver assinaturas. Alguns símbolos dependem do sistema, da arquitetura
        ou das opções de compilação.
      </p>
      <p v-else-if="id !== 'vue'">
        Os números indicam versões iniciais de desktop registradas pela MDN. Um traço indica que não
        há versão ativa sem sinalizadores nos dados consultados. Confira as ressalvas na fonte.
      </p>
      <p v-if="!rows.length">Tente o nome em inglês, sem parênteses, ou escolha outro assunto.</p>
      <div class="lookup-scroll" :key="query + '|' + category" v-else>
        <details v-for="(r, i) in rows.slice(0, limit)" :key="r.group + r.name + i" class="entry">
          <summary>
            <code>{{ r.example || r.name }}</code>
            <small>{{ r.symbols ? (r.matched || r.symbols).length + ' símbolos' : r.group }}</small>
            <ChevronDown />
          </summary>
          <div class="answer">
            <p v-if="r.text">{{ r.text }}</p>
            <p v-if="r.example">
              Nome no índice <code>{{ r.name }}</code>
            </p>
            <p v-if="r.marks?.length">{{ r.marks.join(' · ') }}</p>
            <p v-if="r.syntax">
              Sintaxe <code>{{ r.syntax }}</code>
            </p>
            <p v-if="r.initial">
              Valor inicial <code>{{ r.initial }}</code>
            </p>
            <p v-if="r.inherited !== undefined">
              {{ r.inherited ? 'O valor é herdado por padrão.' : 'Sem herança automática.' }}
            </p>
            <p v-if="r.versions">
              Chrome {{ r.versions[0] }} · Firefox {{ r.versions[1] }} · Safari {{ r.versions[2] }}
            </p>
            <div class="ref-links">
              <a v-if="r.key" class="text-link" :href="link(byKey[r.key])"
                ><BookOpen />{{ byKey[r.key].title }}<ArrowRight
              /></a>
              <a
                v-if="r.url"
                class="text-link"
                :href="r.url"
                target="_blank"
                rel="noopener noreferrer"
                >Fonte <ExternalLink
              /></a>
            </div>
            <template v-if="r.symbols">
              <p v-if="!r.symbols.length">
                O pacote não exporta símbolos. Veja a aula para entender como ele atua.
              </p>
              <code v-for="(signature, j) of r.matched || r.symbols" :key="j" class="signature">{{
                signature
              }}</code>
            </template>
          </div>
        </details>
        <button v-if="rows.length > limit" class="text-link" @click="limit += 30">
          Mostrar mais resultados <ChevronDown />
        </button>
      </div>
    </template>
    <p v-else>Carregando o índice…</p>
  </details>
</template>
<style scoped>
.reference {
  border: 1px solid var(--stroke);
  background: var(--panel);
  border-radius: 15px;
  margin: 14px 0 25px;
  padding: 0 19px;
  min-width: 0;
  overflow-wrap: anywhere;
}
.reference[open] {
  padding-bottom: 12px;
}
.reference summary,
.ref-controls,
.ref-links,
.ref-controls label {
  display: flex;
  align-items: center;
  gap: 11px;
}
.reference summary {
  min-height: 60px;
  padding: 9px 0;
  list-style: none;
}
.reference summary strong,
.entry summary code {
  flex: 1;
  min-width: 0;
}
.reference summary svg {
  width: 18px;
  flex: none;
  color: var(--muted);
  transform: none;
}
.reference > summary > svg:first-child {
  color: var(--accent);
}
.reference[open] > summary > svg:last-child,
.entry[open] summary svg {
  transform: rotate(180deg);
}
.ref-controls label,
.ref-controls select {
  min-width: 0;
  background: var(--bg);
  border-radius: 10px;
  border: 1px solid var(--stroke);
  padding: 0 12px;
  font-size: 16px;
  height: 45px;
}
.ref-controls label {
  flex: 1;
}
.ref-controls label:focus-within {
  outline: 2px solid var(--accent);
}
.ref-controls svg {
  color: var(--muted);
  width: 17px;
  flex: none;
}
.ref-controls input {
  flex: 1;
  min-width: 0;
  background: none;
  outline: none;
  border: 0;
  height: 100%;
  padding: 0;
}
.ref-controls select {
  max-width: 38%;
}
.reference p {
  color: var(--muted);
  font-size: 14px;
  line-height: 1.55;
  margin: 9px 0;
}
.lookup-scroll {
  max-height: min(55dvh, 620px);
  overflow: auto;
  overscroll-behavior: contain;
  margin-top: 15px;
  padding: 0 4px;
}
.entry {
  border-top: 1px solid var(--stroke);
}
.entry summary {
  min-height: 48px;
}
.entry code {
  font: 500 14px/1.6 var(--mono);
  color: var(--accent);
  white-space: pre-wrap;
}
.entry small {
  max-width: 42%;
  text-align: right;
  color: var(--muted);
  font-size: 13px;
}
.entry .answer {
  padding: 0 0 11px;
}
.entry .answer p {
  color: var(--body);
}
.entry .signature {
  display: block;
  border-top: 1px solid var(--stroke);
  padding: 9px 3px;
  color: var(--body);
  font-size: 13px;
}
.ref-links {
  flex-wrap: wrap;
  gap: 0 22px;
}
.ref-links .text-link {
  min-width: 0;
}
.ref-links svg {
  flex: none;
}
@media (max-width: 700px) {
  .ref-controls {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
  .ref-controls select {
    max-width: 100%;
  }
  .reference {
    padding-inline: 12px;
  }
  .entry summary {
    gap: 5px;
  }
  .entry small {
    font-size: 12px;
    max-width: 33%;
  }
}
</style>
