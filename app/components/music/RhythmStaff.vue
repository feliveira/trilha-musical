<script setup lang="ts">
// Pauta com figuras, fórmula de compasso e barras — pode tocar o trecho com metrônomo.
// Suporta ponto de aumento (simples e duplo), ligadura de valor, ligadura de portamento,
// fórmulas com a mínima como tempo (3/2, 2/2) e os símbolos C / C cortado.
import { Play, Square } from 'lucide-vue-next'
import type { RhythmSpec, RhythmItem } from '#shared/types'

const props = withDefaults(
  defineProps<{
    spec: RhythmSpec
    playable?: boolean
    metronome?: boolean
    bpm?: number
    maxWidth?: number
    /** Todas as notas na mesma altura (leitura rítmica/métrica: falar, sem cantar) */
    monotone?: boolean
    /** Timbre: piano (som que decai) ou órgão (som sustentado) */
    voice?: 'piano' | 'organ'
    /** Texto do botão de tocar */
    playLabel?: string
    /** Escala fixa (px por unidade), para várias pautas pequenas ficarem do mesmo tamanho */
    fixedScale?: number
  }>(),
  { playable: false, metronome: false, bpm: 76, maxWidth: 640, monotone: false, voice: 'piano', playLabel: 'Ouvir', fixedScale: undefined },
)

const { scheduleNote, scheduleOrgan, scheduleClick, onInterrupt } = useAudio()
const { centerAt } = useGlyphMetrics()

const HALF = 6
const yOf = (p: number) => -p * HALF
const single = computed(() => !!props.spec.singleLine)
const defaultPos = computed(() => (single.value ? 4 : 3))
const CLEF_OFFSET = { treble: 12, alto: 24, bass: 31.5 } as const
const TIME_GLYPH = { common: '\u{1D134}', cut: '\u{1D135}' } as const

/** Figura que vale 1 tempo (número de baixo da fórmula) */
const beatUnit = computed(() => props.spec.timeSig?.[1] ?? 4)
const perBar = computed(() => props.spec.timeSig?.[0] ?? 4)

const DOT_MULT = [1, 1.5, 1.75]
type Fig = Extract<RhythmItem, { t: 'note' | 'rest' }>
const isFig = (it: RhythmItem): it is Fig => it.t === 'note' || it.t === 'rest'
/** Duração em tempos da fórmula de compasso */
const tripletMult = (it: Fig) => (it.triplet ? 2 / 3 : 1)
const beatsOf = (it: Fig) => (figureInfo(it.v).units * DOT_MULT[it.dot ?? 0]! * tripletMult(it)) / (64 / beatUnit.value)
/** Duração em semínimas (para o espaçamento) */
const quartersOf = (it: Fig) => (figureInfo(it.v).units * DOT_MULT[it.dot ?? 0]! * tripletMult(it)) / 16

interface Laid {
  i: number
  t: 'note' | 'rest'
  x: number
  pos?: number
  count?: string
  lyric?: string
}

const layout = computed(() => {
  let x = 8
  const clefX = x
  if (props.spec.clef) x += 52
  const sigX = x + 12
  if (props.spec.timeSig || props.spec.timeSymbol) x += 30
  x += 6

  const items: Laid[] = []
  const labels: { x: number; text: string }[] = []
  const bars: { x: number; style: string }[] = []
  let beat = 0
  let ev = 0

  props.spec.items.forEach((it, i) => {
    if (it.t === 'label') {
      labels.push({ x: x + 2, text: it.text })
      return
    }
    if (it.t === 'bar') {
      bars.push({ x: x + 4, style: it.style })
      x += it.style === 'single' ? 14 : 18
      beat = 0
      return
    }
    const beats = beatsOf(it)
    const w = 28 + Math.min(quartersOf(it), 4) * 9 + (it.dot ?? 0) * 7 + (it.triplet ? 4 : 0)
    let count: string | undefined
    if (props.spec.counts) {
      const nums: number[] = []
      for (let b = Math.ceil(beat - 1e-6); b < beat + beats - 1e-6; b++) nums.push((b % perBar.value) + 1)
      count = nums.length ? nums.join('-') : !it.triplet && Math.abs((beat % 1) - 0.5) < 1e-6 ? 'e' : ''
    }
    items.push({
      i,
      t: it.t,
      x: x + 12,
      pos: it.t === 'note' ? (it.pos ?? defaultPos.value) : undefined,
      count,
      lyric: props.spec.lyrics?.[ev],
    })
    ev++
    beat += beats
    x += w
  })
  return { clefX, sigX, items, labels, bars, width: Math.max(x + 6, 120) }
})

