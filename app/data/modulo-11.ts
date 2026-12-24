import type { ModuleDef, RhythmSpec, Visual } from '#shared/types'
import { bank, bar, n, rhythm } from './builder'

const { c, f } = bank(11)
const sig = (top: number, bottom: number): Visual => ({ type: 'timeSig', top, bottom })

const alternado: RhythmSpec = {
  timeSig: [3, 4],
  counts: true,
  items: [
    n(4, 2), n(4, 3), n(4, 4), bar(), { t: 'sig', top: 2, bottom: 4 }, n(4, 5), n(4, 4), bar(),
    { t: 'sig', top: 3, bottom: 4 }, n(4, 3), n(4, 4), n(4, 3), bar(), { t: 'sig', top: 2, bottom: 4 }, n(2, 2), bar('final'),
  ],
}

export const modulo11: ModuleDef = {
  id: 11,
  title: 'Acento métrico',
  subtitle: 'Tempos fortes e fracos, compassos simples, compostos e alternados',
  available: true,

  theory: [
    {
      id: '11.1',
      title: 'Acento métrico',
      blocks: [
        {
          kind: 'def',
          term: 'Acento métrico',
          text: 'É a acentuação **forte ou fraca** dos tempos do compasso. Ela muda conforme a **fórmula de compasso**.',
        },
        {
          kind: 'p',
          text: 'É por causa do acento métrico que, **só de ouvir**, dá para perceber se uma música está em 2, em 3 ou em 4, mesmo sem ver a partitura. Sinta a diferença:',
        },
        { kind: 'accents', mode: 'meters' },
        {
          kind: 'warn',
          text: 'O acento métrico é **sentido, não executado**. Não toque o tempo forte com mais força nem o fraco com menos: basta tocar a música como está escrita, e o acento aparece naturalmente.',
        },
      ],
    },
    {
      id: '11.2',
      title: 'Compassos simples',
      blocks: [
        {
          kind: 'def',
          term: 'Compasso simples',
          text: 'Aquele em que **cada tempo se divide em 2 partes iguais** (subdivisão binária). O **número de cima é 2, 3 ou 4**.',
        },
        {
          kind: 'def',
          term: 'Unidade de tempo (U.T.)',
          text: 'É a **figura que vale 1 tempo**. No compasso simples é uma figura **sem ponto**: em 3/4, por exemplo, é a **semínima**.',
        },
        { kind: 'accents', mode: 'simple' },
        { kind: 'tip', text: 'Dentro de cada tempo também há acento: a **1ª metade é forte** e a **2ª metade é fraca**.' },
      ],
    },
    {
      id: '11.3',
      title: 'Compassos compostos',
      blocks: [
        {
          kind: 'def',
          term: 'Compasso composto',
          text: 'Aquele em que **cada tempo se divide em 3 pulsos iguais** (subdivisão ternária). O **número de cima é 6, 9 ou 12**.',
        },
        {
          kind: 'p',
          text: 'Como cada tempo reúne 3 pulsos, a **unidade de tempo é uma figura pontuada**. Em 6/8, três colcheias formam uma **semínima pontuada**.',
        },
        { kind: 'accents', mode: 'compound' },
        { kind: 'tip', text: 'Em cada tempo, o **1º pulso é forte** e o **2º e o 3º são fracos**. Para saber quantos tempos há, **divida o número de cima por 3**: 6 → 2 tempos, 9 → 3, 12 → 4.' },
      ],
    },
    {
      id: '11.4',
      title: 'Compassos alternados',
      blocks: [
        {
          kind: 'def',
          term: 'Compassos alternados',
          text: 'São formados pela **junção de duas ou mais fórmulas de compasso**, que se **alternam** a cada compasso.',
        },
        {
          kind: 'rhythm',
          spec: alternado,
          metronome: true,
          caption: 'Neste trecho, compassos de 3 e de 2 tempos se alternam. Escute o acento no 1º tempo de cada um.',
        },
        {
          kind: 'p',
          text: 'As fórmulas podem vir **todas juntas no início** da partitura, ao lado da armadura de clave, ou **em cada compasso** que muda, como no exemplo.',
        },
      ],
    },
  ],

  questions: [
    c('11.1', 'O que é o acento métrico?', ['A acentuação forte ou fraca dos tempos do compasso', 'O volume geral da música', 'A velocidade da música', 'O sinal escrito acima da nota']),
    c('11.1', 'No compasso binário, a acentuação é:', ['Forte – fraco', 'fraco – Forte', 'Forte – Forte', 'fraco – fraco']),
    c('11.1', 'No compasso ternário, a acentuação é:', ['Forte – fraco – fraco', 'Forte – fraco – Forte', 'fraco – fraco – Forte', 'Forte – Forte – fraco']),
    c('11.1', 'No compasso quaternário, como é o 3º tempo?', ['Meio Forte', 'Forte', 'Fraco', 'Uma pausa']),
    c('11.1', 'Qual é o tempo mais forte em qualquer compasso?', ['O 1º', 'O 2º', 'O 3º', 'O último']),
    c('11.1', 'Devemos tocar o tempo forte com mais força?', ['Não: o acento é sentido naturalmente', 'Sim, sempre', 'Sim, mas só nos hinos em 4', 'Sim, e o fraco quase sem som']),
    c('11.1', 'O que dá para descobrir só ouvindo os acentos métricos?', ['A fórmula de compasso', 'O nome do compositor', 'A armadura de clave', 'O número de compassos']),
    f('11.1', 'No quaternário: 1º Forte, 2º ___, 3º ___, 4º fraco.', ['fraco', 'meio Forte'], ['Forte', 'pausa']),
    c('11.2', 'No compasso simples, cada tempo se divide em:', ['2 partes iguais', '3 partes iguais', '4 pulsos', '6 pulsos']),
    c('11.2', 'Quais números de cima indicam compasso simples?', ['2, 3 e 4', '6, 9 e 12', '1, 5 e 7', '4, 6 e 8']),
    c('11.2', 'Este compasso é:', ['Simples', 'Composto', 'Alternado'], { visual: sig(3, 4) }),
    c('11.2', 'O que é a unidade de tempo (U.T.)?', ['A figura que vale 1 tempo', 'O compasso inteiro', 'A nota mais aguda', 'A velocidade do metrônomo']),
    c('11.2', 'Dividindo um tempo ao meio, qual parte é forte?', ['A 1ª metade', 'A 2ª metade', 'As duas', 'Nenhuma']),
    c('11.3', 'No compasso composto, cada tempo se divide em:', ['3 pulsos iguais', '2 partes iguais', '4 partes iguais', '6 partes iguais']),
    c('11.3', 'Quais números de cima indicam compasso composto?', ['6, 9 e 12', '2, 3 e 4', '3, 6 e 9', '4, 8 e 12']),
    c('11.3', 'Este compasso é:', ['Composto', 'Simples', 'Alternado'], { visual: sig(6, 8) }),
    c('11.3', 'Quantos TEMPOS tem o compasso 9/8?', ['3', '9', '8', '2'], { visual: sig(9, 8), explain: '9 pulsos ÷ 3 pulsos por tempo = 3 tempos.' }),
    c('11.3', 'Quantos TEMPOS tem o compasso 12/8?', ['4', '12', '3', '8'], { visual: sig(12, 8), explain: '12 ÷ 3 = 4 tempos.' }),
    c('11.3', 'Em 6/8, qual é a unidade de tempo?', ['Semínima pontuada', 'Colcheia', 'Semínima', 'Mínima'], { visual: sig(6, 8), explain: 'Cada tempo tem 3 colcheias, que juntas valem uma semínima pontuada.' }),
    c('11.3', 'Nos 3 pulsos de cada tempo do compasso composto, a acentuação é:', ['Forte – fraco – fraco', 'fraco – Forte – fraco', 'Forte – Forte – fraco', 'fraco – fraco – Forte']),
    f('11.3', 'No compasso simples a U.T. é uma figura sem ponto; no composto, é uma figura ___, porque o tempo se divide em ___.', ['pontuada', '3'], ['ligada', '2', '4']),
    c('11.4', 'Compassos alternados são:', ['Duas ou mais fórmulas de compasso que se alternam', 'Compassos sem barra', 'Compassos tocados duas vezes', 'Compassos só com pausas']),
    c('11.4', 'Que tipo de compasso aparece neste trecho?', ['Alternado', 'Só simples em 3', 'Composto', 'Só simples em 2'], { visual: rhythm({ ...alternado, counts: false, items: alternado.items.slice(0, 8) }) }),
    c('11.4', 'Onde podem ser escritas as fórmulas dos compassos alternados?', ['No início, junto à armadura, ou em cada compasso', 'Só no fim da música', 'Só acima da pauta', 'Nunca são escritas']),
  ],
}
