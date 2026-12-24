<script setup lang="ts">
// Ritmos iniciais: escolha onde o som começa no 1º compasso e veja se é tético, anacrúsico ou acéfalo.
import { Play, Square } from 'lucide-vue-next'
import type { RhythmItem, RhythmSpec } from '#shared/types'

const { scheduleClick, scheduleNote, onInterrupt } = useAudio()
const per = ref(4)
/** Início do som, em meios tempos */
const start = ref(0)
watch(per, () => (start.value = 0))

const len = computed(() => per.value - start.value / 2)
const limit = computed(() => (per.value === 3 ? 2 : per.value / 2))
const kind = computed(() => (start.value === 0 ? 'tetico' : len.value <= limit.value ? 'anacrusico' : 'acefalo'))

const TEXT = {
  tetico: { name: 'Tético', text: 'O som começa no **1º tempo** do primeiro compasso.' },
  anacrusico: { name: 'Anacrúsico', text: 'As notas iniciais vêm **antes** do primeiro compasso completo e ocupam só o final dele.' },
  acefalo: { name: 'Acéfalo', text: 'O compasso começa com **pausa** e as notas ocupam a maior parte dele.' },
}
const fmt = (x: number) => (x % 1 ? `${Math.floor(x) || ''}½` : String(x))
const why = computed(() => {
  if (kind.value === 'tetico') return ''
  const lim = per.value === 3 ? 'dois terços do compasso (2 tempos)' : `metade do compasso (${limit.value} ${limit.value > 1 ? 'tempos' : 'tempo'})`
  return `As notas somam ${fmt(len.value)} ${len.value > 1 ? 'tempos' : 'tempo'}: ${kind.value === 'anacrusico' ? 'até' : 'mais que'} ${lim}.`
})

const spec = computed<RhythmSpec>(() => {
  const items: RhythmItem[] = []
  const odd = start.value % 2 === 1
  const whole = Math.floor(start.value / 2)
  if (kind.value === 'acefalo') {
    // a pausa do início escrita: tempos inteiros e, se preciso, meio tempo
    for (let i = 0; i < whole; i++) items.push({ t: 'rest', v: 4 })
    if (odd) items.push({ t: 'rest', v: 8 })
  }
  const POS = [2, 3, 4, 3]
  let k = 0
  if (odd) items.push({ t: 'note', v: 8, pos: 1 })
  for (let i = whole + (odd ? 1 : 0); i < per.value; i++) items.push({ t: 'note', v: 4, pos: POS[k++ % 4] })
  items.push({ t: 'bar', style: 'single' })
  for (let i = 0; i < per.value; i++) items.push({ t: 'note', v: 4, pos: [4, 3, 2, 3][i] })
  items.push({ t: 'bar', style: 'final' })
  return { timeSig: [per.value, 4], counts: true, pickup: kind.value === 'anacrusico' ? len.value : undefined, items }
})

const active = ref(-1)
const playing = ref(false)
let timers: ReturnType<typeof setTimeout>[] = []
function stop() {
  timers.forEach(clearTimeout)
  timers = []
  playing.value = false
  active.value = -1
}
function play() {
  if (playing.value) return stop()
  playing.value = true
  const B = 0.62
  const t0 = 0.12
  for (let b = 0; b < per.value * 2; b++) scheduleClick(t0 + b * B, b % per.value === 0)
  for (let h = 0; h < per.value * 4; h++) {
    const at = t0 + (h * B) / 2
    timers.push(setTimeout(() => (active.value = h < per.value * 2 ? h : -1), at * 1000))
    const sounding = h >= start.value
    if (sounding && (h % 2 === 0 || h === start.value)) scheduleNote(h % 2 ? 65 : 67 + ((h / 2) % 3) * 2, at, h % 2 ? B * 0.45 : B * 0.85)
  }
  timers.push(setTimeout(stop, (t0 + per.value * 2 * B) * 1000 + 200))
}
watch([per, start], stop)
onInterrupt(stop)
onBeforeUnmount(stop)
</script>

<template>
  <div class="tcard">
    <div class="tseg" role="radiogroup" aria-label="Compasso">
      <button v-for="p in [2, 3, 4]" :key="p" role="radio" :aria-checked="per === p" :class="{ on: per === p }" @click="per = p">
        {{ p }}/4 ({{ p === 2 ? 'binário' : p === 3 ? 'ternário' : 'quaternário' }})
      </button>
    </div>

    <p class="muted hint">Toque no ponto do primeiro compasso onde o som começa:</p>
    <div class="grid" :style="{ gridTemplateColumns: `repeat(${per * 2}, minmax(0, 1fr))` }">
      <button
        v-for="h in per * 2"
        :key="h"
        :aria-label="`Começar em ${fmt((h - 1) / 2 + 1)}`"
        :class="{ snd: h - 1 >= start, first: h - 1 === start, half: h % 2 === 0, on: active === h - 1 }"
        @click="start = h - 1"
      >{{ h % 2 ? (h + 1) / 2 : 'e' }}</button>
    </div>

    <div class="result" :class="kind">
      <p class="kname">{{ TEXT[kind].name }}</p>
      <p><RichText :text="TEXT[kind].text" /></p>
      <p v-if="why" class="muted small">{{ why }}</p>
    </div>

    <MusicRhythmStaff :key="`${per}-${start}`" :spec="spec" :max-width="460" />

    <button class="btn tgo" @click="play">
      <component :is="playing ? Square : Play" :size="16" fill="currentColor" /> {{ playing ? 'Parar' : 'Ouvir com a pulsação' }}
    </button>
  </div>
</template>

<style scoped>
.hint {
  text-align: center;
  font-size: 14px;
}

.grid {
  display: grid;
  gap: 4px;
}

.grid button {
  height: 48px;
  border-radius: var(--r-xs);
  border: 2px dashed var(--border-strong);
  font-weight: 900;
  color: var(--faint);
}

.grid button.half {
  font-size: 13px;
}

.grid button.snd {
  border: 2px solid var(--primary-shadow);
  background: var(--primary-fill);
  color: var(--on-primary);
}

.grid button.first {
  background: var(--primary);
  border-color: var(--primary-dark);
  color: #fff;
}

.grid button.on {
  outline: 3px solid var(--gold);
}

.result {
  min-height: 104px;
  padding: 10px 14px;
  border-radius: var(--r-sm);
  text-align: center;
  font-size: 15px;
  background: var(--primary-soft);
}

.result.anacrusico {
  background: var(--success-soft);
}

.result.acefalo {
  background: var(--flame-soft);
}

.kname {
  font-size: 22px;
  font-weight: 900;
}

.small {
  font-size: 13px;
}
</style>