const width = computed(() => layout.value.width)
const stemUp = (pos: number) => single.value || pos < 4

const hasLyrics = computed(() => !!props.spec.lyrics?.length)

const bounds = computed(() => {
  let top = yOf(8) - 10
  let bottom = yOf(0) + 10
  if (props.spec.clef) {
    top = Math.min(top, yOf(8) - 20)
    bottom = Math.max(bottom, 24)
  }
  for (const it of layout.value.items) {
    if (it.t !== 'note') continue
    const y = yOf(it.pos!)
    const up = stemUp(it.pos!)
    top = Math.min(top, up ? y - 52 : y - 8)
    bottom = Math.max(bottom, up ? y + 8 : y + 52)
  }
  // espaço para ligaduras abaixo/acima das cabeças
  for (const a of arcs.value) {
    top = Math.min(top, a.peak - 4)
    bottom = Math.max(bottom, a.peak + 4)
  }
  for (const g of tuplets.value) {
    top = Math.min(top, g.y - 14)
    bottom = Math.max(bottom, g.y + 14)
  }
  for (const f of fermatas.value) top = Math.min(top, f.top - 4)
  if (layout.value.labels.length) top -= 22
  if (props.spec.counts) bottom += 22
  if (hasLyrics.value) bottom += 22
  return { top: top - 4, bottom: bottom + 4 }
})

const countY = computed(() => bounds.value.bottom - 8)
const lyricY = computed(() => (props.spec.counts ? bounds.value.bottom - 30 : bounds.value.bottom - 8))

const lines = computed(() => (single.value ? [4] : [0, 2, 4, 6, 8]))
const barTop = computed(() => (single.value ? yOf(6) : yOf(8)))
const barBottom = computed(() => (single.value ? yOf(2) : yOf(0)))

// ---------- pontos de aumento ----------
function dotsOf(it: Laid) {
  const src = props.spec.items[it.i] as Fig
  const n = src.dot ?? 0
  if (!n) return []
  let y: number
  if (it.t === 'note') {
    const p = it.pos!
    y = yOf(p % 2 === 0 ? p + 1 : p) // nota na linha: o ponto sobe para o espaço
  } else {
    y = yOf(single.value ? 5 : 5)
  }
  const x0 = it.x + (it.t === 'note' ? (src.v === 1 ? 14 : 12) : 13)
  return Array.from({ length: n }, (_, k) => ({ x: x0 + k * 6.5, y }))
}

// ---------- tercinas ----------
const tuplets = computed(() => {
  const out: { x1: number; x2: number; y: number; above: boolean }[] = []
  let group: Laid[] = []
  const flush = () => {
    if (group.length) {
      const notes = group.filter((g) => g.t === 'note')
      const above = !notes.length || notes.some((n) => stemUp(n.pos!))
      const ys = notes.map((n) => yOf(n.pos!))
      const y = above
        ? Math.min(yOf(8) - 10, ...ys.map((v) => v - 46))
        : Math.max(yOf(0) + 10, ...ys.map((v) => v + 46))
      out.push({ x1: group[0]!.x - 8, x2: group[group.length - 1]!.x + 10, y, above })
    }
    group = []
  }
  for (const it of layout.value.items) {
    const src = props.spec.items[it.i] as Fig
    if (src.triplet) {
      group.push(it)
      if (group.length === 3) flush()
    } else flush()
  }
  flush()
  return out
})

