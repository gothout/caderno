<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import {
  Play,
  Pause,
  X,
  Download,
  RotateCcw,
  RotateCw,
  SkipForward,
  ChevronDown,
  ChevronUp,
  LoaderCircle,
} from 'lucide-vue-next'
import {
  state,
  byKey,
  byId,
  audioKey,
  audioItem,
  audioURL,
  message,
  nextLesson,
  playing,
  format,
  link,
  play,
} from './store'
const media = ref(),
  at = ref(0),
  total = ref(0),
  waiting = ref(false),
  expanded = ref(false)
const l = computed(() => byKey[audioKey.value])
let current = ''
function time() {
  if (!current || !media.value || media.value.ended || !Number.isFinite(media.value.duration)) return
  at.value = media.value.currentTime
  state.audio[current] = at.value
}
function seek(t) {
  media.value.currentTime = Math.max(0, Math.min(total.value, t))
  time()
}
function playbackStarted() {
  playing.value = true
  waiting.value = false
}
function playbackFailed() {
  waiting.value = false
  playing.value = false
}
function start() {
  media.value.play().catch((err) => {
    if (err.name === 'AbortError') return
    waiting.value = false
    message(
      err.name === 'NotAllowedError'
        ? 'Toque em reproduzir para começar.'
        : 'O episódio não carregou. Confira a conexão e tente novamente.',
    )
  })
}
function togglePlay() {
  if (media.value.paused) start()
  else media.value.pause()
}
function end() {
  if (current) state.audio[current] = 0
  const next = nextLesson(l.value)
  if (state.autoplay && next && audioItem(next)) play(next)
}
function loaded() {
  total.value = media.value.duration
  media.value.playbackRate = state.speed
  const pos = state.audio[current] || 0
  if (pos > 1 && pos < total.value - 2) seek(pos)
}
watch(
  () => state.speed,
  (v) => (media.value.playbackRate = v),
)
watch(audioKey, async (k) => {
  time()
  media.value.pause()
  current = k
  at.value = 0
  if (!k) {
    expanded.value = false
    media.value.removeAttribute('src')
    media.value.load()
    if ('mediaSession' in navigator) navigator.mediaSession.metadata = null
    return
  }
  total.value = audioItem(l.value).duration
  waiting.value = true
  media.value.src = audioURL(l.value)
  media.value.playbackRate = state.speed
  start()
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: l.value.title,
      artist: 'Caderno • ' + byId[l.value.id].title,
      album: 'Caderno',
      artwork: [{ src: './icone-512.png', type: 'image/png', sizes: '512x512' }],
    })
  }
})
onMounted(() => {
  addEventListener('toggle-play', togglePlay)
  if ('mediaSession' in navigator)
    for (const [action, fn] of Object.entries({
      play: start,
      pause: () => media.value.pause(),
      seekbackward: () => seek(at.value - 15),
      seekforward: () => seek(at.value + 15),
      seekto: (v) => seek(v.seekTime),
      nexttrack: () => {
        const n = nextLesson(l.value)
        if (n) play(n)
      },
    }))
      try {
        navigator.mediaSession.setActionHandler(action, () => {
          if (current && action !== 'seekto') fn()
        })
        if (action === 'seekto')
          navigator.mediaSession.setActionHandler(action, (v) => {
            if (current) fn(v)
          })
      } catch {}
})
onBeforeUnmount(() => removeEventListener('toggle-play', togglePlay))
</script>
<template>
  <audio
    ref="media"
    preload="metadata"
    @timeupdate="time"
    @loadedmetadata="loaded"
    @playing="playbackStarted"
    @pause="playing = false"
    @waiting="waiting = true"
    @ended="end"
    @error="playbackFailed"
  ></audio>
  <section v-if="l" class="player" :class="{ expanded }" aria-label="Reprodutor de podcast">
    <a :href="link(l)" class="now" @click="expanded = false">
      <img class="logo" :src="'./marcas/' + l.id + '.svg'" alt="" /><span
        >{{ l.title
        }}<small
          >{{ byId[l.id].title }} · {{ l.page ? 'Página' : 'Aula' }} {{ l.page || l.number }}</small
        ></span
      >
    </a>
    <div class="transport">
      <button class="icon skip15" @click="seek(at - 15)" aria-label="Voltar 15 segundos">
        <RotateCcw /><span>15</span>
      </button>
      <button
        class="round"
        @click="togglePlay"
        :aria-label="playing ? 'Pausar podcast' : 'Reproduzir podcast'"
      >
        <LoaderCircle class="spin" v-if="waiting" /><Pause v-else-if="playing" /><Play v-else />
      </button>
      <button class="icon skip15" @click="seek(at + 15)" aria-label="Avançar 15 segundos">
        <RotateCw /><span>15</span>
      </button>
    </div>
    <div class="seek">
      <span>{{ format(at) }}</span><input
        type="range"
        min="0"
        :max="total"
        step="0.1"
        :value="at"
        :style="{ '--pos': (at / total) * 100 + '%' }"
        aria-label="Posição do episódio"
        @input="seek(+$event.target.value)"
      /><span>{{ format(total) }}</span>
    </div>
    <div class="player-options">
      <select aria-label="Velocidade de reprodução" v-model.number="state.speed">
        <option v-for="speed in [0.75, 1, 1.15, 1.25, 1.5, 1.75, 2]" :key="speed" :value="speed">
          {{ String(speed).replace('.', ',') }}×
        </option>
      </select>
      <button
        class="icon"
        @click="play(nextLesson(l))"
        :disabled="!nextLesson(l)"
        aria-label="Próximo episódio"
      >
        <SkipForward />
      </button>
      <a class="icon" :href="audioURL(l)" :download="l.slug + '.mp3'" aria-label="Baixar episódio"
        ><Download
      /></a>
    </div>
    <button
      class="icon expand"
      @click="expanded = !expanded"
      :aria-expanded="expanded"
      aria-label="Controles do podcast"
    >
      <ChevronDown v-if="expanded" /><ChevronUp v-else />
    </button>
    <button class="icon close" aria-label="Fechar reprodutor" @click="audioKey = ''"><X /></button>
  </section>
</template>
