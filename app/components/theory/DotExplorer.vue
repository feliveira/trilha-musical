<script setup lang="ts">
// Ponto de aumento: o ponto soma metade da figura; o 2º ponto soma metade do 1º ponto.
import type { FigureValue, RhythmSpec } from '#shared/types'

const kind = ref<'note' | 'rest'>('note')
const value = ref<FigureValue>(2)
const dots = ref<0 | 1 | 2>(1)

const CHOICES: FigureValue[] = [1, 2, 4, 8]

const parts = computed(() => {
  const out: { value: FigureValue; beats: number }[] = []
  let v = value.value
  out.push({ value: v, beats: figureInfo(v).beats })
  for (let k = 0; k < dots.value; k++) {
    v = (v * 2) as FigureValue
    out.push({ value: v, beats: figureInfo(v).beats })
  }
  return out
})
const total = computed(() => parts.value.reduce((s, p) => s + p.beats, 0))

const spec = computed<RhythmSpec>(() => ({
  singleLine: true,
  items: [kind.value === 'note' ? { t: 'note', v: value.value, dot: dots.value || undefined } : { t: 'rest', v: value.value, dot: dots.value || undefined }],
}))

const FRAC: Record<string, string> = { '0.5': '½', '0.25': '¼', '0.75': '¾', '0.125': '⅛', '0.375': '⅜', '0.625': '⅝', '0.875': '⅞' }
function fmt(x: number) {
  const i = Math.floor(x)
  const f = +(x - i).toFixed(3)
  if (!f) return String(i)
  return `${i || ''}${FRAC[String(f)] ?? f}`
}

const name = computed(() => {
  const info = figureInfo(value.value)
  const base = kind.value === 'note' ? info.name : info.restName
  if (!dots.value) return base
  return `${base} ${dots.value === 1 ? 'pontuada' : 'com ponto duplo'}`
})

const COLORS = ['var(--fam-6)', 'var(--fam-4)', 'var(--fam-2)']
</script>

<template>
  <div class="dots-card">
    <div class="row">
      <div class="seg-ctrl small" role="radiogroup" aria-label="Nota ou pausa">
        <button :class="{ on: kind === 'note' }" @click="kind = 'note'">Nota</button>
        <button :class="{ on: kind === 'rest' }" @click="kind = 'rest'">Pausa</button>
      </div>
      <div class="seg-ctrl small" role="radiogroup" aria-label="Pontos">
        <button :class="{ on: dots === 0 }" @click="dots = 0">Sem ponto</button>
        <button :class="{ on: dots === 1 }" @click="dots = 1">1 ponto</button>
        <button :class="{ on: dots === 2 }" @click="dots = 2">Ponto duplo</button>
      </div>
    </div>

    <div class="figs">
      <button
        v-for="v in CHOICES"
        :key="v"
        class="fig"
        :class="{ on: value === v }"
        :aria-label="kind === 'note' ? figureInfo(v).name : figureInfo(v).restName"
        @click="value = v"
      >
        <MusicFigureIcon :kind="kind" :value="v" :size="38" />
        <span>{{ figureInfo(v).name }}</span>
      </button>
    </div>

    <p class="name">{{ name }}</p>

    <MusicRhythmStaff :key="`${kind}${value}${dots}`" :spec="spec" playable metronome :bpm="72" :max-width="190" />

    <div class="equation">
      <template v-for="(p, i) in parts" :key="i">
        <span v-if="i > 0" class="op">+</span>
        <span class="term" :style="{ '--c': COLORS[i] }">
          <MusicFigureIcon :kind="kind" :value="p.value" :size="40" />
          <small>{{ fmt(p.beats) }} {{ p.beats > 1 ? 'tempos' : 'tempo' }}</small>
        </span>
      </template>
      <span class="op">=</span>
      <span class="total"><b>{{ fmt(total) }}</b> {{ total > 1 ? 'tempos' : 'tempo' }}</span>
    </div>

    <div class="bar" aria-hidden="true">
      <span v-for="(p, i) in parts" :key="i" :style="{ flexGrow: p.beats, background: COLORS[i] }">
        {{ i === 0 ? 'figura' : i === 1 ? '1º ponto' : '2º ponto' }}
      </span>
    </div>
    <p class="muted note">Contando a semínima como 1 tempo.</p>
  </div>
</template>

<style scoped>
.dots-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.row {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  gap: 8px;
}

@media (max-width: 480px) {
  .row {
    grid-template-columns: 1fr;
  }
}

.seg-ctrl {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: 4px;
  padding: 4px;
  border-radius: var(--r-sm);
  background: var(--surface-2);
}

.seg-ctrl button {
  min-height: 38px;
  padding: 4px;
  border-radius: var(--r-xs);
  font-size: 12px;
  font-weight: 800;
  color: var(--muted);
}

.seg-ctrl button.on {
  background: var(--surface);
  color: var(--primary-dark);
  box-shadow: 0 2px 0 var(--border-strong);
}

.figs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
}

.fig {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 6px 2px;
  border: 2px solid var(--border);
  border-radius: var(--r-sm);
  background: var(--surface);
  box-shadow: 0 3px 0 var(--border);
  font-size: 11px;
  font-weight: 800;
  color: var(--muted);
}

.fig.on {
  border-color: var(--primary);
  background: var(--primary-soft);
  box-shadow: 0 3px 0 var(--primary-shadow);
  color: var(--primary-dark);
}

.name {
  text-align: center;
  font-size: 18px;
  font-weight: 900;
  color: var(--primary-dark);
}

.equation {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.term {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 4px 8px 6px;
  border-radius: var(--r-sm);
  border-bottom: 5px solid var(--c);
  background: var(--surface-2);
}

.term small {
  font-size: 12px;
  font-weight: 800;
  color: var(--muted);
}

.op {
  font-size: 22px;
  font-weight: 900;
  color: var(--faint);
}

.total {
  font-size: 15px;
  font-weight: 800;
}

.total b {
  font-size: 26px;
  color: var(--primary-dark);
}

.bar {
  display: flex;
  gap: 3px;
  height: 30px;
}

.bar span {
  display: grid;
  place-items: center;
  min-width: 0;
  overflow: hidden;
  border-radius: var(--r-xs);
  font-size: 11px;
  font-weight: 900;
  color: var(--on-primary);
  white-space: nowrap;
}

.note {
  text-align: center;
  font-size: 12px;
}
</style>