// ---------- fermatas ----------
const FERMATA = String.fromCodePoint(0x1d110)
const fermatas = computed(() =>
  layout.value.items
    .filter((it) => (props.spec.items[it.i] as Fig).fermata)
    .map((it) => {
      const headTop = it.t === 'note' ? (stemUp(it.pos!) ? yOf(it.pos!) - 40 : yOf(it.pos!) - 8) : yOf(8)
      const cy = Math.min(yOf(8) - 12, headTop - 12)
      const p = centerAt(FERMATA, it.x, cy, 36)
      return { x: p.x, y: p.y, top: cy - p.height / 2 }
    }),
)

// ---------- ligaduras ----------
const timeGlyphPos = computed(() =>
  props.spec.timeSymbol ? centerAt(TIME_GLYPH[props.spec.timeSymbol], layout.value.sigX, yOf(single.value ? 4 : 4)) : null,
)

const arcs = computed(() => {
  const notes = layout.value.items.filter((it) => it.t === 'note')
  const out: { d: string; kind: 'tie' | 'slur'; peak: number }[] = []
  notes.forEach((a, k) => {
    const src = props.spec.items[a.i] as Extract<RhythmItem, { t: 'note' }>
    const span = src.tie ? 1 : (src.slur ?? 0)
    if (!span) return
    const b = notes[k + span]
    if (!b) return
    const group = notes.slice(k, k + span + 1)
    const below = stemUp(a.pos!)
    const s = below ? 1 : -1
    const edge = below ? Math.max(...group.map((n) => yOf(n.pos!))) : Math.min(...group.map((n) => yOf(n.pos!)))
    const y = edge + s * 8
    const depth = src.tie ? 7 : 11
    const x1 = a.x + (src.tie ? 4 : 0)
    const x2 = b.x - (src.tie ? 4 : 0)
    const c1 = x1 + (x2 - x1) * 0.25
    const c2 = x1 + (x2 - x1) * 0.75
    // crescente preenchida: curva externa e volta pela interna
    const d =
      `M ${x1} ${y} C ${c1} ${y + s * depth} ${c2} ${y + s * depth} ${x2} ${y} ` +
      `C ${c2} ${y + s * (depth - 2.6)} ${c1} ${y + s * (depth - 2.6)} ${x1} ${y} Z`
    out.push({ d, kind: src.tie ? 'tie' : 'slur', peak: y + s * depth * 0.75 })
  })
  return out
})

