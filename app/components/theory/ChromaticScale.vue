<script setup lang="ts">
// Escala cromática: 12 semitons. Sobe com sustenidos, desce com bemóis.
import { Play, Square } from 'lucide-vue-next'
import type { NoteStaffSpec } from '#shared/types'
import type { Pitch } from '~/utils/scales'
import { accType, pitchLabel, pitchMidi, pitchPos } from '~/utils/scales'

const dir = ref<'up' | 'down'>('up')
const { playMidi, onInterrupt } = useAudio()

const UP: Pitch[] = [
  [0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [5, 1], [6, 0],
].map(([step, acc]) => ({ step: step!, acc: acc as 0 | 1, oct: 4 }))
UP.push({ step: 0, acc: 0, oct: 5 })

const DOWN: Pitch[] = [
  { step: 0, acc: 0, oct: 5 },
  ...[
    [6, 0], [6, -1], [5, 0], [5, -1], [4, 0], [4, -1], [3, 0], [2, 0], [2, -1], [1, 0], [1, -1], [0, 0],
  ].map(([step, acc]) => ({ step: step!, acc: acc as 0 | -1, oct: 4 })),
]

const notes = computed(() => (dir.value === 'up' ? UP : DOWN))
const spec = computed<NoteStaffSpec>(() => ({
  events: notes.value.map((p) => ({ notes: [{ pos: pitchPos(p), acc: accType(p.acc), hl: !!p.acc }], label: pitchLabel(p) })),
}))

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
  notes.value.forEach((p, i) =>
    timers.push(
      setTimeout(() => {
        active.value = i
        playMidi(pitchMidi(p), 0.35)
      }, i * 320),
    ),
  )
  timers.push(setTimeout(stop, notes.value.length * 320 + 300))
}
watch(dir, stop)
onInterrupt(stop)
onBeforeUnmount(stop)

const activeMidi = computed(() => (active.value === null ? null : pitchMidi(notes.value[active.value]!)))
</script>

<template>
  <div class="chrom">
    <div class="seg-ctrl" role="radiogroup">
      <button :class="{ on: dir === 'up' }" @click="dir = 'up'">Ascendente (sustenidos)</button>
      <button :class="{ on: dir === 'down' }" @click="dir = 'down'">Descendente (bemóis)</button>
    </div>
    <div class="scroll">
      <MusicNoteStaff :spec="spec" :active="active" :max-width="720" class="wide" />
    </div>
    <MusicPianoKeys :from="60" :to="72" :active="activeMidi" />
    <button class="btn go" @click="play">
      <component :is="playing ? Square : Play" :size="16" fill="currentColor" />
      {{ playing ? 'Parar' : 'Ouvir os 12 semitons' }}
    </button>
  </div>
</template>

<style scoped>
.chrom {
  display: flex;
  flex-direction: column;
  gap: 12px;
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
  font-size: 12px;
  font-weight: 800;
  color: var(--muted);
}

.seg-ctrl button.on {
  background: var(--surface);
  color: var(--primary-dark);
  box-shadow: 0 2px 0 var(--border-strong);
}

/* no celular a escala rola de lado, para as notas não ficarem minúsculas */
.scroll {
  overflow-x: auto;
  margin: 0 -6px;
  padding: 0 6px;
}

.wide {
  min-width: 520px;
}

.go {
  min-height: 46px;
}
</style>
