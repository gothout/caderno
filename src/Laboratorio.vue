<script setup>
import { computed, ref, watch } from 'vue'
import { Braces, ChevronDown, Play, RotateCcw } from 'lucide-vue-next'
import { examples, preview } from './lab.js'

const props = defineProps({ id: { type: String, required: true } })
const example = computed(() => examples[props.id])
const code = ref(example.value?.code ?? '')
const opened = ref(false)
const page = ref('')
const message = ref('')
const revision = ref(0)
let request = 0

watch(() => props.id, restore)
function toggle(event) {
  opened.value = event.currentTarget.open
  if (opened.value && example.value) run()
  else {
    request++
    page.value = ''
  }
}
function restore() {
  code.value = example.value?.code ?? ''
  if (opened.value && example.value) run()
}
async function run() {
  const current = ++request
  message.value = ''
  try {
    const result = await preview(props.id, code.value)
    if (current !== request) return
    page.value = result
    revision.value++
  } catch (error) {
    if (current !== request) return
    page.value = ''
    message.value =
      error instanceof TypeError
        ? 'O Vue ainda não está disponível neste aparelho. Abra esta prática com conexão uma vez e tente de novo.'
        : error.message
  }
}
</script>

<template>
  <details v-if="example" class="lab" @toggle="toggle">
    <summary>
      <Braces aria-hidden="true" />
      <span>Pratique com {{ example.label }}</span>
      <ChevronDown aria-hidden="true" />
    </summary>
    <div class="workspace" v-if="opened">
      <p :id="'hint-' + id">{{ example.hint }}</p>
      <label :for="'lab-' + id">{{
        id === 'vue' ? 'Template do Vue' : 'Código ' + example.label
      }}</label>
      <textarea
        v-model="code"
        :id="'lab-' + id"
        :aria-describedby="'hint-' + id"
        :rows="example.code.split('\n').length + 1"
        autocapitalize="off"
        autocorrect="off"
        autocomplete="off"
        spellcheck="false"
        maxlength="12000"
        @keydown.ctrl.enter.prevent="run"
        @keydown.meta.enter.prevent="run"
      ></textarea>
      <div class="tools">
        <button
          type="button"
          class="btn primary"
          aria-keyshortcuts="Control+Enter Meta+Enter"
          @click="run"
        >
          <Play aria-hidden="true" /> Executar
        </button>
        <button type="button" class="btn secondary" @click="restore">
          <RotateCcw aria-hidden="true" /> Restaurar
        </button>
      </div>
      <span class="result" aria-live="polite">
        {{ id === 'javascript' ? 'Console' : 'Prévia' }}
        <span class="sr-only" v-if="page"> · execução {{ revision }}</span>
      </span>
      <p v-if="message" role="alert">{{ message }}</p>
      <iframe
        v-else-if="page"
        :key="revision"
        :srcdoc="page"
        referrerpolicy="no-referrer"
        :title="'Resultado do código ' + example.label"
        :sandbox="id === 'javascript' || id === 'vue' ? 'allow-scripts' : ''"
      ></iframe>
    </div>
  </details>
</template>

<style scoped>
.lab {
  min-width: 0;
  margin: 1.5em 0;
  border-radius: 14px;
  border: 1px solid var(--stroke);
  background: var(--panel);
  color: var(--text);
  font-size: 1rem;
  line-height: 1.55;
  container-type: inline-size;
}
.lab summary {
  display: flex;
  gap: 10px;
  align-items: center;
  list-style: none;
  padding: 16px clamp(14px, 4cqi, 24px);
  font: 720 1.05em/1.35 var(--title);
}
.lab summary::-webkit-details-marker {
  display: none;
}
.lab summary svg:first-child {
  color: var(--accent);
  transform: none;
}
.lab summary svg:last-child {
  margin-left: auto;
  color: var(--muted);
}
.lab[open] summary svg:last-child {
  transform: rotate(180deg);
}
.workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 9px;
  padding: 0 clamp(14px, 4cqi, 24px) 20px;
}
.workspace p {
  margin: 0 0 6px;
  color: var(--body);
}
.workspace label,
.result {
  font-weight: 700;
  font-size: 0.9em;
}
.workspace textarea {
  display: block;
  min-width: 0;
  width: 100%;
  resize: vertical;
  min-height: 116px;
  field-sizing: content;
  max-height: min(55vh, 460px);
  background: var(--bg);
  border: 1px solid var(--stroke);
  border-radius: 10px;
  padding: 12px;
  font: 400 1rem/1.55 var(--mono);
  tab-size: 2;
  overflow-wrap: anywhere;
}
.tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 4px 0 8px;
}
.tools .btn {
  padding: 0 14px;
}
.workspace iframe {
  display: block;
  width: 100%;
  min-width: 0;
  border: 0;
  border-radius: 10px;
  background: white;
  color-scheme: light;
  height: 172px;
}
.sr-only {
  position: absolute;
  height: 1px;
  width: 1px;
  clip-path: inset(50%);
  overflow: hidden;
}
@container (max-width: 345px) {
  .tools .btn {
    flex: 1 1 auto;
    padding: 0 8px;
    gap: 5px;
    font-size: 14px;
  }
  .tools .btn svg {
    width: 15px;
  }
  .workspace textarea {
    padding: 9px;
  }
  .workspace iframe {
    height: 210px;
  }
}
</style>
