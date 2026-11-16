<script setup lang="ts">
// Nome da escala: a escala aparece na pauta e o aluno escolhe qual escala maior ela é.
import { Play } from 'lucide-vue-next'
import { ESCALAS_ROUNDS } from '#shared/utils/games'
import { gameMeta } from '~/data/games'
import type { ScaleRound } from '~/utils/gameGen'
import { keyName, majorScale, pitchLabel, pitchMidi, scaleOctave, scaleSpec } from '~/utils/scales'

definePageMeta({ layout: 'focus' })

const route = useRoute()
const meta = gameMeta('escalas')
const mode = route.query.modo === 'bemois' ? 'bemois' : 'sustenidos'
const sharp = mode === 'sustenidos'
const modeLabel = meta.modes.find((m) => m.id === mode)!.label
const { playMidi, onInterrupt } = useAudio()

const gen = (prev?: ScaleRound) => genScaleRound(sharp, prev)
const prompt = () => 'Que escala maior é esta?'
function feedback(r: ScaleRound) {
  const notes = majorScale(r.key)
  const accs = notes.slice(0, 7).filter((p) => p.acc).map(pitchLabel)
  return `**${keyName(r.key)}**: começa e termina em ${pitchLabel(r.key)}, com ${accs.join(', ')}.`
}

let timers: ReturnType<typeof setTimeout>[] = []
function stopListen() {
  timers.forEach(clearTimeout)
  timers = []
}
function listen(r: ScaleRound) {
  stopListen()
  timers = majorScale(r.key, scaleOctave(r.key)).map((p, i) => setTimeout(() => playMidi(pitchMidi(p), 0.4), i * 300))
}
onInterrupt(stopListen)
onBeforeUnmount(stopListen)
</script>

<template>
  <GameQuizRounds
    game="escalas"
    :mode="mode"
    :title="meta.title"
    :mode-label="modeLabel"
    :rounds="ESCALAS_ROUNDS"
    :generate="gen"
    :prompt="prompt"
    :feedback="feedback"
    hint="Dica: a 1ª e a última nota dão o nome da escala."
  >
    <template #default="{ round, answered }">
      <MusicNoteStaff :spec="scaleSpec(round.key, { labels: answered })" :max-width="480" />
      <button class="btn btn-ghost listen" @click="listen(round)"><Play :size="16" fill="currentColor" /> Ouvir a escala</button>
    </template>
  </GameQuizRounds>
</template>

<style scoped>
.listen {
  display: flex;
  margin: 12px auto 0;
  min-height: 40px;
  font-size: 13px;
}
</style>
