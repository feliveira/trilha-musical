<script setup lang="ts">
// Tom e semitom: a "escada" das notas naturais e o teclado.
const NAMES = ['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si', 'Dó']
const MIDI = [60, 62, 64, 65, 67, 69, 71, 72]
const sel = ref<number | null>(2) // par selecionado (índice da 1ª nota)
const { playMidi } = useAudio()

const isSemi = (i: number) => MIDI[i + 1]! - MIDI[i]! === 1

// escada: cada degrau sobe 2 unidades no tom e 1 no semitom
const STEP_W = 44
const UNIT = 10
const H = 12 * UNIT + 46
const stepTop = (i: number) => H - 22 - (MIDI[i]! - 60) * UNIT - 14

function pick(i: number) {
  sel.value = i
  playMidi(MIDI[i]!, 0.45)
  setTimeout(() => playMidi(MIDI[i + 1]!, 0.6), 420)
}

const info = computed(() => {
  if (sel.value === null) return null
  const i = sel.value
  const a = NAMES[i]!
  const b = NAMES[i + 1]!
  if (isSemi(i)) return { title: `${a} – ${b}: 1 semitom`, text: `Não há tecla entre ${a} e ${b}: é o menor intervalo possível.` }
  return {
    title: `${a} – ${b}: 1 tom`,
    text: `Entre ${a} e ${b} existe uma tecla preta: são 2 semitons (${a} → tecla preta → ${b}).`,
  }
})

const hl = computed(() => (sel.value === null ? [] : [MIDI[sel.value]!, MIDI[sel.value + 1]!]))
const alt = computed(() => (sel.value !== null && !isSemi(sel.value) ? [MIDI[sel.value]! + 1] : []))
const arcs = computed(() => MIDI.slice(0, 7).map((m, i) => ({ a: m, b: MIDI[i + 1]!, text: isSemi(i) ? 'st' : 'T', st: isSemi(i) })))
</script>

<template>
  <div class="ts-card">
    <svg :viewBox="`0 0 ${STEP_W * 8 + 8} ${H}`" class="stairs" role="img" aria-label="Escada de tons e semitons">
      <g v-for="(n, i) in NAMES" :key="i">
        <rect
          :x="4 + i * STEP_W"
          :y="stepTop(i) + 14"
          :width="STEP_W - 3"
          :height="H - stepTop(i) - 14"
          rx="5"
          class="stp"
          :class="{ sel: sel !== null && (i === sel || i === sel + 1) }"
        />
        <text :x="4 + i * STEP_W + STEP_W / 2" :y="stepTop(i) + 32" class="nm">{{ n }}</text>
      </g>
      <g v-for="i in 7" :key="`l${i}`">
        <text
          :x="4 + i * STEP_W"
          :y="stepTop(i) + 8"
          class="lb"
          :class="{ st: isSemi(i - 1) }"
        >{{ isSemi(i - 1) ? 'semitom' : 'tom' }}</text>
      </g>
    </svg>

    <div class="pairs">
      <button v-for="i in 7" :key="i" class="pair" :class="{ on: sel === i - 1, st: isSemi(i - 1) }" @click="pick(i - 1)">
        {{ NAMES[i - 1] }}–{{ NAMES[i] }}
      </button>
    </div>

    <MusicPianoKeys :from="60" :to="72" :hl="hl" :alt="alt" :arcs="arcs" />

    <div v-if="info" class="info">
      <p class="t">{{ info.title }}</p>
      <p class="muted">{{ info.text }}</p>
    </div>
  </div>
</template>

<style scoped>
.ts-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.stairs {
  width: 100%;
  max-width: 420px;
  height: auto;
  margin: 0 auto;
  display: block;
  overflow: visible;
}

.stp {
  fill: var(--primary-soft);
  stroke: var(--primary-shadow);
  stroke-width: 1.5;
  transition: fill 0.15s;
}

.stp.sel {
  fill: var(--primary-fill);
  stroke: var(--primary);
}

.nm {
  font-size: 13px;
  font-weight: 900;
  fill: var(--primary-dark);
  text-anchor: middle;
}

.lb {
  font-size: 9px;
  font-weight: 800;
  fill: var(--muted);
  text-anchor: middle;
}

.lb.st {
  fill: var(--flame-dark);
}

.pairs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
}

.pair {
  min-height: 40px;
  border: 2px solid var(--border);
  border-radius: var(--r-sm);
  background: var(--surface);
  font-size: 13px;
  font-weight: 800;
  color: var(--muted);
}

.pair.st {
  border-style: dashed;
  border-color: var(--flame-fill);
}

.pair.on {
  border-style: solid;
  border-color: var(--primary);
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.info {
  text-align: center;
  font-size: 14px;
}

.info .t {
  font-size: 17px;
  font-weight: 900;
}
</style>
