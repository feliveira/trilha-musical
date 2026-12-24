import type { ConductBeats, ModuleDef, Visual } from '#shared/types'
import { bank, bar, fig, n } from './builder'

const { c, f } = bank(7)
const ks = (count: number, clef?: 'treble' | 'bass' | 'alto'): Visual => ({ type: 'keySig', count, clef })
const sig = (top: number, bottom: number): Visual => ({ type: 'timeSig', top, bottom })
const conduct = (beats: ConductBeats, extra: Partial<Extract<Visual, { type: 'conduct' }>> = {}): Visual => ({ type: 'conduct', beats, ...extra })

const LEMBRETES = [
  'Posicione a mão **na altura do peito** e **bata** a mão no ponto 1.',
  'Cada movimento **começa com a batida** num ponto e só **termina quando a mão chega** ao ponto seguinte.',
  'Movimente **apenas o braço**, e não o pulso, sempre **dentro da janela de movimento**.',
]

export const modulo07: ModuleDef = {
  id: 7,
  title: 'Armadura de clave, 9 e 12',
  subtitle: 'Armadura de clave, nome da escala e os compassos em 9 e em 12',
  available: true,

  theory: [
    {
      id: '7.1',
      title: 'Armadura de clave',
      blocks: [
        {
          kind: 'def',
          term: 'Armadura de clave',
          text: 'É o conjunto de **acidentes fixos** escritos **entre a clave e a fórmula de compasso**.',
        },
        {
          kind: 'p',
          text: 'Na fase 6 você escreveu os acidentes ao lado de cada nota da escala. Para não repetir isso na música inteira, eles são escritos **uma vez só**, no começo da pauta. A partir daí, **todas as notas com aqueles nomes** ficam alteradas, **em qualquer oitava**.',
        },
        {
          kind: 'rhythm',
          spec: {
            clef: 'treble',
            keySig: 2,
            timeSig: [4, 4],
            lyrics: ['Fá♯', 'Sol', 'Dó♯', 'Fá♯'],
            items: [n(4, 1, { hl: true }), n(4, 2), n(4, 5, { hl: true }), n(4, 8, { hl: true }), bar('final')],
          },
          caption: 'Com Fá♯ e Dó♯ na armadura, os dois Fás (o grave e o agudo) e o Dó já são tocados com sustenido.',
        },
        {
          kind: 'warn',
          text: 'As notas aparecem na pauta **sem o acidente ao lado**. É preciso **olhar a armadura antes de começar** e lembrar dela até o fim.',
        },
      ],
    },
    {
      id: '7.2',
      title: 'Armadura com sustenidos',
      blocks: [
        {
          kind: 'def',
          term: 'Ordem dos sustenidos',
          text: '**Fá – Dó – Sol – Ré – Lá – Mi – Si**. Eles sempre entram na armadura nesta ordem.',
        },
        {
          kind: 'def',
          term: 'Como achar o nome da escala',
          text: 'Olhe o **último sustenido** e suba **uma nota**. Ex.: o último é Dó♯; uma nota acima está o Ré: **Ré Maior**.',
        },
        { kind: 'keySig', start: 'sharp' },
        {
          kind: 'warn',
          text: 'Se a nota que dá nome à escala **já tem sustenido na armadura**, o nome também leva "sustenido". Com 6 sustenidos, o Fá já é Fá♯: a escala é **Fá sustenido Maior**. Com 7, é **Dó sustenido Maior**.',
        },
      ],
    },
    {
      id: '7.3',
      title: 'Armadura com bemóis',
      blocks: [
        {
          kind: 'def',
          term: 'Ordem dos bemóis',
          text: '**Si – Mi – Lá – Ré – Sol – Dó – Fá**: a ordem dos sustenidos **de trás para a frente**.',
        },
        {
          kind: 'def',
          term: 'Como achar o nome da escala',
          text: 'O nome é o do **penúltimo bemol**. Ex.: Si♭, Mi♭ e Lá♭; o penúltimo é Mi♭: **Mi bemol Maior**.',
        },
        { kind: 'keySig', start: 'flat' },
        {
          kind: 'tip',
          text: 'Só uma armadura de bemóis foge da regra: com **um bemol** não há penúltimo. Decore: **1 bemol = Fá Maior**.',
        },
        {
          kind: 'warn',
          text: 'Nas outras, a nota que dá nome à escala já está com bemol na armadura, e o nome leva a palavra "bemol": é **Si bemol Maior**, e não Si Maior.',
        },
      ],
    },
    {
      id: '7.4',
      title: 'Fórmula de compasso em 9',
      blocks: [
        {
          kind: 'p',
          text: 'Quando o **número de cima é 9**, o compasso tem **9 pulsos**. O **número de baixo** mostra a figura que vale cada pulso (ou movimento): 8 é a colcheia, 4 é a semínima.',
        },
        { kind: 'meters', sigs: [[9, 8]] },
        { kind: 'tip', text: 'Os 9 pulsos se agrupam de 3 em 3, formando 3 tempos: **1** 2 3 **4** 5 6 **7** 8 9.' },
      ],
    },
    {
      id: '7.5',
      title: 'Movimento de solfejo em 9',
      blocks: [
        {
          kind: 'p',
          text: 'O movimento em 9 parte do **movimento em 3**, com **cada tempo dividido em 3 pulsos**: 1, 2 e 3 embaixo, indo para dentro; 4, 5 e 6 para fora; 7, 8 e 9 voltando por cima. Do 9, a mão desce para o 1.',
        },
        { kind: 'conducting', beats: 9 },
        {
          kind: 'tip',
          text: '**Movimento alternativo:** os compassos em 9 também podem ser conduzidos com o **movimento em 3**, agrupando **3 pulsos em cada tempo**. Toque em **Em 3** no desenho para ver.',
        },
        { kind: 'steps', items: LEMBRETES },
      ],
    },
    {
      id: '7.6',
      title: 'Fórmula de compasso em 12',
      blocks: [
        {
          kind: 'p',
          text: 'Quando o **número de cima é 12**, o compasso tem **12 pulsos**. O número de baixo continua indicando a figura que vale cada pulso.',
        },
        { kind: 'meters', sigs: [[12, 8]] },
        { kind: 'tip', text: 'Os 12 pulsos formam 4 tempos de 3 pulsos: **1** 2 3 **4** 5 6 **7** 8 9 **10** 11 12.' },
      ],
    },
    {
      id: '7.7',
      title: 'Movimento de solfejo em 12',
      blocks: [
        {
          kind: 'p',
          text: 'O movimento em 12 parte do **movimento em 4**, com **3 pulsos em cada tempo**: 1, 2 e 3 embaixo; 4, 5 e 6 para dentro; 7, 8 e 9 para fora; 10, 11 e 12 em cima. Do 12, a mão desce para o 1.',
        },
        { kind: 'conducting', beats: 12 },
        {
          kind: 'tip',
          text: '**Movimento alternativo:** os compassos em 12 também podem ser conduzidos com o **movimento em 4**, agrupando **3 pulsos em cada tempo**. Toque em **Em 4** no desenho para ver.',
        },
        { kind: 'steps', items: LEMBRETES },
      ],
    },
  ],

  questions: [
    // ---- 7.1 ----
    c('7.1', 'O que é a armadura de clave?', ['Os acidentes fixos entre a clave e a fórmula de compasso', 'O conjunto das três claves', 'As barras do início da pauta', 'A indicação de velocidade do hino']),
    c('7.1', 'Onde a armadura de clave é escrita?', ['Entre a clave e a fórmula de compasso', 'Depois da fórmula de compasso', 'Antes da clave', 'No fim da pauta']),
    c('7.1', 'A armadura tem Fá♯. Quais Fás da música são alterados?', ['Todos, em qualquer oitava', 'Só o Fá da 5ª linha', 'Só o primeiro Fá de cada compasso', 'Só o último Fá da música']),
    f('7.1', 'A armadura altera todas as notas de mesmo ___, em qualquer ___.', ['nome', 'oitava'], ['tempo', 'compasso', 'ritmo']),
    // ---- 7.2 ----
    c('7.2', 'Qual é a ordem dos sustenidos na armadura?', ['Fá Dó Sol Ré Lá Mi Si', 'Si Mi Lá Ré Sol Dó Fá', 'Dó Ré Mi Fá Sol Lá Si', 'Fá Sol Lá Si Dó Ré Mi']),
    c('7.2', 'Na armadura com sustenidos, como achamos o nome da escala?', ['Uma nota acima do último sustenido', 'O nome do penúltimo sustenido', 'O nome do primeiro sustenido', 'Uma nota abaixo do último sustenido']),
    c('7.2', 'Qual escala tem esta armadura?', ['Sol Maior', 'Fá Maior', 'Ré Maior', 'Fá♯ Maior'], { visual: ks(1), explain: 'O último sustenido é Fá♯. Uma nota acima: Sol.' }),
    c('7.2', 'Qual escala tem esta armadura?', ['Ré Maior', 'Sol Maior', 'Dó Maior', 'Lá Maior'], { visual: ks(2), explain: 'O último sustenido é Dó♯. Uma nota acima: Ré.' }),
    c('7.2', 'E esta armadura, na clave de Fá?', ['Lá Maior', 'Mi Maior', 'Sol Maior', 'Ré Maior'], { visual: ks(3, 'bass'), explain: 'O último sustenido é Sol♯. Uma nota acima: Lá.' }),
    c('7.2', 'Qual escala tem esta armadura?', ['Mi Maior', 'Ré Maior', 'Lá Maior', 'Si Maior'], { visual: ks(4), explain: 'O último sustenido é Ré♯. Uma nota acima: Mi.' }),
    c('7.2', 'Qual escala tem 6 sustenidos na armadura?', ['Fá sustenido Maior', 'Fá Maior', 'Si Maior', 'Dó sustenido Maior'], { visual: ks(6), explain: 'O último é Mi♯; uma nota acima está o Fá, que já é sustenido na armadura.' }),
    c('7.2', 'Por que, com 6 sustenidos, a escala se chama Fá SUSTENIDO Maior?', ['Porque o Fá já é sustenido na armadura', 'Porque toda escala leva a palavra sustenido', 'Porque o Fá é a última nota', 'Porque são muitos acidentes']),
    // ---- 7.3 ----
    c('7.3', 'A ordem dos bemóis é:', ['A ordem dos sustenidos de trás para a frente', 'Igual à ordem dos sustenidos', 'A ordem da escala de Dó', 'Livre: cada música usa uma']),
    c('7.3', 'Na armadura com bemóis, o nome da escala é:', ['O do penúltimo bemol', 'O do último bemol', 'Uma nota acima do último bemol', 'O do primeiro bemol']),
    c('7.3', 'Qual escala tem esta armadura?', ['Fá Maior', 'Si♭ Maior', 'Sol Maior', 'Dó Maior'], { visual: ks(-1), explain: 'Um só bemol: não há penúltimo. É a armadura para decorar: Fá Maior.' }),
    c('7.3', 'Qual escala tem esta armadura?', ['Si♭ Maior', 'Mi♭ Maior', 'Fá Maior', 'Si Maior'], { visual: ks(-2), explain: 'Si♭ e Mi♭: o penúltimo é Si♭.' }),
    c('7.3', 'E esta armadura, na clave de Fá?', ['Mi♭ Maior', 'Lá♭ Maior', 'Si♭ Maior', 'Mi Maior'], { visual: ks(-3, 'bass'), explain: 'Si♭, Mi♭ e Lá♭: o penúltimo é Mi♭.' }),
    c('7.3', 'Qual escala tem esta armadura?', ['Lá♭ Maior', 'Ré♭ Maior', 'Mi♭ Maior', 'Lá Maior'], { visual: ks(-4), explain: 'Si♭, Mi♭, Lá♭ e Ré♭: o penúltimo é Lá♭.' }),
    c('7.3', 'Uma armadura sem nenhum acidente é de qual escala?', ['Dó Maior', 'Fá Maior', 'Sol Maior', 'Lá Maior'], { visual: ks(0) }),
    f('7.3', 'Com sustenidos, olhamos o ___ e subimos uma nota. Com bemóis, o nome é o do ___.', ['último', 'penúltimo'], ['primeiro', 'segundo']),
    // ---- 7.4 e 7.5 ----
    c('7.4', 'O que esta fórmula indica?', ['9 pulsos; a colcheia vale 1 pulso', '8 pulsos; a colcheia vale 1 pulso', '9 pulsos; a semínima vale 1 pulso', '9 compassos de 8 tempos'], { visual: sig(9, 8) }),
    c('7.4', 'Na fórmula em 9, como os pulsos se agrupam?', ['3 grupos de 3 pulsos', '9 grupos de 1 pulso', '4 grupos de 2 pulsos', '2 grupos de 4 pulsos']),
    c('7.5', 'O movimento em 9 parte de qual movimento?', ['Do movimento em 3', 'Do movimento em 4', 'Do movimento em 2', 'Do movimento em 6']),
    c('7.5', 'Este desenho mostra o movimento em:', ['9', '12', '6', '3'], { visual: conduct(9, { hideNumbers: true }) }),
    c('7.5', 'Qual é o movimento alternativo para compassos em 9?', ['Em 3, com 3 pulsos em cada tempo', 'Em 2, com 4 pulsos em cada tempo', 'Em 4, com 2 pulsos em cada tempo', 'Não existe alternativa']),
    // ---- 7.6 e 7.7 ----
    c('7.6', 'Na fórmula 12/8, qual figura vale 1 pulso?', ['Colcheia', 'Semínima', 'Mínima', 'Semicolcheia'], { visual: sig(12, 8), optionVisuals: [fig(8), fig(4), fig(2), fig(16)] }),
    c('7.6', 'Quantos pulsos tem um compasso 12/8?', ['12', '8', '4', '3'], { visual: sig(12, 8) }),
    c('7.7', 'Este desenho mostra o movimento em:', ['12', '9', '4', '6'], { visual: conduct(12, { hideNumbers: true }) }),
    c('7.7', 'Qual é o movimento alternativo para compassos em 12?', ['Em 4, com 3 pulsos em cada tempo', 'Em 3, com 4 pulsos em cada tempo', 'Em 6, com 2 pulsos em cada tempo', 'Em 2, com 6 pulsos em cada tempo']),
    c('7.7', 'Conduzindo 12/8 em 4, em quais pulsos a mão bate?', ['1, 4, 7 e 10', '1, 3, 6 e 9', '3, 6, 9 e 12', '1, 2, 3 e 4']),
    f('7.7', 'O movimento em 9 divide o movimento em ___; o movimento em 12 divide o movimento em ___.', ['3', '4'], ['2', '6']),
  ],
}
