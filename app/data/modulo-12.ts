import type { ModuleDef, RhythmSpec } from '#shared/types'
import { bank, bar, n, r, rhythm } from './builder'

const { c, f } = bank(12)

const semSincopa: RhythmSpec = {
  timeSig: [2, 4],
  counts: true,
  items: [n(4, 2), n(4, 4), bar(), n(4, 4), n(4, 3), bar(), n(2, 2), bar('final')],
}
const regular: RhythmSpec = {
  timeSig: [2, 4],
  counts: true,
  items: [n(4, 2), n(4, 4, { tie: true, hl: true }), bar(), n(4, 4, { hl: true }), n(4, 3), bar(), n(2, 2), bar('final')],
}
const irregular: RhythmSpec = {
  timeSig: [2, 4],
  counts: true,
  items: [n(4, 2), n(4, 4, { tie: true, hl: true }), bar(), n(2, 4, { hl: true }), bar(), n(2, 2), bar('final')],
}
const dentro: RhythmSpec = {
  timeSig: [2, 4],
  counts: true,
  items: [n(8, 2), n(4, 4, { hl: true }), n(8, 3), bar(), n(2, 2), bar('final')],
}
const contraRegular: RhythmSpec = {
  timeSig: [2, 4],
  counts: true,
  items: [r(8), n(8, 2), r(8), n(8, 4), bar(), r(8), n(8, 3), r(8), n(8, 2), bar(), n(2, 3), bar('final')],
}
const contraIrregular: RhythmSpec = {
  timeSig: [3, 4],
  counts: true,
  items: [r(4), n(2, 2), bar(), r(4), n(2, 4), bar(), n(2, 3, { dot: 1 }), bar('final')],
}
const limpo = (s: RhythmSpec): RhythmSpec => ({ ...s, counts: false, items: s.items.map((it) => (it.t === 'note' ? { ...it, hl: false } : it)) })

