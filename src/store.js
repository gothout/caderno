import { ref, reactive, computed, watch } from 'vue'
import original from './catalog.json'
import { order, makePlan, pending, shelf } from './sequence'
const catalog = order.map((id) => original.find((t) => t.id === id))
export { catalog }
export const byId = Object.fromEntries(catalog.map((t) => [t.id, t]))
export const plan = makePlan(byId)
export const pathLessons = plan.flatMap((p) => p.items)
export const lessons = catalog.flatMap((t) => t.lessons)
export const byKey = Object.fromEntries(lessons.map((l) => [l.key, l]))
export const art = (t) => ({
  '--color': t.color,
  '--x': (original.indexOf(t) % 3) * 50 + '%',
  '--y': original.indexOf(t) < 3 ? '0%' : '100%',
})
export const format = (secs) => {
  const n = Math.floor(secs || 0)
  return (
    (n >= 3600 ? Math.floor(n / 3600) + ':' : '') +
    String(Math.floor(n / 60) % 60).padStart(2, '0') +
    ':' +
    String(n % 60).padStart(2, '0')
  )
}
export const duration = (s) =>
  s >= 3600
    ? Math.floor(s / 3600) + 'h ' + Math.floor((s % 3600) / 60) + 'min'
    : Math.max(1, Math.round(s / 60)) + ' min'
export const dateKey = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-')
const storageKey = 'caderno.estudos.v1'
const dict = () => Object.create(null)
function objectOf(v, predicate, validateKey = (id) => Object.hasOwn(byKey, id)) {
  return Object.fromEntries(
    Object.entries(v || {}).filter(([k, x]) => validateKey(k) && predicate(x)),
  )
}
function restore(d = {}) {
  const positive = (x) => Number.isFinite(x) && x >= 0
  const yes = (x) => x === true
  return {
    theme: d.theme === 'light' ? 'light' : 'dark',
    font: [16, 18, 20, 22, 24].includes(d.font) ? d.font : 18,
    goal: [5, 10, 15, 20, 25, 30, 45, 60].includes(d.goal) ? d.goal : 20,
    last: Object.hasOwn(byKey, d.last) ? d.last : '',
    pathPosition: pathLessons.find((l) => l.key === (d.pathPosition || d.last))?.key || '',
    lastAudio: Object.hasOwn(byKey, d.lastAudio) ? d.lastAudio : '',
    done: objectOf(d.done, yes),
    saved: objectOf(d.saved, yes),
    notes: objectOf(d.notes, (x) => typeof x === 'string' && x.length <= 20000),
    scroll: objectOf(d.scroll, (x) => positive(x) && x <= 1),
    audio: objectOf(d.audio, positive),
    days: objectOf(d.days, positive, (k) => /^\d{4}-\d\d?-\d\d?$/.test(k)),
    speed: [0.75, 1, 1.15, 1.25, 1.5, 1.75, 2].includes(d.speed) ? d.speed : 1,
    autoplay: d.autoplay !== false,
  }
}
let data
try {
  data = JSON.parse(localStorage.getItem(storageKey))
} catch {}
export const state = reactive(restore(data || {}))
export const toast = ref('')
let toastTimer
export function message(s) {
  toast.value = s
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 3200)
}
function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state))
  } catch {
    message('O navegador não conseguiu salvar o progresso. Exporte uma cópia em Ajustes.')
  }
}
let timer
watch(state, () => {
  clearTimeout(timer)
  timer = setTimeout(persist, 200)
})
addEventListener('pagehide', persist)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) persist()
})
watch(
  () => state.theme,
  (v) => {
    document.documentElement.dataset.theme = v
    document.querySelector('meta[name="theme-color"]').content = v === 'light' ? '#f5f7fb' : '#0b0f17'
  },
  { immediate: true },
)
export function exportData() {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ caderno: 1, state }, null, 2)], { type: 'application/json' }),
  )
  a.download = 'caderno-' + dateKey() + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
export async function importData(file) {
  if (!file) return
  try {
    if (file.size > 5000000) throw Error()
    const d = JSON.parse(await file.text())
    if (d?.caderno !== 1 || !d.state?.done || !d.state?.days) throw Error()
    const next = restore(d.state)
    if (!confirm('Substituir o progresso e as anotações deste navegador pela cópia escolhida?'))
      return
    Object.assign(state, next)
    persist()
    message('Progresso importado.')
  } catch {
    message('Escolha um arquivo de progresso válido do Caderno.')
  }
}
export function toggle(field, k) {
  if (state[field][k]) delete state[field][k]
  else state[field][k] = true
}
export function nextLesson(l, delta = 1) {
  const group = byId[l.id].lessons
  const other = group[l.number - 1 + delta]
  return (other?.kind === 'integral') === (l.kind === 'integral') ? other : undefined
}
export const progress = (t) =>
  Math.round((100 * t.lessons.filter((l) => state.done[l.key]).length) / t.lessons.length)
