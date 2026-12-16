<script setup>
const { document, location } = window
const offline = ref(false)
if ('serviceWorker' in navigator) navigator.serviceWorker.ready.then(() => (offline.value = true))
import { computed, watch, ref, nextTick, onMounted } from 'vue'
import {
  House,
  Map as MapIcon,
  Headphones,
  Bookmark,
  NotebookPen,
  Settings2,
  Sun,
  Moon,
  Flame,
  Search,
  Menu,
  X,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  ArrowLeft,
  Clock3,
  Target,
  Plus,
  Minus,
  Download,
  Upload,
  ExternalLink,
  List,
  Play,
  Pause,
  BookOpen,
} from 'lucide-vue-next'
import {
  catalog,
  byId,
  byKey,
  lessons,
  upcoming,
  trackLink,
  art,
  track,
  lesson,
  state,
  section,
  route,
  current,
  progress,
  continuation,
  daily,
  streak,
  modal,
  drawer,
  toggle,
  play,
  playing,
  audioItem,
  audioKey,
  toast,
  link,
  format,
  duration,
  pages,
  exportData,
  importData,
  dateKey,
} from './store'
import { terms } from './glossary'
import { term, glossary } from './store'
import Reader from './Reader.vue'
import Player from './Player.vue'
import { isDoc, shelf } from './sequence'
import StudyPlan from './StudyPlan.vue'
import Reference from './Reference.vue'
import SourceList from './SourceList.vue'

const nav = [
  ['inicio', 'Início', House],
  ['plano', 'Plano de estudos', MapIcon],
  ['podcasts', 'Podcasts', Headphones],
  ['salvos', 'Salvos', Bookmark],
  ['notas', 'Anotações', NotebookPen],
]
const filter = ref('Todas')
const tracks = computed(() =>
  filter.value === 'Todas' ? catalog : catalog.filter((t) => t.area === filter.value),
)
const first = computed(() => !state.last)
const docs = computed(() => route.value[2] === 'docs')
const translations = computed(() => track.value?.lessons.filter((l) => l.kind === 'integral') || [])
const full = computed(() => route.value[2] === 'integra' && translations.value.length > 0)
const filtered = computed(
  () =>
    track.value?.lessons.filter(
      (l) => shelf(l) === (full.value ? 'integra' : docs.value ? 'docs' : ''),
    ) || [],
)
const chapterList = computed(() => ({
  lessons:
    track.value?.lessons.filter(
      (l) => (l.kind === 'integral') === (lesson.value?.kind === 'integral'),
    ) || [],
}))

const trackTarget = computed(
  () => filtered.value.find((l) => !state.done[l.key]) || filtered.value[0],
)
function groups(track) {
  const sections = new Map()
  for (const l of track.lessons) {
    if (!sections.has(l.group)) sections.set(l.group, [])
    sections.get(l.group).push(l)
  }
  return [...sections]
}
const podcastTrack = computed(() =>
  section.value === 'podcasts' && Object.hasOwn(byId, route.value[1]) ? route.value[1] : '',
)
const libraryId = computed(() => podcastTrack.value || byKey[state.lastAudio]?.id || catalog[0].id)
const fullPodcast = computed(() =>
  podcastTrack.value ? route.value[2] === 'integra' : byKey[state.lastAudio]?.kind === 'integral',
)
const hasVolume = computed(() => byId[libraryId.value].lessons.some((l) => l.kind === 'integral'))
const showing = computed(() => {
  const t = byId[libraryId.value]
  const integral = hasVolume.value && fullPodcast.value
  return { ...t, integral, lessons: t.lessons.filter((l) => (l.kind === 'integral') === integral) }
})
const resumeEpisode = computed(
  () => showing.value.lessons.find((l) => l.key === state.lastAudio) || showing.value.lessons[0],
)
const bookDuration = computed(() =>
  !audioItem(showing.value.lessons[0])
    ? 'MP3 disponíveis para baixar'
    : duration(showing.value.lessons.reduce((n, l) => n + (audioItem(l)?.duration || 0), 0)),
)
const saved = computed(() =>
  lessons.filter((l) =>
    section.value === 'salvos' ? state.saved[l.key] : state.notes[l.key]?.trim(),
  ),
)
const playingNow = (l) => l.key === audioKey.value && playing.value
const query = ref(''),
  searchText = ref(null),
  searching = ref(false)
