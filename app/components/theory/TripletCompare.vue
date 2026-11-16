<script setup lang="ts">
// Divisão normal (2 colcheias por tempo) × tercinas (3 colcheias no lugar de 2).
import { Play, Square } from 'lucide-vue-next'
import type { RhythmItem, RhythmSpec } from '#shared/types'

type Mode = 'normal' | 'triplet'
const mode = ref<Mode>('triplet')
const { scheduleNote, scheduleClick, onInterrupt } = useAudio()

const n8 = (pos: number, triplet = false): RhythmItem => ({ t: 'note', v: 8, pos, triplet: triplet || undefined })
const half = (pos: number): RhythmItem => ({ t: 'note', v: 2, pos })

const SPECS: Record<Mode, RhythmSpec> = {
  normal: {
    timeSig: [4, 4],
    items: [
      n8(1), n8(1), n8(2), n8(2), half(3),
      { t: 'bar', style: 'single' },
      n8(2), n8(2), n8(5), n8(5), half(4),
      { t: 'bar', style: 'final' },
    ],
  },
  triplet: {
    timeSig: [4, 4],
    items: [
      n8(1, true), n8(1, true), n8(1, true), n8(2, true), n8(2, true), n8(2, true), half(3),
      { t: 'bar', style: 'single' },
      n8(2, true), n8(2, true), n8(2, true), n8(5, true), n8(5, true), n8(5, true), half(4),
      { t: 'bar', style: 'final' },
    ],
  },
}

/** Notas com início e duração em tempos (semínima = 1) */
const events = computed(() => {
  let t = 0
  const out: { start: number; len: number; pos: number }[] = []
  for (const it of SPECS[mode.value].items) {
    if (it.t !== 'note') continue
    const len = figureInfo(it.v).beats * (it.triplet ? 2 / 3 : 1)
    out.push({ start: t, len, pos: it.pos ?? 3 })
    t += len
  }
  return out
})

const BEATS = 8
const BEAT = 0.75 // 80 bpm
const playing = ref(false)
const seg = ref(-1)
const beat = ref(-1)
let timers: ReturnType<typeof setTimeout>[] = []

function stop() {
  timers.forEach(clearTimeout)
  timers = []
  playing.value = false
  seg.value = -1
  beat.value = -1
}

function play() {
  if (playing.value) return stop()
  stop()
  playing.value = true
  const t0 = 0.15
  for (let b = 0; b < BEATS; b++) {
    scheduleClick(t0 + b * BEAT, b % 4 === 0)
    timers.push(setTimeout(() => (beat.value = b), (t0 + b * BEAT) * 1000))
  }
  events.value.forEach((e, i) => {
    scheduleNote(diatonicToMidi(diatonicAt('treble', e.pos)), t0 + e.start * BEAT, e.len * BEAT * 0.85)
    timers.push(setTimeout(() => (seg.value = i), (t0 + e.start * BEAT) * 1000))
  })
  timers.push(setTimeout(stop, (t0 + BEATS * BEAT) * 1000 + 200))
}

watch(mode, stop)
onInterrupt(stop)
onBeforeUnmount(stop)

// cada tempo é dividido em 6 colunas: 2 colcheias = 3 + 3; tercina = 2 + 2 + 2
const col = (x: number) => Math.round(x * 6) + 1
</script>

<template>
  <div class="tri-card">
    <div class="seg-ctrl" role="radiogroup">
      <button :class="{ on: mode === 'normal' }" role="radio" :aria-checked="mode === 'normal'" @click="mode = 'normal'">
        Divisão normal
      </button>
      <button :class="{ on: mode === 'triplet' }" role="radio" :aria-checked="mode === 'triplet'" @click="mode = 'triplet'">
        Divisão com tercinas
      </button>
    </div>

    <div class="scroll">
      <MusicRhythmStaff :key="mode" :spec="SPECS[mode]" :max-width="620" class="wide" />
    </div>

    <div class="timeline">
      <div class="pulse-row">
        <span v-for="b in BEATS" :key="b" class="dot" :class="{ on: beat === b - 1 }" />
      </div>
      <div class="row">
        <span
          v-for="(e, i) in events"
          :key="`${mode}${i}`"
          class="blk"
          :class="{ on: seg === i, tri: mode === 'triplet' && e.len < 1 }"
          :style="{ gridColumn: `${col(e.start)} / ${col(e.start + e.len)}` }"
        />
      </div>
    </div>

    <p class="caption">
      <template v-if="mode === 'normal'">Cada tempo dividido em <strong>2 colcheias</strong>.</template>
      <template v-else>Cada tempo dividido em <strong>3 colcheias</strong>: a <strong>tercina</strong>, marcada com o número 3.</template>
    </p>

    <button class="btn go" @click="play">
      <component :is="playing ? Square : Play" :size="18" fill="currentColor" />
      {{ playing ? 'Parar' : 'Ouvir com a pulsação' }}
    </button>
  </div>
</template>

<style scoped>
.tri-card {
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

.scroll {
  overflow-x: auto;
}

.wide {
  min-width: 540px;
}

.timeline {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pulse-row {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  justify-items: center;
}

.dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  corner-shape: round;
  background: var(--locked);
  transition:
    transform 0.1s,
    background 0.1s;
}

.dot.on {
  background: var(--primary);
  transform: scale(1.3);
}

.row {
  display: grid;
  grid-template-columns: repeat(48, 1fr);
  gap: 3px;
}

.blk {
  height: 26px;
  border-radius: var(--r-xs);
  background: var(--fam-3);
  transition:
    background 0.1s,
    transform 0.1s;
}

.blk.tri {
  background: var(--gold-fill);
}

.blk.on {
  background: var(--primary-dark);
  transform: scaleY(1.15);
}

.caption {
  text-align: center;
  font-size: 15px;
}

.go {
  min-height: 46px;
}
</style>
