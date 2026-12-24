<script setup lang="ts">
// Pauta com figuras, fórmula de compasso e barras — pode tocar o trecho com metrônomo.
// Suporta ponto, ligaduras, tercinas, fermata, armadura, acidentes ocorrentes, notas ligadas por
// traço, dinâmica, ritornello com casas, anacruse, compassos alternados e poco rallentando.
import { Play, Square } from 'lucide-vue-next'
import type { Dynamic, RhythmSpec, RhythmItem } from '#shared/types'
import { ACC_GLYPH, ACC_SHIFT, DYNAMICS, DYN_VOL, keySigPositions, keySigShift } from '~/utils/keysig'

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
/** Item tocando agora (índice em spec.items) ou null ao parar */
const emit = defineEmits<{ step: [index: number | null] }>()

const { scheduleNote, scheduleOrgan, scheduleClick, onInterrupt } = useAudio()
const { centerAt } = useGlyphMetrics()

const HALF = 6
const yOf = (p: number) => -p * HALF
const single = computed(() => !!props.spec.singleLine)
const defaultPos = computed(() => (single.value ? 4 : 3))
const CLEF_OFFSET = { treble: 12, alto: 24, bass: 31.5 } as const
const TIME_GLYPH = { common: '\u{1D134}', cut: '\u{1D135}' } as const
const EPS = 1e-6

const DOT_MULT = [1, 1.5, 1.75]
type Fig = Extract<RhythmItem, { t: 'note' | 'rest' }>
type NoteItem = Extract<RhythmItem, { t: 'note' }>
const isFig = (it: RhythmItem): it is Fig => it.t === 'note' || it.t === 'rest'
const figAt = (i: number) => props.spec.items[i] as Fig
const noteAt = (i: number) => props.spec.items[i] as NoteItem
const tripletMult = (it: Fig) => (it.triplet ? 2 / 3 : 1)
/** Duração em semínimas */
const quartersOf = (it: Fig) => (figureInfo(it.v).units * DOT_MULT[it.dot ?? 0]! * tripletMult(it)) / 16
/** Duração em tempos, quando a figura `unit` vale 1 tempo */
const beatsOf = (it: Fig, unit: number) => (quartersOf(it) * unit) / 4

/** Ao passar por uma barra, a contagem recomeça — menos quando a barra está no meio do compasso */
function beatAfterBar(style: string, beat: number, per: number) {
  if (style === 'single' || style === 'final') return 0
  return Math.abs(beat % per) < EPS || Math.abs((beat % per) - per) < EPS ? 0 : beat % per
}

interface Laid {
  i: number
  t: 'note' | 'rest'
  x: number
  pos?: number
  count?: string
  lyric?: string
}

