<script setup lang="ts">
// Padrão das escalas maiores (T T st T T T st) na escala modelo, Dó Maior.
import { Play, Square } from 'lucide-vue-next'
import { MAJOR_PATTERN, majorScale, pitchMidi, scaleSpec } from '~/utils/scales'

const { playMidi, onInterrupt } = useAudio()
const scale = majorScale({ step: 0, acc: 0 }, 4)
const midis = scale.map(pitchMidi)
const spec = scaleSpec({ step: 0, acc: 0 }, { degrees: true, steps: true })

const arcs = midis.slice(0, 7).map((m, i) => ({ a: m, b: midis[i + 1]!, text: MAJOR_PATTERN[i]!, st: MAJOR_PATTERN[i] === 'st' }))
const marks = Object.fromEntries(scale.map((p, i) => [pitchMidi(p), ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'I'][i]!]))

const active = ref<number | null>(null)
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
  midis.forEach((m, i) =>
    timers.push(
      setTimeout(() => {
        active.value = i
        playMidi(m, 0.45)
      }, i * 450),
    ),
  )
  timers.push(setTimeout(stop, midis.length * 450 + 300))
}
onInterrupt(stop)
onBeforeUnmount(stop)
</script>

<template>
  <div class="mp-card">
    <div class="pattern" aria-label="Padrão: tom, tom, semitom, tom, tom, tom, semitom">
      <span
        v-for="(t, i) in MAJOR_PATTERN"
        :key="i"
        class="chip"
        :class="{ st: t === 'st', on: active !== null && active - 1 === i }"
      >{{ t === 'T' ? 'TOM' : 'semitom' }}</span>
    </div>

    <div class="scroll">
      <MusicNoteStaff :spec="spec" :active="active" :max-width="520" class="wide" />
    </div>

    <MusicPianoKeys :from="60" :to="72" :marks="marks" :hl="midis" :arcs="arcs" :active="active === null ? null : midis[active]" />

    <p class="muted note">Os semitons ficam entre o <strong>III e o IV grau</strong> e entre o <strong>VII e o I grau</strong>.</p>

    <button class="btn go" @click="play">
      <component :is="playing ? Square : Play" :size="16" fill="currentColor" />
      {{ playing ? 'Parar' : 'Ouvir Dó Maior' }}
    </button>
  </div>
</template>

<style scoped>
.mp-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.pattern {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 4px;
}

.chip {
  display: grid;
  place-items: center;
  min-height: 34px;
  border-radius: var(--r-xs);
  background: var(--primary-soft);
  color: var(--primary-dark);
  font-size: 10px;
  font-weight: 900;
  transition: transform 0.1s;
}

.chip.st {
  background: var(--flame-soft);
  color: var(--flame-dark);
  font-size: 9px;
}

.chip.on {
  transform: scale(1.12);
  background: var(--primary);
  color: #fff;
}

.chip.st.on {
  background: var(--flame);
}

.scroll {
  overflow-x: auto;
}

.wide {
  min-width: 330px;
}

.note {
  text-align: center;
  font-size: 14px;
}

.go {
  min-height: 46px;
}
</style>
