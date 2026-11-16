<script setup lang="ts">
// O mesmo Dó3 escrito nas três claves. Em "separadas" cada pauta fica lado a lado;
// em "alinhadas" cada pauta desce/sobe para a sua altura real; no "endecagrama"
// as linhas se unem num sistema de 11 linhas.
import type { Clef } from '#shared/types'

const props = withDefaults(
  defineProps<{
    mode?: 'separate' | 'aligned' | 'endecagram'
    /** Clave em destaque (as outras ficam apagadas) */
    focus?: Clef | null
    /** Clave tocando agora */
    active?: Clef | null
    maxWidth?: number
  }>(),
  { mode: 'endecagram', focus: null, active: null, maxWidth: 520 },
)

const HALF = 6
const LEFT = 30
const COL = 116
const Y = (d: number) => -(d - 28) * HALF // Dó3 (índice 28) em y = 0
const CLEF_OFFSET = { treble: 12, alto: 24, bass: 31.5 } as const

const CLEFS: { clef: Clef; bottom: number; notePos: number; name: string; lines: [number, number] }[] = [
  { clef: 'treble', bottom: 30, notePos: -2, name: 'Clave de Sol', lines: [7, 11] },
  { clef: 'alto', bottom: 24, notePos: 4, name: 'Clave de Dó', lines: [4, 8] },
  { clef: 'bass', bottom: 18, notePos: 10, name: 'Clave de Fá', lines: [1, 5] },
]

const aligned = computed(() => props.mode !== 'separate')
const endeca = computed(() => props.mode === 'endecagram')
/** Deslocamento vertical da 1ª linha de cada pauta */
const shift = (bottom: number) => (aligned.value ? Y(bottom) : Y(24))

const WIDTH = LEFT + COL * 3 + 92
const yLine = (n: number) => Y(18 + (n - 1) * 2) // linha n (1–11) do endecagrama

function ledgers(pos: number) {
  if (pos <= -2) return [-2]
  if (pos >= 10) return [10]
  return []
}

const dim = (c: Clef) => props.focus != null && props.focus !== c
</script>

<template>
  <svg
    class="endeca"
    :viewBox="`0 -96 ${WIDTH} 196`"
    :style="{ maxWidth: `${maxWidth}px` }"
    role="img"
    aria-label="Dó3 escrito nas claves de Sol, Dó e Fá"
  >
    <!-- 11 linhas do endecagrama -->
    <g class="full" :class="{ show: endeca }">
      <line v-for="n in 11" :key="n" :x1="LEFT" :x2="LEFT + COL * 3" :y1="yLine(n)" :y2="yLine(n)" class="ln" :class="{ mid: n === 6 }" />
      <text v-for="n in 11" :key="`n${n}`" :x="LEFT - 12" :y="yLine(n) + 4" class="lnum" :class="{ mid: n === 6 }">{{ n }}</text>
      <!-- chaves mostrando as 5 linhas de cada clave -->
      <g v-for="(c, k) in CLEFS" :key="`br${c.clef}`" class="brk" :class="{ dim: dim(c.clef) }">
        <path
          :d="`M ${LEFT + COL * 3 + 10 + k * 26} ${yLine(c.lines[1])} h 6 V ${yLine(c.lines[0])} h -6`"
          class="brk-path"
          :class="c.clef"
        />
        <text
          :x="LEFT + COL * 3 + 24 + k * 26"
          :y="(yLine(c.lines[0]) + yLine(c.lines[1])) / 2 + 4"
          class="brk-label"
          :class="c.clef"
        >{{ c.clef === 'treble' ? 'Sol' : c.clef === 'alto' ? 'Dó' : 'Fá' }}</text>
      </g>
    </g>

    <!-- linha do Dó3 (alinhamento) -->
    <line
      class="c-line"
      :class="{ show: aligned }"
      :x1="LEFT"
      :x2="LEFT + COL * 3"
      :y1="0"
      :y2="0"
    />

    <!-- as três pautas -->
    <g
      v-for="(c, k) in CLEFS"
      :key="c.clef"
      class="col"
      :class="{ dim: dim(c.clef), active: active === c.clef }"
      :style="{ transform: `translate(${LEFT + COL * k}px, ${shift(c.bottom)}px)` }"
    >
      <line v-for="l in 5" :key="l" x1="4" :x2="COL - 6" :y1="-(l - 1) * 2 * HALF" :y2="-(l - 1) * 2 * HALF" class="ln" />
      <text :x="c.clef === 'treble' ? 8 : 10" :y="-CLEF_REFERENCE_POS[c.clef] * HALF + CLEF_OFFSET[c.clef]" class="clef music">{{
        CLEF_GLYPH[c.clef]
      }}</text>
      <line
        v-for="l in ledgers(c.notePos)"
        :key="`lg${l}`"
        :x1="72"
        :x2="96"
        :y1="-l * HALF"
        :y2="-l * HALF"
        class="ln"
      />
      <ellipse :cx="84" :cy="-c.notePos * HALF" rx="8.2" ry="5.3" class="head" :transform="`rotate(-12 84 ${-c.notePos * HALF})`" />
    </g>

    <!-- legendas -->
    <text
      v-for="(c, k) in CLEFS"
      :key="`cap${c.clef}`"
      :x="LEFT + COL * k + 84"
      :y="aligned ? 92 : 60"
      class="cap"
      :class="{ dim: dim(c.clef) }"
    >Dó3</text>
  </svg>
</template>

<style scoped>
.endeca {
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

.full {
  opacity: 0;
  transition: opacity 0.5s 0.3s;
}

.full.show {
  opacity: 1;
}

.full .ln {
  stroke: var(--faint);
}

.full .ln.mid {
  stroke: var(--flame);
  stroke-width: 2;
}

.lnum {
  font-size: 10px;
  font-weight: 900;
  fill: var(--muted);
  text-anchor: middle;
}

.lnum.mid {
  fill: var(--flame);
}

.c-line {
  stroke: var(--flame);
  stroke-width: 2;
  stroke-dasharray: 6 4;
  opacity: 0;
  transition: opacity 0.4s 0.4s;
}

.c-line.show {
  opacity: 0.9;
}

.col {
  transition:
    transform 0.7s cubic-bezier(0.3, 1.2, 0.4, 1),
    opacity 0.2s;
}

.col.active {
  color: var(--primary);
}

.col.active .head {
  animation: pop 0.4s ease;
  transform-box: fill-box;
  transform-origin: center;
}

@keyframes pop {
  50% {
    scale: 1.4;
  }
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

.dim {
  opacity: 0.22;
}

.brk {
  transition: opacity 0.2s;
}

.brk-path {
  fill: none;
  stroke-width: 2.5;
}

.brk-label {
  font-size: 12px;
  font-weight: 900;
}

.treble.brk-path {
  stroke: var(--primary);
}

.alto.brk-path {
  stroke: var(--success);
}

.bass.brk-path {
  stroke: var(--gold-dark);
}

.treble.brk-label {
  fill: var(--primary);
}

.alto.brk-label {
  fill: var(--success);
}

.bass.brk-label {
  fill: var(--gold-dark);
}

.cap {
  font-size: 12px;
  font-weight: 900;
  fill: var(--flame-dark);
  text-anchor: middle;
  transition: y 0.6s;
}
</style>
