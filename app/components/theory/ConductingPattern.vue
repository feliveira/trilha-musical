<script setup lang="ts">
// Movimento de condução animado: a "mão" percorre o desenho no tempo do metrônomo.
import { Play, Square, Minus, Plus } from 'lucide-vue-next'
import type { ConductBeats, Hand } from '#shared/types'

const props = defineProps<{ beats: ConductBeats }>()
const { scheduleClick, onInterrupt } = useAudio()

const hand = ref<Hand>('right')
/** Compassos compostos: 3 pulsos em cada tempo */
const compound = props.beats === 6 || props.beats === 9 || props.beats === 12
const bpm = ref(compound ? 100 : 60)
const MEASURES = compound ? 2 : 4

/** Em 6, 9 e 12 também se pode conduzir em 2, 3 e 4, agrupando 3 pulsos em cada tempo */
const mode = ref<'pulses' | 'grouped'>('pulses')
const tempos = props.beats / 3
const grouped = computed(() => compound && mode.value === 'grouped')
const moves = computed<ConductBeats>(() => (grouped.value ? (tempos as ConductBeats) : props.beats))
const pulsesPerMove = computed(() => (grouped.value ? 3 : 1))
const pulsesPerBar = computed(() => moves.value * pulsesPerMove.value)

const cursor = ref<{ seg: number; t: number } | null>(null)
const beat = ref<number | null>(null) // null = parado, 0 = preparação, 1…n = pulso
const playing = ref(false)
let raf = 0
let t0 = 0

// rápido depois da batida, mais lento no meio do caminho, rápido de novo ao chegar no ponto
const ease = (t: number) => t + (0.6 * Math.sin(2 * Math.PI * t)) / (2 * Math.PI)
const LEAD = 0.15

function stop() {
  cancelAnimationFrame(raf)
  playing.value = false
  cursor.value = null
  beat.value = null
}

function frame() {
  const P = (60 / bpm.value) * pulsesPerMove.value // duração de um movimento
  const e = (performance.now() - t0) / 1000 - LEAD
  const n = moves.value
  const total = n * MEASURES
  if (e < P) {
    cursor.value = { seg: -1, t: Math.max(0, e) / P }
    beat.value = 0
  } else {
    const k = Math.floor((e - P) / P)
    if (k >= total) {
      cursor.value = { seg: n - 1, t: 1 }
      beat.value = 1
      setTimeout(stop, 500)
      return
    }
    const frac = ((e - P) % P) / P
    cursor.value = { seg: k % n, t: ease(frac) }
    beat.value = (k % n) * pulsesPerMove.value + Math.min(pulsesPerMove.value - 1, Math.floor(frac * pulsesPerMove.value)) + 1
  }
  raf = requestAnimationFrame(frame)
}

function play() {
  if (playing.value) return stop()
  const B = 60 / bpm.value
  const per = pulsesPerMove.value
  const bar = pulsesPerBar.value
  // a batida de cada movimento acontece quando a mão chega ao ponto; os pulsos do meio só soam
  const count = moves.value * MEASURES * per
  for (let k = 0; k <= count; k++) scheduleClick(LEAD + B * per + B * k, k % bar === 0 ? true : compound && k % 3 === 0 ? 'mid' : false)
  playing.value = true
  t0 = performance.now()
  raf = requestAnimationFrame(frame)
}

function setBpm(v: number) {
  bpm.value = Math.min(compound ? 160 : 120, Math.max(40, v))
  if (playing.value) stop()
}

watch([hand, mode], () => playing.value && stop())
onInterrupt(stop)
onBeforeUnmount(stop)

const flip = (place: string) =>
  hand.value === 'right'
    ? place
    : place.includes('(esquerda)')
      ? place.replace('(esquerda)', '(direita)')
      : place.replace('(direita)', '(esquerda)')

const chips = computed(() => {
  // em 9 e em 12: um cartão por tempo, com os 3 pulsos dele
  if (props.beats > 6 || grouped.value) {
    const places = props.beats > 6 && !grouped.value ? BEAT_PLACE[props.beats] : BEAT_PLACE[tempos as ConductBeats]
    return Array.from({ length: tempos }, (_, g) => ({
      ns: [g * 3 + 1, g * 3 + 2, g * 3 + 3],
      place: `tempo ${g + 1} · ${flip(places[g]!)}`,
      color: BEAT_COLORS[g]!,
    }))
  }
  return Array.from({ length: props.beats }, (_, i) => ({
    ns: [i + 1],
    place: flip(BEAT_PLACE[props.beats][i]!),
    color: BEAT_COLORS[i]!,
  }))
})

