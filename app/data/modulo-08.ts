import type { ModuleDef, RhythmSpec, Visual } from '#shared/types'
import { bank, bar, n, rhythm } from './builder'
import { ACC_GLYPH } from '~/utils/keysig'

const { c, f } = bank(8)
const ks = (count: number): Visual => ({ type: 'keySig', count })

const validade: RhythmSpec = {
  clef: 'treble',
  timeSig: [4, 4],
  lyrics: ['Fá♯', 'Sol', 'Fá♯', 'Lá', 'Fá', 'Sol', 'Mi'],
  items: [n(4, 1, { acc: 'sharp', hl: true }), n(4, 2), n(4, 1, { hl: true }), n(4, 3), bar(), n(4, 1), n(4, 2), n(2, 0), bar('final')],
}
const bequadro: RhythmSpec = {
  clef: 'treble',
  keySig: 1,
  timeSig: [4, 4],
  lyrics: ['Fá♯', 'Sol', 'Fá', 'Fá', 'Fá♯', 'Sol'],
  items: [n(4, 1), n(4, 2), n(4, 1, { acc: 'natural', hl: true }), n(4, 1, { hl: true }), bar(), n(2, 1), n(2, 2), bar('final')],
}
const precaucao: RhythmSpec = {
  clef: 'treble',
  keySig: 1,
  timeSig: [4, 4],
  lyrics: ['Mi', 'Fá', 'Sol', 'Fá♯', 'Sol'],
  items: [n(4, 0), n(4, 1, { acc: 'natural' }), n(2, 2), bar(), n(2, 1, { acc: 'sharp', hl: true }), n(2, 2), bar('final')],
}
const PASSO = [n(4, 3), n(4, 4), n(4, 3), n(4, 1), bar()]

