<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import {
  Bookmark,
  Headphones,
  NotebookPen,
  Pause,
  Clock3,
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  ALargeSmall,
  List,
  BookOpenText,
  ChevronDown,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  X,
} from 'lucide-vue-next'
import {
  state,
  track,
  trackLink,
  byKey,
  pathLessons,
  nextOnPath,
  lesson,
  link,
  nextLesson,
  audioItem,
  audioKey,
  playing,
  play,
  toggle,
  modal,
  message,
  route,
  format,
  glossary,
} from './store'
import Journey from './Journey.vue'
import Laboratorio from './Laboratorio.vue'
const item = lesson.value,
  key = item.key
const post = ref(null),
  failed = ref(false),
  active = ref(''),
  body = ref(null),
  focus = ref(false)
const viewer = ref(null),
  picture = ref(null),
  large = ref(true)
const prev = nextLesson(item, -1),
  next = nextLesson(item)
const done = computed(() => state.done[key])
const fraction = ref(0)
const url = (a) => link(item) + '/' + a
let rendered = false,
  disposed = false
function measure() {
  if (!rendered || disposed || !body.value) return
  let current = ''
  for (const { anchor } of post.value.headings) {
    const h = document.getElementById('parte-' + anchor)
    if (h && h.getBoundingClientRect().top < 130) current = anchor
  }
  active.value = current
  fraction.value = Math.min(
    1,
    Math.max(0, window.scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)),
  )
  state.scroll[key] = fraction.value
}
function restore() {
  if (disposed || lesson.value?.key !== key || !post.value) return
  const anchor = route.value[3]
  if (anchor) document.getElementById('parte-' + anchor)?.scrollIntoView()
  else if (state.scroll[key] && state.scroll[key] < 0.97 && !done.value)
    window.scrollTo(0, state.scroll[key] * (document.documentElement.scrollHeight - innerHeight))
  else window.scrollTo(0, 0)
  rendered = true
  measure()
}
async function load() {
  failed.value = false
  try {
    const res = await fetch('./biblioteca/' + key + '.json')
    if (!res.ok) throw Error()
    post.value = await res.json()
    await nextTick()
    await document.fonts.ready
    // Evite restaurar o percentual de leitura antes de saber a altura das figuras.
    await Promise.all(
      [...(body.value?.querySelectorAll('img') || [])].map((img) => img.decode().catch(() => {})),
    )
    requestAnimationFrame(restore)
    const here = document.querySelector('.chapters a[aria-current]')
    if (here) here.closest('.side-scroll').scrollTop = Math.max(0, here.offsetTop - 280)
  } catch {
    failed.value = true
  }
}
watch(
  () => route.value[3],
  () => nextTick(restore),
)
onMounted(() => {
  load()
  addEventListener('scroll', measure, { passive: true })
})
onBeforeUnmount(() => {
  disposed = true
  removeEventListener('scroll', measure)
  document.body.classList.remove('focus-mode')
})
function changeFocus() {
  focus.value = !focus.value
  document.body.classList.toggle('focus-mode', focus.value)
}
async function onArticleClick(e) {
  const preview = e.target.closest('.figure-preview')
  if (preview) {
    const img = preview.querySelector('img')
    picture.value = { src: img.src, alt: img.alt }
    large.value = true
    await nextTick()
    viewer.value?.showModal()
    return
  }
  if (e.target.dataset.term) return glossary(e.target.dataset.term)
  if (!e.target.matches('[data-copy]')) return
  const b = e.target
  const text = b.closest('.example').querySelector('code').textContent
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const sel = window.getSelection()
    sel.selectAllChildren(b.closest('.example').querySelector('code'))
    if (!document.execCommand('copy'))
      return message('Código selecionado. Use o comando Copiar do navegador.')
    sel.removeAllRanges()
  }
  b.textContent = 'Copiado'
  setTimeout(() => (b.textContent = 'Copiar'), 1300)
}
function complete() {
  toggle('done', key)
  if (done.value) {
    state.scroll[key] = 0
    message(
      item.page
        ? 'Página concluída. Seu progresso foi salvo.'
        : 'Aula concluída. Seu progresso foi salvo.',
    )
  } else message(item.page ? 'Página reaberta.' : 'Aula reaberta.')
}
</script>
<template>
  <dialog
    v-if="picture"
    class="image-viewer"
    ref="viewer"
    aria-label="Imagem da página"
    @close="picture = null"
    @click.self="viewer.close()"
  >
    <div class="viewer-bar">
      <button class="text-link" @click="large = !large">
        <ZoomOut v-if="large" /><ZoomIn v-else />{{ large ? 'Ajustar à tela' : 'Tamanho original' }}
      </button>
      <button class="icon" aria-label="Fechar imagem" @click="viewer.close()"><X /></button>
    </div>
    <div class="image-stage" :class="{ large }" tabindex="0">
      <img :src="picture.src" :alt="picture.alt" />
    </div>
    <p>{{ picture.alt }}</p>
  </dialog>
  <div class="read-meter" :style="{ width: fraction * 100 + '%' }" />
  <div class="reading-grid">
    <article :style="{ '--reading-size': state.font + 'px' }">
      <div class="breadcrumb">
        <a :href="trackLink(item)"
          ><img :src="'./marcas/' + track.id + '.svg'" alt="" />{{ track.title }}</a
        >
        / {{ item.group }}
      </div>
      <h1>{{ item.title }}</h1>
      <p class="metadata">
        <template v-if="item.page">Página {{ item.page }} de {{ item.pages }}</template
        ><template v-else
          >Aula {{ item.number }} de {{ track.lessons.filter((l) => !l.page).length }}</template
        >
        <i /> <Clock3 /> {{ item.minutes }} min de leitura<button
          class="text-link glossary-link"
          @click="glossary()"
        >
          <BookOpenText />Glossário
        </button>
      </p>
      <div class="reader-tools">
        <button class="btn primary" @click="play(item)">
          <Pause v-if="playing && audioKey === key" /><Headphones v-else />{{
            playing && audioKey === key ? 'Pausar' : 'Ouvir podcast'
          }}
          <span v-if="audioItem(item)">{{ format(audioItem(item).duration) }}</span>
        </button>
        <button
          class="icon"
          :aria-pressed="!!state.saved[key]"
          :aria-label="state.saved[key] ? 'Remover dos salvos' : 'Salvar aula'"
          title="Salvar aula"
          @click="toggle('saved', key)"
        >
          <Bookmark />
        </button>
        <button
          class="icon"
          title="Anotar"
          aria-label="Anotar"
          :class="{ marked: state.notes[key] }"
          @click="modal = 'nota'"
        >
          <NotebookPen />
        </button>
        <button
          class="icon"
          aria-label="Ajustar leitura"
          title="Ajustar leitura"
          @click="modal = 'ajustes'"
        >
          <ALargeSmall />
        </button>
        <button
          class="icon wide-only"
          :aria-label="focus ? 'Sair do modo de foco' : 'Modo de foco'"
          title="Alternar modo de foco"
          @click="changeFocus"
        >
          <Minimize2 v-if="focus" /><Maximize2 v-else />
        </button>
      </div>
      <div class="translation-note" v-if="item.page">
        <strong>Tradução integral</strong> ·
        {{ item.id === 'go' ? 'The Go Authors' : 'MDN Web Docs · Mozilla Contributors' }}
        <a :href="item.source" target="_blank" rel="noopener">Abrir original <ExternalLink /></a>
        <a :href="'./biblioteca/' + item.id + '/CREDITS.txt'" target="_blank" rel="noopener"
          >Créditos e licença</a
        >
      </div>
      <div v-else-if="item.translation" class="translation-note">
        Guia de estudo
        <a :href="link(byKey[item.translation])">Ler a página na íntegra <ArrowRight /></a>
      </div>
      <div class="notice" v-if="track.id === 'laravel' && item.number > 5">
        Exemplos com o módulo <strong>go.laravel.com</strong>.
        <a href="https://laravel.com/go/docs/installation" target="_blank" rel="noopener"
          >Consultar a versão 0.x</a
        >
      </div>
      <template v-if="post">
        <details v-if="post.headings.length" class="compact-toc">
          <summary><List />Nesta aula<ChevronDown /></summary>
          <a
            v-for="h in post.headings"
            :key="h.anchor"
            :href="url(h.anchor)"
            @click="$event.target.closest('details').open = false"
            >{{ h.title }}</a
          >
        </details>
        <Journey v-if="key === 'laravel/arquitetura'" />
        <div ref="body" class="prose" v-html="post.html" @click="onArticleClick"></div>
        <Laboratorio
          v-if="item.number === 1 && ['html', 'css', 'javascript', 'vue'].includes(item.id)"
          :id="item.id"
        />
      </template>
      <p v-else-if="failed">
        Não foi possível abrir a aula.
        <button class="text-link" @click="load">Tentar novamente</button>
      </p>
      <p v-else>Carregando aula…</p>
      <template v-if="post">
        <section class="review" v-if="item.question">
          <h2>Para lembrar</h2>
          <p>{{ item.question }}</p>
          <button class="text-link" @click="modal = 'nota'">
            <NotebookPen />{{ state.notes[key] ? 'Ver minha resposta' : 'Escrever uma resposta' }}
          </button>
        </section>
        <div class="article-end">
          <a class="text-link" :href="item.source" target="_blank" rel="noopener"
            >Fonte oficial <ExternalLink
          /></a>
          <button class="btn" :class="done ? 'secondary' : 'primary'" @click="complete">
            <Check />{{
              done ? 'Concluída · Reabrir' : item.page ? 'Concluir página' : 'Concluir aula'
            }}
          </button>
        </div>
        <div v-if="done && pathLessons.includes(item)" class="path-next">
          <a href="#/plano" class="text-link">Linha do tempo</a>
          <a v-if="nextOnPath && nextOnPath.id !== item.id" :href="link(nextOnPath)" class="text-link"
            >Seguir para {{ nextOnPath.title }} <ArrowRight
          /></a>
        </div>
        <div class="pager">
          <a v-if="prev" :href="link(prev)"
            ><small><ArrowLeft /> Anterior</small>{{ prev.title }}</a
          ><span v-else></span>
          <a v-if="next" :href="link(next)"
            ><small>{{ item.page ? 'Próxima página' : 'Próxima aula' }} <ArrowRight /></small
            >{{ next.title }}</a
          >
          <a v-else href="#/plano">Ver plano de estudos <ArrowRight /></a>
        </div>
      </template>
    </article>
    <aside aria-label="Índice desta aula" class="toc" v-if="post">
      <h2 v-if="post.headings.length">{{ item.page ? 'Nesta página' : 'Nesta aula' }}</h2>
      <a
        v-for="h in post.headings"
        :key="h.anchor"
        :href="url(h.anchor)"
        :class="{ sub: h.level === 3, selected: active === h.anchor }"
        >{{ h.title }}</a
      >
      <a class="official" :href="item.source" target="_blank" rel="noopener"
        >Fonte oficial <ExternalLink
      /></a>
    </aside>
  </div>
</template>