const dialog = ref(null),
  panel = ref(null),
  qfield = ref(null),
  fileInput = ref(null)
const themeLabel = computed(() =>
  state.theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro',
)
const normalize = (v) =>
  v
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
const definitions = computed(() => {
  const q = normalize(term.value).trim()
  return terms.filter(([name]) => normalize(name).includes(q))
})
const matchingTerm = computed(() =>
  terms.find(([name]) => normalize(name) === normalize(query.value).trim()),
)
const hits = computed(() => {
  const keys = normalize(query.value).trim().split(/\s+/)
  if (!keys[0])
    return [current.value, ...catalog.map(continuation).filter((l) => l !== current.value)]
  return lessons
    .map((l) => {
      const title = normalize(l.title),
        summary = normalize(byId[l.id].title + ' ' + l.group + ' ' + l.title)
      const text = searchText.value?.[l.key] || ''
      const score = keys.reduce(
        (s, k) => s + (title.includes(k) ? 9 : summary.includes(k) ? 5 : text.includes(k) ? 1 : 0),
        0,
      )
      return { l, score, ok: keys.every((k) => summary.includes(k) || text.includes(k)) }
    })
    .filter((x) => x.ok)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.l)
})
async function loadIndex() {
  if (searching.value || searchText.value) return
  searching.value = true
  try {
    const content = await (await fetch('./biblioteca/busca.json')).json()
    searchText.value = Object.fromEntries(Object.entries(content).map(([k, s]) => [k, normalize(s)]))
  } catch {
  } finally {
    searching.value = false
  }
}
watch(modal, async (v) => {
  if (!v) {
    dialog.value?.close()
    return
  }
  if (v === 'busca') {
    query.value = ''
    loadIndex()
  }
  await nextTick()
  dialog.value?.showModal()
  dialog.value.scrollTop = 0
  qfield.value?.focus()
  if (v === 'glossario') qfield.value.select()
})
watch(drawer, async (v) => {
  if (!v) return panel.value?.close()
  await nextTick()
  panel.value?.showModal()
})
watch(route, (_, old) => {
  filter.value = 'Todas'
  if (!route.value[3] && old[0] !== route.value[0])
    nextTick(() => document.getElementById('principal')?.focus({ preventScroll: true }))
})
onMounted(() => {
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      drawer.value = false
      modal.value = 'busca'
    }
  })
})
function openGoal() {
  modal.value = 'meta'
  drawer.value = false
}
function openPodcasts() {
  chooseBook(track.value.id, full.value)
}
function chooseBook(id, integral) {
  const show = integral && byId[id].lessons.some((l) => l.page)
  location.hash = '#/podcasts/' + id + (show ? '/integra' : '')
}
function upload(event) {
  importData(event.target.files[0])
  event.target.value = ''
}
function openSettings() {
  drawer.value = false
  modal.value = 'ajustes'
}
function goto(l) {
  modal.value = ''
  location.hash = link(l)
}
const week = computed(() =>
  Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i - 6)
    return {
      label: d.toLocaleDateString('pt-BR', { weekday: 'short' }).slice(0, 3),
      minutes: Math.floor((state.days[dateKey(d)] || 0) / 60),
    }
  }),
)
</script>

