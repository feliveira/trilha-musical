<script setup lang="ts">
// Fermata: compare a execução errada ("buzina") com a certa (diminui até o silêncio, respira e volta no mesmo andamento).
import { Play, Square, Check, X } from 'lucide-vue-next'
import type { RhythmSpec } from '#shared/types'

const { scheduleOrgan, onInterrupt } = useAudio()

const spec: RhythmSpec = {
  timeSig: [4, 4],
  items: [
    { t: 'note', v: 4, pos: 2 }, { t: 'note', v: 4, pos: 3 }, { t: 'note', v: 4, pos: 4 }, { t: 'note', v: 4, pos: 5 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 2, pos: 6, dot: 1, fermata: true }, { t: 'note', v: 4, pos: 4 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 1, pos: 5 },
    { t: 'bar', style: 'final' },
  ],
}

const NOTES = [
  { pos: 2, beats: 1 },
  { pos: 3, beats: 1 },
  { pos: 4, beats: 1 },
  { pos: 5, beats: 1 },
  { pos: 6, beats: 3, fermata: true },
  { pos: 4, beats: 1 },
  { pos: 5, beats: 4 },
]

type Way = 'wrong' | 'right'
const playing = ref<Way | null>(null)
const phase = ref<'' | 'hold' | 'breath' | 'back'>('')
let timers: ReturnType<typeof setTimeout>[] = []
const BEAT = 0.75

function stop() {
  timers.forEach(clearTimeout)
  timers = []
  playing.value = null
  phase.value = ''
}

function play(way: Way) {
  if (playing.value === way) return stop()
  stop()
  playing.value = way
  let t = 0.15
  for (const n of NOTES) {
    const midi = diatonicToMidi(diatonicAt('treble', n.pos))
    if (n.fermata) {
      const hold = n.beats * BEAT * 1.8
      timers.push(setTimeout(() => (phase.value = 'hold'), t * 1000))
      if (way === 'wrong') {
        // "buzina": mesma intensidade o tempo todo e emenda direto, sem respirar
        scheduleOrgan(midi, t, hold, 0.17)
        t += hold
      } else {
        scheduleOrgan(midi, t, hold, 0.17, true)
        t += hold
        timers.push(setTimeout(() => (phase.value = 'breath'), t * 1000))
        t += 0.55
      }
      timers.push(setTimeout(() => (phase.value = 'back'), t * 1000))
      continue
    }
    scheduleOrgan(midi, t, n.beats * BEAT * 0.9, 0.15)
    t += n.beats * BEAT
  }
  timers.push(setTimeout(stop, t * 1000 + 200))
}

onInterrupt(stop)
onBeforeUnmount(stop)
</script>

<template>
  <div class="fermata-card">
    <div class="glyphs">
      <div class="g">
        <span class="music sym">{{ String.fromCodePoint(0x1d110) }}</span>
        <small>acima da nota</small>
      </div>
      <div class="g">
        <span class="music sym flip">{{ String.fromCodePoint(0x1d110) }}</span>
        <small>abaixo da nota</small>
      </div>
    </div>

    <MusicRhythmStaff :spec="spec" :max-width="460" />

    <div class="ways">
      <div class="way bad" :class="{ on: playing === 'wrong' }">
        <p class="way-title"><X :size="18" :stroke-width="3" /> Errado: “buzina”</p>
        <svg viewBox="0 0 200 70" class="env" aria-hidden="true">
          <path d="M 6 60 L 14 14 H 150 V 60 H 194" class="ln" />
          <text x="80" y="10" class="lb">mesma força até o fim</text>
        </svg>
        <button class="btn btn-ghost b" @click="play('wrong')">
          <component :is="playing === 'wrong' ? Square : Play" :size="16" fill="currentColor" />
          {{ playing === 'wrong' ? 'Parar' : 'Ouvir' }}
        </button>
      </div>
      <div class="way good" :class="{ on: playing === 'right' }">
        <p class="way-title"><Check :size="18" :stroke-width="3" /> Certo</p>
        <svg viewBox="0 0 200 70" class="env" aria-hidden="true">
          <path d="M 6 60 L 14 14 L 130 60" class="ln" />
          <rect x="132" y="22" width="40" height="38" rx="6" class="breath" />
          <text x="152" y="45" class="lb c">respira</text>
          <path d="M 176 60 H 194" class="ln" />
          <text x="62" y="10" class="lb">diminui até o silêncio</text>
        </svg>
        <button class="btn b" @click="play('right')">
          <component :is="playing === 'right' ? Square : Play" :size="16" fill="currentColor" />
          {{ playing === 'right' ? 'Parar' : 'Ouvir' }}
        </button>
      </div>
    </div>

    <p class="status">
      <template v-if="phase === 'hold'">Prolongando a nota da fermata…</template>
      <template v-else-if="phase === 'breath'">Breve parada em silêncio: <strong>respiração</strong>.</template>
      <template v-else-if="phase === 'back'">De volta, <strong>na mesma velocidade</strong> de antes.</template>
      <template v-else>Ouça as duas formas e compare.</template>
    </p>
  </div>
</template>

<style scoped>
.fermata-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.glyphs {
  display: flex;
  justify-content: center;
  gap: 18px;
}

.g {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 8px 16px;
  border-radius: var(--r-sm);
  background: var(--primary-soft);
}

.sym {
  display: block;
  height: 52px;
  font-size: 46px;
  line-height: 52px;
  color: var(--primary-dark);
}

/* a fermata de baixo é a mesma figura, de cabeça para baixo */
.sym.flip {
  transform: scaleY(-1);
}

.g small {
  font-size: 12px;
  font-weight: 800;
  color: var(--muted);
}

.ways {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.way {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px;
  border-radius: var(--r-sm);
  border: 2px solid var(--border);
  transition: border-color 0.15s;
}

.way.bad.on {
  border-color: var(--danger);
}

.way.good.on {
  border-color: var(--success);
}

.way-title {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 900;
}

.bad .way-title {
  color: var(--danger-dark);
}

.good .way-title {
  color: var(--success-dark);
}

.env {
  width: 100%;
  height: auto;
}

.ln {
  fill: none;
  stroke-width: 3.5;
  stroke-linejoin: round;
}

.bad .ln {
  stroke: var(--danger);
}

.good .ln {
  stroke: var(--success);
}

.breath {
  fill: var(--primary-soft);
  stroke: var(--primary);
  stroke-dasharray: 3 3;
}

.lb {
  font-size: 10px;
  font-weight: 800;
  fill: var(--muted);
  text-anchor: middle;
}

.lb.c {
  fill: var(--primary-dark);
}

.b {
  min-height: 40px;
  font-size: 13px;
}

.status {
  text-align: center;
  font-size: 14px;
  min-height: 22px;
}
</style>
