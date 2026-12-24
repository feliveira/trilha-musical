<script setup lang="ts">
// Notas na clave de sol com sustenidos e bemóis: escalas, semitons e uníssonos.
import type { NoteStaffSpec, StaffNote } from '#shared/types'
import { ACC_GLYPH } from '~/utils/keysig'

const props = withDefaults(
  defineProps<{
    spec: NoteStaffSpec
    /** Evento tocando/selecionado agora */
    active?: number | null
    maxWidth?: number
    /** Permite tocar em cada nota */
    clickable?: boolean
  }>(),
  { active: null, maxWidth: 560, clickable: false },
)
const emit = defineEmits<{ select: [index: number] }>()

const { centerAt } = useGlyphMetrics()

const HALF = 6
const yOf = (p: number) => -p * HALF
const START = 62
const hasAcc = computed(() => props.spec.events.some((e) => e.notes.some((n) => n.acc)))
const SPACING = computed(() => (hasAcc.value ? 48 : 34))
const xOf = (i: number) => START + (hasAcc.value ? 22 : 4) + i * SPACING.value + SPACING.value / 2
const width = computed(() => xOf(props.spec.events.length - 1) + SPACING.value / 2 + 6)

const GLYPH = ACC_GLYPH

const allPos = computed(() => props.spec.events.flatMap((e) => e.notes.map((n) => n.pos)))
const hasLabels = computed(() => props.spec.events.some((e) => e.label))
const hasSubs = computed(() => props.spec.events.some((e) => e.sub))
const hasStems = computed(() => props.spec.events.some((e) => e.v && e.v > 1))

const top = computed(() => {
  let t = Math.min(yOf(8) - 22, ...allPos.value.map((p) => yOf(p) - (hasStems.value ? 44 : 12)))
  if (props.spec.steps?.length) t -= 22
  return t
})
const staffBottom = computed(() => Math.max(yOf(0) + 26, ...allPos.value.map((p) => yOf(p) + (hasStems.value ? 44 : 12))))
const labelY = computed(() => staffBottom.value + 10)
const subY = computed(() => labelY.value + (hasLabels.value ? 16 : 6))
const bottom = computed(() => subY.value + (hasSubs.value ? 6 : hasLabels.value ? -8 : -14))
const stepY = computed(() => top.value + 12)

function ledgers(pos: number) {
  const out: number[] = []
  for (let l = -2; l >= pos; l -= 2) out.push(l)
  for (let l = 10; l <= pos; l += 2) out.push(l)
  return out
}

/** Cabeças vizinhas (2ª) ficam lado a lado */
function headX(i: number, notes: StaffNote[], k: number) {
  const x = xOf(i)
  const sorted = [...notes].sort((a, b) => a.pos - b.pos)
  const idx = sorted.indexOf(notes[k]!)
  if (idx > 0 && sorted[idx]!.pos - sorted[idx - 1]!.pos === 1) return x + 14
  return x
}

function accPos(n: StaffNote, x: number, k = 0, notes: StaffNote[] = []) {
  const g = GLYPH[n.acc!]
  // acidentes de notas da mesma coluna vão se afastando para a esquerda
  const before = notes.slice(0, k).filter((o) => o.acc).length
  // o bemol tem a "barriga" embaixo: o centro visual fica um pouco acima do centro da tinta
  return centerAt(g, x - 17 - before * 13, yOf(n.pos) - (n.acc === 'flat' || n.acc === 'dflat' ? 4 : 0), 36)
}

function stemsOf(e: { stems?: string }, n: StaffNote) {
  const d = n.stem ?? e.stems ?? 'up'
  return { up: d === 'up' || d === 'both', down: d === 'down' || d === 'both' }
}
</script>

