import type { Accidental, Clef, Dynamic } from '#shared/types'

/** Glifos dos acidentes (fonte Noto Music) */
export const ACC_GLYPH: Record<Accidental, string> = {
  sharp: '\u266F',
  flat: '\u266D',
  natural: '\u266E',
  dsharp: String.fromCodePoint(0x1d12a),
  dflat: String.fromCodePoint(0x1d12b),
}

export const ACC_SHIFT: Record<Accidental, number> = { sharp: 1, flat: -1, natural: 0, dsharp: 2, dflat: -2 }

/** Posições da armadura na clave de sol (0 = 1ª linha); dó fica 1 abaixo e fá 2 abaixo */
const TREBLE_KEYSIG = { sharp: [8, 5, 9, 6, 3, 7, 4], flat: [4, 7, 3, 6, 2, 5, 1] }
const CLEF_SHIFT: Record<Clef, number> = { treble: 0, alto: -1, bass: -2 }

export function keySigPositions(type: 'sharp' | 'flat', clef: Clef = 'treble') {
  return TREBLE_KEYSIG[type].map((p) => p + CLEF_SHIFT[clef])
}

const SHARP_STEPS = [3, 0, 4, 1, 5, 2, 6]

/** Alteração (−1, 0, 1) que a armadura dá à nota de nome `step` (0 = Dó) */
export function keySigShift(keySig: number, step: number) {
  if (keySig > 0) return SHARP_STEPS.slice(0, keySig).includes(step) ? 1 : 0
  if (keySig < 0) return SHARP_STEPS.slice().reverse().slice(0, -keySig).includes(step) ? -1 : 0
  return 0
}

export const DYNAMICS: Dynamic[] = ['ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff']
export const DYN_VOL: Record<Dynamic, number> = { ppp: 0.025, pp: 0.05, p: 0.085, mp: 0.13, mf: 0.18, f: 0.25, ff: 0.33, fff: 0.42 }
