<script setup lang="ts">
// Metrônomo mecânico (de Maelzel) × digital, com a mesma velocidade e o mesmo clique.
import { Play, Square, Minus, Plus } from 'lucide-vue-next'

const props = withDefaults(defineProps<{ initial?: number }>(), { initial: 100 })

type Kind = 'mech' | 'digital'
const kind = ref<Kind>('mech')
const bpm = ref(props.initial)
const playing = ref(false)
const angle = ref(0)
const flash = ref(false)
const beatCount = ref(0)

const { scheduleClick, onInterrupt } = useAudio()
const MIN = 40
const MAX = 208
const AMP = 26

let raf = 0
let pending: ReturnType<typeof setTimeout>[] = []
let start = 0
let next = 0

// no metrônomo mecânico, o peso mais alto deixa o pêndulo mais lento
const weightY = computed(() => 196 - 150 * (0.85 - ((bpm.value - MIN) / (MAX - MIN)) * 0.55))

function loop() {
  const now = performance.now()
  const B = 60000 / bpm.value
  // agenda os cliques que caem nos próximos 150 ms
  while (next - now < 150) {
    const at = next
    scheduleClick(Math.max(0, (at - now) / 1000), false)
    pending.push(setTimeout(() => {
      flash.value = true
      beatCount.value++
      setTimeout(() => (flash.value = false), 110)
    }, Math.max(0, at - now)))
    if (pending.length > 32) pending = pending.slice(-16)
    next += B
  }
  angle.value = AMP * Math.cos((Math.PI * (now - start)) / B)
  raf = requestAnimationFrame(loop)
}

function play() {
  if (playing.value) return stop()
  playing.value = true
  start = performance.now() + 100
  next = start
  beatCount.value = 0
  raf = requestAnimationFrame(loop)
}

function stop() {
  cancelAnimationFrame(raf)
  pending.forEach(clearTimeout)
  pending = []
  playing.value = false
  angle.value = 0
  flash.value = false
}

function setBpm(v: number) {
  bpm.value = Math.min(MAX, Math.max(MIN, Math.round(v)))
  if (playing.value) {
    // reinicia no novo andamento, sem perder o embalo
    start = performance.now() + 60
    next = start
  }
}

defineExpose({ setBpm, play, stop })
onInterrupt(stop)
onBeforeUnmount(stop)
</script>

<template>
  <div class="metro-card">
    <div class="seg-ctrl" role="tablist">
      <button role="tab" :aria-selected="kind === 'mech'" :class="{ on: kind === 'mech' }" @click="kind = 'mech'">
        Mecânico (Maelzel)
      </button>
      <button role="tab" :aria-selected="kind === 'digital'" :class="{ on: kind === 'digital' }" @click="kind = 'digital'">
        Digital
      </button>
    </div>

    <div class="stage">
      <svg v-if="kind === 'mech'" viewBox="0 0 200 240" class="mech" role="img" aria-label="Metrônomo mecânico">
        <path d="M 72 26 H 128 L 166 228 H 34 Z" class="body" />
        <rect x="88" y="44" width="24" height="150" rx="4" class="scale" />
        <line v-for="k in 9" :key="k" x1="92" x2="108" :y1="44 + k * 15" :y2="44 + k * 15" class="tick" />
        <g :transform="`rotate(${angle} 100 200)`">
          <line x1="100" y1="200" x2="100" y2="34" class="rod" />
          <path :d="`M 90 ${weightY - 9} H 110 L 113 ${weightY + 9} H 87 Z`" class="weight" />
        </g>
        <circle cx="100" cy="200" r="6" class="pivot" />
        <rect x="34" y="214" width="132" height="14" rx="3" class="base" />
      </svg>

      <div v-else class="digital" role="img" aria-label="Metrônomo digital">
        <div class="screen">
          <span class="led" :class="{ on: flash }" />
          <span class="eq">
            <MusicFigureIcon kind="note" :value="4" :size="34" class="q" /> = <b>{{ bpm }}</b>
          </span>
          <span class="unit">BPM</span>
          <span class="dots">
            <i v-for="n in 4" :key="n" :class="{ on: playing && ((beatCount - 1) % 4) + 1 === n }" />
          </span>
        </div>
      </div>
    </div>

    <p class="readout">
      <MusicFigureIcon kind="note" :value="4" :size="24" /> = <b>{{ bpm }}</b>
      <span class="muted">({{ bpm }} batidas por minuto)</span>
    </p>

    <div class="controls">
      <button class="btn btn-ghost sq" aria-label="Diminuir" @click="setBpm(bpm - 4)"><Minus :size="18" :stroke-width="3" /></button>
      <input
        type="range"
        :min="MIN"
        :max="MAX"
        :value="bpm"
        aria-label="Velocidade em batidas por minuto"
        @input="setBpm(Number(($event.target as HTMLInputElement).value))"
      >
      <button class="btn btn-ghost sq" aria-label="Aumentar" @click="setBpm(bpm + 4)"><Plus :size="18" :stroke-width="3" /></button>
    </div>
    <button class="btn go" @click="play">
      <component :is="playing ? Square : Play" :size="18" fill="currentColor" />
      {{ playing ? 'Parar' : 'Ligar o metrônomo' }}
    </button>
  </div>
</template>

<style scoped>
.metro-card {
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
  display: grid;
  place-items: center;
  min-height: 220px;
}

.mech {
  width: 180px;
  height: auto;
  overflow: visible;
}

.body {
  fill: #8a5a3c;
  stroke: #6b4229;
  stroke-width: 3;
  stroke-linejoin: round;
}

.scale {
  fill: #f6ead9;
}

.tick {
  stroke: #8a5a3c;
  stroke-width: 1.5;
}

.rod {
  stroke: #3a4252;
  stroke-width: 3.5;
  stroke-linecap: round;
}

.weight {
  fill: var(--gold);
  stroke: var(--gold-dark);
  stroke-width: 2;
}

.pivot {
  fill: #3a4252;
}

.base {
  fill: #6b4229;
}

.digital {
  width: 100%;
  max-width: 280px;
}

.screen {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 26px 16px 18px;
  border-radius: var(--r-lg);
  background: #2c3445;
  color: #d8f3e3;
  box-shadow:
    inset 0 0 0 6px #3a4356,
    0 6px 0 #1f2633;
}

.led {
  position: absolute;
  top: 14px;
  right: 18px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  corner-shape: round;
  background: #4c5568;
  transition: background 0.05s;
}

.led.on {
  background: #ff6b6b;
  box-shadow: 0 0 12px #ff6b6b;
}

.eq {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 28px;
  font-weight: 800;
}

.eq b {
  font-size: 46px;
  font-variant-numeric: tabular-nums;
}

.eq :deep(.fig-icon) {
  color: #d8f3e3;
}

.unit {
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.2em;
  opacity: 0.7;
}

.dots {
  display: flex;
  gap: 8px;
  margin-top: 6px;
}

.dots i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  corner-shape: round;
  background: #4c5568;
}

.dots i.on {
  background: #6fe0a3;
}

.readout {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 18px;
}

.readout .muted {
  font-size: 13px;
}

.controls {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
}

.controls input {
  width: 100%;
  accent-color: var(--primary);
}

.sq {
  width: 44px;
  min-height: 44px;
  padding: 0;
}

.go {
  min-height: 46px;
}
</style>
