<script setup lang="ts">
// Formação das escalas maiores com sustenidos (subindo de 5ª em 5ª) ou com bemóis (de 4ª em 4ª).
import { ChevronLeft, ChevronRight, Play, Square } from 'lucide-vue-next'
import { FLAT, FLAT_KEYS, FLAT_ORDER, SHARP, SHARP_KEYS, SHARP_ORDER, majorScale, pitchLabel, pitchMidi, scaleOctave, scaleSpec } from '~/utils/scales'

const props = defineProps<{ mode: 'sharp' | 'flat' }>()
const { playMidi, onInterrupt } = useAudio()

const sharp = computed(() => props.mode === 'sharp')
const keys = computed(() => (sharp.value ? SHARP_KEYS : FLAT_KEYS))
const order = computed(() => (sharp.value ? SHARP_ORDER : FLAT_ORDER))
const idx = ref(0)
const cur = computed(() => keys.value[idx.value]!)
const prev = computed(() => (idx.value > 0 ? keys.value[idx.value - 1]! : null))
const accs = computed(() => order.value.slice(0, idx.value))
const fresh = computed(() => (idx.value > 0 ? order.value[idx.value - 1]! : null))

const scale = computed(() => majorScale(cur.value, scaleOctave(cur.value)))
const isFresh = (p: { step: number; acc: number }) => !!fresh.value && p.step === fresh.value.step && p.acc === fresh.value.acc
const spec = computed(() => scaleSpec(cur.value, { degrees: true, steps: true, highlight: (p) => isFresh(p) }))

const midis = computed(() => scale.value.map(pitchMidi))
const WHITE = [0, 2, 4, 5, 7, 9, 11]
const isWhite = (m: number) => WHITE.includes(((m % 12) + 12) % 12)
const from = computed(() => {
  let m = midis.value[0]!
  while (!isWhite(m)) m--
  return m
})
const to = computed(() => {
  let m = midis.value[7]!
  while (!isWhite(m)) m++
  return m
})
const marks = computed(() => Object.fromEntries(scale.value.map((p) => [pitchMidi(p), pitchLabel(p)])))
const freshMidi = computed(() => scale.value.filter(isFresh).map(pitchMidi))

// ---------- explicação ----------
const keyLabel = (k: { step: number; acc: number }) => pitchLabel(k)
const steps = computed(() => {
  if (!prev.value) {
    return [
      '**Dó Maior** é a escala modelo: **nenhum acidente**.',
      'Os semitons naturais (**Mi–Fá** e **Si–Dó**) já caem no lugar certo: entre o III e o IV grau e entre o VII e o I.',
      sharp.value ? 'Avance para formar a primeira escala com sustenido.' : 'Avance para formar a primeira escala com bemol.',
    ]
  }
  const p = keyLabel(prev.value)
  const c = keyLabel(cur.value)
  const n = pitchLabel(fresh.value!)
  return sharp.value
    ? [
        `Na escala de **${p} Maior**, a **5ª nota** (V grau, dominante) é **${c}**.`,
        `**${c}** vira a tônica da nova escala: **${c} Maior**.`,
        `Para manter o padrão **T T st T T T st**, o **VII grau** precisa subir meio tom: entra o **${n}**.`,
      ]
    : [
        `Na escala de **${p} Maior**, a **4ª nota** (IV grau, subdominante) é **${c}**.`,
        `**${c}** vira a tônica da nova escala: **${c} Maior**.`,
        `Para manter o padrão **T T st T T T st**, o **IV grau** precisa descer meio tom: entra o **${n}**.`,
      ]
})

// ---------- ciclo ----------
const R = 92
const C = 120
function nodePos(i: number) {
  // sustenidos no sentido horário a partir do topo; bemóis no anti-horário
  const slot = sharp.value ? i : (12 - i) % 12
  const a = (slot / 12) * Math.PI * 2 - Math.PI / 2
  return { x: C + R * Math.cos(a), y: C + R * Math.sin(a) }
}

// ---------- som ----------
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
  midis.value.forEach((m, i) =>
    timers.push(
      setTimeout(() => {
        active.value = i
        playMidi(m, 0.45)
      }, i * 420),
    ),
  )
  timers.push(setTimeout(stop, midis.value.length * 420 + 300))
}
function go(i: number) {
  stop()
  idx.value = Math.max(0, Math.min(7, i))
}
onInterrupt(stop)
onBeforeUnmount(stop)
</script>

