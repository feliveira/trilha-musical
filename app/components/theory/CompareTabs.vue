<script setup lang="ts">
// Abas que comparam trechos parecidos (certo × errado, com × sem…). Opcionalmente mostra
// uma curva (intensidade ou velocidade) e a ordem em que os compassos são tocados.
import { Check, X } from 'lucide-vue-next'
import type { CompareTab } from '#shared/types'

const props = defineProps<{ tabs: CompareTab[]; curveLabel?: string }>()
const sel = ref(0)
const cur = computed(() => props.tabs[sel.value]!)

/** Largura mínima da pauta, para as notas não encolherem demais no celular */
const minWidth = computed(() => {
  const n = cur.value.spec.items.length
  return n > 20 ? `${n * 26}px` : undefined
})

// ---------- ordem dos compassos ----------
const orderPos = ref(-1)
let lastIdx = -1
let lastBar = -1
function measureOf(idx: number) {
  // conta as barras que encerram um compasso (a barra que abre um ritornello no começo não conta)
  let count = 0
  let hasNotes = false
  for (const it of cur.value.spec.items.slice(0, idx)) {
    if (it.t === 'note' || it.t === 'rest') hasNotes = true
    else if (it.t === 'bar' && hasNotes) {
      count++
      hasNotes = false
    }
  }
  return count
}
function onStep(idx: number | null) {
  if (idx === null) {
    orderPos.value = lastIdx = lastBar = -1
    return
  }
  const m = measureOf(idx)
  if (m !== lastBar || idx <= lastIdx) orderPos.value++
  lastBar = m
  lastIdx = idx
}

// ---------- curva ----------
const curvePath = computed(() => {
  const c = cur.value.curve
  if (!c) return ''
  return c.map((v, i) => `${i ? 'L' : 'M'} ${6 + (i / (c.length - 1)) * 288} ${54 - v * 44}`).join(' ')
})
</script>

<template>
  <div class="tcard">
    <div v-if="tabs.length > 1" class="tseg" role="tablist">
      <button v-for="(t, i) in tabs" :key="t.label" role="tab" :aria-selected="sel === i" :class="{ on: sel === i }" @click="sel = i">
        <component :is="t.good ? Check : X" v-if="t.good !== undefined" :size="15" :stroke-width="3.4" class="mk" :class="t.good ? 'ok' : 'no'" />
        {{ t.label }}
      </button>
    </div>

    <div class="tscroll">
      <MusicRhythmStaff
        :key="sel"
        :spec="cur.spec"
        playable
        :metronome="cur.metronome ?? true"
        :bpm="cur.bpm ?? 76"
        :voice="cur.voice ?? 'piano'"
        :max-width="640"
        :style="{ minWidth }"
        @step="onStep"
      />
    </div>

    <figure v-if="cur.curve" class="curve">
      <svg viewBox="0 0 300 60" role="img" :aria-label="curveLabel">
        <line x1="6" x2="294" y1="54" y2="54" class="axis" />
        <path :d="curvePath" class="line" :class="{ bad: cur.good === false }" />
      </svg>
      <figcaption>{{ curveLabel }}</figcaption>
    </figure>

    <div v-if="cur.order" class="order">
      <span class="muted">Ordem dos compassos:</span>
      <span v-for="(o, i) in cur.order" :key="`${sel}${i}`" class="o" :class="{ on: orderPos === i }">{{ o }}</span>
    </div>

    <p class="tcaption"><RichText :text="cur.caption" /></p>
  </div>
</template>

<style scoped>
.mk {
  vertical-align: -2px;
}

.mk.ok {
  color: var(--success);
}

.mk.no {
  color: var(--danger);
}

.curve {
  margin: 0 auto;
  width: 100%;
  max-width: 360px;
  text-align: center;
}

.curve svg {
  width: 100%;
  height: auto;
  display: block;
}

.curve figcaption {
  font-size: 12px;
  font-weight: 800;
  color: var(--muted);
}

.axis {
  stroke: var(--border-strong);
  stroke-width: 1.5;
}

.line {
  fill: none;
  stroke: var(--primary);
  stroke-width: 3.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.line.bad {
  stroke: var(--danger);
}

.order {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 5px;
  font-size: 13px;
  font-weight: 800;
}

.order .muted {
  margin-right: 4px;
}

.o {
  display: grid;
  place-items: center;
  min-width: 30px;
  height: 30px;
  border-radius: var(--r-xs);
  border: 2px solid var(--border);
  font-weight: 900;
  transition: background 0.1s;
}

.o.on {
  border-color: var(--primary);
  background: var(--primary-fill);
  color: var(--on-primary);
}
</style>
