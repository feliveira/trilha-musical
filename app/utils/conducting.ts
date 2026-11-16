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

const PATTERNS = {
  4: {
    points: [
      { x: 168, y: 292 },
      { x: 28, y: 190 },
      { x: 302, y: 160 },
      { x: 178, y: 78 },
    ],
    segments: [
      [150, 200, 70, 160, 28, 190],
      [90, 120, 240, 110, 302, 160],
      [300, 100, 240, 70, 178, 78],
      // no 4º tempo a mão faz um pequeno laço para cima e desce reta até o 1
      [168, 44, 186, 24, 196, 38, 206, 52, 180, 160, 168, 292],
    ],
    prep: { from: { x: 222, y: 182 }, to: { x: 222, y: 292 } },
  },
  3: {
    points: [
      { x: 150, y: 292 },
      { x: 286, y: 210 },
      { x: 146, y: 72 },
    ],
    segments: [
      [180, 210, 250, 180, 286, 210],
      [292, 120, 220, 66, 146, 72],
      [136, 40, 150, 18, 162, 30, 174, 42, 156, 160, 150, 292],
    ],
    prep: { from: { x: 60, y: 120 }, to: { x: 60, y: 292 } },
  },
  2: {
    points: [
      { x: 165, y: 292 },
      { x: 165, y: 82 },
    ],
    // em 2 não há curva: sobe reto do 1 ao 2 e desce reto do 2 ao 1
    segments: [
      [165, 222, 165, 152, 165, 82],
      [152, 52, 172, 34, 184, 52, 192, 66, 165, 120, 165, 292],
    ],
    prep: { from: { x: 92, y: 140 }, to: { x: 92, y: 292 } },
  },
} as Record<ConductBeats, PatternDef>

// em 6: como o movimento em 2, mas cada tempo é dividido em 3 movimentos
// (sobe em 3 batidas pela direita e desce em 3 batidas pela esquerda)
PATTERNS[6] = {
  points: [
    { x: 165, y: 292 },
    { x: 228, y: 232 },
    { x: 232, y: 160 },
    { x: 165, y: 78 },
    { x: 100, y: 160 },
    { x: 102, y: 232 },
  ],
  segments: [
    [196, 288, 224, 262, 228, 232],
    [244, 208, 244, 184, 232, 160],
    [222, 124, 196, 90, 165, 78],
    [134, 66, 98, 120, 100, 160],
    [86, 184, 86, 210, 102, 232],
    [118, 262, 146, 284, 165, 292],
  ],
  prep: { from: { x: 40, y: 150 }, to: { x: 40, y: 292 } },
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

/** Onde fica cada ponto, em palavras (para mão direita) */
export const BEAT_PLACE: Record<ConductBeats, string[]> = {
  4: ['embaixo', 'para dentro (esquerda)', 'para fora (direita)', 'em cima'],
  3: ['embaixo', 'para fora (direita)', 'em cima'],
  2: ['embaixo', 'em cima'],
  6: ['embaixo', 'subindo', 'subindo', 'em cima', 'descendo', 'descendo'],
}
