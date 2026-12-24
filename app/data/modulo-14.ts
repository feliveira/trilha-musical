import type { ModuleDef, RhythmSpec, Visual } from '#shared/types'
import { bank, bar, fig, n, rhythm } from './builder'

const { c, f } = bank(14)

const FIM = [n(4, 3), n(4, 2), bar()]
const certo: RhythmSpec = { timeSig: [3, 4], items: [n(8, 1, { dot: 1, beam: 2 }), n(16, 2), ...FIM] }
const tercina: RhythmSpec = {
  timeSig: [3, 4],
  items: [n(8, 1, { triplet: true, beam: 3, tie: true }), n(8, 1, { triplet: true }), n(8, 2, { triplet: true }), ...FIM],
}
const duplo: RhythmSpec = { timeSig: [3, 4], items: [n(8, 1, { dot: 2, beam: 2 }), n(32, 2), ...FIM] }
const subdividido: RhythmSpec = {
  timeSig: [3, 4],
  items: [n(16, 1, { beam: 4, tie: true }), n(16, 1, { tie: true }), n(16, 1), n(16, 2), ...FIM],
}
const quatro16: Visual = rhythm({ singleLine: true, items: [n(16, undefined, { beam: 4 }), n(16), n(16), n(16)] })

export const modulo14: ModuleDef = {
  id: 14,
  title: 'Notas pontuadas',
  subtitle: 'A proporção certa entre a nota pontuada e a nota curta',
  available: true,

  theory: [
    {
      id: '14.1',
      title: 'Diferenças na subdivisão',
      blocks: [
        {
          kind: 'p',
          text: 'Um dos ritmos que mais causa erro é a **colcheia pontuada seguida de semicolcheia**. É comum a nota curta sair **longa demais** ou **curta demais**.',
        },
        {
          kind: 'def',
          term: 'A proporção certa',
          text: 'A colcheia pontuada vale **3 semicolcheias**. Então ela dura **3 vezes** a semicolcheia: a proporção é **3 para 1**.',
        },
        { kind: 'p', text: 'Compare a execução certa com os dois erros mais comuns. Deixe a **subdivisão ligada** para ouvir as 4 partes de cada tempo:' },
        { kind: 'dottedSubdivision' },
        {
          kind: 'doDont',
          doTitle: 'Certo',
          do: ['**3 + 1**: a nota curta entra na **4ª parte** do tempo'],
          dontTitle: 'Errado',
          dont: ['**2 + 1**: vira tercina e a nota curta fica **longa demais**', '**7 + 1**: vira ponto duplo e a nota curta fica **curta demais**'],
        },
      ],
    },
    {
      id: '14.2',
      title: 'Como conferir: subdividir',
      blocks: [
        {
          kind: 'p',
          text: 'Na dúvida, faça a **subdivisão da subdivisão**: divida o tempo em 2 colcheias e cada colcheia em 2 semicolcheias. O tempo fica com **4 partes iguais**.',
        },
        {
          kind: 'steps',
          items: [
            'Marque a pulsação bem devagar e conte **4 partes em cada tempo**: 1, 2, 3, 4.',
            'Segure a colcheia pontuada nas partes **1, 2 e 3**.',
            'Toque a semicolcheia na parte **4**.',
            'Quando sair com naturalidade, aumente a velocidade **aos poucos**, com o metrônomo.',
          ],
        },
        {
          kind: 'compare',
          tabs: [
            { label: 'Como se escreve', spec: certo, caption: 'Colcheia pontuada e semicolcheia.', bpm: 52 },
            { label: 'Subdividido', spec: subdividido, caption: '**Três semicolcheias ligadas** e uma solta: o som é **exatamente o mesmo**.', bpm: 52 },
          ],
        },
        {
          kind: 'tip',
          text: 'A mesma conta vale para outras notas pontuadas: **semínima pontuada + colcheia** também é **3 para 1**, só que com figuras maiores.',
        },
      ],
    },
  ],

  questions: [
    c('14.1', 'A colcheia pontuada vale quantas semicolcheias?', ['3', '2', '4', '1'], { explain: 'A colcheia vale 2 semicolcheias; o ponto acrescenta metade: mais 1.' }),
    c('14.1', 'Qual é a proporção entre a colcheia pontuada e a semicolcheia?', ['3 para 1', '2 para 1', '7 para 1', '1 para 1']),
    c('14.1', 'Se o ritmo virar uma tercina, a semicolcheia fica:', ['Longa demais', 'Curta demais', 'Do tamanho certo', 'Em silêncio']),
    c('14.1', 'Se o ritmo virar ponto duplo com fusa, a nota curta fica:', ['Curta demais', 'Longa demais', 'Do tamanho certo', 'Mais aguda']),
    c('14.1', 'Qual destes trechos soa IGUAL a este?', ['Três semicolcheias ligadas e uma solta', 'Tercina com as duas primeiras ligadas', 'Ponto duplo e fusa'], {
      visual: rhythm(certo),
      optionVisuals: [rhythm({ items: subdividido.items.slice(0, 4) }), rhythm({ items: tercina.items.slice(0, 3) }), rhythm({ items: duplo.items.slice(0, 2) })],
      explain: '3 + 1: a mesma proporção da colcheia pontuada com semicolcheia.',
    }),
    c('14.1', 'Em qual parte do tempo entra a semicolcheia, depois da colcheia pontuada?', ['Na 4ª parte', 'Na 3ª parte', 'Na 2ª parte', 'Na 1ª parte'], { visual: quatro16 }),
    c('14.1', 'Este trecho é igual a uma colcheia pontuada com semicolcheia?', ['Não: é uma tercina, 2 para 1', 'Sim, soa igual'], { visual: rhythm(tercina) }),
    c('14.1', 'E este trecho, é igual a uma colcheia pontuada com semicolcheia?', ['Não: a nota curta dura menos', 'Sim, soa igual'], { visual: rhythm(duplo), explain: 'Com ponto duplo, a proporção é 7 para 1.' }),
    f('14.1', 'A colcheia pontuada dura ___ vezes a ___.', ['3', 'semicolcheia'], ['2', '4', 'mínima']),
    c('14.1', 'Colcheia pontuada + semicolcheia, juntas, valem:', ['Uma semínima', 'Uma mínima', 'Uma colcheia', 'Uma semibreve'], { optionVisuals: [fig(4), fig(2), fig(8), fig(1)] }),
    c('14.2', 'O que fazer quando há dúvida na execução de uma nota pontuada?', ['Subdividir o tempo e conferir a proporção', 'Tocar mais rápido', 'Pular a nota curta', 'Tocar as duas notas iguais']),
    c('14.2', 'Para conferir a colcheia pontuada, em quantas partes dividimos o tempo?', ['4', '3', '2', '6'], { explain: '4 semicolcheias: 3 para a colcheia pontuada e 1 para a semicolcheia.' }),
    c('14.2', 'Nas 4 partes do tempo, a colcheia pontuada ocupa:', ['As partes 1, 2 e 3', 'As partes 1 e 2', 'Só a parte 1', 'As 4 partes']),
    c('14.2', 'Qual é a melhor forma de estudar este ritmo?', ['Devagar, subdividindo, com o metrônomo', 'Rápido, sem contar', 'Só ouvindo, sem tocar', 'Sem marcar a pulsação']),
    c('14.2', 'Semínima pontuada seguida de colcheia tem qual proporção?', ['3 para 1', '2 para 1', '4 para 1', '1 para 1'], { visual: rhythm({ singleLine: true, items: [n(4, undefined, { dot: 1 }), n(8)] }), explain: 'A semínima pontuada vale 3 colcheias.' }),
    c('14.2', 'Neste trecho, quantas notas são ouvidas no primeiro tempo?', ['2', '4', '1', '3'], { visual: rhythm(subdividido), explain: 'As três primeiras semicolcheias estão ligadas: soam como uma nota só.' }),
    f('14.2', 'Contando 1, 2, 3, 4 em cada tempo, a nota longa vai até o ___ e a nota curta entra no ___.', ['3', '4'], ['2', '1']),
  ],
}
