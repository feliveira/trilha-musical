import type { ConductBeats, Hand } from '#shared/types'

/**
 * Desenhos dos movimentos de condução para solfejo (mão direita), numa caixa de 330 × 330.
 * Cada tempo é um trecho: começa com a "batida" num ponto e termina ao chegar no ponto seguinte.
 * Para a mão esquerda (canhotos), o desenho é espelhado na horizontal.
 */

export const CONDUCT_SIZE = 330

interface Pt {
  x: number
  y: number
}

interface PatternDef {
  points: Pt[] // ponto de cada tempo (índice 0 = tempo 1)
  /** Curvas cúbicas de cada tempo: [c1x, c1y, c2x, c2y, x, y, ...] a partir do ponto do tempo */
  segments: number[][]
  prep: { from: Pt; to: Pt }
}

/** Trecho reto de a até b (como curva cúbica, para a mão andar no mesmo ritmo das curvas) */
const line = (a: Pt, b: Pt) => [
  a.x + (b.x - a.x) / 3,
  a.y + (b.y - a.y) / 3,
  a.x + ((b.x - a.x) * 2) / 3,
  a.y + ((b.y - a.y) * 2) / 3,
  b.x,
  b.y,
]

// O último tempo (4º em 4, 3º em 3, 2º em 2) desce reto até o 1, sem laço.
// A preparação fica à direita para destros (o espelho a leva para a esquerda nos canhotos).
const P4 = [
  { x: 168, y: 292 },
  { x: 28, y: 190 },
  { x: 302, y: 160 },
  { x: 178, y: 78 },
]
const P3 = [
  { x: 150, y: 292 },
  { x: 286, y: 210 },
  { x: 146, y: 72 },
]
const P2 = [
  { x: 165, y: 292 },
  { x: 165, y: 82 },
]
// em 6: uma reta para cima com 1, 2 e 3 e uma reta para baixo com 4, 5 e 6
const P6 = [
  { x: 165, y: 292 },
  { x: 194, y: 222 },
  { x: 194, y: 152 },
  { x: 165, y: 82 },
  { x: 136, y: 152 },
  { x: 136, y: 222 },
]

/** Salto em arco de a até b, com altura h */
const hop = (a: Pt, b: Pt, h: number) => [a.x + (b.x - a.x) * 0.2, a.y - h, a.x + (b.x - a.x) * 0.8, b.y - h, b.x, b.y]

// em 9: como o movimento em 3, com cada tempo dividido em 3 pulsos
const P9 = [
  { x: 140, y: 292 },
  { x: 84, y: 270 },
  { x: 28, y: 244 },
  { x: 200, y: 232 },
  { x: 246, y: 216 },
  { x: 294, y: 200 },
  { x: 244, y: 118 },
  { x: 194, y: 96 },
  { x: 142, y: 76 },
]
// em 12: como o movimento em 4, com cada tempo dividido em 3 pulsos
const P12 = [
  { x: 160, y: 296 },
  { x: 198, y: 289 },
  { x: 236, y: 280 },
  { x: 106, y: 258 },
  { x: 72, y: 246 },
  { x: 36, y: 232 },
  { x: 212, y: 208 },
  { x: 254, y: 194 },
  { x: 298, y: 180 },
  { x: 84, y: 122 },
  { x: 216, y: 104 },
  { x: 152, y: 58 },
]

