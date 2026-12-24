import type { Dynamic, ModuleDef, RhythmItem, RhythmSpec, Visual } from '#shared/types'
import { bank, bar, n, rhythm } from './builder'

const { c, f } = bank(10)
const dyn = (text: Dynamic): Visual => ({ type: 'dyn', text })

const melodia = (first: Partial<Extract<RhythmItem, { t: 'note' }>>, last: Dynamic): RhythmItem[] => [
  n(4, 2, first), n(4, 3), n(4, 4), n(4, 3), bar(), n(4, 4), n(4, 5), n(2, 4, { dyn: last }), bar('final'),
]
const cresc: RhythmSpec = { timeSig: [4, 4], items: melodia({ dyn: 'p', hair: { type: 'cresc', span: 6 } }, 'f') }
const dim: RhythmSpec = { timeSig: [4, 4], items: melodia({ dyn: 'f', hair: { type: 'dim', span: 6 } }, 'p') }

export const modulo10: ModuleDef = {
  id: 10,
  title: 'Dinâmica',
  subtitle: 'Do pianissimo ao fortissimo, crescendo e decrescendo',
  available: true,

  theory: [
    {
      id: '10.1',
      title: 'Dinâmica',
      blocks: [
        {
          kind: 'def',
          term: 'Dinâmica',
          text: 'É a **variação da intensidade do som**: de um som mais fraco para um mais forte, ou o contrário.',
        },
        {
          kind: 'p',
          text: 'Na partitura, a intensidade é indicada por **abreviações de palavras italianas**, escritas perto da pauta. São oito graus. Toque em cada um para ouvir:',
        },
        { kind: 'dynamics' },
        {
          kind: 'tip',
          text: 'Para não decorar tudo: **p** é piano (suave) e **f** é forte. **Repetir a letra** aumenta o efeito (pp é mais suave que p). O **m** quer dizer mezzo (meio): **mp** e **mf** ficam no centro.',
        },
        {
          kind: 'warn',
          text: 'Tocar mais forte **não é** tocar mais rápido, e tocar mais suave **não é** tocar mais devagar. A dinâmica muda a **intensidade**; a velocidade continua a mesma.',
        },
      ],
    },
    {
      id: '10.2',
      title: 'Crescendo e decrescendo',
      blocks: [
        {
          kind: 'p',
          text: 'A intensidade também pode mudar **aos poucos**. Para isso há dois sinais em forma de ângulo, que também podem ser escritos por extenso ou abreviados:',
        },
        { kind: 'def', term: 'Crescendo (cresc.)', text: '**Aumento gradual** da intensidade. O sinal **abre**.' },
        { kind: 'def', term: 'Decrescendo (decresc.)', text: '**Diminuição gradual** da intensidade. O sinal **fecha**.' },
        {
          kind: 'compare',
          curveLabel: 'intensidade do som',
          tabs: [
            { label: 'Crescendo', spec: cresc, curve: [0.2, 0.32, 0.46, 0.6, 0.75, 0.9, 0.95], caption: 'Começa em **p** e vai ficando mais forte, nota a nota, até chegar ao **f**.', metronome: false, voice: 'organ', bpm: 88 },
            { label: 'Decrescendo', spec: dim, curve: [0.95, 0.85, 0.7, 0.55, 0.42, 0.28, 0.2], caption: 'Começa em **f** e vai ficando mais suave, até chegar ao **p**.', metronome: false, voice: 'organ', bpm: 88 },
          ],
        },
        { kind: 'tip', text: 'Leia o sinal como um desenho do som: onde as linhas estão **mais abertas**, o som é **mais forte**; onde elas **se encontram**, é mais fraco.' },
      ],
    },
  ],

  questions: [
    c('10.1', 'Dinâmica é a variação:', ['Da intensidade do som', 'Da altura do som', 'Da velocidade da música', 'Do timbre do instrumento']),
    c('10.1', 'O que significa esta indicação?', ['Suave', 'Forte', 'Muito forte', 'Meio forte'], { visual: dyn('p') }),
    c('10.1', 'O que significa esta indicação?', ['Forte', 'Suave', 'Meio suave', 'Extremamente suave'], { visual: dyn('f') }),
    c('10.1', 'O que significa esta indicação?', ['Meio forte', 'Meio suave', 'Muito forte', 'Suave'], { visual: dyn('mf') }),
    c('10.1', 'O que significa esta indicação?', ['Meio suave', 'Meio forte', 'Muito suave', 'Forte'], { visual: dyn('mp') }),
    c('10.1', 'Como se lê esta indicação?', ['Pianissimo', 'Piano', 'Mezzo piano', 'Fortissimo'], { visual: dyn('pp') }),
    c('10.1', 'Como se lê esta indicação?', ['Fortissimo', 'Forte', 'Mezzo forte', 'Pianissimo'], { visual: dyn('ff') }),
    c('10.1', 'Qual destas indicações é a mais FRACA?', ['ppp', 'pp', 'p', 'mp'], { optionVisuals: [dyn('ppp'), dyn('pp'), dyn('p'), dyn('mp')] }),
    c('10.1', 'Qual destas indicações é a mais FORTE?', ['fff', 'ff', 'f', 'mf'], { optionVisuals: [dyn('fff'), dyn('ff'), dyn('f'), dyn('mf')] }),
    c('10.1', 'Qual sequência vai do mais fraco ao mais forte?', ['p – mp – mf – f', 'f – mf – mp – p', 'mp – p – f – mf', 'mf – mp – p – f']),
    c('10.1', 'O que vem logo depois de "mf", em direção ao mais forte?', ['f', 'ff', 'mp', 'p'], { optionVisuals: [dyn('f'), dyn('ff'), dyn('mp'), dyn('p')] }),
    c('10.1', 'A letra "m" em mp e mf vem de mezzo, que quer dizer:', ['Meio', 'Muito', 'Mais', 'Menos']),
    c('10.1', 'Ao passar de p para f, a velocidade da música:', ['Continua a mesma', 'Aumenta', 'Diminui', 'Dobra']),
    f('10.1', 'Piano quer dizer ___ e forte indica som mais ___.', ['suave', 'intenso'], ['rápido', 'agudo', 'grave']),
    f('10.1', '"ff" se lê ___ e "pp" se lê ___.', ['fortissimo', 'pianissimo'], ['mezzo forte', 'crescendo']),
    c('10.2', 'O que é crescendo?', ['Aumento gradual da intensidade', 'Aumento gradual da velocidade', 'Diminuição gradual da intensidade', 'Notas cada vez mais agudas']),
    c('10.2', 'O que é decrescendo?', ['Diminuição gradual da intensidade', 'Diminuição gradual da velocidade', 'Aumento gradual da intensidade', 'Notas cada vez mais graves']),
    c('10.2', 'Que sinal aparece abaixo das notas deste trecho?', ['Crescendo', 'Decrescendo', 'Ligadura', 'Ritornello'], { visual: rhythm({ timeSig: [4, 4], items: [n(4, 2, { hair: { type: 'cresc', span: 3 } }), n(4, 3), n(4, 4), n(4, 5), bar()] }) }),
    c('10.2', 'E neste trecho, qual é o sinal?', ['Decrescendo', 'Crescendo', 'Fermata', 'Tercina'], { visual: rhythm({ timeSig: [4, 4], items: [n(4, 5, { hair: { type: 'dim', span: 3 } }), n(4, 4), n(4, 3), n(4, 2), bar()] }) }),
    c('10.2', 'Como este trecho deve soar?', ['Começa suave e vai ficando forte', 'Começa forte e vai ficando suave', 'Tudo forte', 'Tudo suave'], { visual: rhythm(cresc) }),
    c('10.2', '"Decresc." é a abreviação de:', ['Decrescendo', 'Descanso', 'Descendente', 'Dedilhado']),
    c('10.2', 'No sinal de crescendo, onde o som é mais forte?', ['No lado mais aberto', 'No lado onde as linhas se encontram', 'Sempre no meio', 'É igual o tempo todo']),
  ],
}