// ---------- reprodução ----------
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
  stop()
  playing.value = true
  const beatSec = 60 / props.bpm
  const clef = props.spec.clef ?? 'treble'
  const figs = props.spec.items.map((it, idx) => ({ it, idx })).filter((e): e is { it: Fig; idx: number } => isFig(e.it))

  // notas dentro de ligaduras de portamento tocam emendadas (legato)
  const legato = new Set<number>()
  const notesOnly = figs.filter((e) => e.it.t === 'note')
  notesOnly.forEach((e, k) => {
    const n = e.it as Extract<RhythmItem, { t: 'note' }>
    if (n.slur) for (let j = k; j < k + n.slur; j++) legato.add(notesOnly[j]!.idx)
  })

  const start = 0.15
  let t = start
  let totalBeats = 0
  let held: { midi: number; start: number; dur: number } | null = null
  const sound = (midi: number, at: number, dur: number) =>
    props.voice === 'organ' ? scheduleOrgan(midi, at, dur) : scheduleNote(midi, at, dur)

  for (const { it, idx } of figs) {
    const beats = beatsOf(it)
    // fermata: prolonga (aqui, o dobro), diminui até o silêncio e respira antes de seguir
    const dur = beats * beatSec * (it.fermata ? 2 : 1)
    if (it.t === 'note') {
      const midi =
        single.value || props.monotone ? (props.monotone ? 64 : 67) : diatonicToMidi(diatonicAt(clef, it.pos ?? defaultPos.value))
      // ligadura de valor: soma a duração na nota anterior, sem novo ataque
      if (held && held.midi === midi) held.dur += dur
      else {
        if (held) sound(held.midi, held.start, held.dur)
        held = { midi, start: t, dur }
      }
      const tieNext = !!it.tie
      if (!tieNext) {
        const full = legato.has(idx) ? held.dur + 0.02 : held.dur * (props.voice === 'organ' ? 0.86 : 0.92)
        if (it.fermata && props.voice === 'organ') scheduleOrgan(held.midi, held.start, held.dur, 0.16, true)
        else sound(held.midi, held.start, Math.max(0.12, full))
        held = null
      }
    } else if (held) {
      sound(held.midi, held.start, held.dur * 0.92)
      held = null
    }
    timers.push(setTimeout(() => (active.value = idx), t * 1000))
    t += dur + (it.fermata ? 0.45 : 0)
    totalBeats += beats
  }
  if (held) sound(held.midi, held.start, held.dur * 0.92)
  if (props.metronome && !figs.some((f) => f.it.fermata)) {
    for (let b = 0; b < Math.ceil(totalBeats - 1e-6); b++) scheduleClick(start + b * beatSec, b % perBar.value === 0)
  }
  timers.push(setTimeout(stop, t * 1000 + 300))
}

onInterrupt(stop)
onBeforeUnmount(stop)
</script>

