<script setup>
import { computed, ref } from 'vue'
import {
  Check,
  ChevronDown,
  ArrowRight,
  BookOpen,
  Headphones,
  Target,
  Flag,
  Play,
} from 'lucide-vue-next'
import {
  state,
  plan,
  pathLessons,
  nextOnPath,
  daily,
  modal,
  link,
  play,
  audioKey,
  playing,
} from './store'
import { suggestion, pending } from './sequence'
const total = pathLessons.length
const completed = computed(() => pathLessons.filter((l) => state.done[l.key]).length)
const completeCount = (p) => p.items.filter((l) => state.done[l.key]).length
const open = ref('')
const more = ref(false)
const today = computed(() =>
  suggestion(pending(pathLessons, state.done, nextOnPath.value?.key), state.goal - daily.value),
)
const here = computed(() => plan.findIndex((p) => p.id === nextOnPath.value?.id))
const marker = ref([])
function locate() {
  const el = marker.value.find((el) => el?.dataset.id === nextOnPath.value?.id)
  el?.scrollIntoView({ block: 'center' })
  el?.querySelector('button')?.focus({ preventScroll: true })
}
</script>
<template>
  <div class="plan-head">
    <div>
      <h2>Linha do tempo</h2>
      <p>Uma sugestão de caminho. Abra qualquer etapa e siga no seu ritmo.</p>
    </div>
    <button v-if="here >= 0" class="text-link" @click="locate">
      <Target />Localizar minha etapa
    </button>
  </div>
  <div class="plan-layout">
    <aside class="daily-plan" aria-label="Sua próxima sessão">
      <div class="daily-head">
        <h3>Para hoje</h3>
        <button class="text-link" @click="modal = 'meta'">{{ daily }} de {{ state.goal }} min</button>
      </div>
      <div class="line">
        <span :style="{ width: Math.min(100, (daily / state.goal) * 100) + '%' }" />
      </div>
      <template v-if="today.items.length">
        <a
          v-for="l in today.items.slice(0, more ? undefined : 2)"
          :key="l.key"
          :href="link(l)"
          class="daily-topic"
        >
          <img :src="'./marcas/' + l.id + '.svg'" alt="" /><span>{{ l.title }}</span
          ><small>{{ l.minutes }} min</small>
        </a>
        <button
          v-if="today.items.length > 2"
          class="text-link show-more"
          :aria-expanded="more"
          @click="more = !more"
        >
          {{
            more
              ? 'Mostrar menos'
              : today.items.length === 3
                ? 'Ver mais uma aula de hoje'
                : 'Ver mais ' + (today.items.length - 2) + ' aulas de hoje'
          }}<ChevronDown />
        </button>
        <p v-if="today.minutes > state.goal - daily">
          Leia uma parte hoje e retome do mesmo ponto depois.
        </p>
      </template>
      <p v-else>
        {{
          completed === total
            ? 'Você concluiu o percurso. Use a documentação para aprofundar seus estudos.'
            : 'Meta de hoje alcançada. Você pode continuar ou fazer uma pausa.'
        }}
      </p>
      <a v-if="nextOnPath" :href="link(nextOnPath)" class="btn primary"
        >{{ completed ? 'Continuar' : 'Começar' }} <ArrowRight
      /></a>
    </aside>
    <section aria-label="Etapas sugeridas">
      <div class="road-meter">
        <span>{{ completed }} de {{ total }} aulas no percurso</span>
        <b>{{ Math.round((completed / total) * 100) }}%</b>
        <div class="line"><span :style="{ width: (completed / total) * 100 + '%' }" /></div>
      </div>
      <ol class="road">
        <li
          v-for="(phase, i) in plan"
          :key="phase.id"
          :data-id="phase.id"
          ref="marker"
          :class="{ here: here === i, finished: completeCount(phase) === phase.items.length }"
          :aria-current="here === i ? 'step' : undefined"
        >
          <span class="station"
            ><Check v-if="completeCount(phase) === phase.items.length" /><img
              v-else
              :src="'./marcas/' + phase.id + '.svg'"
              alt=""
          /></span>
          <div class="step">
            <button
              class="step-head"
              :aria-expanded="open === phase.id"
              :aria-controls="'etapa-' + phase.id"
              @click="open = open === phase.id ? '' : phase.id"
            >
              <span class="step-title"
                ><small
                  >Etapa {{ String(i + 1).padStart(2, '0') }}
                  <b v-if="i === here">Você está aqui</b></small
                >
                <strong>{{ phase.name }}</strong></span
              >
              <span class="step-count">{{ completeCount(phase) }} / {{ phase.items.length }}</span>
              <ChevronDown />
            </button>
            <p>{{ phase.hint }}</p>
            <div class="step-actions">
              <a v-if="i === here" class="text-link" :href="link(nextOnPath)"
                ><Play />{{ state.last ? 'Continuar' : 'Começar' }}</a
              >
              <a
                class="text-link"
                :href="'#/trilha/' + phase.id + (phase.integral ? '/integra' : '/docs')"
                ><BookOpen />{{ phase.integral ? 'Na íntegra' : 'Documentação' }}</a
              >
            </div>
            <div v-show="open === phase.id" :id="'etapa-' + phase.id" class="steps">
              <div v-for="l in phase.items" :key="l.key">
                <a :href="link(l)" :aria-current="nextOnPath?.key === l.key ? 'step' : undefined">
                  <Check v-if="state.done[l.key]" class="checked" /><span v-else>{{ l.number }}</span>
                  {{ l.title }}
                </a>
                <button
                  class="icon"
                  @click="play(l)"
                  :aria-label="'Ouvir ' + l.title"
                  :aria-pressed="audioKey === l.key && playing"
                >
                  <Headphones />
                </button>
              </div>
              <a v-if="phase.extra" :href="'#/trilha/' + phase.id" class="text-link"
                >Ver a trilha inteira <ArrowRight
              /></a>
            </div>
          </div>
        </li>
      </ol>
      <p class="arrival">
        <Flag />{{
          completed === total
            ? 'Percurso concluído'
            : 'Projeto final · Sua estante conectada ao servidor'
        }}
      </p>
    </section>
  </div>
