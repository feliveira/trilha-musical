<script setup lang="ts">
// Desenho de um movimento de condução (em 2, 3 ou 4). Pode mostrar a "mão" em movimento.
import type { ConductBeats, Hand } from '#shared/types'

const props = withDefaults(
  defineProps<{
    beats: ConductBeats
    hand?: Hand
    /** Destaca o ponto de um tempo (1…n) e o trecho que começa nele */
    highlight?: number | null
    /** Posição da mão: seg = -1 é a preparação; t vai de 0 a 1 */
    cursor?: { seg: number; t: number } | null
    hideNumbers?: boolean
    showPrep?: boolean
    maxWidth?: number
  }>(),
  { hand: 'right', highlight: null, cursor: null, hideNumbers: false, showPrep: true, maxWidth: 340 },
)

const uid = useId()
const pat = computed(() => conductPattern(props.beats, props.hand))
const prepMove = computed(() => {
  const p1 = pat.value.points[0]!
  const m = pat.value.prepPath.match(/M ([\d.]+) ([\d.]+)/)!
  return `M ${m[1]} ${m[2]} L ${p1.x} ${p1.y}`
})

/** Cor de cada trecho = cor do ponto onde ele começa */
const color = (i: number) => beatColor(props.beats, i)
const markerOf = (i: number) => (props.beats > 6 ? Math.floor(i / 3) : i)
const small = computed(() => props.beats > 6)

// número de cada ponto, empurrado para fora do desenho
const CENTER = { x: 165, y: 185 }
function labelPos(i: number) {
  const p = pat.value.points[i]!
  // em 9 e em 12 há muitos pontos: o número fica logo abaixo (no último, ao lado)
  if (small.value) {
    if (i === props.beats - 1) return { x: p.x + (props.hand === 'left' ? 22 : -22), y: p.y + 6 }
    // o 11 fica ao lado, fora da curva que vai do 9 ao 10
    if (props.beats === 12 && i === 10) return { x: p.x + (props.hand === 'left' ? -20 : 20), y: p.y + 4 }
    return { x: p.x, y: p.y + 25 }
  }
  let dx = p.x - CENTER.x
  let dy = p.y - CENTER.y
  const len = Math.hypot(dx, dy) || 1
  dx /= len
  dy /= len
  // pontos quase no eixo vertical: número do lado de fora (longe da preparação, que fica do lado da mão)
  if (Math.abs(dx) < 0.35) {
    const side = p.x > CENTER.x + 2 ? 1 : p.x < CENTER.x - 2 ? -1 : props.hand === 'left' ? 1 : -1
    return { x: p.x + side * 24, y: p.y + 6 }
  }
  return { x: p.x + dx * 24, y: p.y + dy * 24 + 6 }
}

// ---------- posição da mão ----------
const segRefs = ref<SVGPathElement[]>([])
const prepRef = ref<SVGPathElement | null>(null)

const handPos = computed(() => {
  const c = props.cursor
  if (!c) return null
  void pat.value
  const el = c.seg < 0 ? prepRef.value : segRefs.value[c.seg]
  if (!el) return null
  const len = el.getTotalLength()
  const pt = el.getPointAtLength(Math.min(1, Math.max(0, c.t)) * len)
  return { x: pt.x, y: pt.y }
})

function dim(i: number) {
  if (props.highlight == null) return false
  return i !== props.highlight - 1
}
</script>

<template>
  <svg
    class="conduct"
    :viewBox="`0 0 ${CONDUCT_SIZE} ${CONDUCT_SIZE}`"
    :style="{ maxWidth: `${maxWidth}px` }"
    role="img"
    :aria-label="`Movimento de condução em ${beats}`"
  >
    <defs>
      <marker
        v-for="(c, i) in [...BEAT_COLORS, 'var(--beat-prep)']"
        :id="`${uid}-ah${i}`"
        :key="i"
        viewBox="0 0 10 10"
        refX="11.5"
        refY="5"
        markerWidth="5.5"
        markerHeight="5.5"
        orient="auto"
      >
        <path d="M 0 0 L 10 5 L 0 10 z" :style="{ fill: c }" />
      </marker>
    </defs>

    <!-- preparação -->
    <g v-if="showPrep" class="prep" :class="{ dim: highlight != null }">
      <path :d="pat.prepPath" class="seg" :style="{ stroke: 'var(--beat-prep)' }" :marker-end="`url(#${uid}-ah${BEAT_COLORS.length})`" />
      <circle :cx="pat.prepLabel.x" :cy="pat.prepLabel.y + 14" r="6" :style="{ fill: 'var(--beat-prep)' }" />
      <text :x="pat.prepLabel.x" :y="pat.prepLabel.y" class="prep-label">Preparação</text>
    </g>
    <path ref="prepRef" :d="prepMove" class="ghost" />

    <!-- trechos de cada tempo -->
    <path
      v-for="(d, i) in pat.paths"
      :key="`s${i}`"
      ref="segRefs"
      :d="d"
      class="seg"
      :class="{ dim: dim(i), on: cursor?.seg === i, thin: small }"
      :style="{ stroke: color(i) }"
      :marker-end="`url(#${uid}-ah${markerOf(i)})`"
    />

    <!-- pontos -->
    <g v-for="(p, i) in pat.points" :key="`p${i}`" class="pt" :class="{ dim: dim(i), hl: highlight === i + 1 }">
      <circle v-if="highlight === i + 1" :cx="p.x" :cy="p.y" r="18" class="ring" :style="{ stroke: color(i) }" />
      <circle :cx="p.x" :cy="p.y" :r="small ? 8 : 10" :style="{ fill: color(i) }" />
      <text v-if="!hideNumbers" :x="labelPos(i).x" :y="labelPos(i).y" class="num" :class="{ small }" :style="{ fill: color(i) }">{{ i + 1 }}</text>
    </g>

    <!-- mão -->
    <g v-if="handPos" class="hand">
      <circle :cx="handPos.x" :cy="handPos.y" r="17" class="hand-halo" />
      <circle :cx="handPos.x" :cy="handPos.y" r="10" class="hand-dot" />
    </g>
  </svg>
</template>

<style scoped>
.conduct {
  width: 100%;
  height: auto;
  display: block;
  margin: 0 auto;
  overflow: visible;
}

.seg {
  fill: none;
  stroke-width: 4;
  stroke-linecap: round;
  transition: opacity 0.2s;
}

.seg.on {
  stroke-width: 6;
}

.ghost {
  fill: none;
  stroke: none;
}

.dim {
  opacity: 0.18;
}

.pt {
  transition: opacity 0.2s;
}

.ring {
  fill: none;
  stroke-width: 3;
  opacity: 0.5;
}

.num {
  font-size: 24px;
  font-weight: 900;
  text-anchor: middle;
}

.num.small {
  font-size: 17px;
}

.seg.thin {
  stroke-width: 3;
}

.seg.thin.on {
  stroke-width: 5;
}

.prep-label {
  font-size: 15px;
  font-weight: 800;
  fill: var(--beat-prep);
  text-anchor: middle;
}

.hand-halo {
  fill: color-mix(in srgb, var(--gold) 35%, transparent);
}

.hand-dot {
  fill: var(--gold);
  stroke: #fff;
  stroke-width: 3;
}
</style>