const nowColor = computed(() => {
  if (!beat.value) return ''
  return grouped.value ? BEAT_COLORS[Math.floor((beat.value - 1) / 3)] : beatColor(props.beats, beat.value - 1)
})
</script>

<template>
  <div class="conducting">
    <div class="seg-ctrl" role="radiogroup" aria-label="Mão">
      <button :class="{ on: hand === 'right' }" role="radio" :aria-checked="hand === 'right'" @click="hand = 'right'">
        Destro (mão direita)
      </button>
      <button :class="{ on: hand === 'left' }" role="radio" :aria-checked="hand === 'left'" @click="hand = 'left'">
        Canhoto (mão esquerda)
      </button>
    </div>

    <div v-if="compound" class="seg-ctrl" role="radiogroup" aria-label="Forma de conduzir">
      <button :class="{ on: mode === 'pulses' }" role="radio" :aria-checked="mode === 'pulses'" @click="mode = 'pulses'">
        Em {{ beats }} (um movimento por pulso)
      </button>
      <button :class="{ on: mode === 'grouped' }" role="radio" :aria-checked="mode === 'grouped'" @click="mode = 'grouped'">
        Em {{ tempos }} (3 pulsos por tempo)
      </button>
    </div>

    <div class="stage">
      <MusicConductDiagram :beats="moves" :hand="hand" :cursor="cursor" :max-width="300" />
      <div class="now" :class="{ show: beat !== null }">
        <span v-if="beat === 0" class="prep">Preparação</span>
        <span v-else-if="beat" class="big" :style="{ color: nowColor }">{{ beat }}</span>
      </div>
    </div>

    <div class="beats">
      <span
        v-for="c in chips"
        :key="c.ns[0]"
        class="chip"
        :class="{ on: beat !== null && c.ns.includes(beat) }"
        :style="{ '--c': c.color }"
      >
        <b v-for="n in c.ns" :key="n" :class="{ off: beat !== null && c.ns.length > 1 && beat !== n }">{{ n }}</b> {{ c.place }}
      </span>
    </div>

    <div class="controls">
      <div class="tempo">
        <button class="btn btn-ghost sq" aria-label="Mais devagar" @click="setBpm(bpm - 10)"><Minus :size="18" :stroke-width="3" /></button>
        <span class="bpm"><b>{{ bpm }}</b> bpm</span>
        <button class="btn btn-ghost sq" aria-label="Mais rápido" @click="setBpm(bpm + 10)"><Plus :size="18" :stroke-width="3" /></button>
      </div>
      <button class="btn go" @click="play">
        <component :is="playing ? Square : Play" :size="18" fill="currentColor" />
        {{ playing ? 'Parar' : 'Fazer junto' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.conducting {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.seg-ctrl {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 4px;
  border-radius: var(--r-sm);
  background: var(--surface-2);
}

.seg-ctrl button {
  min-height: 40px;
  padding: 6px 8px;
  border-radius: var(--r-xs);
  font-size: 13px;
  font-weight: 800;
  color: var(--muted);
}

.seg-ctrl button.on {
  background: var(--surface);
  color: var(--primary-dark);
  box-shadow: 0 2px 0 var(--border-strong);
}

.stage {
  position: relative;
}

.now {
  position: absolute;
  top: 0;
  right: 0;
  min-width: 64px;
  text-align: center;
  opacity: 0;
  transition: opacity 0.2s;
}

.now.show {
  opacity: 1;
}

.big {
  font-size: 52px;
  font-weight: 900;
  line-height: 1;
}

.prep {
  display: inline-block;
  padding: 4px 8px;
  border-radius: var(--r-xs);
  font-size: 12px;
  font-weight: 900;
  color: #fff;
  background: var(--beat-prep);
}

.beats {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: var(--r-xs);
  border: 2px solid var(--border);
  font-size: 13px;
  font-weight: 700;
  color: var(--muted);
  transition:
    background 0.1s,
    border-color 0.1s;
}

.chip b {
  color: var(--c);
  font-size: 16px;
  font-weight: 900;
}

.chip b.off {
  opacity: 0.35;
}

.chip.on {
  border-color: var(--c);
  background: color-mix(in srgb, var(--c) 12%, transparent);
  color: var(--text);
}

.controls {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 10px;
  align-items: center;
}

.tempo {
  display: flex;
  align-items: center;
  gap: 6px;
}

.sq {
  width: 44px;
  min-height: 44px;
  padding: 0;
}

.bpm {
  min-width: 64px;
  text-align: center;
  font-size: 13px;
  color: var(--muted);
}

.bpm b {
  font-size: 18px;
  color: var(--text);
}

.go {
  min-height: 46px;
}
</style>