export const modulo08: ModuleDef = {
  id: 8,
  title: 'Tonalidade e acidentes',
  subtitle: 'Tonalidade, acidentes ocorrentes, bequadro e acidentes de precaução',
  available: true,

  theory: [
    {
      id: '8.1',
      title: 'Tonalidade',
      blocks: [
        {
          kind: 'def',
          term: 'Tonalidade',
          text: 'É a organização da música em torno da **nota principal da escala**: a **tônica** (I grau).',
        },
        {
          kind: 'p',
          text: 'Pense na tônica como a **casa** da melodia: ela sai, passeia pelas outras notas e só parece terminar quando **volta para casa**. Ouça a diferença:',
        },
        {
          kind: 'compare',
          tabs: [
            {
              label: 'Termina na tônica',
              spec: { clef: 'treble', keySig: 2, timeSig: [4, 4], items: [...PASSO, n(2, 0), n(2, -1, { hl: true }), bar('final')] },
              caption: 'Em Ré Maior, a melodia chega ao **Ré** e dá a sensação de **repouso**: terminou.',
              metronome: false,
              voice: 'organ',
            },
            {
              label: 'Termina em outra nota',
              spec: { clef: 'treble', keySig: 2, timeSig: [4, 4], items: [...PASSO, n(2, 1), n(2, 0, { hl: true }), bar('final')] },
              caption: 'Parando no **Mi**, a música fica **suspensa**, como uma frase sem ponto final.',
              metronome: false,
              voice: 'organ',
            },
          ],
        },
        {
          kind: 'def',
          term: 'Como identificar a tonalidade',
          text: 'Do mesmo jeito que o nome das escalas: pela **armadura de clave**. Ex.: 2 sustenidos (Fá e Dó); uma nota acima do último está o Ré: a tonalidade é **Ré Maior**.',
        },
        { kind: 'tip', text: 'Abra o hinário em qualquer hino, olhe a armadura e diga a tonalidade. Com **sustenidos**, uma nota acima do último; com **bemóis**, o penúltimo.' },
      ],
    },
    {
      id: '8.2',
      title: 'Acidentes ocorrentes',
      blocks: [
        {
          kind: 'p',
          text: 'Além dos acidentes **fixos** da armadura, podem aparecer acidentes **no meio da música**, ao lado de uma nota.',
        },
        {
          kind: 'def',
          term: 'Acidente ocorrente',
          text: 'Acidente escrito **à esquerda de uma nota**. Altera essa nota e as **outras de mesmo nome e mesma altura**, mas **só dentro daquele compasso**.',
        },
        {
          kind: 'rhythm',
          spec: validade,
          caption: 'O sustenido foi escrito uma vez e valeu para os dois Fás do 1º compasso. Depois da barra, o Fá volta a ser natural.',
        },
        {
          kind: 'warn',
          text: 'A barra de compasso **encerra o efeito** do acidente ocorrente. Já a **armadura** vale para a música toda.',
        },
      ],
    },
    {
      id: '8.3',
      title: 'Os cinco acidentes',
      blocks: [
        { kind: 'p', text: 'Você já conhece o sustenido e o bemol. Há mais três: o **dobrado sustenido**, o **dobrado bemol** e o **bequadro**. Toque em cada um:' },
        { kind: 'fiveAccidentals' },
        { kind: 'def', term: 'Dobrado sustenido', text: '**Eleva** a nota em **dois semitons** (um tom).' },
        { kind: 'def', term: 'Dobrado bemol', text: '**Abaixa** a nota em **dois semitons** (um tom).' },
        {
          kind: 'def',
          term: 'Bequadro',
          text: '**Anula** as alterações da nota, venham elas da **armadura** ou de um **acidente ocorrente**: a nota volta a ser natural.',
        },
        {
          kind: 'rhythm',
          spec: bequadro,
          caption: 'Com Fá♯ na armadura, o bequadro deixa os dois Fás seguintes naturais. No compasso seguinte, vale de novo a armadura.',
        },
        { kind: 'tip', text: 'O bequadro também é um acidente ocorrente: só vale **dentro do compasso** onde aparece.' },
      ],
    },
    {
      id: '8.4',
      title: 'Acidentes de precaução',
      blocks: [
        {
          kind: 'def',
          term: 'Acidente de precaução',
          text: 'Acidente escrito ao lado de uma nota que **já tem aquela alteração**, pela armadura ou por um acidente do mesmo compasso. Serve só para **evitar erros de leitura**.',
        },
        {
          kind: 'rhythm',
          spec: precaucao,
          caption: 'O Fá do 2º compasso já seria sustenido por causa da armadura. O sinal foi repetido como lembrete, porque o compasso anterior tinha um Fá natural.',
        },
        { kind: 'tip', text: 'O acidente de precaução **não muda o som**: sem ele, a nota seria tocada do mesmo jeito.' },
      ],
    },
  ],

  questions: [
    // ---- 8.1 ----
    c('8.1', 'Tonalidade é a organização da música em torno de qual nota?', ['Da tônica (I grau)', 'Da dominante (V grau)', 'Da sensível (VII grau)', 'Da nota mais aguda']),
    c('8.1', 'O que usamos para identificar a tonalidade de um hino?', ['A armadura de clave', 'A fórmula de compasso', 'A marcação de velocidade', 'O número do hino']),
    c('8.1', 'Qual é a tonalidade desta armadura?', ['Lá Maior', 'Ré Maior', 'Mi Maior', 'Sol Maior'], { visual: ks(3), explain: 'O último sustenido é Sol♯; uma nota acima: Lá.' }),
    c('8.1', 'Qual é a tonalidade desta armadura?', ['Mi♭ Maior', 'Si♭ Maior', 'Lá♭ Maior', 'Fá Maior'], { visual: ks(-3), explain: 'Si♭, Mi♭, Lá♭: o penúltimo é Mi♭.' }),
    c('8.1', 'Uma melodia em Ré Maior dá sensação de repouso quando termina em qual nota?', ['Ré', 'Mi', 'Dó♯', 'Sol']),
    c('8.1', 'Um hino sem acidentes na armadura está em qual tonalidade?', ['Dó Maior', 'Fá Maior', 'Sol Maior', 'Não tem tonalidade']),
    // ---- 8.2 ----
    c('8.2', 'Até quando vale um acidente ocorrente?', ['Até o fim do compasso', 'Até o fim da música', 'Só naquela nota', 'Até a próxima fermata']),
    c('8.2', 'Onde o acidente ocorrente é escrito?', ['À esquerda da nota', 'À direita da nota', 'Entre a clave e a fórmula de compasso', 'Acima da pauta']),
    c('8.2', 'Neste trecho, o 2º Fá do primeiro compasso é tocado como:', ['Fá sustenido', 'Fá natural', 'Fá bemol', 'Mi'], {
      visual: rhythm({ clef: 'treble', timeSig: [4, 4], items: validade.items }),
      explain: 'O sustenido vale para as notas iguais até o fim do compasso.',
    }),
    c('8.2', 'E o Fá do segundo compasso?', ['Fá natural', 'Fá sustenido', 'Fá bemol', 'Sol'], {
      visual: rhythm({ clef: 'treble', timeSig: [4, 4], items: validade.items.map((it) => (it.t === 'note' ? { ...it, hl: false } : it)) }),
      explain: 'A barra de compasso encerra o efeito do acidente ocorrente.',
    }),
    c('8.2', 'Qual é a diferença entre os acidentes da armadura e os ocorrentes?', ['Os da armadura valem para a música toda; os ocorrentes, só no compasso', 'Os da armadura valem só no primeiro compasso', 'Os ocorrentes valem para a música toda', 'Não há diferença']),
    f('8.2', 'O acidente ocorrente altera as notas de mesmo nome e mesma ___ dentro daquele ___.', ['altura', 'compasso'], ['velocidade', 'hino', 'tempo']),
    // ---- 8.3 ----
    c('8.3', 'Como se chama este acidente?', ['Bequadro', 'Bemol', 'Sustenido', 'Dobrado sustenido'], { glyph: ACC_GLYPH.natural }),
    c('8.3', 'Como se chama este acidente?', ['Dobrado sustenido', 'Bequadro', 'Dobrado bemol', 'Sustenido'], { glyph: ACC_GLYPH.dsharp }),
    c('8.3', 'Como se chama este acidente?', ['Dobrado bemol', 'Bemol', 'Bequadro', 'Dobrado sustenido'], { glyph: ACC_GLYPH.dflat }),
    c('8.3', 'O que o bequadro faz?', ['Anula a alteração da nota', 'Eleva a nota em um semitom', 'Abaixa a nota em um semitom', 'Dobra a duração da nota']),
    c('8.3', 'O dobrado sustenido eleva a nota em:', ['Dois semitons (um tom)', 'Um semitom', 'Três semitons', 'Uma oitava']),
    c('8.3', 'O dobrado bemol abaixa a nota em:', ['Dois semitons (um tom)', 'Um semitom', 'Meio semitom', 'Uma oitava']),
    c('8.3', 'Dó dobrado sustenido soa igual a qual nota?', ['Ré', 'Dó', 'Mi', 'Si'], { explain: 'Dois semitons acima do Dó está o Ré.' }),
    c('8.3', 'Lá dobrado bemol soa igual a qual nota?', ['Sol', 'Lá♭', 'Fá', 'Si'], { explain: 'Dois semitons abaixo do Lá está o Sol.' }),
    c('8.3', 'A armadura tem Fá♯ e aparece um Fá com bequadro. O próximo Fá, no compasso seguinte, é:', ['Fá sustenido', 'Fá natural', 'Fá bemol', 'Uma pausa'], { explain: 'O bequadro só vale no compasso em que aparece. Depois volta a valer a armadura.' }),
    f('8.3', 'O bequadro ___ a alteração, tanto da ___ quanto de um acidente ocorrente.', ['anula', 'armadura'], ['dobra', 'pausa', 'barra']),
    // ---- 8.4 ----
    c('8.4', 'Para que serve o acidente de precaução?', ['Para evitar erros de leitura', 'Para mudar a altura da nota', 'Para mudar a tonalidade', 'Para indicar uma respiração']),
    c('8.4', 'O acidente de precaução muda o som da nota?', ['Não: a nota já tinha aquela alteração', 'Sim, sobe um semitom', 'Sim, desce um semitom', 'Sim, anula a armadura']),
    c('8.4', 'O sustenido em destaque é um acidente de:', ['Precaução', 'Armadura', 'Dobrado sustenido', 'Bequadro'], {
      visual: rhythm({ ...precaucao, lyrics: undefined }),
      explain: 'A armadura já tem Fá♯. O sinal foi repetido só para lembrar.',
    }),
  ],
}
