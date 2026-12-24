<script setup lang="ts">
// Armadura de clave: os sustenidos ou bemóis da tonalidade, logo depois da clave.
import type { Clef } from '#shared/types'
import { keySigPositions } from '~/utils/keysig'

const props = withDefaults(
  defineProps<{
    clef?: Clef
    type: 'sharp' | 'flat'
    count: number
    /** Mostra um "?" no lugar do próximo acidente */
    ask?: boolean
    /** Mostra o próximo acidente em destaque (depois da resposta) */
    reveal?: boolean
    maxWidth?: number
    /** Destaca um acidente (índice) — ex.: o último sustenido ou o penúltimo bemol */
    mark?: number | null
  }>(),
  { clef: 'treble', ask: false, reveal: false, maxWidth: 240, mark: null },
)

const { centerAt } = useGlyphMetrics()

const HALF = 6
const yOf = (p: number) => -p * HALF
const CLEF_OFFSET = { treble: 12, alto: 24, bass: 31.5 } as const
const GLYPH = { sharp: '♯', flat: '♭' } as const

const positions = computed(() => keySigPositions(props.type, props.clef))
const X0 = 58
const STEP = 13
const xAt = (i: number) => X0 + i * STEP

const shown = computed(() => props.count + (props.reveal ? 1 : 0))
const width = computed(() => Math.max(150, xAt(Math.min(7, props.count + 1)) + 22))

function glyphAt(i: number) {
  const pos = positions.value[i]!
  return centerAt(GLYPH[props.type], xAt(i), yOf(pos) - (props.type === 'flat' ? 4 : 0), 36)
}
</script>

<template>
  <svg
    class="keysig"
    :viewBox="`0 -76 ${width} 112`"
    :style="{ maxWidth: `${maxWidth}px` }"
    role="img"
    :aria-label="`Armadura com ${count} ${type === 'sharp' ? 'sustenido(s)' : 'bemol(óis)'}`"
  >
    <line v-for="l in 5" :key="l" x1="2" :x2="width - 2" :y1="yOf((l - 1) * 2)" :y2="yOf((l - 1) * 2)" class="ln" />
    <text :x="clef === 'treble' ? 8 : 10" :y="yOf(CLEF_REFERENCE_POS[clef]) + CLEF_OFFSET[clef]" class="clef music">{{ CLEF_GLYPH[clef] }}</text>

    <text
      v-for="i in Math.min(7, shown)"
      :key="`${clef}${type}${i}`"
      :x="glyphAt(i - 1).x"
      :y="glyphAt(i - 1).y"
      class="acc music"
      :class="{ fresh: reveal && i === shown, marked: mark === i - 1 }"
    >{{ GLYPH[type] }}</text>

    <g v-if="ask && !reveal && count < 7" class="ask">
      <rect :x="xAt(count) - 8" :y="yOf(positions[count]!) - 13" width="16" height="26" rx="4" />
      <text :x="xAt(count)" :y="yOf(positions[count]!) + 5">?</text>
    </g>
  </svg>
</template>

<style scoped>
.keysig {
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

.acc {
  font-size: 36px;
  fill: currentColor;
}

.acc.fresh {
  fill: var(--gold-dark);
  animation: pop-in 0.35s ease;
  transform-box: fill-box;
  transform-origin: center;
}

.acc.marked {
  fill: var(--flame-dark);
}

.ask rect {
  fill: var(--gold-soft);
  stroke: var(--gold);
  stroke-width: 1.5;
  stroke-dasharray: 3 2;
}

.ask text {
  font-size: 14px;
  font-weight: 900;
  fill: var(--gold-dark);
  text-anchor: middle;
}
</style>