<template>
  <div class="kc-card">
    <div class="chain">
      <button v-for="(k, i) in keys" :key="i" class="link" :class="{ on: idx === i, done: i < idx }" @click="go(i)">
        <b>{{ keyLabel(k) }}</b>
        <small>{{ i }}{{ sharp ? SHARP : FLAT }}</small>
      </button>
    </div>

    <div class="top">
      <svg viewBox="0 0 240 240" class="circle" role="img" :aria-label="`Ciclo das ${sharp ? 'quintas' : 'quartas'}`">
        <circle :cx="C" :cy="C" :r="R" class="ring" />
        <g v-for="(k, i) in keys" :key="i">
          <line
            v-if="i > 0 && i <= idx"
            :x1="nodePos(i - 1).x"
            :y1="nodePos(i - 1).y"
            :x2="nodePos(i).x"
            :y2="nodePos(i).y"
            class="path"
          />
        </g>
        <g v-for="(k, i) in keys" :key="`n${i}`" class="node" :class="{ on: idx === i, done: i < idx }" @click="go(i)">
          <circle :cx="nodePos(i).x" :cy="nodePos(i).y" r="17" />
          <text :x="nodePos(i).x" :y="nodePos(i).y + 4.5">{{ keyLabel(k) }}</text>
        </g>
        <text :x="C" :y="C - 6" class="center-t">{{ sharp ? '+1 sustenido' : '+1 bemol' }}</text>
        <text :x="C" :y="C + 12" class="center-s">{{ sharp ? 'a cada 5ª acima' : 'a cada 4ª acima' }}</text>
      </svg>

      <div class="title">
        <p class="key">{{ keyLabel(cur) }} Maior</p>
        <p class="count">{{ idx === 0 ? 'nenhum acidente' : `${idx} ${sharp ? (idx > 1 ? 'sustenidos' : 'sustenido') : idx > 1 ? 'bemóis' : 'bemol'}` }}</p>
        <div class="accs">
          <span v-for="(a, i) in accs" :key="i" class="acc" :class="{ fresh: i === accs.length - 1 }">{{ pitchLabel(a) }}</span>
        </div>
      </div>
    </div>

    <ol :key="idx" class="steps">
      <li v-for="(s, i) in steps" :key="i"><span class="n">{{ i + 1 }}</span><p><RichText :text="s" /></p></li>
    </ol>

    <div class="scroll">
      <MusicNoteStaff :spec="spec" :active="active" :max-width="520" class="wide" />
    </div>
    <MusicPianoKeys :key="`${from}-${to}`" :from="from" :to="to" :marks="marks" :hl="midis" :alt="freshMidi" :active="active === null ? null : midis[active]" :names="false" />

    <div class="controls">
      <button class="btn btn-ghost sq" :disabled="idx === 0" aria-label="Escala anterior" @click="go(idx - 1)"><ChevronLeft :size="22" :stroke-width="3" /></button>
      <button class="btn btn-ghost listen" @click="play">
        <component :is="playing ? Square : Play" :size="16" fill="currentColor" /> {{ playing ? 'Parar' : 'Ouvir' }}
      </button>
      <button class="btn next" :disabled="idx === 7" @click="go(idx + 1)">
        Próxima escala <ChevronRight :size="20" :stroke-width="3" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.kc-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.chain {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 3px;
}

.link {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 5px 0;
  border-radius: var(--r-xs);
  border: 2px solid var(--border);
  background: var(--surface);
  line-height: 1.15;
}

.link b {
  font-size: 12px;
}

.link small {
  font-size: 10px;
  font-weight: 800;
  color: var(--muted);
}

.link.done {
  background: var(--primary-soft);
  border-color: var(--primary-fill);
}

.link.on {
  background: var(--primary-fill);
  border-color: var(--primary);
  color: var(--on-primary);
}

.top {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: center;
  gap: 12px;
}

.circle {
  width: 100%;
  max-width: 220px;
  height: auto;
  overflow: visible;
}

.ring {
  fill: none;
  stroke: var(--border);
  stroke-width: 2;
  stroke-dasharray: 4 5;
}

.path {
  stroke: var(--primary);
  stroke-width: 3;
  stroke-linecap: round;
}

.node {
  cursor: pointer;
}

.node circle {
  fill: var(--surface);
  stroke: var(--border-strong);
  stroke-width: 2;
}

.node text {
  font-size: 11px;
  font-weight: 900;
  text-anchor: middle;
  fill: var(--muted);
}

.node.done circle {
  fill: var(--primary-soft);
  stroke: var(--primary-fill);
}

.node.on circle {
  fill: var(--primary);
  stroke: var(--primary-dark);
}

.node.on text {
  fill: #fff;
}

.center-t {
  font-size: 13px;
  font-weight: 900;
  text-anchor: middle;
  fill: var(--primary-dark);
}

.center-s {
  font-size: 10px;
  font-weight: 800;
  text-anchor: middle;
  fill: var(--muted);
}

.title {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.key {
  font-size: 22px;
  font-weight: 900;
  color: var(--primary-dark);
  line-height: 1.1;
}

.count {
  font-size: 13px;
  font-weight: 800;
  color: var(--muted);
}

.accs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 4px;
}

.acc {
  padding: 3px 7px;
  border-radius: var(--r-xs);
  background: var(--surface-2);
  font-size: 12px;
  font-weight: 900;
}

.acc.fresh {
  background: var(--gold-fill);
  color: var(--on-gold);
  animation: pop-in 0.35s ease;
}

.steps {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 6px;
  animation: pop-in 0.3s ease;
}

.steps li {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  font-size: 15px;
  line-height: 1.45;
}

.steps .n {
  flex: none;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: var(--r-xs);
  background: var(--primary-fill);
  color: var(--on-primary);
  font-weight: 900;
  font-size: 13px;
}

.scroll {
  overflow-x: auto;
}

.wide {
  min-width: 340px;
}

.controls {
  display: grid;
  grid-template-columns: auto auto minmax(0, 1fr);
  gap: 8px;
}

.sq {
  width: 46px;
  min-height: 46px;
  padding: 0;
}

.listen,
.next {
  min-height: 46px;
  font-size: 13px;
}
</style>
