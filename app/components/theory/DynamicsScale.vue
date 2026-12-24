<script setup lang="ts">
// Os oito graus de dinâmica, do mais fraco ao mais forte. Toque em cada um para ouvir.
import { Play, Square } from 'lucide-vue-next'
import { DYNAMICS, DYN_VOL } from '~/utils/keysig'

const { scheduleNote, onInterrupt } = useAudio()
const INFO: Record<string, [string, string]> = {
  ppp: ['molto pianissimo', 'extremamente suave'],
  pp: ['pianissimo', 'muito suave'],
  p: ['piano', 'suave'],
  mp: ['mezzo piano', 'meio suave'],
  mf: ['mezzo forte', 'meio forte'],
  f: ['forte', 'forte'],
  ff: ['fortissimo', 'muito forte'],
  fff: ['molto fortissimo', 'extremamente forte'],
}
const sel = ref(2)
const playing = ref(false)
let timers: ReturnType<typeof setTimeout>[] = []

function stop() {
  timers.forEach(clearTimeout)
  timers = []
  playing.value = false
}
function hit(i: number) {
  sel.value = i
  const v = DYN_VOL[DYNAMICS[i]!]
  for (const m of [60, 64, 67]) scheduleNote(m, 0, 0.9, v * 0.6)
}
function one(i: number) {
  stop()
  hit(i)
}
function all() {
  if (playing.value) return stop()
  playing.value = true
  DYNAMICS.forEach((_, i) => timers.push(setTimeout(() => hit(i), i * 800)))
  timers.push(setTimeout(stop, 8 * 800))
}
onInterrupt(stop)
onBeforeUnmount(stop)
</script>

<template>
  <div class="tcard">
    <div class="bars">
      <button v-for="(d, i) in DYNAMICS" :key="d" :class="{ on: sel === i }" :aria-label="`${INFO[d]![0]}: ${INFO[d]![1]}`" @click="one(i)">
        <span class="col"><span class="fill" :style="{ height: `${12 + i * 12.5}%` }" /></span>
        <span class="d">{{ d }}</span>
      </button>
    </div>
    <div class="ends"><span>mais fraco</span><span>mais forte</span></div>
    <p class="info">
      <span class="d big">{{ DYNAMICS[sel] }}</span>
      <span><strong>{{ INFO[DYNAMICS[sel]!]![0] }}</strong><br>{{ INFO[DYNAMICS[sel]!]![1] }}</span>
    </p>
    <button class="btn btn-ghost tgo" @click="all">
      <component :is="playing ? Square : Play" :size="16" fill="currentColor" /> {{ playing ? 'Parar' : 'Ouvir do mais fraco ao mais forte' }}
    </button>
  </div>
</template>

<style scoped>
.bars {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 5px;
}

.bars button {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 4px 0;
  border-radius: var(--r-xs);
}

.col {
  position: relative;
  width: 100%;
  height: 110px;
  border-radius: var(--r-xs);
  background: var(--surface-2);
  overflow: hidden;
}

.fill {
  position: absolute;
  inset: auto 0 0 0;
  border-radius: var(--r-xs);
  background: var(--fam-3);
  transition: background 0.12s;
}

.bars .on .fill {
  background: var(--primary);
}

.d {
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 17px;
  font-weight: 700;
  font-style: italic;
}

.bars .on .d,
.d.big {
  color: var(--primary-dark);
}

.d.big {
  font-size: 40px;
  min-width: 74px;
  text-align: center;
}

.ends {
  display: flex;
  justify-content: space-between;
  margin-top: -8px;
  font-size: 12px;
  font-weight: 800;
  color: var(--muted);
}

.info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  font-size: 16px;
  line-height: 1.35;
}
</style>