<template>
  <div class="rhythm">
    <svg
      class="rstaff"
      :viewBox="`0 ${bounds.top} ${width} ${bounds.bottom - bounds.top}`"
      :style="fixedScale ? { width: `${width * fixedScale}px`, maxWidth: '100%' } : { maxWidth: `${Math.min(maxWidth, width * 1.6)}px` }"
      role="img"
      aria-label="Trecho musical"
    >
      <line v-for="p in lines" :key="p" x1="2" :x2="width - 2" :y1="yOf(p)" :y2="yOf(p)" class="line" />

      <text
        v-if="spec.clef"
        :x="layout.clefX + 2"
        :y="yOf(CLEF_REFERENCE_POS[spec.clef]) + CLEF_OFFSET[spec.clef]"
        class="clef music"
      >{{ CLEF_GLYPH[spec.clef] }}</text>

      <text v-if="spec.timeSymbol && timeGlyphPos" :x="timeGlyphPos.x" :y="timeGlyphPos.y" class="clef music">{{
        TIME_GLYPH[spec.timeSymbol]
      }}</text>
      <template v-else-if="spec.timeSig">
        <text :x="layout.sigX" :y="yOf(6)" class="sig">{{ spec.timeSig[0] }}</text>
        <text :x="layout.sigX" :y="yOf(2)" class="sig">{{ spec.timeSig[1] }}</text>
      </template>

      <text v-for="(l, i) in layout.labels" :key="`l${i}`" :x="l.x" :y="bounds.top + 14" class="label">{{ l.text }}</text>

      <g v-for="(b, i) in layout.bars" :key="`b${i}`" class="bar">
        <line v-if="b.style === 'single'" :x1="b.x" :x2="b.x" :y1="barTop" :y2="barBottom" class="thin" />
        <template v-else-if="b.style === 'double'">
          <line :x1="b.x" :x2="b.x" :y1="barTop" :y2="barBottom" class="thin" />
          <line :x1="b.x + 5" :x2="b.x + 5" :y1="barTop" :y2="barBottom" class="thin" />
        </template>
        <template v-else>
          <line :x1="b.x" :x2="b.x" :y1="barTop" :y2="barBottom" class="thin" />
          <rect :x="b.x + 4" :y="barTop" width="5" :height="barBottom - barTop" class="thick" />
        </template>
      </g>

      <path v-for="(a, i) in arcs" :key="`a${i}`" :d="a.d" class="arc" :class="a.kind" />

      <g v-for="(g, i) in tuplets" :key="`t${i}`" class="tuplet">
        <path
          :d="`M ${g.x1} ${g.y + (g.above ? 5 : -5)} V ${g.y} H ${(g.x1 + g.x2) / 2 - 7} M ${(g.x1 + g.x2) / 2 + 7} ${g.y} H ${g.x2} V ${g.y + (g.above ? 5 : -5)}`"
          class="bracket"
        />
        <text :x="(g.x1 + g.x2) / 2" :y="g.y + 4.5" class="tnum">3</text>
      </g>

      <text v-for="(f, i) in fermatas" :key="`f${i}`" :x="f.x" :y="f.y" class="fermata music">{{ FERMATA }}</text>

      <g v-for="it in layout.items" :key="it.i" :class="['ev', { active: active === it.i }]">
        <template v-if="it.t === 'note'">
          <line
            v-for="l in [it.pos! <= -2 ? -2 : null, it.pos! >= 10 ? 10 : null].filter((v) => v !== null)"
            :key="l!"
            :x1="it.x - 12"
            :x2="it.x + 12"
            :y1="yOf(l!)"
            :y2="yOf(l!)"
            class="line"
          />
          <MusicFigureMark
            kind="note"
            :value="(spec.items[it.i] as Fig).v"
            :x="it.x"
            :y="yOf(it.pos!)"
            :stem="stemUp(it.pos!) ? 'up' : 'down'"
          />
        </template>
        <MusicFigureMark
          v-else
          kind="rest"
          :value="(spec.items[it.i] as Fig).v"
          :x="it.x"
          :y="(spec.items[it.i] as Fig).v === 1 ? yOf(single ? 4 : 6) : yOf(4)"
        />
        <circle v-for="(d, k) in dotsOf(it)" :key="`d${k}`" :cx="d.x" :cy="d.y" r="2.3" class="dot" />
        <text v-if="it.lyric" :x="it.x" :y="lyricY" class="lyric">{{ it.lyric }}</text>
        <text v-if="it.count" :x="it.x" :y="countY" class="count">{{ it.count }}</text>
      </g>
    </svg>

    <button v-if="playable" class="btn btn-ghost play" @click="play">
      <component :is="playing ? Square : Play" :size="18" fill="currentColor" />
      {{ playing ? 'Parar' : playLabel }}
    </button>
  </div>
</template>

<style scoped>
.rhythm {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.rstaff {
  width: 100%;
  height: auto;
  display: block;
  overflow: visible;
  color: var(--text);
}

.line,
.thin {
  stroke: currentColor;
  stroke-width: 1.2;
}

.thick,
.dot {
  fill: currentColor;
}

.arc {
  fill: currentColor;
  stroke: currentColor;
  stroke-width: 0.6;
}

.bracket {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.2;
}

.tnum {
  font-size: 13px;
  font-weight: 900;
  font-style: italic;
  fill: currentColor;
  text-anchor: middle;
}

.fermata {
  font-size: 36px;
  fill: var(--primary-dark);
}

.clef {
  font-size: 48px;
  fill: currentColor;
}

.sig {
  font-size: 27px;
  font-weight: 900;
  fill: currentColor;
  text-anchor: middle;
  dominant-baseline: central;
}

.label {
  font-size: 11px;
  font-weight: 900;
  fill: var(--primary);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.count,
.lyric {
  font-size: 11px;
  font-weight: 800;
  fill: var(--muted);
  text-anchor: middle;
}

.lyric {
  font-size: 12px;
  font-weight: 900;
  fill: var(--text);
}

.ev {
  transition: color 0.12s;
}

.ev.active {
  color: var(--primary);
}

.ev.active .count,
.ev.active .lyric {
  fill: var(--primary);
}

.play {
  min-height: 44px;
  font-size: 14px;
}
</style>
