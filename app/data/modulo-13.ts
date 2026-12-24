import type { ModuleDef, RhythmSpec } from '#shared/types'
import { bank, bar, n, r, rhythm } from './builder'

const { c, f } = bank(13)

const tetico: RhythmSpec = { timeSig: [4, 4], items: [n(4, 2), n(4, 3), n(2, 4), bar(), n(4, 3), n(4, 2), n(2, 1), bar('final')] }
const anacruse: RhythmSpec = { timeSig: [4, 4], pickup: 1, items: [n(4, 1), bar(), n(4, 2), n(4, 3), n(2, 4), bar(), n(2, 3), n(2, 2), bar('final')] }
const anacruse3: RhythmSpec = { timeSig: [3, 4], pickup: 1, items: [n(4, 1), bar(), n(2, 4), n(4, 3), bar(), n(2, 2, { dot: 1 }), bar('final')] }
const anacruse2t: RhythmSpec = { timeSig: [3, 4], pickup: 2, items: [n(4, 1), n(4, 2), bar(), n(2, 4), n(4, 3), bar(), n(2, 2, { dot: 1 }), bar('final')] }
const acefalo: RhythmSpec = { timeSig: [4, 4], items: [r(8), n(8, 1), n(4, 2), n(4, 3), n(4, 4), bar(), n(2, 3), n(2, 2), bar('final')] }
const acefalo2: RhythmSpec = { timeSig: [2, 4], items: [r(8), n(8, 2), n(4, 4), bar(), n(2, 3), bar('final')] }