const layout = computed(() => {
  const s = props.spec
  let x = 8
  const clefX = x
  if (s.clef) x += 52
  const keySigX: number[] = []
  for (let k = 0; k < Math.abs(s.keySig ?? 0); k++) {
    keySigX.push(x + 2)
    x += 11
  }
  if (keySigX.length) x += 2
  const sigX = x + 12
  if (s.timeSig || s.timeSymbol) x += 30
  x += 6

  const items: Laid[] = []
  const labels: { x: number; text: string; it?: boolean }[] = []
  const bars: { x: number; style: string }[] = []
  const sigs: { x: number; top: number; bottom: number }[] = []
  const voltas: { x1: number; x2: number; n: number; open: boolean }[] = []
  let per = s.timeSig?.[0] ?? 4
  let unit = s.timeSig?.[1] ?? 4
  let beat = s.pickup ? per - s.pickup : 0
  let ev = 0
  let openVolta: { x1: number; n: number } | null = null

  s.items.forEach((it, i) => {
    if (it.t === 'label') {
      labels.push({ x: x + 2, text: it.text })
      return
    }
    if (it.t === 'sig') {
      per = it.top
      unit = it.bottom
      sigs.push({ x: x + 10, top: it.top, bottom: it.bottom })
      x += 26
      return
    }
    if (it.t === 'volta') {
      openVolta = { x1: x - 6, n: it.n }
      return
    }
    if (it.t === 'bar') {
      const wide = it.style !== 'single'
      if (it.style === 'repeatStart') {
        bars.push({ x: x, style: it.style })
        x += 20
      } else {
        const bx = it.style === 'repeatEnd' ? x + 10 : x + 4
        bars.push({ x: bx, style: it.style })
        if (openVolta) {
          voltas.push({ x1: openVolta.x1, x2: bx + (wide ? 8 : 0), n: openVolta.n, open: it.style !== 'repeatEnd' })
          openVolta = null
        }
        x += it.style === 'repeatEnd' ? 26 : wide ? 18 : 14
      }
      beat = beatAfterBar(it.style, beat, per)
      return
    }
    const beats = beatsOf(it, unit)
    if (it.t === 'note' && it.acc) x += it.acc === 'dflat' ? 19 : 13
    const w = 28 + Math.min(quartersOf(it), 4) * 9 + (it.dot ?? 0) * 7 + (it.triplet ? 4 : 0)
    let count: string | undefined
    if (s.counts) {
      const nums: number[] = []
      for (let b = Math.ceil(beat - EPS); b < beat + beats - EPS; b++) nums.push((b % per) + 1)
      const half = !it.triplet && Math.abs((beat % 1) - 0.5) < EPS // entra no "e" do tempo
      count = nums.length > 4 ? `${nums[0]}–${nums[nums.length - 1]}` : [...(half ? ['e'] : []), ...nums].join('-')
    }
    items.push({
      i,
      t: it.t,
      x: x + 12,
      pos: it.t === 'note' ? (it.pos ?? defaultPos.value) : undefined,
      count,
      lyric: s.lyrics?.[ev],
    })
    if (it.t === 'note' && it.text) labels.push({ x: x + 6, text: it.text, it: true })
    ev++
    beat += beats
    x += w
  })
  return { clefX, keySigX, sigX, items, labels, bars, sigs, voltas, width: Math.max(x + 6, 120) }
})

const width = computed(() => layout.value.width)

// ---------- notas ligadas por traço ----------
const BEAM_H = 4.5
const beamInfo = computed(() => {
  const stems = new Map<number, { up: boolean; tip: number }>()
  const shapes: { x: number; y: number; w: number }[] = []
  const list = layout.value.items
  list.forEach((a, k) => {
    if (a.t !== 'note') return
    const n = noteAt(a.i).beam ?? 0
    if (n < 2) return
    const group = list.slice(k, k + n).filter((g) => g.t === 'note')
    const avg = group.reduce((s, g) => s + g.pos!, 0) / group.length
    const up = single.value || avg < 4
    const ys = group.map((g) => yOf(g.pos!))
    const levels = group.map((g) => figureInfo(noteAt(g.i).v).flags)
    const max = Math.max(...levels)
    const extra = Math.max(0, max - 2) * 6
    const tip = up ? Math.min(...ys) - 34 - extra : Math.max(...ys) + 34 + extra
    group.forEach((g) => stems.set(g.i, { up, tip }))
    const sx = (g: Laid) => g.x + (up ? 6.3 : -6.3)
    for (let l = 1; l <= max; l++) {
      const y = up ? tip + (l - 1) * 7 : tip - (l - 1) * 7 - BEAM_H
      let from = -1
      for (let j = 0; j <= group.length; j++) {
        const on = j < group.length && levels[j]! >= l
        if (on && from < 0) from = j
        if (!on && from >= 0) {
          const last = j - 1
          let x1 = sx(group[from]!)
          let x2 = sx(group[last]!)
          // traço parcial (ex.: a semicolcheia depois da colcheia pontuada)
          if (from === last) {
            if (from > 0) x1 = x2 - 9
            else x2 = x1 + 9
          }
          shapes.push({ x: x1 - 0.8, y, w: x2 - x1 + 1.6 })
          from = -1
        }
      }
    }
  })
  return { stems, shapes }
})