<template>
  <svg
    class="nstaff"
    :viewBox="`0 ${top} ${width} ${bottom - top}`"
    :style="{ maxWidth: `${Math.min(maxWidth, width * 1.5)}px` }"
    role="img"
    aria-label="Notas na pauta"
  >
    <line v-for="l in 5" :key="l" x1="2" :x2="width - 2" :y1="yOf((l - 1) * 2)" :y2="yOf((l - 1) * 2)" class="ln" />
    <text x="8" :y="yOf(2) + 12" class="clef music">{{ CLEF_GLYPH.treble }}</text>

    <!-- tom / semitom entre notas vizinhas -->
    <g v-for="s in spec.steps ?? []" :key="`s${s.from}`" class="step" :class="{ st: s.text === 'st' }">
      <path
        :d="`M ${xOf(s.from) + 4} ${stepY + 8} Q ${(xOf(s.from) + xOf(s.from + 1)) / 2} ${stepY - 4} ${xOf(s.from + 1) - 4} ${stepY + 8}`"
        class="step-arc"
      />
      <text :x="(xOf(s.from) + xOf(s.from + 1)) / 2" :y="stepY - 4" class="step-t">{{ s.text }}</text>
    </g>

    <g
      v-for="(e, i) in spec.events"
      :key="i"
      class="ev"
      :class="{ on: active === i, clickable }"
      @click="clickable && emit('select', i)"
    >
      <rect v-if="clickable" :x="xOf(i) - SPACING / 2" :y="top" :width="SPACING" :height="bottom - top" class="hit" />
      <template v-for="(n, k) in e.notes" :key="k">
        <line
          v-for="l in ledgers(n.pos)"
          :key="`l${l}`"
          :x1="headX(i, e.notes, k) - 12"
          :x2="headX(i, e.notes, k) + 12"
          :y1="yOf(l)"
          :y2="yOf(l)"
          class="ln"
        />
        <g :class="{ hl: n.hl }">
          <text
            v-if="n.acc"
            :x="accPos(n, xOf(i), k, e.notes).x"
            :y="accPos(n, xOf(i), k, e.notes).y"
            class="acc music"
          >{{ GLYPH[n.acc] }}</text>
          <ellipse
            v-if="!e.v || e.v === 1"
            :cx="headX(i, e.notes, k)"
            :cy="yOf(n.pos)"
            rx="8.2"
            ry="5.3"
            class="head"
            :transform="`rotate(-12 ${headX(i, e.notes, k)} ${yOf(n.pos)})`"
          />
          <template v-else>
            <MusicFigureMark
              v-if="stemsOf(e, n).up"
              kind="note"
              :value="e.v"
              :x="headX(i, e.notes, k)"
              :y="yOf(n.pos)"
              stem="up"
            />
            <MusicFigureMark
              v-if="stemsOf(e, n).down"
              kind="note"
              :value="e.v"
              :x="headX(i, e.notes, k)"
              :y="yOf(n.pos)"
              stem="down"
            />
          </template>
        </g>
      </template>
      <text v-if="e.label" :x="xOf(i)" :y="labelY" class="lbl">{{ e.label }}</text>
      <text v-if="e.sub" :x="xOf(i)" :y="subY" class="sub">{{ e.sub }}</text>
    </g>
  </svg>
</template>

<style scoped>
.nstaff {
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

.acc {
  font-size: 36px;
  fill: currentColor;
}

.hl {
  color: var(--flame-dark);
}

.hl .acc {
  fill: var(--flame-dark);
}

.ev {
  transition: color 0.12s;
}

.ev.clickable {
  cursor: pointer;
}

.ev.on {
  color: var(--primary);
}

.hit {
  fill: transparent;
}

.lbl {
  font-size: 11px;
  font-weight: 800;
  fill: var(--muted);
  text-anchor: middle;
}

.sub {
  font-size: 12px;
  font-weight: 900;
  fill: var(--primary);
  text-anchor: middle;
}

.ev.on .lbl,
.ev.on .sub {
  fill: var(--primary-dark);
}

.step-arc {
  fill: none;
  stroke: var(--faint);
  stroke-width: 1.5;
}

.step-t {
  font-size: 11px;
  font-weight: 900;
  fill: var(--muted);
  text-anchor: middle;
}

.step.st .step-arc {
  stroke: var(--flame);
  stroke-width: 2.2;
}

.step.st .step-t {
  fill: var(--flame-dark);
}
</style>
