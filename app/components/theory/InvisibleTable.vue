<script setup lang="ts">
// Mesa invisível: em cada tempo a mão "bate" numa superfície rígida imaginária e volta.
import { Play, Square } from 'lucide-vue-next'

const { scheduleClick, onInterrupt } = useAudio()
const BPM = 66
const BEATS = 8
const playing = ref(false)
const hits = ref(0)
let timers: ReturnType<typeof setTimeout>[] = []

function stop() {
  timers.forEach(clearTimeout)
  timers = []
  playing.value = false
}

function play() {
  if (playing.value) return stop()
  const B = 60 / BPM
  playing.value = true
  for (let k = 0; k < BEATS; k++) {
    scheduleClick(0.15 + k * B, k % 4 === 0)
    timers.push(setTimeout(() => hits.value++, (0.15 + k * B) * 1000))
  }
  timers.push(setTimeout(stop, (0.15 + BEATS * B) * 1000))
}

onInterrupt(stop)
onBeforeUnmount(stop)
</script>

<template>
  <div class="table-card">
    <svg viewBox="0 0 320 170" class="tbl" role="img" aria-label="A mão batendo na mesa invisível">
      <!-- mesa -->
      <rect x="30" y="122" width="260" height="14" rx="4" class="desk" />
      <text x="160" y="160" class="desk-label">mesa invisível</text>
      <!-- impacto -->
      <ellipse :key="`r${hits}`" cx="160" cy="122" rx="30" ry="6" class="ripple" :class="{ go: hits > 0 }" />
      <!-- mão -->
      <g class="hand" :class="{ bounce: playing }" :style="{ animationDuration: `${60 / BPM}s` }">
        <rect x="128" y="96" width="64" height="24" rx="12" class="palm" />
        <rect x="186" y="100" width="44" height="12" rx="6" class="palm" />
        <rect x="70" y="102" width="62" height="14" rx="7" class="arm" />
      </g>
    </svg>
    <p class="caption">A mão desce e <strong>bate</strong> na mesa a cada tempo, como numa superfície rígida, e logo volta.</p>
    <button class="btn btn-ghost go" @click="play">
      <component :is="playing ? Square : Play" :size="18" fill="currentColor" />
      {{ playing ? 'Parar' : 'Ver o movimento' }}
    </button>
  </div>
</template>

<style scoped>
.table-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.tbl {
  width: 100%;
  max-width: 360px;
  height: auto;
  margin: 0 auto;
  display: block;
  overflow: visible;
}

.desk {
  fill: var(--primary-soft);
  stroke: var(--primary);
  stroke-width: 2;
  stroke-dasharray: 8 6;
}

.desk-label {
  font-size: 13px;
  font-weight: 800;
  fill: var(--primary);
  text-anchor: middle;
}

.palm {
  fill: var(--flame-fill);
  stroke: var(--flame-dark);
  stroke-width: 2;
}

.arm {
  fill: var(--surface-2);
  stroke: var(--border-strong);
  stroke-width: 2;
}

.hand {
  transform: translateY(-50px);
}

.hand.bounce {
  animation: bounce linear infinite;
  animation-delay: 0.15s;
}

/* começa na mesa (batida), sobe rápido, desacelera no alto e desce acelerando */
@keyframes bounce {
  0% {
    transform: translateY(0);
    animation-timing-function: cubic-bezier(0.2, 0.7, 0.4, 1);
  }
  50% {
    transform: translateY(-62px);
    animation-timing-function: cubic-bezier(0.6, 0, 0.8, 0.3);
  }
  100% {
    transform: translateY(0);
  }
}

.ripple {
  fill: none;
  stroke: var(--primary);
  stroke-width: 3;
  opacity: 0;
}

.ripple.go {
  animation: ripple 0.45s ease-out;
  transform-box: fill-box;
  transform-origin: center;
}

@keyframes ripple {
  0% {
    opacity: 0.8;
    scale: 0.5;
  }
  100% {
    opacity: 0;
    scale: 1.6;
  }
}

.caption {
  text-align: center;
  font-size: 15px;
}

.go {
  align-self: center;
  min-height: 44px;
  font-size: 14px;
}
</style>
