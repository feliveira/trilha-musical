import type { Accidental, NoteStaffSpec } from '#shared/types'
import { NOTE_NAMES } from './music'

/**
 * Notas com acidentes, escalas maiores e o ciclo das quintas.
 * step: 0 = Dó … 6 = Si; acc: -1 bemol, 0 natural, 1 sustenido; oct: oitava (Dó4 = Dó central = "Dó3" no método).
 */
export interface Pitch {
  step: number
  acc: -1 | 0 | 1
  oct: number
}

export interface Key {
  step: number
  acc: -1 | 0 | 1
}

const SEMIS = [0, 2, 4, 5, 7, 9, 11]
export const SHARP = '♯'
export const FLAT = '♭'

export function pitchMidi(p: Pitch) {
  return 12 * (p.oct + 1) + SEMIS[p.step]! + p.acc
}

/** Posição na clave de sol (0 = 1ª linha, Mi) */
export function pitchPos(p: Pitch) {
  return p.oct * 7 + p.step - 30
}

export function accSymbol(acc: number) {
  return acc === 1 ? SHARP : acc === -1 ? FLAT : ''
}

export function accName(acc: number) {
  return acc === 1 ? 'sustenido' : acc === -1 ? 'bemol' : ''
}

export function accType(acc: number): Accidental | undefined {
  return acc === 1 ? 'sharp' : acc === -1 ? 'flat' : undefined
}

/** "Fá♯" */
export function pitchLabel(p: { step: number; acc: number }) {
  return `${NOTE_NAMES[p.step]}${accSymbol(p.acc)}`
}

/** "Fá sustenido" */
export function pitchLongName(p: { step: number; acc: number }) {
  return p.acc ? `${NOTE_NAMES[p.step]} ${accName(p.acc)}` : NOTE_NAMES[p.step]!
}

export function keyName(k: Key) {
  return `${pitchLabel(k)} Maior`
}

/** Padrão das escalas maiores, em semitons: T T st T T T st */
export const MAJOR_STEPS = [2, 2, 1, 2, 2, 2, 1]
export const MAJOR_PATTERN = ['T', 'T', 'st', 'T', 'T', 'T', 'st']

/** Escala maior (8 notas) a partir da tônica, na oitava indicada */
export function majorScale(k: Key, oct = 4): Pitch[] {
  const first: Pitch = { step: k.step, acc: k.acc, oct }
  const out = [first]
  let midi = pitchMidi(first)
  let step = k.step
  let o = oct
  for (const inc of MAJOR_STEPS) {
    midi += inc
    step++
    if (step === 7) {
      step = 0
      o++
    }
    const natural = pitchMidi({ step, acc: 0, oct: o })
    out.push({ step, acc: (midi - natural) as -1 | 0 | 1, oct: o })
  }
  return out
}

/** Escalas com sustenidos (cada uma começa na 5ª nota da anterior) */
export const SHARP_KEYS: Key[] = [
  { step: 0, acc: 0 },
  { step: 4, acc: 0 },
  { step: 1, acc: 0 },
  { step: 5, acc: 0 },
  { step: 2, acc: 0 },
  { step: 6, acc: 0 },
  { step: 3, acc: 1 },
  { step: 0, acc: 1 },
]

/** Escalas com bemóis (cada uma começa na 4ª nota da anterior) */
export const FLAT_KEYS: Key[] = [
  { step: 0, acc: 0 },
  { step: 3, acc: 0 },
  { step: 6, acc: -1 },
  { step: 2, acc: -1 },
  { step: 5, acc: -1 },
  { step: 1, acc: -1 },
  { step: 4, acc: -1 },
  { step: 0, acc: -1 },
]

/** Ordem em que os acidentes aparecem */
export const SHARP_ORDER: Key[] = [3, 0, 4, 1, 5, 2, 6].map((step) => ({ step, acc: 1 as const }))
export const FLAT_ORDER: Key[] = [6, 2, 5, 1, 4, 0, 3].map((step) => ({ step, acc: -1 as const }))

/** Oitava em que a escala fica bem na pauta (tônicas agudas começam uma oitava abaixo) */
export function scaleOctave(k: Key) {
  return k.step >= 5 ? 3 : 4
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'I']

/** Escala maior pronta para a pauta, com graus e marcas de tom/semitom */
export function scaleSpec(
  k: Key,
  o: { degrees?: boolean; steps?: boolean; labels?: boolean; highlight?: (p: Pitch, i: number) => boolean } = {},
): NoteStaffSpec {
  const notes = majorScale(k, scaleOctave(k))
  return {
    events: notes.map((p, i) => ({
      notes: [{ pos: pitchPos(p), acc: accType(p.acc), hl: o.highlight?.(p, i) }],
      label: o.labels === false ? undefined : pitchLabel(p),
      sub: o.degrees ? ROMAN[i] : undefined,
    })),
    steps: o.steps ? MAJOR_PATTERN.map((text, from) => ({ from, text })) : undefined,
  }
}

export const DEGREES = [
  { roman: 'I', name: 'Tônica', hint: 'dá nome à escala' },
  { roman: 'II', name: 'Supertônica', hint: 'logo acima da tônica' },
  { roman: 'III', name: 'Mediante', hint: 'no meio, entre a tônica e a dominante' },
  { roman: 'IV', name: 'Subdominante', hint: 'logo abaixo da dominante' },
  { roman: 'V', name: 'Dominante', hint: 'o grau mais importante depois da tônica' },
  { roman: 'VI', name: 'Superdominante', hint: 'logo acima da dominante' },
  { roman: 'VII', name: 'Sensível', hint: 'a meio tom da tônica, "pede" para voltar a ela' },
]
