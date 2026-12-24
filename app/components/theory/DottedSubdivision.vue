<script setup lang="ts">
// Colcheia pontuada + semicolcheia: o certo é 3 para 1. Compare com os dois erros mais comuns.
import { Play, Square, Check, X } from 'lucide-vue-next'
import type { RhythmItem, RhythmSpec } from '#shared/types'

const { scheduleClick, scheduleNote, onInterrupt } = useAudio()
const TAIL: RhythmItem[] = [{ t: 'note', v: 4, pos: 3 }, { t: 'note', v: 4, pos: 2 }, { t: 'bar', style: 'single' }]
const OPTS: { label: string; good: boolean; long: number; spec: RhythmSpec; text: string }[] = [
  {
    label: 'Certo',
    good: true,
    long: 3 / 4,
    spec: { timeSig: [3, 4], items: [{ t: 'note', v: 8, pos: 1, dot: 1, beam: 2 }, { t: 'note', v: 16, pos: 2 }, ...TAIL] },
    text: 'O tempo tem **4 semicolcheias**: a colcheia pontuada ocupa **3** e a semicolcheia ocupa **1**.',
  },
  {
    label: 'Semicolcheia longa',
    good: false,
    long: 2 / 3,
    spec: { timeSig: [3, 4], items: [{ t: 'note', v: 8, pos: 1, triplet: true, beam: 3, tie: true }, { t: 'note', v: 8, pos: 1, triplet: true }, { t: 'note', v: 8, pos: 2, triplet: true }, ...TAIL] },
    text: 'Virou **tercina** (2 para 1): a semicolcheia ficou **mais longa** do que devia.',
  },
  {
    label: 'Semicolcheia curta',
    good: false,
    long: 7 / 8,
    spec: { timeSig: [3, 4], items: [{ t: 'note', v: 8, pos: 1, dot: 2, beam: 2 }, { t: 'note', v: 32, pos: 2 }, ...TAIL] },
    text: 'Virou **ponto duplo** (7 para 1): a semicolcheia ficou **mais curta** do que devia.',
  },
]
const sel = ref(0)
const cur = computed(() => OPTS[sel.value]!)
const sub = ref(true)
const seg = ref(-1)
const playing = ref(false)
let timers: ReturnType<typeof setTimeout>[] = []
function stop() {
  timers.forEach(clearTimeout)
  timers = []
  playing.value = false
  seg.value = -1
}
function play() {
  if (playing.value) return stop()
  playing.value = true
  const B = 1.1
  const t0 = 0.12
  for (let bar = 0; bar < 2; bar++) {
    const o = t0 + bar * 3 * B
    for (let k = 0; k < 12; k++) if (k % 4 === 0 || sub.value) scheduleClick(o + (k * B) / 4, k === 0 ? true : k % 4 === 0 ? 'mid' : false)
    const notes = [[0, cur.value.long, 65], [cur.value.long, 1 - cur.value.long, 67], [1, 1, 69], [2, 1, 67]] as const
    notes.forEach(([s, d, m], i) => {
      scheduleNote(m, o + s * B, d * B * 0.9)
      timers.push(setTimeout(() => (seg.value = i), (o + s * B) * 1000))
    })
  }
  timers.push(setTimeout(stop, (t0 + 6 * B) * 1000 + 150))
}
watch([sel, sub], stop)
onInterrupt(stop)
onBeforeUnmount(stop)
</script>

<template>
  <div class="tcard">
    <div class="tseg" role="tablist">
      <button v-for="(o, i) in OPTS" :key="o.label" role="tab" :aria-selected="sel === i" :class="{ on: sel === i }" @click="sel = i">
        <component :is="o.good ? Check : X" :size="15" :stroke-width="3.4" :class="o.good ? 'ok' : 'no'" /> {{ o.label }}
      </button>
    </div>

    <MusicRhythmStaff :key="sel" :spec="cur.spec" :max-width="340" />

    <div class="beat">
      <div class="blocks" :style="{ gridTemplateColumns: `${cur.long}fr ${1 - cur.long}fr` }">
        <span :class="{ on: seg === 0 }">longa</span>
        <span class="s" :class="{ on: seg === 1 }" />
      </div>
      <div class="ticks"><i v-for="n in 4" :key="n">{{ n }}</i></div>
      <p class="muted small">1 tempo dividido em 4 semicolcheias</p>
    </div>

    <p class="tcaption"><RichText :text="cur.text" /></p>

    <div class="row">
      <button class="btn btn-ghost tgo" :aria-pressed="sub" @click="sub = !sub">{{ sub ? 'Subdivisão ligada' : 'Subdivisão desligada' }}</button>
      <button class="btn tgo" @click="play">
        <component :is="playing ? Square : Play" :size="16" fill="currentColor" /> {{ playing ? 'Parar' : 'Ouvir' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.tseg svg {
  vertical-align: -2px;
}

.ok {
  color: var(--success);
}

.no {
  color: var(--danger);
}

.beat {
  width: 100%;
  max-width: 360px;
  margin: 0 auto;
  text-align: center;
}

.blocks {
  display: grid;
  gap: 3px;
}

.blocks span {
  display: grid;
  place-items: center;
  height: 38px;
  min-width: 0;
  border-radius: var(--r-xs);
  background: var(--fam-3);
  color: var(--on-primary);
  font-size: 13px;
  font-weight: 900;
}

.blocks .s {
  background: var(--gold-fill);
}

.blocks .on {
  background: var(--primary-dark);
  color: #fff;
}

.ticks {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin-top: 4px;
}

.ticks i {
  padding-left: 4px;
  border-left: 2px solid var(--border-strong);
  text-align: left;
  font-size: 12px;
  font-style: normal;
  font-weight: 900;
  color: var(--muted);
}

.small {
  margin-top: 4px;
  font-size: 12px;
}

.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
</style>