const PATTERNS: Record<ConductBeats, PatternDef> = {
  9: {
    points: P9,
    segments: [
      hop(P9[0]!, P9[1]!, 26),
      hop(P9[1]!, P9[2]!, 26),
      hop(P9[2]!, P9[3]!, 66),
      hop(P9[3]!, P9[4]!, 26),
      hop(P9[4]!, P9[5]!, 26),
      [304, 150, 282, 104, 244, 118],
      hop(P9[6]!, P9[7]!, 26),
      hop(P9[7]!, P9[8]!, 26),
      line(P9[8]!, P9[0]!),
    ],
    prep: { from: { x: 176, y: 156 }, to: { x: 176, y: 292 } },
  },
  12: {
    points: P12,
    segments: [
      hop(P12[0]!, P12[1]!, 24),
      hop(P12[1]!, P12[2]!, 24),
      hop(P12[2]!, P12[3]!, 40),
      hop(P12[3]!, P12[4]!, 24),
      hop(P12[4]!, P12[5]!, 24),
      hop(P12[5]!, P12[6]!, 56),
      hop(P12[6]!, P12[7]!, 24),
      hop(P12[7]!, P12[8]!, 24),
      hop(P12[8]!, P12[9]!, 52),
      hop(P12[9]!, P12[10]!, 34),
      [214, 72, 186, 44, 152, 58],
      line(P12[11]!, P12[0]!),
    ],
    prep: { from: { x: 288, y: 246 }, to: { x: 288, y: 300 } },
  },
  4: {
    points: P4,
    segments: [
      [150, 200, 70, 160, 28, 190],
      [90, 120, 240, 110, 302, 160],
      [300, 100, 240, 70, 178, 78],
      line(P4[3]!, P4[0]!),
    ],
    prep: { from: { x: 236, y: 196 }, to: { x: 236, y: 292 } },
  },
  3: {
    points: P3,
    segments: [[180, 210, 250, 180, 286, 210], [292, 120, 220, 66, 146, 72], line(P3[2]!, P3[0]!)],
    prep: { from: { x: 222, y: 156 }, to: { x: 222, y: 292 } },
  },
  2: {
    points: P2,
    // sobe reto do 1 ao 2 e desce reto do 2 ao 1 (as linhas levemente afastadas só para as duas setas aparecerem)
    segments: [
      [172, 222, 172, 152, 165, 82],
      [158, 152, 158, 222, 165, 292],
    ],
    prep: { from: { x: 236, y: 140 }, to: { x: 236, y: 292 } },
  },
  6: {
    points: P6,
    segments: [
      line(P6[0]!, P6[1]!),
      line(P6[1]!, P6[2]!),
      line(P6[2]!, P6[3]!),
      line(P6[3]!, P6[4]!),
      line(P6[4]!, P6[5]!),
      line(P6[5]!, P6[0]!),
    ],
    prep: { from: { x: 262, y: 150 }, to: { x: 262, y: 292 } },
  },
}

const mirror = (x: number, hand: Hand) => (hand === 'left' ? CONDUCT_SIZE - x : x)

export interface ConductPattern {
  points: Pt[]
  /** Caminho SVG de cada tempo (índice 0 = tempo 1, que vai do ponto 1 ao ponto 2) */
  paths: string[]
  prepPath: string
  prepLabel: Pt
}

export function conductPattern(beats: ConductBeats, hand: Hand = 'right'): ConductPattern {
  const def = PATTERNS[beats]
  const m = (p: Pt) => ({ x: mirror(p.x, hand), y: p.y })
  const points = def.points.map(m)
  const paths = def.segments.map((seg, i) => {
    const s = points[i]!
    let d = `M ${s.x} ${s.y}`
    for (let k = 0; k < seg.length; k += 6) {
      const c = seg.slice(k, k + 6).map((v, j) => (j % 2 === 0 ? mirror(v, hand) : v))
      d += ` C ${c.join(' ')}`
    }
    return d
  })
  const from = m(def.prep.from)
  const to = m(def.prep.to)
  return {
    points,
    paths,
    prepPath: `M ${from.x} ${from.y} L ${to.x} ${to.y}`,
    prepLabel: { x: from.x, y: from.y - 14 },
  }
}

/** Cor de cada ponto, como no método: 1 preto, 2 azul, 3 verde, 4 vermelho */
export const BEAT_COLORS = ['var(--beat-1)', 'var(--beat-2)', 'var(--beat-3)', 'var(--beat-4)', 'var(--beat-5)', 'var(--beat-6)']

/** Em 9 e em 12 os 3 pulsos de cada tempo têm a mesma cor; nos outros, cada ponto tem a sua */
export function beatColor(beats: ConductBeats, i: number) {
  return BEAT_COLORS[beats > 6 ? Math.floor(i / 3) : i]!
}

/** Onde fica cada ponto, em palavras (para mão direita). Em 9 e em 12, o lugar de cada grupo de 3 */
export const BEAT_PLACE: Record<ConductBeats, string[]> = {
  4: ['embaixo', 'para dentro (esquerda)', 'para fora (direita)', 'em cima'],
  3: ['embaixo', 'para fora (direita)', 'em cima'],
  2: ['embaixo', 'em cima'],
  6: ['embaixo', 'subindo', 'subindo', 'em cima', 'descendo', 'descendo'],
  9: ['de baixo para dentro', 'para fora', 'voltando por cima'],
  12: ['embaixo', 'para dentro', 'para fora', 'em cima'],
}
