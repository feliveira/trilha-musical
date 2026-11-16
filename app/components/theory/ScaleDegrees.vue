<script setup lang="ts">
// Graus da escala de Dó: algarismos romanos e nomes de cada grau, subindo e descendo.
import { Play, Square } from 'lucide-vue-next'
import type { NoteStaffSpec } from '#shared/types'
import { DEGREES, majorScale, pitchLabel, pitchMidi, pitchPos } from '~/utils/scales'

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']
const { playMidi, onInterrupt } = useAudio()

const up = majorScale({ step: 0, acc: 0 }, 4)
const notes = [...up, ...up.slice(0, 7).reverse()]
const degreeOf = (i: number) => (i < 8 ? i % 7 : (14 - i) % 7)

// nota destacada (índice na escala subindo e descendo): um grau de cada vez, da esquerda para a direita
const selIdx = ref(0)
const sel = computed(() => degreeOf(selIdx.value))
const active = ref<number | null>(null)

const spec = computed<NoteStaffSpec>(() => ({
  events: notes.map((p, i) => ({
    notes: [{ pos: pitchPos(p), hl: i === selIdx.value }],
    label: pitchLabel(p),
    sub: ROMAN[degreeOf(i)],
  })),
}))

function choose(i: number) {
  selIdx.value = i
  active.value = i
  playMidi(pitchMidi(notes[i]!), 0.5)
}

function chooseDegree(d: number) {
  selIdx.value = d
  playMidi(pitchMidi(up[d]!), 0.5)
}

const playing = ref(false)
let timers: ReturnType<typeof setTimeout>[] = []
function stop() {
  timers.forEach(clearTimeout)
  timers = []
  playing.value = false
  active.value = null
}
function play() {
  if (playing.value) return stop()
  playing.value = true
  notes.forEach((p, i) =>
    timers.push(
      setTimeout(() => {
        active.value = i
        selIdx.value = i
        playMidi(pitchMidi(p), 0.4)
      }, i * 380),
    ),
  )
  timers.push(setTimeout(stop, notes.length * 380 + 300))
}
onInterrupt(stop)
onBeforeUnmount(stop)

const deg = computed(() => DEGREES[sel.value]!)
</script>

<template>
  <div class="deg-card">
    <p class="muted hint">Toque numa nota ou num grau.</p>
    <div class="scroll">
      <MusicNoteStaff :spec="spec" :active="active" clickable :max-width="760" class="wide" @select="choose" />
    </div>
    <div class="dir"><span>ascendente</span><span>descendente</span></div>

    <div class="now">
      <span class="roman">{{ deg.roman }}</span>
      <div>
        <p class="name">{{ deg.name }}</p>
        <p class="muted">{{ NOTE_NAMES[sel] }} na escala de Dó · {{ deg.hint }}</p>
      </div>
    </div>

    <div class="table">
      <button v-for="(d, i) in DEGREES" :key="d.roman" class="row" :class="{ on: sel === i }" @click="chooseDegree(i)">
        <span class="r">{{ d.roman }}</span>
        <span class="line" />
        <span class="n">{{ d.name }}</span>
      </button>
    </div>

    <button class="btn go" @click="play">
      <component :is="playing ? Square : Play" :size="16" fill="currentColor" />
      {{ playing ? 'Parar' : 'Ouvir subindo e descendo' }}
    </button>
  </div>
</template>

<style scoped>
.deg-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.hint {
  font-size: 13px;
  text-align: center;
}

.scroll {
  overflow-x: auto;
  margin: 0 -6px;
  padding: 0 6px;
}

.wide {
  min-width: 560px;
}

.dir {
  display: flex;
  justify-content: space-around;
  margin-top: -6px;
  font-size: 11px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--faint);
}

.now {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  border-radius: var(--r-md);
  background: var(--primary-soft);
}

.roman {
  flex: none;
  min-width: 56px;
  height: 56px;
  padding: 0 8px;
  display: grid;
  place-items: center;
  border-radius: var(--r-sm);
  background: var(--primary-fill);
  color: var(--on-primary);
  font-size: 24px;
  font-weight: 900;
  font-family: Georgia, serif;
}

.name {
  font-size: 20px;
  font-weight: 900;
  color: var(--primary-dark);
}

.now .muted {
  font-size: 13px;
}

.table {
  display: grid;
  gap: 4px;
}

.row {
  display: grid;
  grid-template-columns: 48px 1fr auto;
  align-items: center;
  gap: 10px;
  padding: 6px 12px;
  border-radius: var(--r-xs);
  border: 2px solid transparent;
  text-align: left;
}

.row:nth-child(odd) {
  background: var(--surface-2);
}

.row.on {
  border-color: var(--primary);
  background: var(--primary-soft);
}

.r {
  font-family: Georgia, serif;
  font-weight: 900;
  font-size: 17px;
  color: var(--primary);
}

.line {
  height: 2px;
  background: var(--border);
}

.n {
  font-weight: 900;
  font-size: 15px;
}

.go {
  min-height: 46px;
}
</style>
