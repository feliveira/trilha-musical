import type { ModuleDef, RhythmItem, RhythmSpec } from '#shared/types'
import { bank, bar, n, rhythm } from './builder'

const { c, f } = bank(15)

const frase = (rall: boolean): RhythmItem[] => [
  n(4, 2), n(4, 3), n(4, 4), n(4, 5), bar(),
  n(2, 6), n(2, 4), bar(),
  n(4, 3, rall ? { text: 'poco rall.', hl: true } : {}), n(4, 2), n(4, 1), n(4, -1), bar(),
  n(1, -2), bar('final'),
]
const comRall: RhythmSpec = { timeSig: [4, 4], items: frase(true), rallFrom: 6 }
const semRall: RhythmSpec = { timeSig: [4, 4], items: frase(false) }
const indevido: RhythmSpec = { timeSig: [4, 4], items: frase(false), rallFrom: 6 }

export const modulo15: ModuleDef = {
  id: 15,
  title: 'Andamento',
  subtitle: 'Velocidade dos hinos e poco rallentando',
  available: true,

  theory: [
    {
      id: '15.1',
      title: 'Andamento',
      blocks: [
        { kind: 'def', term: 'Andamento', text: 'É a **indicação de velocidade** colocada no **início da música**.' },
        {
          kind: 'p',
          text: 'Nos hinos, a indicação traz **dois números**: a velocidade **mínima** e a **máxima** em que o hino deve ser entoado. O recomendado é ficar **na média** entre as duas.',
        },
        { kind: 'tempoRange', min: 60, max: 80 },
        {
          kind: 'p',
          text: 'Neste exemplo, o hino vai de **60 a 80 semínimas por minuto**. A média é **70**. Para achar a média, some os dois números e divida por 2.',
        },
        { kind: 'warn', text: 'Os números são **limites**: não toque mais devagar que o mínimo nem mais rápido que o máximo.' },
      ],
    },
    {
      id: '15.2',
      title: 'Poco rallentando',
      blocks: [
        {
          kind: 'def',
          term: 'Poco rallentando (poco rall.)',
          text: 'Indica uma **pequena redução da velocidade**, feita **aos poucos**.',
        },
        {
          kind: 'p',
          text: 'A redução começa **exatamente na nota que está abaixo da letra "p"** da palavra poco. Ouça e veja a curva da velocidade:',
        },
        {
          kind: 'compare',
          curveLabel: 'velocidade',
          tabs: [
            { label: 'Com poco rall.', spec: comRall, curve: [0.85, 0.85, 0.85, 0.84, 0.76, 0.66, 0.56], caption: 'A velocidade diminui **um pouco**, a partir da nota embaixo do **p**.', bpm: 96, voice: 'organ', metronome: false },
            { label: 'Sem indicação', spec: semRall, curve: [0.85, 0.85, 0.85, 0.85, 0.85, 0.85, 0.85], caption: 'Sem indicação, a velocidade fica **igual do começo ao fim**.', bpm: 96, voice: 'organ', metronome: false },
          ],
        },
        { kind: 'tip', text: '"Poco" quer dizer **pouco**. É uma redução discreta e gradual, e não uma freada.' },
      ],
    },
    {
      id: '15.3',
      title: 'Modificação indevida do andamento',
      blocks: [
        {
          kind: 'p',
          text: 'O andamento só muda **onde houver indicação**. Um costume a evitar é atrasar a música por conta própria.',
        },
        {
          kind: 'compare',
          curveLabel: 'velocidade',
          tabs: [
            { label: 'Certo', good: true, spec: semRall, curve: [0.85, 0.85, 0.85, 0.85, 0.85, 0.85, 0.85], caption: 'Não há indicação: o final da frase mantém a velocidade.', bpm: 96, voice: 'organ' },
            { label: 'Errado', good: false, spec: indevido, curve: [0.85, 0.85, 0.85, 0.84, 0.74, 0.62, 0.5], caption: 'O final da frase foi **atrasado sem indicação** na partitura.', bpm: 96, voice: 'organ' },
          ],
        },
        {
          kind: 'doDont',
          do: ['Reduzir a velocidade **só onde está escrito** poco rall.', 'Voltar à **mesma velocidade** depois da fermata'],
          dontTitle: 'Não faça',
          dont: ['Atrasar nos **finais de frase**', 'Atrasar na **retomada depois da fermata**'],
        },
      ],
    },
  ],

  questions: [
    c('15.1', 'O que é andamento?', ['A indicação de velocidade no início da música', 'A indicação de intensidade do som', 'A armadura de clave', 'O número de compassos']),
    c('15.1', 'Um hino indica semínima = 60 – 80. O que significa o 60?', ['A velocidade mínima', 'A velocidade máxima', 'O número do hino', 'A quantidade de compassos']),
    c('15.1', 'Qual andamento é recomendado para um hino marcado 60 – 80?', ['70', '60', '80', '140'], { explain: '(60 + 80) ÷ 2 = 70.' }),
    c('15.1', 'Um hino indica semínima = 66 – 84. Qual é a média?', ['75', '66', '84', '72'], { explain: '(66 + 84) ÷ 2 = 75.' }),
    c('15.1', 'Um hino indica semínima = 50 – 66. Qual é a média?', ['58', '56', '60', '66'], { explain: '(50 + 66) ÷ 2 = 58.' }),
    c('15.1', 'Um hino marcado 60 – 80 está sendo tocado a 92. O andamento está:', ['Acima do limite máximo', 'Dentro dos limites', 'Abaixo do mínimo', 'Na média']),
    f('15.1', 'Os dois números da marcação são o andamento ___ e o andamento ___.', ['mínimo', 'máximo'], ['médio', 'forte', 'final']),
    c('15.2', 'O que significa "poco rallentando"?', ['Pequena redução gradual da velocidade', 'Aumento gradual da velocidade', 'Redução da intensidade do som', 'Parada completa']),
    c('15.2', 'Como "poco rallentando" aparece abreviado?', ['poco rall.', 'cresc.', 'M.M.', 'pp']),
    c('15.2', 'Em qual nota começa a redução do poco rall.?', ['Na nota abaixo da letra "p"', 'Na última nota do trecho', 'Na nota abaixo do ponto final', 'No compasso seguinte']),
    c('15.2', 'O que muda com esta indicação?', ['A velocidade diminui um pouco, aos poucos', 'O som fica mais forte', 'A música para', 'A velocidade aumenta'], { visual: rhythm({ timeSig: [4, 4], items: [n(4, 3, { text: 'poco rall.' }), n(4, 2), n(4, 1), n(4, 0), bar(), n(1, 0), bar('final')] }) }),
    c('15.2', 'Como deve ser a redução no poco rallentando?', ['Pequena e gradual', 'Grande e repentina', 'De metade da velocidade', 'Só na última nota']),
    c('15.2', 'Qual é a diferença entre decrescendo e rallentando?', ['Decrescendo diminui a intensidade; rallentando diminui a velocidade', 'Decrescendo diminui a velocidade; rallentando diminui a intensidade', 'Os dois diminuem a velocidade', 'Os dois diminuem a intensidade']),
    c('15.3', 'Quando o andamento pode ser modificado?', ['Só onde houver indicação', 'Em todo final de frase', 'Sempre que o músico quiser', 'Depois de toda fermata']),
    c('15.3', 'O final de uma frase não tem nenhuma indicação. O músico deve:', ['Manter a velocidade', 'Diminuir a velocidade', 'Acelerar', 'Fazer uma fermata']),
    c('15.3', 'Depois de uma fermata, sem outra indicação, a música volta:', ['Na mesma velocidade de antes', 'Mais devagar', 'Mais rápido', 'Na velocidade mínima']),
    c('15.3', 'Qual destas atitudes está ERRADA?', ['Atrasar todo final de frase', 'Fazer o poco rall. onde está escrito', 'Manter a velocidade sem indicação', 'Usar a média das marcações']),
    f('15.3', 'O ___ só deve mudar onde houver ___ na partitura.', ['andamento', 'indicação'], ['compasso', 'fermata', 'timbre']),
  ],
}