export const modulo13: ModuleDef = {
  id: 13,
  title: 'Ritmos iniciais',
  subtitle: 'Tético, anacrúsico e acéfalo: como a música começa',
  available: true,

  theory: [
    {
      id: '13.1',
      title: 'Ritmos iniciais',
      blocks: [
        {
          kind: 'p',
          text: 'Nem toda música começa no primeiro tempo do compasso. O **ritmo inicial** diz **como a música começa**, e só existe no **início da partitura**. São três tipos:',
        },
        { kind: 'def', term: 'Tético', text: 'Começa **com som no 1º tempo** do primeiro compasso.' },
        {
          kind: 'def',
          term: 'Anacrúsico',
          text: 'As notas iniciais, chamadas **anacruses**, vêm **antes do primeiro compasso** completo. Funcionam como um **impulso** até o tempo forte.',
        },
        {
          kind: 'def',
          term: 'Acéfalo',
          text: 'Começa por um **contratempo**: o início do primeiro compasso é uma **pausa**, escrita ou não. A palavra quer dizer "sem cabeça": falta o começo do compasso.',
        },
        {
          kind: 'compare',
          tabs: [
            { label: 'Tético', spec: { ...tetico, counts: true }, caption: 'A primeira nota cai junto com o **tempo 1**.' },
            { label: 'Anacrúsico', spec: { ...anacruse, counts: true }, caption: 'A primeira nota está no **tempo 4**, antes da primeira barra. O tempo 1 vem logo depois.' },
            { label: 'Acéfalo', spec: { ...acefalo, counts: true }, caption: 'O compasso começa com uma **pausa** no tempo 1, e as notas ocupam o resto.' },
          ],
        },
      ],
    },
    {
      id: '13.2',
      title: 'Como classificar',
      blocks: [
        {
          kind: 'p',
          text: 'Quando a música **não** começa no tempo 1, a diferença entre anacrúsico e acéfalo está em **quanto do compasso as notas iniciais ocupam**:',
        },
        {
          kind: 'def',
          term: 'Compassos binários e quaternários',
          text: '**Até a metade** do compasso: anacrúsico. **Mais da metade**: acéfalo.',
        },
        {
          kind: 'def',
          term: 'Compassos ternários',
          text: '**Até dois terços** do compasso (2 tempos em 3/4): anacrúsico. **Mais de dois terços**: acéfalo.',
        },
        { kind: 'initialRhythm' },
        {
          kind: 'tip',
          text: 'Faça sempre duas perguntas: **1)** Há som no tempo 1? Se sim, é **tético**. **2)** Se não, as notas ocupam **pouco** do compasso (anacrúsico) ou **quase tudo** (acéfalo)?',
        },
      ],
    },
  ],

  questions: [
    c('13.1', 'Onde se localizam os ritmos iniciais?', ['Só no início da partitura', 'Em todos os compassos', 'No fim da música', 'Depois de cada fermata']),
    c('13.1', 'Quais são os três ritmos iniciais?', ['Tético, anacrúsico e acéfalo', 'Simples, composto e alternado', 'Regular, irregular e misto', 'Binário, ternário e quaternário']),
    c('13.1', 'O ritmo tético começa:', ['Com som no 1º tempo do primeiro compasso', 'Com pausa no 1º tempo', 'Antes do primeiro compasso', 'No último tempo']),
    c('13.1', 'As notas que vêm antes do primeiro compasso completo chamam-se:', ['Anacruses', 'Síncopas', 'Tercinas', 'Fermatas']),
    c('13.1', 'O ritmo acéfalo começa por:', ['Um contratempo: pausa no início do compasso', 'Uma nota no tempo 1', 'Uma fermata', 'Uma barra de ritornello']),
    c('13.1', 'Que ritmo inicial é este?', ['Tético', 'Anacrúsico', 'Acéfalo'], { visual: rhythm(tetico) }),
    c('13.1', 'Que ritmo inicial é este?', ['Anacrúsico', 'Tético', 'Acéfalo'], { visual: rhythm(anacruse), explain: 'Uma semínima vem antes da primeira barra: 1 tempo de 4, menos da metade.' }),
    c('13.1', 'Que ritmo inicial é este?', ['Acéfalo', 'Anacrúsico', 'Tético'], { visual: rhythm(acefalo), explain: 'Começa com pausa e as notas ocupam 3½ dos 4 tempos: mais da metade.' }),
    f('13.1', 'No ritmo ___ há som no tempo 1; no ritmo ___ o compasso começa com pausa.', ['tético', 'acéfalo'], ['composto', 'alternado']),
    c('13.2', 'Em 4/4, as notas iniciais ocupam 1 tempo antes da primeira barra. O ritmo é:', ['Anacrúsico', 'Acéfalo', 'Tético'], { explain: '1 tempo é menos da metade do compasso (2 tempos).' }),
    c('13.2', 'Em 4/4, as notas iniciais ocupam 3 tempos, depois de uma pausa. O ritmo é:', ['Acéfalo', 'Anacrúsico', 'Tético'], { explain: '3 tempos passam da metade do compasso.' }),
    c('13.2', 'Em 4/4, as notas iniciais ocupam exatamente 2 tempos. O ritmo é:', ['Anacrúsico', 'Acéfalo', 'Tético'], { explain: 'Até a metade do compasso, ainda é anacrúsico.' }),
    c('13.2', 'Em 3/4, as notas iniciais ocupam 2 tempos. O ritmo é:', ['Anacrúsico', 'Acéfalo', 'Tético'], { explain: '2 tempos são dois terços do compasso ternário: o limite do anacrúsico.' }),
    c('13.2', 'Em 3/4, as notas iniciais ocupam 2½ tempos. O ritmo é:', ['Acéfalo', 'Anacrúsico', 'Tético'], { explain: '2½ tempos passam de dois terços do compasso.' }),
    c('13.2', 'Qual é o limite do ritmo anacrúsico nos compassos ternários?', ['Dois terços do compasso', 'Metade do compasso', 'Um compasso inteiro', 'Um quarto do compasso']),
    c('13.2', 'Qual é o limite do ritmo anacrúsico nos compassos binários e quaternários?', ['Metade do compasso', 'Dois terços do compasso', 'Um compasso inteiro', 'Um terço do compasso']),
    c('13.2', 'Que ritmo inicial é este?', ['Anacrúsico', 'Acéfalo', 'Tético'], { visual: rhythm(anacruse3) }),
    c('13.2', 'Que ritmo inicial é este?', ['Anacrúsico', 'Acéfalo', 'Tético'], { visual: rhythm(anacruse2t), explain: '2 tempos em 3/4 são dois terços: ainda é anacrúsico.' }),
    c('13.2', 'Que ritmo inicial é este?', ['Acéfalo', 'Anacrúsico', 'Tético'], { visual: rhythm(acefalo2), explain: 'As notas ocupam 1½ de 2 tempos: mais da metade.' }),
    f('13.2', 'Num compasso binário, até a ___ do compasso é anacrúsico; mais que isso é ___.', ['metade', 'acéfalo'], ['tético', 'barra', 'terça parte']),
  ],
}
