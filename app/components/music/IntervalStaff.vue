<script setup lang="ts">
// Intervalo na clave de sol: melódico (notas uma depois da outra) ou harmônico (juntas).
// Com "ladder", mostra a contagem das notas do primeiro som (inclusive) ao segundo (inclusive).
const props = withDefaults(
  defineProps<{
    low: number
    high: number
    harmonic?: boolean
    ladder?: boolean
    /** Nota da contagem em destaque (0 = primeira) */
    active?: number | null
    maxWidth?: number
  }>(),
  { harmonic: false, ladder: false, active: null, maxWidth: 440 },
)

const HALF = 6
const yOf = (p: number) => -p * HALF
const STEP = 28
const START = 66

const steps = computed(() => Array.from({ length: props.high - props.low + 1 }, (_, i) => props.low + i))

const chordX = START + 22
const ladderX = computed(() => (props.harmonic ? START + 74 : START + 18))

const melodicXs = computed(() => {
  if (props.ladder) return [ladderX.value, ladderX.value + (steps.value.length - 1) * STEP]
  return [START + 26, START + 80]
})

const width = computed(() => {
  if (props.ladder) return ladderX.value + (steps.value.length - 1) * STEP + 26
  return props.harmonic ? chordX + 44 : melodicXs.value[1]! + 30
})

const top = computed(() => Math.min(yOf(8) - 22, yOf(props.high) - 14))
const bottomStaff = computed(() => Math.max(yOf(0) + 26, yOf(props.low) + 12))
const numY = computed(() => bottomStaff.value + 8)
const nameY = computed(() => numY.value + 16)
const bottom = computed(() => (props.ladder ? nameY.value + 6 : bottomStaff.value))

function ledgers(pos: number) {
  const out: number[] = []
  for (let l = -2; l >= pos; l -= 2) out.push(l)
  for (let l = 10; l <= pos; l += 2) out.push(l)
  return out
}

const name = (pos: number) => noteNameOf(diatonicAt('treble', pos))
const second = computed(() => props.high - props.low === 1)
</script>

<template>
  <svg
    class="ivl"
    :viewBox="`0 ${top} ${width} ${bottom - top}`"
    :style="{ maxWidth: `${Math.min(maxWidth, width * 1.5)}px` }"
    role="img"
    :aria-label="`Intervalo de ${name(low)} a ${name(high)}`"
  >
    <line v-for="l in 5" :key="l" x1="2" :x2="width - 2" :y1="yOf((l - 1) * 2)" :y2="yOf((l - 1) * 2)" class="ln" />
    <text x="8" :y="yOf(2) + 12" class="clef music">{{ CLEF_GLYPH.treble }}</text>

    <!-- intervalo harmônico: as duas notas juntas -->
    <g v-if="harmonic" class="real">
      <template v-for="(p, k) in [low, high]" :key="`h${k}`">
        <line
          v-for="l in ledgers(p)"
          :key="`hl${k}${l}`"
          :x1="chordX - 13"
          :x2="chordX + 13 + (second ? 15 : 0)"
          :y1="yOf(l)"
          :y2="yOf(l)"
          class="ln"
        />
        <ellipse
          :cx="chordX + (k === 1 && second ? 15 : 0)"
          :cy="yOf(p)"
          rx="8.2"
          ry="5.3"
          class="head"
          :transform="`rotate(-12 ${chordX + (k === 1 && second ? 15 : 0)} ${yOf(p)})`"
        />
      </template>
    </g>

    <!-- contagem (ou intervalo melódico) -->
    <g v-if="ladder">
      <g v-for="(p, i) in steps" :key="`s${i}`" :class="['st', { ghost: harmonic || (i > 0 && i < steps.length - 1), on: active === i }]">
        <line v-for="l in ledgers(p)" :key="`sl${l}`" :x1="ladderX + i * STEP - 12" :x2="ladderX + i * STEP + 12" :y1="yOf(l)" :y2="yOf(l)" class="ln" />
        <ellipse
          :cx="ladderX + i * STEP"
          :cy="yOf(p)"
          rx="8.2"
          ry="5.3"
          class="head"
          :transform="`rotate(-12 ${ladderX + i * STEP} ${yOf(p)})`"
        />
        <text :x="ladderX + i * STEP" :y="numY" class="num">{{ i + 1 }}</text>
        <text :x="ladderX + i * STEP" :y="nameY" class="nm">{{ name(p) }}</text>
      </g>
    </g>
    <g v-else-if="!harmonic" class="real">
      <template v-for="(p, k) in [low, high]" :key="`m${k}`">
        <line
          v-for="l in ledgers(p)"
          :key="`ml${k}${l}`"
          :x1="melodicXs[k]! - 12"
          :x2="melodicXs[k]! + 12"
          :y1="yOf(l)"
          :y2="yOf(l)"
          class="ln"
        />
        <ellipse :cx="melodicXs[k]" :cy="yOf(p)" rx="8.2" ry="5.3" class="head" :transform="`rotate(-12 ${melodicXs[k]} ${yOf(p)})`" />
      </template>
    </g>
  </svg>
</template>

<style scoped>
.ivl {
  width: 100%;
  height: auto;
  display: block;
  margin: 0 auto;
  overflow: visible;
  color: var(--text);
}

.ln {
  stroke: currentColor;
  stroke-width: 1.2;
}

.clef {
  font-size: 48px;
  fill: currentColor;
}

.head {
  fill: none;
  stroke: currentColor;
  stroke-width: 3.2;
}

.st {
  transition: opacity 0.15s;
}

.st.ghost .head {
  stroke: var(--faint);
}

.st.on .head {
  stroke: var(--primary);
}

.num {
  font-size: 12px;
  font-weight: 900;
  fill: var(--primary);
  text-anchor: middle;
}

.nm {
  font-size: 10px;
  font-weight: 800;
  fill: var(--muted);
  text-anchor: middle;
}

.st.on .num,
.st.on .nm {
  fill: var(--primary-dark);
}
</style>