const isUp = (it: Laid) => beamInfo.value.stems.get(it.i)?.up ?? (single.value || it.pos! < 4)
const stemTop = (it: Laid) => {
  const b = beamInfo.value.stems.get(it.i)
  const y = yOf(it.pos!)
  if (b) return b.up ? b.tip : y - 8
  return isUp(it) ? y - 52 : y - 8
}
const stemBottom = (it: Laid) => {
  const b = beamInfo.value.stems.get(it.i)
  const y = yOf(it.pos!)
  if (b) return b.up ? y + 8 : b.tip
  return isUp(it) ? y + 8 : y + 52
}

const hasLyrics = computed(() => !!props.spec.lyrics?.length)

// ---------- dinâmica ----------
const dynMarks = computed(() =>
  layout.value.items.filter((it) => it.t === 'note' && noteAt(it.i).dyn).map((it) => ({ x: it.x, text: noteAt(it.i).dyn! })),
)
const hairpins = computed(() => {
  const list = layout.value.items
  return list.flatMap((it, k) => {
    const h = it.t === 'note' ? noteAt(it.i).hair : undefined
    if (!h) return []
    const end = list[Math.min(list.length - 1, k + h.span)]!
    const startsWithDyn = noteAt(it.i).dyn
    const endsWithDyn = end.t === 'note' && noteAt(end.i).dyn
    return [{ x1: it.x + (startsWithDyn ? 15 : -4), x2: end.x - (endsWithDyn ? 15 : -6), type: h.type }]
  })
})
const hasDynRow = computed(() => dynMarks.value.length > 0 || hairpins.value.length > 0)