<template>
  <a class="skip" href="#principal" @click.prevent="document.getElementById('principal').focus()"
    >Pular para o conteúdo</a
  >
  <div class="shell" :class="{ reading: lesson, 'with-player': audioKey }">
    <component
      :is="drawer ? 'dialog' : 'aside'"
      class="sidebar"
      aria-label="Menu de estudos"
      ref="panel"
      @cancel="drawer = false"
      @click.self="drawer = false"
    >
      <div class="sidebar-content">
        <div class="brand-wrap">
          <a class="brand" href="#/inicio" @click="drawer = false"
            ><img src="/marca.svg" width="35" height="35" alt="" />Caderno</a
          >
          <button v-if="drawer" class="icon" aria-label="Fechar menu" @click="drawer = false">
            <X />
          </button>
        </div>
        <div class="side-scroll">
          <nav v-if="!lesson" class="nav" aria-label="Navegação principal">
            <a
              v-for="[id, label, Icon] in nav"
              :key="id"
              :href="'#/' + id"
              @click="drawer = false"
              :aria-current="section === id ? 'page' : undefined"
            >
              <component :is="Icon" />{{ label }}
              <span v-if="id === 'salvos' && Object.values(state.saved).length" class="counter">{{
                Object.keys(state.saved).length
              }}</span>
            </a>
          </nav>
          <nav v-if="!lesson" class="nav side-tracks" aria-label="Minhas trilhas">
            <h2>Minhas trilhas</h2>
            <a
              v-for="t in catalog"
              :key="t.id"
              :href="'#/trilha/' + t.id"
              @click="drawer = false"
              :aria-current="track?.id === t.id ? 'page' : undefined"
            >
              <img class="logo" :src="'./marcas/' + t.id + '.svg'" alt="" />{{ t.title }}
            </a>
          </nav>
          <nav v-else class="chapters" aria-label="Índice da trilha">
            <a :href="trackLink(lesson)" class="back"><ArrowLeft />Ver trilha</a>
            <h2>
              <img class="logo" :src="'./marcas/' + track.id + '.svg'" alt="" />{{ track.title }}
            </h2>
            <details
              v-for="[name, items] in groups(chapterList)"
              :key="name"
              :open="lesson.group === name"
            >
              <summary>{{ name }}<ChevronDown /></summary>
              <a
                v-for="l in items"
                :key="l.key"
                :href="link(l)"
                @click="drawer = false"
                :aria-current="lesson.key === l.key ? 'page' : undefined"
              >
                <Check v-if="state.done[l.key]" /><span v-else>{{ l.page || l.number }}</span
                >{{ l.title }}
              </a>
            </details>
          </nav>
        </div>
        <div class="side-bottom">
          <button v-if="!lesson" class="goal" @click="openGoal">
            <span class="ring" :style="{ '--done': Math.min(100, (100 * daily) / state.goal) + '%' }"
              ><Target
            /></span>
            <span
              >Meta diária<small>{{ daily }} de {{ state.goal }} min</small></span
            ><ChevronRight />
          </button>
          <button class="side-config" @click="openSettings"><Settings2 />Ajustes</button>
        </div>
      </div>
    </component>
    <main id="principal" tabindex="-1">
      <div class="wrap">
        <header class="bar">
          <div class="mobile-brand">
            <button
              class="icon"
              @click="drawer = true"
              :aria-expanded="drawer"
              aria-label="Abrir menu"
            >
              <Menu /></button
            ><a class="brand" href="#/inicio"><img src="/marca.svg" alt="" />Caderno</a>
          </div>
          <h1 v-if="!track" class="page-title">{{ pages[section] }}</h1>
          <a v-else class="bar-back" :href="lesson ? trackLink(lesson) : '#/inicio'"
            ><ArrowLeft />{{ lesson ? track.title : 'Meus estudos' }}</a
          >
          <div class="bar-tools">
            <button class="search" aria-label="Buscar aulas" @click="modal = 'busca'">
              <Search /><span>Buscar aulas...</span><kbd>Ctrl K</kbd>
            </button>
            <button class="streak" aria-label="Ver sequência de estudos" @click="modal = 'meta'">
              <Flame />{{ streak }} {{ streak === 1 ? 'dia' : 'dias' }}
            </button>
            <button
              class="icon theme"
              @click="state.theme = state.theme === 'dark' ? 'light' : 'dark'"
              :aria-label="themeLabel"
              :title="themeLabel"
            >
              <Sun v-if="state.theme === 'dark'" /><Moon v-else />
            </button>
          </div>
        </header>
        <h1 v-if="!track" class="mobile-title">{{ pages[section] }}</h1>
        <template v-if="section === 'inicio'">
          <section class="hero" data-enter>
            <div class="hero-body">
              <div class="hero-meta">
                <img :src="'./marcas/' + current.id + '.svg'" alt="" />{{ byId[current.id].title
                }}<i />{{ current.page ? 'Página' : 'Aula' }} {{ current.page || current.number }} de
                {{ current.pages || byId[current.id].lessons.filter((l) => !l.page).length }}
              </div>
              <h2>{{ current.title.replace('Laravel Go', 'Laravel Go') }}</h2>
              <div class="hero-detail">
                <BookOpen />{{ current.group }}<i /><Clock3 />{{ current.minutes }} min
              </div>
              <div class="actions">
                <a :href="link(current)" class="btn primary"
                  >{{
                    first
                      ? 'Começar aula'
                      : current.page
                        ? state.scroll[current.key]
                          ? 'Retomar leitura'
                          : 'Ler página'
                        : state.scroll[current.key]
                          ? 'Continuar aula'
                          : 'Abrir aula'
                  }}<ArrowRight
                /></a>
                <button class="btn glass" @click="play(current)">
                  <Pause v-if="playingNow(current)" /><Headphones v-else />{{
                    playingNow(current) ? 'Pausar' : 'Ouvir podcast'
                  }}
                </button>
              </div>
            </div>
          </section>
          <section class="catalog">
            <div class="section-heading">
              <h2>Trilhas de estudo</h2>
              <div class="tabs" aria-label="Filtrar as trilhas">
                <button
                  v-for="f in ['Todas', 'Back-end', 'Front-end']"
                  :key="f"
                  :aria-pressed="filter === f"
                  @click="filter = f"
                >
                  {{ f }}
                </button>
              </div>
            </div>
            <div class="grid">
              <a
                class="track"
                v-for="t in tracks"
                :key="t.id"
                :style="art(t)"
                :href="'#/trilha/' + t.id"
              >
                <span class="scene"></span>
                <img class="track-logo" :src="'./marcas/' + t.id + '.svg'" alt="" />
                <h3>{{ t.title }}</h3>
                <span class="count"
                  >{{ t.lessons.length }}
                  {{ t.lessons.some((l) => l.page) ? 'leituras' : 'aulas' }}</span
                >
                <div class="meter">
                  <div class="line"><span :style="{ width: progress(t) + '%' }"></span></div>
                  {{ progress(t) }}%
                </div>
              </a>
            </div>
          </section>
          <div class="section-heading next-heading">
            <h2>Próximas aulas</h2>
            <a class="text-link" href="#/plano">Linha do tempo <ArrowRight /></a>
          </div>
          <div class="rows">
            <a v-for="l in upcoming" :key="l.key" :href="link(l)" class="row">
              <img class="logo" :src="'./marcas/' + l.id + '.svg'" alt="" /><span class="grow"
                >{{ l.title }}<small>{{ l.group }}</small></span
              ><span class="time">{{ l.minutes }} min</span><ChevronRight />
            </a>
            <a v-if="!upcoming.length" href="#/plano" class="row"
              >Escolher a próxima trilha <ArrowRight
            /></a>
          </div>
        </template>
        <Reader v-else-if="lesson" :key="lesson.key" />
        <StudyPlan v-else-if="section === 'plano'" />
        <template v-else-if="section === 'trilha'">
          <section class="track-detail" :style="art(track)">
            <span class="scene"></span>
            <div class="track-info">
              <span class="hero-meta"
                ><img :src="'./marcas/' + track.id + '.svg'" alt="" />{{ track.area }}<i />{{
                  filtered.length
                }}
                {{ full ? 'páginas' : docs ? 'consultas' : 'aulas' }}</span
              >
              <h1>{{ track.title }}</h1>
              <p>
                {{ filtered.filter((l) => state.done[l.key]).length }} de {{ filtered.length }}
                {{ full ? 'páginas lidas' : docs ? 'consultas concluídas' : 'aulas concluídas' }}
              </p>
              <div class="actions">
                <a v-if="trackTarget" :href="link(trackTarget)" class="btn primary"
                  >{{
                    full
                      ? filtered.some((l) => state.done[l.key])
                        ? 'Continuar leitura'
                        : 'Ler na íntegra'
                      : docs
                        ? 'Ler documentação'
                        : progress(track) === 100
                          ? 'Revisar'
                          : progress(track)
                            ? 'Continuar'
                            : 'Começar trilha'
                  }}<ArrowRight
                /></a>
                <button class="btn glass" @click="openPodcasts"><Headphones />Podcasts</button>
              </div>
            </div>
          </section>
          <nav
            class="library-tabs"
            :class="{ three: translations.length }"
            aria-label="Conteúdo da trilha"
          >
            <a :href="'#/trilha/' + track.id" :aria-current="!docs && !full ? 'page' : undefined"
              ><List />Aulas <small>{{ track.lessons.filter((l) => !shelf(l)).length }}</small></a
            >
            <a :href="'#/trilha/' + track.id + '/docs'" :aria-current="docs ? 'page' : undefined"
              ><BookOpen />{{ translations.length ? 'Consultas' : 'Documentação' }}
              <small>{{ track.lessons.filter(isDoc).length }}</small></a
            >
            <a
              v-if="translations.length"
              :href="'#/trilha/' + track.id + '/integra'"
              :aria-current="full ? 'page' : undefined"
              ><BookOpen />Na íntegra <small>{{ translations.length }}</small></a
            >
          </nav>
          <SourceList v-if="full" :track="track" :pages="translations" :key="track.id" />
          <p class="translation-intro" v-else-if="docs && translations.length">
            Aqui você encontra guias de estudo e consultas rápidas.
            <a :href="'#/trilha/' + track.id + '/integra'"
              >Ver as {{ translations.length }} páginas traduzidas na íntegra <ArrowRight
            /></a>
          </p>

          <div v-if="track.id === 'laravel'" class="info-line">
            A excursão mostra como uma requisição percorre a aplicação. Nos exemplos do framework, o
            módulo é <strong>go.laravel.com</strong>.
            <a href="#/aula/laravel/installation">Ir à instalação</a>
          </div>
          <Reference v-if="docs" :id="track.id" :key="track.id" />
          <section
            v-for="[name, items] in groups({ lessons: filtered })"
            :key="name"
            class="lesson-list"
          >
            <div class="section-heading">
              <h2>{{ name }}</h2>
              <span>{{ items.filter((l) => state.done[l.key]).length }} / {{ items.length }}</span>
            </div>
            <div class="rows">
              <div v-for="l in items" :key="l.key" class="row">
                <a :href="link(l)" class="row-link"
                  ><span :class="['num', { checked: state.done[l.key] }]"
                    ><Check v-if="state.done[l.key]" /><template v-else>{{
                      String(l.page || l.number).padStart(2, '0')
                    }}</template></span
                  ><span class="grow">{{ l.title }}</span
                  ><span class="time">{{ l.minutes }} min</span></a
                >
                <button class="icon" :aria-label="'Ouvir ' + l.title" @click="play(l)">
                  <Pause v-if="playingNow(l)" /><Headphones v-else />
                </button>
                <button
                  class="icon"
                  :aria-pressed="!!state.saved[l.key]"
                  :aria-label="'Salvar ' + l.title"
                  @click="toggle('saved', l.key)"
                >
                  <Bookmark />
                </button>
              </div>
            </div>
          </section>
        </template>
        <template v-else-if="section === 'podcasts'">
          <p class="intro">
            Escolha uma trilha e escute as aulas na ordem que quiser. Baixe os episódios para ouvir
            sem internet.
          </p>
          <div class="filters">
            <button
              v-for="t in catalog"
              :key="t.id"
              :aria-pressed="libraryId === t.id"
              @click="chooseBook(t.id, fullPodcast)"
            >
              <img class="logo" :src="'./marcas/' + t.id + '.svg'" alt="" />{{ t.title }}
            </button>
          </div>
          <div class="section-heading">
            <h2>{{ showing.title }}</h2>
            <span>{{ showing.lessons.length }} episódios</span>
          </div>
          <div class="filters" v-if="hasVolume" aria-label="Edição do audiobook">
            <button :aria-pressed="!fullPodcast" @click="chooseBook(libraryId, false)">
              Aulas e consultas
            </button>
            <button :aria-pressed="fullPodcast" @click="chooseBook(libraryId, true)">
              Na íntegra
            </button>
          </div>
          <div class="podcast-summary">
            <div>
              <strong
                >Audiobook de {{ showing.title }}{{ showing.integral ? ' · Na íntegra' : '' }}</strong
              ><small>Voz Santa · {{ bookDuration }} · {{ showing.lessons.length }} capítulos</small>
            </div>
            <div class="actions">
              <button class="btn primary" @click="play(resumeEpisode)">
                <Pause v-if="playingNow(resumeEpisode)" /><Play v-else />{{
                  playingNow(resumeEpisode)
                    ? 'Pausar'
                    : state.audio[resumeEpisode.key]
                      ? 'Retomar'
                      : 'Ouvir'
                }}
              </button>
              <a
                :href="
                  'https://github.com/gothout/caderno/releases/download/' +
                  (showing.integral ? 'audios-v3/documentacao-' : 'audios-v2/caderno-') +
                  showing.id +
                  '.mp3'
                "
                class="btn secondary"
                ><Download />Baixar MP3</a
              >
            </div>
          </div>
          <div class="rows">
            <div class="row" v-for="l in showing.lessons" :key="l.key">
              <button class="round" @click="play(l)" :aria-label="'Ouvir ' + l.title">
                <Pause v-if="playingNow(l)" /><Play v-else />
              </button>
              <a class="grow" :href="link(l)"
                >{{ l.page || l.number }}. {{ l.title }}<small>{{ l.group }}</small></a
              >
              <span class="time" v-if="audioItem(l)"
                >{{ state.audio[l.key] ? format(state.audio[l.key]) + ' / ' : ''
                }}{{ format(audioItem(l).duration) }}</span
              >
              <a
                class="icon"
                v-if="audioItem(l)"
                :aria-label="'Baixar ' + l.title"
                :href="'./audio/' + l.key + '.mp3'"
                :download="l.slug + '.mp3'"
                ><Download
              /></a>
            </div>
          </div>
        </template>
        <template v-else>
          <div v-if="!saved.length" class="empty">
            <Bookmark v-if="section === 'salvos'" /><NotebookPen v-else />
            <h2>
              {{ section === 'salvos' ? 'Salve aulas para revisar' : 'Registre o que aprendeu' }}
            </h2>
            <p>
              {{
                section === 'salvos'
                  ? 'Use o marcador em qualquer aula para encontrá-la aqui.'
                  : 'Abra uma aula e escolha Anotar. Suas notas ficam neste navegador.'
              }}
            </p>
            <a class="btn primary" :href="link(current)">Abrir aula<ArrowRight /></a>
          </div>
          <div class="rows" v-else>
            <div v-for="l in saved" :key="l.key" class="row">
              <img class="logo" :src="'./marcas/' + l.id + '.svg'" alt="" />
              <a class="grow" :href="link(l)"
                >{{ l.title
                }}<small>{{ section === 'salvos' ? l.group : state.notes[l.key] }}</small></a
              >
              <button
                v-if="section === 'salvos'"
                class="icon"
                @click="toggle('saved', l.key)"
                :aria-label="'Remover ' + l.title"
              >
                <X />
              </button>
            </div>
          </div>
        </template>
      </div>
    </main>
    <nav class="mobile-nav" aria-label="Atalhos">
      <a
        v-for="[id, label, Icon] in nav.slice(0, 4)"
        :key="id"
        :aria-current="id === section ? 'page' : undefined"
        :href="'#/' + id"
        ><component :is="Icon" />{{ id === 'plano' ? 'Plano' : label }}</a
      >
    </nav>
    <Player />
    <dialog
      class="dialog"
      aria-labelledby="dialog-heading"
      ref="dialog"
      @cancel="modal = ''"
      @click.self="modal = ''"
    >
      <div class="dialog-inner">
        <header>
          <h2 id="dialog-heading">
            {{
              {
                busca: 'Buscar aulas',
                ajustes: 'Ajustes',
                meta: 'Atividade de estudo',
                nota: 'Anotação',
                glossario: 'Glossário',
              }[modal]
            }}
          </h2>
          <button class="icon" aria-label="Fechar" @click="modal = ''"><X /></button>
        </header>
        <template v-if="modal === 'glossario'">
          <input
            class="field"
            type="text"
            ref="qfield"
            aria-label="Buscar termo"
            placeholder="Ex. WebSocket, Reverb, handler"
            v-model="term"
          />
          <p v-if="!definitions.length">
            Não há um verbete com esse nome.
            <button class="text-link" @click="term = ''">Ver todos</button>
          </p>
          <div v-else class="search-results" :key="term">
            <section v-for="[name, meaning, key] of definitions" :key="name" class="definition">
              <h3>{{ name }}</h3>
              <p>{{ meaning }}</p>
              <a class="text-link" :href="'#/aula/' + key" @click="modal = ''"
                >{{ lesson?.key === key ? 'Voltar à aula' : 'Estudar na aula' }}<ArrowRight
              /></a>
            </section>
          </div>
        </template>
        <template v-if="modal === 'busca'">
          <input
            class="field"
            ref="qfield"
            aria-label="Buscar por título, termo ou trilha"
            placeholder="Digite uma palavra ou um assunto"
            v-model="query"
            @keydown.enter="hits.length && goto(hits[0])"
          />
          <button v-if="matchingTerm" class="text-link" @click="glossary(matchingTerm[0])">
            <BookOpen /> O que é {{ matchingTerm[0] }}?
          </button>
          <p class="caption">
            {{ !query ? 'Sugestões para estudar' : hits.length + ' resultados'
            }}{{ query && !searchText && !searching ? ' nos títulos e grupos' : '' }}
          </p>
          <div class="search-results">
            <a v-for="l in hits" class="row" :key="l.key" :href="link(l)" @click="modal = ''"
              ><img class="logo" :src="'./marcas/' + l.id + '.svg'" alt="" /><span class="grow"
                >{{ l.title }}<small>{{ byId[l.id].title }} · {{ l.group }}</small></span
              ><ArrowRight
            /></a>
            <p v-if="!hits.length">
              {{
                searching ? 'Buscando no texto…' : 'Nenhuma aula encontrada. Experimente outro termo.'
              }}
            </p>
          </div>
        </template>
        <template v-if="modal === 'ajustes'">
          <div class="setting">
            Tema
            <button
              class="btn secondary"
              @click="state.theme = state.theme === 'dark' ? 'light' : 'dark'"
            >
              {{ themeLabel }}
            </button>
          </div>
          <div class="setting">
            Tamanho do texto
            <div class="actions">
              <button
                class="icon"
                aria-label="Diminuir texto"
                :disabled="state.font <= 16"
                @click="state.font -= 2"
              >
                <Minus /></button
              >{{ state.font }} px<button
                class="icon"
                aria-label="Aumentar texto"
                :disabled="state.font >= 24"
                @click="state.font += 2"
              >
                <Plus />
              </button>
            </div>
          </div>
          <label class="setting"
            >Reproduzir próximo episódio <input type="checkbox" v-model="state.autoplay"
          /></label>
          <button class="setting" @click="modal = 'meta'">
            Meta diária <span>{{ state.goal }} min <ChevronRight /></span>
          </button>
          <h3>Leve o progresso para outro aparelho</h3>
          <p>
            As aulas concluídas, notas e posições de leitura e áudio ficam neste navegador. Exporte o
            arquivo e importe-o no outro aparelho.
          </p>
          <div class="actions">
            <button class="btn secondary" @click="exportData"><Download />Exportar</button
            ><button class="btn secondary" @click="fileInput.click()"><Upload />Importar</button>
          </div>
          <input type="file" hidden ref="fileInput" accept=".json" @change="upload" />
          <p v-if="offline">
            Leitura offline disponível. Para ouvir sem internet, baixe os MP3 na seção Podcasts.
          </p>
          <p class="credits">
            Edição independente em português brasileiro. Créditos
            <template v-for="t in catalog" :key="t.id">
              ·
              <a :href="'./biblioteca/' + t.id + '/CREDITS.txt'" target="_blank" rel="noopener">{{
                t.title
              }}</a>
            </template>
            · <a href="./licencas/creditos.txt" target="_blank">Interface</a> ·
            <a href="https://github.com/gothout/caderno" target="_blank">GitHub</a>
          </p>
        </template>
        <template v-if="modal === 'meta'">
          <h3>{{ daily }} de {{ state.goal }} minutos hoje</h3>
          <p>
            {{ streak }} {{ streak === 1 ? 'dia seguido' : 'dias seguidos' }} com pelo menos um minuto
            de estudo.
          </p>
          <div class="week">
            <div v-for="d in week" :key="d.label">
              <span>{{ d.minutes }}m</span>
              <div class="column">
                <i :style="{ height: Math.min(100, (d.minutes / state.goal) * 100) + '%' }" />
              </div>
              {{ d.label }}
            </div>
          </div>
          <label class="setting"
            >Meta por dia<select v-model.number="state.goal">
              <option v-for="n in [5, 10, 15, 20, 25, 30, 45, 60]" :value="n" :key="n">
                {{ n }} minutos
              </option>
            </select></label
          >
          <p>O tempo conta durante a leitura ativa e a reprodução dos episódios.</p>
        </template>
        <template v-if="modal === 'nota' && lesson">
          <h3>{{ lesson.title }}</h3>
          <textarea
            class="field"
            v-model="state.notes[lesson.key]"
            rows="9"
            maxlength="20000"
            aria-label="Suas notas"
            placeholder="O que vale lembrar desta aula?"
          ></textarea>
          <p>Salva automaticamente neste navegador.</p>
          <button class="btn primary" @click="modal = ''">Concluir anotação</button>
        </template>
      </div>
    </dialog>
    <div role="status" class="toast" v-if="toast">{{ toast }}</div>
  </div>
</template>