export const modulo12: ModuleDef = {
  id: 12,
  title: 'Síncopa e contratempo',
  subtitle: 'Quando o som sai do lugar esperado',
  available: true,

  theory: [
    {
      id: '12.1',
      title: 'Síncopa',
      blocks: [
        {
          kind: 'p',
          text: 'Na fase 11 você viu que cada compasso tem tempos fortes e fracos. A **síncopa** e o **contratempo** mexem com essa expectativa.',
        },
        {
          kind: 'def',
          term: 'Síncopa',
          text: 'Acontece quando um som **começa num tempo fraco** (ou na parte fraca de um tempo) e **se prolonga sobre o tempo forte** (ou a parte forte) seguinte.',
        },
        {
          kind: 'p',
          text: 'Como a nota já está soando quando chega o tempo forte, **o acento que viria ali não aparece**: ele é **deslocado**. Compare:',
        },
        {
          kind: 'compare',
          tabs: [
            { label: 'Sem síncopa', spec: semSincopa, caption: 'Há uma nota nova em cada **tempo forte** (o tempo 1).' },
            { label: 'Com síncopa', spec: regular, caption: 'A nota do **tempo 2** (fraco) continua soando sobre o **tempo 1** (forte) do compasso seguinte.' },
            { label: 'Dentro do tempo', spec: dentro, caption: 'A semínima começa na **metade fraca** do tempo 1 e avança sobre a **metade forte** do tempo 2.' },
          ],
        },
      ],
    },
    {
      id: '12.2',
      title: 'Síncopa regular e irregular',
      blocks: [
        { kind: 'def', term: 'Síncopa regular', text: 'Formada por notas de **mesma duração**. Ex.: semínima ligada a semínima.' },
        { kind: 'def', term: 'Síncopa irregular', text: 'Formada por notas de **durações diferentes**. Ex.: semínima ligada a mínima.' },
        {
          kind: 'compare',
          tabs: [
            { label: 'Regular', spec: regular, caption: '**Semínima + semínima**: as duas partes da síncopa duram o mesmo.' },
            { label: 'Irregular', spec: irregular, caption: '**Semínima + mínima**: as duas partes têm durações diferentes.' },
          ],
        },
        {
          kind: 'warn',
          text: 'Nos nossos hinos, **não acentue a síncopa**. O estilo é sacro, e uma acentuação forte sobre ela descaracterizaria a música e a pronúncia natural das palavras. Toque a nota sincopada **sem força extra**.',
        },
      ],
    },
    {
      id: '12.3',
      title: 'Contratempo',
      blocks: [
        {
          kind: 'def',
          term: 'Contratempo',
          text: 'Acontece quando as notas são tocadas nos **tempos fracos** (ou partes fracas) e os **tempos fortes** (ou partes fortes) são ocupados por **pausas**.',
        },
        { kind: 'def', term: 'Contratempo regular', text: 'A pausa e a nota têm a **mesma duração**.' },
        { kind: 'def', term: 'Contratempo irregular', text: 'A pausa e a nota têm **durações diferentes**.' },
        {
          kind: 'compare',
          tabs: [
            { label: 'Regular', spec: contraRegular, caption: '**Pausa de colcheia + colcheia**: a nota entra sempre no "e" de cada tempo.' },
            { label: 'Irregular', spec: contraIrregular, caption: '**Pausa de semínima + mínima**: silêncio no tempo 1 (forte), e a nota dura mais que a pausa.' },
          ],
        },
        {
          kind: 'tip',
          text: 'Para não confundir: na **síncopa** o tempo forte tem **som** (a nota que continua). No **contratempo** o tempo forte tem **silêncio** (a pausa).',
        },
      ],
    },
  ],

  questions: [
    c('12.1', 'Na síncopa, o som começa:', ['Num tempo fraco e se prolonga sobre o forte', 'Num tempo forte e se prolonga sobre o fraco', 'Depois de uma pausa no tempo fraco', 'Sempre no 1º tempo']),
    c('12.1', 'O que acontece com o acento do tempo forte numa síncopa?', ['Ele é deslocado e não aparece', 'Ele fica mais forte', 'Ele é repetido', 'Ele muda de tonalidade']),
    c('12.1', 'Neste trecho há:', ['Síncopa', 'Contratempo', 'Tercina', 'Ritornello'], { visual: rhythm(limpo(regular)), explain: 'A nota do tempo 2 (fraco) está ligada ao tempo 1 (forte) do compasso seguinte.' }),
    c('12.1', 'E neste trecho?', ['Síncopa', 'Contratempo', 'Nenhum dos dois', 'Fermata'], { visual: rhythm(limpo(dentro)), explain: 'A semínima começa na parte fraca do tempo 1 e avança sobre a parte forte do tempo 2.' }),
    c('12.1', 'Neste trecho há síncopa ou contratempo?', ['Nenhum dos dois', 'Síncopa', 'Contratempo'], { visual: rhythm(limpo(semSincopa)), explain: 'Há uma nota nova em cada tempo forte.' }),
    f('12.1', 'A síncopa é um ___ do acento métrico: o som começa no tempo ___.', ['deslocamento', 'fraco'], ['aumento', 'forte', 'final']),
    c('12.2', 'A síncopa regular é formada por notas:', ['De mesma duração', 'De durações diferentes', 'De alturas diferentes', 'Com pausa entre elas']),
    c('12.2', 'A síncopa irregular é formada por notas:', ['De durações diferentes', 'De mesma duração', 'Só de semibreves', 'Sem ligadura']),
    c('12.2', 'Esta síncopa é:', ['Irregular', 'Regular'], { visual: rhythm(limpo(irregular)), explain: 'Semínima ligada a mínima: durações diferentes.' }),
    c('12.2', 'E esta síncopa é:', ['Regular', 'Irregular'], { visual: rhythm(limpo(regular)), explain: 'Semínima ligada a semínima: mesma duração.' }),
    c('12.2', 'Nos nossos hinos, a síncopa deve ser:', ['Tocada sem acentuação forte', 'Tocada com acento bem forte', 'Trocada por pausa', 'Tocada mais rápido']),
    c('12.2', 'Por que não acentuamos a síncopa nos hinos?', ['Por causa do estilo sacro e da pronúncia das palavras', 'Porque ela não está escrita', 'Porque é difícil de tocar', 'Porque os hinos não têm tempo forte']),
    c('12.3', 'No contratempo, os tempos fortes são ocupados por:', ['Pausas', 'Notas longas', 'Notas agudas', 'Fermatas']),
    c('12.3', 'No contratempo, as notas são tocadas:', ['Nos tempos ou partes fracas', 'Nos tempos fortes', 'Em todos os tempos', 'Só no 1º tempo']),
    c('12.3', 'Neste trecho há:', ['Contratempo', 'Síncopa', 'Tercina', 'Ligadura de portamento'], { visual: rhythm(limpo(contraRegular)) }),
    c('12.3', 'Este contratempo é:', ['Regular', 'Irregular'], { visual: rhythm({ ...limpo(contraRegular), items: limpo(contraRegular).items.slice(0, 5) }), explain: 'Pausa de colcheia e colcheia: mesma duração.' }),
    c('12.3', 'E este contratempo é:', ['Irregular', 'Regular'], { visual: rhythm({ ...limpo(contraIrregular), items: limpo(contraIrregular).items.slice(0, 6) }), explain: 'Pausa de semínima e mínima: durações diferentes.' }),
    c('12.3', 'Qual é a diferença entre síncopa e contratempo?', ['Na síncopa o tempo forte tem som; no contratempo, silêncio', 'Na síncopa há pausa; no contratempo, ligadura', 'A síncopa é mais rápida', 'São a mesma coisa']),
    f('12.3', 'Na ___ a nota se prolonga sobre o tempo forte; no ___ o tempo forte tem pausa.', ['síncopa', 'contratempo'], ['fermata', 'ritornello']),
    c('12.3', 'Uma pausa de semínima seguida de uma semínima no tempo fraco forma um contratempo:', ['Regular', 'Irregular', 'Composto', 'Alternado']),
  ],
}
