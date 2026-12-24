// Atalhos para escrever o conteúdo dos módulos: questões numeradas, notas, pausas e barras.
import type { BarStyle, ChoiceQuestion, FigureValue, FillQuestion, RhythmItem, RhythmSpec, Visual } from '#shared/types'

type NoteExtra = Partial<Omit<Extract<RhythmItem, { t: 'note' }>, 't' | 'v' | 'pos'>>
type ChoiceExtra = Partial<Pick<ChoiceQuestion, 'visual' | 'glyph' | 'staff' | 'optionVisuals' | 'explain'>>

export const n = (v: FigureValue, pos?: number, extra: NoteExtra = {}): RhythmItem => ({ t: 'note', v, pos, ...extra })
export const r = (v: FigureValue, dot?: 1 | 2): RhythmItem => ({ t: 'rest', v, dot })
export const bar = (style: BarStyle = 'single'): RhythmItem => ({ t: 'bar', style })
export const rhythm = (spec: RhythmSpec): Visual => ({ type: 'rhythm', spec })
export const fig = (value: FigureValue): Visual => ({ type: 'figures', items: [{ kind: 'note', value }] })

/**
 * Banco de questões de um módulo. As questões são numeradas na ordem em que aparecem.
 * Em `c` (múltipla escolha), a PRIMEIRA opção é a correta; a tela embaralha a ordem.
 */
export function bank(mod: number) {
  let k = 0
  const id = () => `m${mod}-q${String(++k).padStart(2, '0')}`
  return {
    c: (section: string, prompt: string, options: string[], extra: ChoiceExtra = {}): ChoiceQuestion => ({
      id: id(),
      section,
      type: 'choice',
      prompt,
      options,
      answer: 0,
      ...extra,
    }),
    f: (section: string, text: string, answers: string[], distractors: string[], explain?: string): FillQuestion => ({
      id: id(),
      section,
      type: 'fill',
      text,
      answers,
      distractors,
      explain,
    }),
  }
}
