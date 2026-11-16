<script setup lang="ts">
// Marcação de velocidade dos hinos (ex.: ♩ = 60 – 80): recomenda-se a média entre o mínimo e o máximo.
import { Play } from 'lucide-vue-next'

const props = defineProps<{ min: number; max: number }>()
const { scheduleClick, onInterrupt } = useAudio()
const avg = computed(() => Math.round((props.min + props.max) / 2))
const playingAt = ref<number | null>(null)
const beat = ref(-1)
let timers: ReturnType<typeof setTimeout>[] = []

function listen(v: number) {
  timers.forEach(clearTimeout)
  timers = []
  playingAt.value = v
  const B = 60 / v
  for (let k = 0; k < 8; k++) {
    scheduleClick(0.1 + k * B, k % 4 === 0)
    timers.push(setTimeout(() => (beat.value = k % 4), (0.1 + k * B) * 1000))
  }
  timers.push(
    setTimeout(() => {
      playingAt.value = null
      beat.value = -1
    }, (0.1 + 8 * B) * 1000),
  )
}

onInterrupt(() => {
  timers.forEach(clearTimeout)
  timers = []
  playingAt.value = null
  beat.value = -1
})
onBeforeUnmount(() => timers.forEach(clearTimeout))

const marks = computed(() => [
  { v: props.min, label: 'mínimo', rec: false },
  { v: avg.value, label: 'média', rec: true },
  { v: props.max, label: 'máximo', rec: false },
])
</script>

<template>
  <div class="range-card">
    <div class="mark">
      <span class="paren">(</span>
      <MusicFigureIcon kind="note" :value="4" :size="34" />
      <span>= {{ min }} – {{ max }}</span>
      <span class="paren">)</span>
    </div>

    <div class="track" aria-hidden="true">
      <span class="fill" />
      <span v-for="(m, i) in marks" :key="m.v" class="pin" :class="{ rec: m.rec }" :style="{ left: `${i * 50}%` }">
        <i />
        <b>{{ m.v }}</b>
      </span>
    </div>

    <div class="btns">
      <button
        v-for="m in marks"
        :key="m.v"
        class="btn tbtn"
        :class="m.rec ? '' : 'btn-ghost'"
        @click="listen(m.v)"
      >
        <Play :size="14" fill="currentColor" />
        <span class="lbl">{{ m.label }}</span>
        <span class="v">{{ m.v }}</span>
      </button>
    </div>

    <div class="pulse" aria-hidden="true">
      <span v-for="n in 4" :key="n" :class="{ on: playingAt !== null && beat === n - 1 }" />
    </div>
  </div>
</template>

<style scoped>
.range-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.mark {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 24px;
  font-weight: 900;
}

.paren {
  color: var(--faint);
}

.track {
  position: relative;
  height: 36px;
  margin: 0 28px;
}

.fill {
  position: absolute;
  left: 0;
  right: 0;
  top: 8px;
  height: 10px;
  border-radius: 5px;
  background: var(--primary-fill);
}

.pin {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.pin i {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  corner-shape: round;
  background: var(--surface);
  border: 4px solid var(--primary-shadow);
}

.pin.rec i {
  border-color: var(--success);
  background: var(--success-fill);
}

.pin b {
  font-size: 12px;
  color: var(--muted);
}

.btns {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  margin-top: 12px;
}

.tbtn {
  flex-direction: column;
  gap: 0;
  min-height: 62px;
  padding: 6px 4px;
  font-size: 11px;
}

.tbtn:not(.btn-ghost) {
  --c: var(--success-fill);
  --c-dark: var(--success-shadow);
  --c-text: var(--on-success);
}

.tbtn .v {
  font-size: 18px;
  font-weight: 900;
}

.pulse {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.pulse span {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  corner-shape: round;
  background: var(--locked);
  transition: background 0.08s;
}

.pulse span.on {
  background: var(--primary);
}
</style>