export const continuation = (t) => t.lessons.find((l) => !state.done[l.key]) || t.lessons[0]
export const nextOnPath = computed(() => pending(pathLessons, state.done, state.pathPosition)[0])
export const current = computed(() => {
  const l = byKey[state.last]
  if (l && !state.done[l.key]) return l
  if (l?.kind === 'integral') {
    const other = pending(
      byId[l.id].lessons.filter((x) => x.kind === 'integral'),
      state.done,
      l.key,
    )
    if (other.length) return other[0]
  }
  if (!l || pathLessons.includes(l))
    return nextOnPath.value || lessons.find((l) => !state.done[l.key]) || lessons[0]
  if (l && progress(byId[l.id]) < 100) return continuation(byId[l.id])
  return lessons.find((l) => !state.done[l.key]) || lessons[0]
})
export const upcoming = computed(() => {
  const l = current.value
  const rows = pathLessons.includes(l)
    ? pathLessons
    : byId[l.id].lessons.filter((x) => (x.kind === 'integral') === (l.kind === 'integral'))
  return pending(rows, state.done, l.key)
    .filter((x) => x.key !== l.key)
    .slice(0, 3)
})
export const day = ref(dateKey())
export const daily = computed(() => Math.floor((state.days[day.value] || 0) / 60))
export const streak = computed(() => {
  const d = new Date()
  let count = 0
  if (!(state.days[day.value] >= 60)) d.setDate(d.getDate() - 1)
  while (state.days[dateKey(d)] >= 60) {
    d.setDate(d.getDate() - 1)
    count++
  }
  return count
})
export const route = ref([])
export const section = computed(() => route.value[0] || 'inicio')
export const lesson = computed(() =>
  section.value === 'aula' ? byKey[route.value.slice(1, 3).join('/')] : undefined,
)
export const track = computed(() =>
  ['aula', 'trilha'].includes(section.value) ? byId[route.value[1]] : undefined,
)
export const modal = ref(''),
  drawer = ref(false),
  term = ref('')
export function glossary(word = '') {
  term.value = word
  modal.value = 'glossario'
}
export const playing = ref(false),
  audioKey = ref(''),
  audioIndex = ref(dict())
export const audioItem = (l) => audioIndex.value[l?.key]
export const audioURL = (l) => './audio/' + l.key + '.mp3'
export const play = (l) => {
  if (!l || !audioItem(l)) return message('O episódio ainda não está disponível nesta cópia.')
  if (l.key === audioKey.value) {
    window.dispatchEvent(new Event('toggle-play'))
    return
  }
  audioKey.value = l.key
  state.lastAudio = l.key
  state.last = l.key
  if (pathLessons.includes(l)) state.pathPosition = l.key
}
export const audioLoaded = fetch('./audio/index.json')
  .then((r) => r.json())
  .then((raw) => {
    audioIndex.value = Object.fromEntries(
      Object.entries(raw).filter(([k, v]) => v.voice === 'pm_santa' && byKey[k] && v.duration > 0),
    )
  })
  .catch(() => {})
export const trackLink = (l) => '#/trilha/' + l.id + (shelf(l) ? '/' + shelf(l) : '')
export const link = (l) => '#/aula/' + l.key
export const pages = {
  inicio: 'Meus estudos',
  plano: 'Plano de estudos',
  podcasts: 'Podcasts',
  salvos: 'Salvos',
  notas: 'Anotações',
  trilha: 'Trilha',
  aula: 'Aula',
}
function locationChanged() {
  const parts = location.hash.replace(/^#\/?/, '').split('/')
  if (
    !Object.hasOwn(pages, parts[0]) ||
    (['aula', 'trilha'].includes(parts[0]) && !Object.hasOwn(byId, parts[1])) ||
    (parts[0] === 'aula' && !Object.hasOwn(byKey, parts.slice(1, 3).join('/')))
  )
    parts.splice(0, parts.length, 'inicio')
  route.value = parts
  document.title = (lesson.value?.title || track.value?.title || pages[section.value]) + ' • Caderno'
  if (section.value === 'aula') {
    state.last = lesson.value.key
    if (pathLessons.includes(lesson.value)) state.pathPosition = lesson.value.key
  }
  modal.value = ''
  drawer.value = false
  if (!parts[3]) window.scrollTo(0, 0)
}
history.scrollRestoration = 'manual'
addEventListener('hashchange', locationChanged)
locationChanged()
let active = Date.now(),
  tick = Date.now()
for (const ev of ['scroll', 'keydown', 'pointerdown', 'touchstart'])
  addEventListener(ev, () => (active = Date.now()), { passive: true })
setInterval(() => {
  const now = Date.now()
  day.value = dateKey()
  if (playing.value || (lesson.value && !document.hidden && now - active < 180000)) {
    state.days[day.value] =
      (state.days[day.value] || 0) + Math.min((now - tick) / 1000, playing.value ? 90 : 5)
  }
  tick = now
}, 1000)