</template>
<style scoped>
.plan-head,
.daily-head,
.road-meter,
.step-head,
.arrival,
.step-actions,
.steps > div,
.steps > div a,
.daily-topic {
  display: flex;
  align-items: center;
  gap: 12px;
}
.plan-head,
.daily-head,
.step-head,
.steps > div {
  justify-content: space-between;
}
.plan-head {
  margin: 12px 0 26px;
  align-items: start;
  flex-wrap: wrap;
}
.plan-head h2 {
  font-size: clamp(26px, 3vw, 36px);
  letter-spacing: -0.035em;
  margin-bottom: 7px;
}
.plan-head p,
.step p,
.daily-plan p,
.arrival {
  color: var(--muted);
  line-height: 1.55;
}
.plan-layout {
  --color: var(--accent);
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(248px, 30%);
  gap: clamp(25px, 4vw, 58px);
  align-items: start;
  padding-bottom: 62px;
}
.plan-layout > section {
  grid-row: 1;
  min-width: 0;
}
.daily-plan {
  grid-column: 2;
  background: var(--panel);
  padding: 14px 20px 20px;
  border: 1px solid var(--stroke);
  border-radius: 16px;
  position: sticky;
  top: 30px;
}
.daily-head {
  margin-bottom: 8px;
}
.daily-head h3 {
  font-size: 19px;
  letter-spacing: -0.035em;
}
.daily-plan p {
  font-size: 14px;
  margin-top: 14px;
}
.show-more[aria-expanded='true'] svg {
  transform: rotate(180deg);
}
.daily-plan .line,
.road-meter .line {
  width: 100%;
  height: 5px;
}
.daily-plan .btn {
  margin-top: 14px;
  width: 100%;
}
.daily-topic {
  padding: 14px 0;
  line-height: 1.4;
  font-size: 14px;
  font-weight: 600;
}
.daily-topic:first-of-type {
  margin-top: 7px;
}
.daily-topic + .daily-topic {
  border-top: 1px solid var(--stroke);
}
.daily-topic img {
  width: 22px;
}
.daily-topic small,
.step-count {
  color: var(--muted);
  white-space: nowrap;
  font-size: 13px;
  margin-left: auto;
}
.road-meter {
  flex-wrap: wrap;
  color: var(--body);
  font-size: 14px;
  gap: 10px;
  margin-bottom: 26px;
}
.road-meter b {
  margin-left: auto;
  color: var(--accent);
}
.road {
  padding: 0;
  margin: 0;
  list-style: none;
}
.road > li {
  position: relative;
  display: flex;
  gap: 20px;
  padding: 0 0 18px;
  scroll-margin-top: 80px;
}
.road > li:before {
  content: '';
  position: absolute;
  top: 22px;
  bottom: -24px;
  left: 25px;
  width: 2px;
  background: var(--stroke);
}
.station {
  width: 52px;
  height: 52px;
  flex: none;
  background: var(--side);
  border: 1px solid var(--stroke);
  border-radius: 50%;
  display: grid;
  place-items: center;
  position: relative;
  margin-top: 12px;
}
.station img {
  width: 27px;
  max-height: 29px;
}
.here .station,
.here .step {
  border-color: var(--accent);
}
.here .station {
  box-shadow: 0 0 0 5px var(--tint);
}
.finished .station {
  color: var(--accent);
}
.step {
  min-width: 0;
  flex: 1;
  background: var(--panel);
  border: 1px solid var(--stroke);
  border-radius: 16px;
  padding: 15px 21px 9px;
}
.step-head {
  width: 100%;
  text-align: left;
}
.step-head svg {
  color: var(--muted);
  width: 18px;
  flex: none;
}
.step-head[aria-expanded='true'] svg {
  transform: rotate(180deg);
}
.step-title small {
  display: flex;
  gap: 13px;
  flex-wrap: wrap;
  align-items: center;
  font-weight: 550;
  color: var(--muted);
  font-size: 13px;
}
.step-title small b {
  color: var(--accent);
  font-weight: 650;
}
.step-title strong {
  display: block;
  font: 750 23px/1.4 var(--title);
  margin: 3px 0;
}
.step p {
  font-size: 15px;
  margin: 2px 0;
}
.step-actions {
  gap: 24px;
  flex-wrap: wrap;
}
.step-actions a:last-child {
  color: var(--muted);
}
.steps > div {
  border-top: 1px solid var(--stroke);
  padding: 3px 0;
  font-size: 14px;
}
.steps > div a {
  flex: 1;
  min-height: 44px;
}
.steps a[aria-current],
.daily-topic:hover,
.steps a:hover,
.step-head:hover strong {
  color: var(--accent);
}
.steps > div a span,
.steps > div a svg {
  font-size: 13px;
  color: var(--muted);
  text-align: center;
  width: 19px;
  flex: none;
}
.arrival {
  gap: 33px;
  font-weight: 600;
  font-size: 15px;
}
.arrival svg {
  margin-left: 15px;
  width: 23px;
  flex: none;
}
@media (max-width: 1160px) {
  .plan-layout {
    display: flex;
    flex-direction: column;
    gap: 26px;
    align-items: stretch;
  }
  .daily-plan {
    position: static;
  }
  .daily-plan .btn {
    margin-top: 5px;
  }
  .daily-topic {
    padding: 9px 0;
  }
}
@media (max-width: 600px) {
  .plan-head {
    gap: 3px;
    margin-bottom: 14px;
  }
  .road > li {
    gap: 12px;
  }
  .road > li:before {
    left: 17px;
    bottom: -19px;
  }
  .station {
    height: 36px;
    width: 36px;
  }
  .station img {
    width: 21px;
    max-height: 21px;
  }
  .step {
    padding: 13px 13px 6px;
  }
  .step-head {
    gap: 6px;
  }
  .step-title small {
    gap: 0 8px;
    font-size: 12px;
  }
  .step-title strong {
    font-size: 20px;
  }
  .step p {
    font-size: 14px;
  }
  .step-actions {
    gap: 0 11px;
  }
  .step-actions .text-link {
    font-size: 13px;
    gap: 5px;
  }
  .step-count {
    font-size: 12px;
  }
  .arrival {
    gap: 17px;
  }
  .arrival svg {
    margin-left: 8px;
  }
}
</style>