const bounds = computed(() => {
  let top = yOf(8) - 10
  let bottom = yOf(0) + 10
  if (props.spec.clef) {
    top = Math.min(top, yOf(8) - 20)
    bottom = Math.max(bottom, 24)
  }
  for (const it of layout.value.items) {
    if (it.t !== 'note') continue
    top = Math.min(top, stemTop(it))
    bottom = Math.max(bottom, stemBottom(it))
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
  const voltaY = top - 14
  if (layout.value.voltas.length) top -= 20
  if (layout.value.labels.length) top -= 22
  const dynY = bottom + 14
  if (hasDynRow.value) bottom += 24
  if (props.spec.counts) bottom += 22
  if (hasLyrics.value) bottom += 22
  return { top: top - 4, bottom: bottom + 4, voltaY, dynY }
})

const countY = computed(() => bounds.value.bottom - 8)
const lyricY = computed(() => (props.spec.counts ? bounds.value.bottom - 30 : bounds.value.bottom - 8))

const lines = computed(() => (single.value ? [4] : [0, 2, 4, 6, 8]))
const barTop = computed(() => (single.value ? yOf(6) : yOf(8)))
const barBottom = computed(() => (single.value ? yOf(2) : yOf(0)))

function ledgers(pos: number) {
  const out: number[] = []
  for (let l = -2; l >= pos; l -= 2) out.push(l)
  for (let l = 10; l <= pos; l += 2) out.push(l)
  return out
}

// ---------- armadura e acidentes ----------
const keySigGlyphs = computed(() => {
  const n = props.spec.keySig ?? 0
  if (!n) return []
  const type = n > 0 ? 'sharp' : 'flat'
  const pos = keySigPositions(type, props.spec.clef ?? 'treble')
  return layout.value.keySigX.map((x, k) => ({
    glyph: ACC_GLYPH[type],
    ...centerAt(ACC_GLYPH[type], x, yOf(pos[k]!) - (type === 'flat' ? 4 : 0), 34),
  }))
})

function accidentalOf(it: Laid) {
  if (it.t !== 'note') return null
  const acc = noteAt(it.i).acc
  if (!acc) return null
  const wide = acc === 'dflat' ? 20 : 17
  const lift = acc === 'flat' || acc === 'dflat' ? 4 : 0
  return { glyph: ACC_GLYPH[acc], ...centerAt(ACC_GLYPH[acc], it.x - wide, yOf(it.pos!) - lift, 34) }
}

// ---------- pontos de aumento ----------
function dotsOf(it: Laid) {
  const src = figAt(it.i)
  const n = src.dot ?? 0
  if (!n) return []
  // nota na linha: o ponto sobe para o espaço
  const y = it.t === 'note' ? yOf(it.pos! % 2 === 0 ? it.pos! + 1 : it.pos!) : yOf(5)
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
      const above = !notes.length || notes.some((n) => isUp(n))
      const ys = notes.map((n) => yOf(n.pos!))
      const y = above
        ? Math.min(yOf(8) - 10, ...ys.map((v) => v - 46))
        : Math.max(yOf(0) + 10, ...ys.map((v) => v + 46))
      out.push({ x1: group[0]!.x - 8, x2: group[group.length - 1]!.x + 10, y, above })
    }
    group = []
  }
  for (const it of layout.value.items) {
    if (figAt(it.i).triplet) {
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
    .filter((it) => figAt(it.i).fermata)
    .map((it) => {
      const headTop = it.t === 'note' ? (isUp(it) ? yOf(it.pos!) - 40 : yOf(it.pos!) - 8) : yOf(8)
      const cy = Math.min(yOf(8) - 12, headTop - 12)
      const p = centerAt(FERMATA, it.x, cy, 36)
      return { x: p.x, y: p.y, top: cy - p.height / 2 }
    }),
)

const timeGlyphPos = computed(() =>
  props.spec.timeSymbol ? centerAt(TIME_GLYPH[props.spec.timeSymbol], layout.value.sigX, yOf(4)) : null,
)

// ---------- ligaduras ----------
const arcs = computed(() => {
  const notes = layout.value.items.filter((it) => it.t === 'note')
  const out: { d: string; kind: 'tie' | 'slur'; peak: number }[] = []
  notes.forEach((a, k) => {
    const src = noteAt(a.i)
    const span = src.tie ? 1 : (src.slur ?? 0)
    if (!span) return
    const b = notes[k + span]
    if (!b) return
    const group = notes.slice(k, k + span + 1)
    const below = isUp(a)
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
  if (playing.value) emit('step', null)
  playing.value = false
  active.value = null
}

/** Ordem de execução dos itens, seguindo ritornellos e casas */
function unroll() {
  const items = props.spec.items
  const out: number[] = []
  let start = 0
  let pass = 1
  let i = 0
  while (i < items.length && out.length < 500) {
    const it = items[i]!
    if (it.t === 'volta' && it.n !== pass) {
      // pula a casa que não é desta passagem, até a barra que a encerra
      while (i < items.length && items[i]!.t !== 'bar') i++
      i++
      continue
    }
    out.push(i)
    if (it.t === 'bar' && it.style === 'repeatStart') {
      start = i + 1
      pass = 1
    } else if (it.t === 'bar' && it.style === 'repeatEnd') {
      if (pass === 1) {
        pass = 2
        i = start
        continue
      }
      start = i + 1
      if (items[i + 1]?.t !== 'volta') pass = 1
    }
    i++
  }
  return out
}

interface Step {
  it: Fig
  idx: number
  at: number // em tempos, desde o início
  beats: number
  midi: number
  vol?: number
}

function buildSteps() {
  const s = props.spec
  const clef = s.clef ?? 'treble'
  const steps: Step[] = []
  const clicks: { at: number; accent: boolean | 'mid' }[] = []
  let per = s.timeSig?.[0] ?? 4
  let unit = s.timeSig?.[1] ?? 4
  let beat = s.pickup ? per - s.pickup : 0
  let at = 0
  let level: Dynamic | null = null
  const barAcc = new Map<number, number>() // acidentes ocorrentes do compasso (por altura escrita)

  for (const idx of unroll()) {
    const it = s.items[idx]!
    if (it.t === 'sig') {
      per = it.top
      unit = it.bottom
    } else if (it.t === 'bar') {
      const next = beatAfterBar(it.style, beat, per)
      if (next === 0) barAcc.clear()
      beat = next
    } else if (isFig(it)) {
      const beats = beatsOf(it, unit)
      let midi = 67
      if (it.t === 'note') {
        if (it.dyn) level = it.dyn
        const pos = it.pos ?? defaultPos.value
        if (it.acc) barAcc.set(pos, ACC_SHIFT[it.acc])
        if (props.monotone) midi = 64
        else if (!single.value) {
          const dia = diatonicAt(clef, pos)
          const shift = barAcc.get(pos) ?? keySigShift(s.keySig ?? 0, ((dia % 7) + 7) % 7)
          midi = diatonicToMidi(dia) + shift
        }
      }
      steps.push({ it, idx, at, beats, midi, vol: level ? DYN_VOL[level] : undefined })
      for (let b = Math.ceil(beat - EPS); b < beat + beats - EPS; b++) {
        const n = b % per
        const compound = per === 6 || per === 9 || per === 12
        clicks.push({ at: at + (b - beat), accent: n === 0 ? true : compound && n % 3 === 0 ? 'mid' : false })
      }
      beat += beats
      at += beats
    }
  }

  // crescendo e decrescendo: caminha do nível atual até o próximo sinal
  steps.forEach((st, k) => {
    const h = st.it.t === 'note' ? st.it.hair : undefined
    if (!h) return
    const end = steps[Math.min(steps.length - 1, k + h.span)]!
    const from = st.vol ?? (h.type === 'cresc' ? DYN_VOL.p : DYN_VOL.f)
    const endDyn = end.it.t === 'note' ? end.it.dyn : undefined
    const cur = DYNAMICS.findIndex((d) => DYN_VOL[d] >= from - EPS)
    const to = endDyn ? DYN_VOL[endDyn] : DYN_VOL[DYNAMICS[Math.min(7, Math.max(0, cur + (h.type === 'cresc' ? 3 : -3)))]!]
    for (let j = k; j <= Math.min(steps.length - 1, k + h.span); j++) steps[j]!.vol = from + ((to - from) * (j - k)) / h.span
  })
  return { steps, clicks, total: at }
}

function play() {
  if (playing.value) return stop()
  stop()
  playing.value = true
  const beatSec = 60 / props.bpm
  const { steps, clicks, total } = buildSteps()

  // poco rallentando: a pulsação alarga aos poucos até o fim do trecho
  const rallStep = props.spec.rallFrom != null ? steps[props.spec.rallFrom] : undefined
  const R = rallStep?.at ?? Infinity
  const RALL = 0.55
  const timeAt = (b: number) => {
    if (b <= R) return b * beatSec
    const u = b - R
    return R * beatSec + beatSec * (u + (RALL * u * u) / (2 * Math.max(EPS, total - R)))
  }

  // notas dentro de ligaduras de portamento tocam emendadas (legato)
  const legato = new Set<number>()
  const noteSteps = steps.map((s, k) => ({ s, k })).filter((e) => e.s.it.t === 'note')
  noteSteps.forEach((e, k) => {
    const slur = (e.s.it as NoteItem).slur
    if (slur) for (let j = k; j < k + slur && j < noteSteps.length; j++) legato.add(noteSteps[j]!.k)
  })

  const start = 0.15
  let extra = 0 // tempo a mais por causa de fermatas
  let held: { midi: number; start: number; dur: number; vol?: number } | null = null
  const sound = (h: NonNullable<typeof held>, dur: number, fade = false) => {
    if (props.voice === 'organ') scheduleOrgan(h.midi, h.start, dur, h.vol != null ? h.vol * 0.8 : undefined, fade)
    else scheduleNote(h.midi, h.start, dur, h.vol)
  }

  steps.forEach((st, k) => {
    const t = start + timeAt(st.at) + extra
    const base = timeAt(st.at + st.beats) - timeAt(st.at)
    // fermata: prolonga (aqui, o dobro), diminui até o silêncio e respira antes de seguir
    const dur = base * (st.it.fermata ? 2 : 1)
    if (st.it.t === 'note') {
      // ligadura de valor: soma a duração na nota anterior, sem novo ataque
      if (held && held.midi === st.midi) held.dur += dur
      else {
        if (held) sound(held, held.dur)
        held = { midi: st.midi, start: t, dur, vol: st.vol }
      }
      if (!st.it.tie) {
        const full = legato.has(k) ? held.dur + 0.02 : held.dur * (props.voice === 'organ' ? 0.86 : 0.92)
        if (st.it.fermata && props.voice === 'organ') sound(held, held.dur, true)
        else sound(held, Math.max(0.06, full))
        held = null
      }
    } else if (held) {
      sound(held, held.dur * 0.92)
      held = null
    }
    timers.push(
      setTimeout(() => {
        active.value = st.idx
        emit('step', st.idx)
      }, t * 1000),
    )
    if (st.it.fermata) extra += dur - base + 0.45
  })
  if (held) sound(held, (held as { dur: number }).dur * 0.92)
  if (props.metronome && !steps.some((s) => s.it.fermata)) {
    for (const c of clicks) scheduleClick(start + timeAt(c.at), c.accent)
  }
  timers.push(setTimeout(stop, (start + timeAt(total) + extra) * 1000 + 300))
}

onInterrupt(stop)
onBeforeUnmount(stop)
defineExpose({ play, stop, playing })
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

      <text v-for="(k, i) in keySigGlyphs" :key="`k${i}`" :x="k.x" :y="k.y" class="acc music">{{ k.glyph }}</text>

      <text v-if="spec.timeSymbol && timeGlyphPos" :x="timeGlyphPos.x" :y="timeGlyphPos.y" class="clef music">{{
        TIME_GLYPH[spec.timeSymbol]
      }}</text>
      <template v-else-if="spec.timeSig">
        <text :x="layout.sigX" :y="yOf(6)" class="sig">{{ spec.timeSig[0] }}</text>
        <text :x="layout.sigX" :y="yOf(2)" class="sig">{{ spec.timeSig[1] }}</text>
      </template>
      <g v-for="(s, i) in layout.sigs" :key="`s${i}`">
        <text :x="s.x" :y="yOf(6)" class="sig">{{ s.top }}</text>
        <text :x="s.x" :y="yOf(2)" class="sig">{{ s.bottom }}</text>
      </g>

      <text
        v-for="(l, i) in layout.labels"
        :key="`l${i}`"
        :x="l.x"
        :y="bounds.top + 14"
        class="label"
        :class="{ expr: l.it }"
      >{{ l.text }}</text>

      <g v-for="(v, i) in layout.voltas" :key="`v${i}`" class="volta">
        <path :d="`M ${v.x1} ${bounds.voltaY + 14} V ${bounds.voltaY} H ${v.x2}${v.open ? '' : ` V ${bounds.voltaY + 14}`}`" class="bracket" />
        <text :x="v.x1 + 5" :y="bounds.voltaY + 12" class="vnum">{{ v.n }}.</text>
      </g>

      <g v-for="(b, i) in layout.bars" :key="`b${i}`" class="bar">
        <line v-if="b.style === 'single'" :x1="b.x" :x2="b.x" :y1="barTop" :y2="barBottom" class="thin" />
        <template v-else-if="b.style === 'double'">
          <line :x1="b.x" :x2="b.x" :y1="barTop" :y2="barBottom" class="thin" />
          <line :x1="b.x + 5" :x2="b.x + 5" :y1="barTop" :y2="barBottom" class="thin" />
        </template>
        <template v-else-if="b.style === 'repeatStart'">
          <rect :x="b.x" :y="barTop" width="5" :height="barBottom - barTop" class="thick" />
          <line :x1="b.x + 8" :x2="b.x + 8" :y1="barTop" :y2="barBottom" class="thin" />
          <circle v-for="p in [3, 5]" :key="p" :cx="b.x + 13" :cy="yOf(p)" r="2.3" class="dot" />
        </template>
        <template v-else>
          <template v-if="b.style === 'repeatEnd'">
            <circle v-for="p in [3, 5]" :key="p" :cx="b.x - 5" :cy="yOf(p)" r="2.3" class="dot" />
          </template>
          <line :x1="b.x" :x2="b.x" :y1="barTop" :y2="barBottom" class="thin" />
          <rect :x="b.x + 4" :y="barTop" width="5" :height="barBottom - barTop" class="thick" />
        </template>
      </g>

      <path v-for="(a, i) in arcs" :key="`a${i}`" :d="a.d" class="arc" :class="a.kind" />
      <rect v-for="(b, i) in beamInfo.shapes" :key="`bm${i}`" :x="b.x" :y="b.y" :width="b.w" :height="BEAM_H" class="thick" />

      <g v-for="(g, i) in tuplets" :key="`t${i}`" class="tuplet">
        <path
          :d="`M ${g.x1} ${g.y + (g.above ? 5 : -5)} V ${g.y} H ${(g.x1 + g.x2) / 2 - 7} M ${(g.x1 + g.x2) / 2 + 7} ${g.y} H ${g.x2} V ${g.y + (g.above ? 5 : -5)}`"
          class="bracket"
        />
        <text :x="(g.x1 + g.x2) / 2" :y="g.y + 4.5" class="tnum">3</text>
      </g>

      <text v-for="(f, i) in fermatas" :key="`f${i}`" :x="f.x" :y="f.y" class="fermata music">{{ FERMATA }}</text>

      <text v-for="(d, i) in dynMarks" :key="`d${i}`" :x="d.x" :y="bounds.dynY + 5" class="dyn">{{ d.text }}</text>
      <path
        v-for="(h, i) in hairpins"
        :key="`h${i}`"
        :d="h.type === 'cresc'
          ? `M ${h.x2} ${bounds.dynY - 5} L ${h.x1} ${bounds.dynY} L ${h.x2} ${bounds.dynY + 5}`
          : `M ${h.x1} ${bounds.dynY - 5} L ${h.x2} ${bounds.dynY} L ${h.x1} ${bounds.dynY + 5}`"
        class="hair"
      />

      <g v-for="it in layout.items" :key="it.i" :class="['ev', { active: active === it.i, hl: it.t === 'note' && noteAt(it.i).hl }]">
        <template v-if="it.t === 'note'">
          <line v-for="l in ledgers(it.pos!)" :key="l" :x1="it.x - 12" :x2="it.x + 12" :y1="yOf(l)" :y2="yOf(l)" class="line" />
          <text v-if="accidentalOf(it)" :x="accidentalOf(it)!.x" :y="accidentalOf(it)!.y" class="acc music">{{ accidentalOf(it)!.glyph }}</text>
          <MusicFigureMark
            kind="note"
            :value="figAt(it.i).v"
            :x="it.x"
            :y="yOf(it.pos!)"
            :stem="isUp(it) ? 'up' : 'down'"
            :no-flag="beamInfo.stems.has(it.i)"
            :stem-length="beamInfo.stems.has(it.i) ? Math.abs(beamInfo.stems.get(it.i)!.tip - yOf(it.pos!)) : undefined"
          />
        </template>
        <MusicFigureMark
          v-else
          kind="rest"
          :value="figAt(it.i).v"
          :x="it.x"
          :y="figAt(it.i).v === 1 ? yOf(single ? 4 : 6) : yOf(4)"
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

.bracket,
.hair {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.2;
}

.hair {
  stroke-width: 1.5;
}

.tnum,
.vnum {
  font-size: 13px;
  font-weight: 900;
  fill: currentColor;
}

.tnum {
  font-style: italic;
  text-anchor: middle;
}

.fermata {
  font-size: 36px;
  fill: var(--primary-dark);
}

.acc {
  font-size: 34px;
  fill: currentColor;
}

.dyn {
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 17px;
  font-weight: 700;
  font-style: italic;
  fill: var(--primary-dark);
  text-anchor: middle;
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

.label.expr {
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 15px;
  font-style: italic;
  font-weight: 700;
  fill: var(--flame-dark);
  text-transform: none;
  letter-spacing: 0;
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

.ev.hl {
  color: var(--flame-dark);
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
