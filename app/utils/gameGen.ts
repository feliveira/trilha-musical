import type { FigureValue } from '#shared/types'
import { FLAT_KEYS, FLAT_ORDER, SHARP_KEYS, SHARP_ORDER, keyName, pitchLabel, type Key } from './scales'
import { shuffle } from './music'

export interface SomaRound {
  parts: FigureValue[]
  answer: FigureValue
  options: FigureValue[]
}

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)]!

/** Gera figuras que, somadas, equivalem a uma única figura (ex.: colcheia + colcheia = semínima) */
export function genSomaRound(prev?: SomaRound): SomaRound {
  for (let attempt = 0; attempt < 20; attempt++) {
    const target = pick([64, 32, 32, 16, 16, 16, 8, 8])
    let parts = [target]
    const splits = 1 + Math.floor(Math.random() * 3)
    for (let s = 0; s < splits; s++) {
      const idxs = parts.map((u, i) => (u >= 8 ? i : -1)).filter((i) => i >= 0)
      if (!idxs.length) break
      const i = pick(idxs)
      const half = parts[i]! / 2
      parts.splice(i, 1, half, half)
    }
    parts = shuffle(parts)
    const answer = unitsToValue(target)!
    const values = parts.map((u) => unitsToValue(u)!)
    const key = values.join(',')
    if (prev && prev.parts.join(',') === key) continue

    const near = [target * 2, target / 2, target / 4, target * 4, target / 8]
      .filter((u) => u >= 1 && u <= 64 && Number.isInteger(u))
      .map((u) => unitsToValue(u)!)
      .filter((v) => v !== answer)
    const distractors = shuffle(Array.from(new Set(near))).slice(0, 3)
    return { parts: values, answer, options: shuffle([answer, ...distractors]) }
  }
  return { parts: [8, 8], answer: 4, options: shuffle([4, 2, 8, 1] as FigureValue[]) }
}

// ---------- jogos de escalas ----------

export interface QuizOption {
  id: string
  label: string
}

export interface ScaleRound {
  key: Key
  options: QuizOption[]
  answerId: string
}

const keyId = (k: { step: number; acc: number }) => `${k.step}:${k.acc}`

/** "Nome da escala": mostra uma escala maior e pergunta qual é */
export function genScaleRound(sharp: boolean, prev?: ScaleRound): ScaleRound {
  const list = (sharp ? SHARP_KEYS : FLAT_KEYS).slice(1)
  let key = pick(list)
  while (prev && keyId(key) === prev.answerId) key = pick(list)
  const others = shuffle(list.filter((k) => keyId(k) !== keyId(key))).slice(0, 3)
  const options = shuffle([key, ...others]).map((k) => ({ id: keyId(k), label: keyName(k) }))
  return { key, options, answerId: keyId(key) }
}

export interface AccRound {
  /** Índice da escala atual na sequência (0 = Dó Maior) */
  index: number
  current: Key
  next: Key
  have: Key[]
  answer: Key
  options: QuizOption[]
  answerId: string
}

/** "Próximo acidente": qual sustenido/bemol entra para formar a próxima escala */
export function genAccRound(sharp: boolean, prev?: AccRound): AccRound {
  const keys = sharp ? SHARP_KEYS : FLAT_KEYS
  const order = sharp ? SHARP_ORDER : FLAT_ORDER
  let index = Math.floor(Math.random() * 7)
  while (prev && index === prev.index) index = Math.floor(Math.random() * 7)
  const have = order.slice(0, index)
  const answer = order[index]!
  const fresh = shuffle(order.slice(index + 1))
  const pool = [...fresh, ...shuffle(have)].slice(0, 3)
  const options = shuffle([answer, ...pool]).map((k) => ({ id: keyId(k), label: pitchLabel(k) }))
  return { index, current: keys[index]!, next: keys[index + 1]!, have, answer, options, answerId: keyId(answer) }
}
