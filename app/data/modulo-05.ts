import type { FigureValue, ModuleDef, RhythmSpec, Visual } from '#shared/types'

const note = (value: FigureValue): Visual => ({ type: 'figures', items: [{ kind: 'note', value }] })
const rhythm = (spec: RhythmSpec): Visual => ({ type: 'rhythm', spec })
const sig = (top: number, bottom: number): Visual => ({ type: 'timeSig', top, bottom })
const conduct = (beats: 2 | 3 | 4 | 6, extra: Partial<Extract<Visual, { type: 'conduct' }>> = {}): Visual => ({
  type: 'conduct',
  beats,
  ...extra,
})
const tercina = (v: FigureValue, pos = 3): Visual =>
  rhythm({ items: [0, 1, 2].map(() => ({ t: 'note' as const, v, pos, triplet: true })) })

const FERMATA = String.fromCodePoint(0x1d110)

export const modulo05: ModuleDef = {
  id: 5,
  title: 'Tercinas, fermata e compasso em 6',
  subtitle: 'Tercinas, fermata, fórmulas 6/8 e 6/4 e o movimento em 6',
  available: true,

  // ------------------------------------------------------------------
  // TEORIA
  // ------------------------------------------------------------------
  theory: [
    {
      id: '5.1',
      title: 'Tercinas',
      blocks: [
        {
          kind: 'def',
          term: 'Tercina',
          text: 'Grupo de **3 figuras** colocadas no lugar onde normalmente cabem apenas **2 figuras do mesmo valor**.',
        },
        {
          kind: 'p',
          text: 'A tercina é indicada pelo **número 3**, escrito **acima ou abaixo** do grupo de figuras. Compare a divisão normal com a divisão em tercinas:',
        },
        { kind: 'triplets' },
        {
          kind: 'tip',
          text: 'Uma tercina de colcheias ocupa o tempo de **1 semínima**, o mesmo que **2 colcheias** comuns. Por isso cada colcheia da tercina é um pouco **mais curta**. Procure tercinas no **Hino 12**.',
        },
      ],
    },
    {
      id: '5.2',
      title: 'Fermata',
      blocks: [
        {
          kind: 'def',
          term: 'Fermata',
          text: 'Sinal colocado **acima ou abaixo** de uma nota. Indica que o **valor da nota é prolongado**, seguido de uma **breve parada em silêncio** (com **respiração**). Também pode ficar sobre uma **pausa**, prolongando o silêncio.',
        },
        { kind: 'fermata' },
        { kind: 'h', text: 'Como executar' },
        {
          kind: 'steps',
          items: [
            'Prolongue a nota **diminuindo a intensidade aos poucos**, até o silêncio. Ela **não** deve soar com a mesma força o tempo todo, como uma buzina.',
            'Faça uma **breve interrupção** em silêncio: é ali que acontece a **respiração**.',
            'Nos hinos, retome a música **sempre na mesma velocidade** de antes da fermata.',
          ],
        },
        {
          kind: 'def',
          term: '"A tempo"',
          text: 'Nos métodos, às vezes há indicação para **diminuir a velocidade** antes da fermata. Depois dela aparece **"a tempo"**: volte à velocidade anterior.',
        },
        { kind: 'h', text: 'Quanto tempo dura?' },
        {
          kind: 'p',
          text: 'O prolongamento da fermata é **indefinido**. Antigamente se dizia que ela aumentava metade do valor da nota, mas isso **já está ultrapassado**. Hoje há **liberdade**, sempre com **bom gosto musical** e **bom senso**.',
        },
        {
          kind: 'p',
          text: 'Não existe uma duração fixa: a mesma figura com fermata pode durar diferente em cada hino, dependendo do **andamento**, do **estilo**, da **interpretação** e da **letra**.',
        },
        { kind: 'h', text: 'Na orquestra' },
        {
          kind: 'def',
          term: 'Sem regência (nos cultos)',
          text: 'Siga o que foi **combinado nos ensaios** pelo **encarregado local** ou **regional** de orquestra.',
        },
        {
          kind: 'def',
          term: 'Com regência (ensaios)',
          text: 'Siga **sempre os sinais do encarregado**, mesmo que a fermata fique mais curta ou mais longa do que o explicado aqui. Faça a intensidade que ele indicar e mantenha o som **até ele dar o sinal para cortar**.',
        },
      ],
    },
    {
      id: '5.3',
      title: 'Fórmula de compasso em 6',
      blocks: [
        {
          kind: 'p',
          text: 'Na fórmula de compasso em 6, o **número de cima é 6**: o compasso tem **6 pulsos**. O **número de baixo** indica a figura que representa cada **pulso** (ou movimento).',
        },
        { kind: 'meters', sigs: [[6, 8], [6, 4]] },
        {
          kind: 'def',
          term: '6/8',
          text: 'O compasso tem **6 pulsos** e a **colcheia** (figura de número 8) representa cada pulso ou movimento.',
        },
        {
          kind: 'def',
          term: '6/4',
          text: 'O compasso tem **6 pulsos** e a **semínima** (figura de número 4) representa cada pulso ou movimento.',
        },
        {
          kind: 'tip',
          text: 'No hinário encontramos as fórmulas **6/8** e **6/4**. Os pulsos se agrupam de 3 em 3: **1** 2 3 **4** 5 6.',
        },
      ],
    },
    {
      id: '5.4',
      title: 'Movimento de solfejo em 6',
      blocks: [
        {
          kind: 'p',
          text: 'O movimento em 6 é **igual ao movimento em 2**, mas **cada tempo é dividido em 3 movimentos**: uma **reta para cima** com os pulsos **1, 2 e 3** e uma **reta para baixo** com os pulsos **4, 5 e 6**. Basicamente, a mão sobe e desce.',
        },
        { kind: 'conducting', beats: 6 },
        {
          kind: 'tip',
          text: 'Os compassos **6/8** e **6/4** também podem ser conduzidos **em 2 tempos**, agrupando **3 pulsos em cada tempo**: as batidas caem nos pulsos **1** e **4**. Toque em **Em 2** no desenho acima para ver.',
        },
        { kind: 'h', text: 'Lembretes importantes' },
        {
          kind: 'steps',
          items: [
            'Posicione a mão **na altura do peito** e **bata** a mão no ponto 1.',
            'Cada movimento **começa com a batida** num ponto e só **termina quando a mão chega** ao ponto seguinte.',
            'Movimente **apenas o braço**, e não o pulso, sempre **dentro da janela de movimento**.',
          ],
        },
      ],
    },
  ],

  // ------------------------------------------------------------------
  // EXERCÍCIOS
  // ------------------------------------------------------------------
  questions: [
    // ---- 5.1 Tercinas ----
    {
      id: 'm5-q01',
      section: '5.1',
      type: 'choice',
      prompt: 'Tercina é um grupo de:',
      options: ['3 figuras no lugar de 2 do mesmo valor', '2 figuras no lugar de 3', '3 compassos iguais', '3 notas da mesma altura ligadas'],
      answer: 0,
    },
    {
      id: 'm5-q02',
      section: '5.1',
      type: 'choice',
      prompt: 'Como a tercina é indicada na partitura?',
      options: ['Pelo número 3 acima ou abaixo do grupo', 'Por uma ligadura de valor', 'Por um ponto ao lado das notas', 'Pela fórmula de compasso 3/4'],
      answer: 0,
    },
    {
      id: 'm5-q03',
      section: '5.1',
      type: 'fill',
      text: 'Na tercina, ___ figuras ocupam o lugar de ___ figuras do mesmo valor.',
      answers: ['3', '2'],
      distractors: ['4', '6', '1'],
    },
    {
      id: 'm5-q04',
      section: '5.1',
      type: 'choice',
      prompt: 'Este grupo de figuras é:',
      visual: tercina(8),
      options: ['Uma tercina de colcheias', 'Três colcheias comuns', 'Uma colcheia pontuada', 'Uma fórmula de compasso'],
      answer: 0,
    },
    {
      id: 'm5-q05',
      section: '5.1',
      type: 'choice',
      prompt: 'Quanto tempo dura esta tercina? (semínima = 1 tempo)',
      visual: tercina(8),
      options: ['1 tempo', '1½ tempo', '3 tempos', '½ tempo'],
      answer: 0,
      explain: 'As 3 colcheias ocupam o lugar de 2 colcheias: 1 semínima, ou seja, 1 tempo.',
    },
    {
      id: 'm5-q06',
      section: '5.1',
      type: 'choice',
      prompt: 'Uma tercina de semínimas ocupa o mesmo tempo que:',
      visual: tercina(4),
      options: ['Uma mínima (2 semínimas)', 'Três semínimas', 'Uma semínima', 'Uma semibreve'],
      optionVisuals: [note(2), { type: 'figures', join: true, items: [{ kind: 'note', value: 4 }, { kind: 'note', value: 4 }, { kind: 'note', value: 4 }] }, note(4), note(1)],
      answer: 0,
    },
    {
      id: 'm5-q07',
      section: '5.1',
      type: 'choice',
      prompt: 'Comparada a uma colcheia comum, cada colcheia da tercina é:',
      options: ['Um pouco mais curta', 'Um pouco mais longa', 'Exatamente igual', 'O dobro da duração'],
      answer: 0,
      explain: 'Três colcheias precisam caber no espaço de duas.',
    },

    // ---- 5.2 Fermata ----
    {
      id: 'm5-q08',
      section: '5.2',
      type: 'choice',
      prompt: 'Como se chama este sinal?',
      glyph: FERMATA,
      options: ['Fermata', 'Ligadura', 'Tercina', 'Ponto de aumento'],
      answer: 0,
    },
    {
      id: 'm5-q09',
      section: '5.2',
      type: 'choice',
      prompt: 'O que a fermata indica?',
      options: [
        'Prolongar a nota, com uma breve parada e respiração',
        'Tocar a nota mais rápido',
        'Repetir o trecho',
        'Tocar a nota cada vez mais forte',
      ],
      answer: 0,
    },
    {
      id: 'm5-q10',
      section: '5.2',
      type: 'choice',
      prompt: 'A fermata pode ser colocada sobre uma pausa?',
      options: ['Sim, e prolonga o silêncio', 'Não, só sobre notas', 'Sim, mas a pausa deixa de valer', 'Só na última nota do hino'],
      answer: 0,
    },
    {
      id: 'm5-q11',
      section: '5.2',
      type: 'choice',
      prompt: 'Como deve soar a nota com fermata?',
      options: [
        'Diminuindo a intensidade aos poucos, até o silêncio',
        'Com a mesma força o tempo todo, como uma buzina',
        'Cada vez mais forte',
        'Cortada de repente, sem respirar',
      ],
      answer: 0,
    },
    {
      id: 'm5-q12',
      section: '5.2',
      type: 'choice',
      prompt: 'Nos hinos, depois da breve parada da fermata, a música volta:',
      options: ['Na mesma velocidade de antes', 'Mais devagar', 'Mais rápido', 'Do início do hino'],
      answer: 0,
    },
    {
      id: 'm5-q13',
      section: '5.2',
      type: 'fill',
      text: 'Na breve interrupção depois da fermata acontece a ___.',
      answers: ['respiração'],
      distractors: ['afinação', 'regência', 'repetição'],
    },
    {
      id: 'm5-q14',
      section: '5.2',
      type: 'choice',
      prompt: 'Quanto tempo dura o prolongamento da fermata?',
      options: [
        'É indefinido: usa-se bom gosto musical e bom senso',
        'Sempre metade do valor da nota',
        'Sempre o dobro do valor da nota',
        'Sempre 4 tempos',
      ],
      answer: 0,
    },
    {
      id: 'm5-q15',
      section: '5.2',
      type: 'choice',
      prompt: 'A ideia antiga de que a fermata prolonga metade do valor da nota:',
      options: ['Já está ultrapassada', 'Ainda é a regra obrigatória', 'Vale só para mínimas', 'Vale só nos hinos'],
      answer: 0,
    },
    {
      id: 'm5-q16',
      section: '5.2',
      type: 'choice',
      prompt: 'Do que depende a duração de uma fermata?',
      options: ['Do andamento, do estilo, da interpretação e da letra', 'Apenas da figura', 'Apenas da clave', 'Do número do hino'],
      answer: 0,
    },
    {
      id: 'm5-q17',
      section: '5.2',
      type: 'choice',
      prompt: 'Nos cultos, sem regência, como o músico executa a fermata?',
      options: [
        'Como foi combinado nos ensaios pelo encarregado',
        'Como preferir na hora',
        'Sempre o mais longo possível',
        'Ignorando a fermata',
      ],
      answer: 0,
    },
    {
      id: 'm5-q18',
      section: '5.2',
      type: 'choice',
      prompt: 'Com regência, o músico deve:',
      options: [
        'Seguir os sinais do encarregado e cortar o som quando ele indicar',
        'Manter a duração que aprendeu aqui, mesmo que o encarregado faça diferente',
        'Parar de tocar na fermata',
        'Diminuir a velocidade por conta própria',
      ],
      answer: 0,
    },
    {
      id: 'm5-q19',
      section: '5.2',
      type: 'choice',
      prompt: 'Para que serve a indicação "a tempo"?',
      options: [
        'Voltar à velocidade anterior depois de uma redução',
        'Acelerar a música até o fim',
        'Repetir o compasso',
        'Indicar uma fermata',
      ],
      answer: 0,
    },

    // ---- 5.3 Fórmula em 6 ----
    {
      id: 'm5-q20',
      section: '5.3',
      type: 'choice',
      prompt: 'Quantos pulsos tem cada compasso nesta fórmula?',
      visual: sig(6, 8),
      options: ['6', '8', '3', '2'],
      answer: 0,
    },
    {
      id: 'm5-q21',
      section: '5.3',
      type: 'choice',
      prompt: 'Qual figura representa cada pulso nesta fórmula?',
      visual: sig(6, 8),
      options: ['Colcheia', 'Semínima', 'Mínima', 'Semicolcheia'],
      optionVisuals: [note(8), note(4), note(2), note(16)],
      answer: 0,
    },
    {
      id: 'm5-q22',
      section: '5.3',
      type: 'choice',
      prompt: 'E nesta fórmula, qual figura representa cada pulso?',
      visual: sig(6, 4),
      options: ['Semínima', 'Colcheia', 'Mínima', 'Semibreve'],
      optionVisuals: [note(4), note(8), note(2), note(1)],
      answer: 0,
    },
    {
      id: 'm5-q23',
      section: '5.3',
      type: 'fill',
      text: 'No hinário temos as fórmulas de compasso em 6: ___ e ___.',
      answers: ['6/8', '6/4'],
      distractors: ['6/2', '3/8', '6/16'],
    },
    {
      id: 'm5-q24',
      section: '5.3',
      type: 'choice',
      prompt: 'Em 6/8, quantas colcheias cabem em um compasso?',
      options: ['6', '8', '3', '4'],
      answer: 0,
    },
    {
      id: 'm5-q25',
      section: '5.3',
      type: 'choice',
      prompt: 'Em 6/4, uma mínima pontuada vale quantos pulsos?',
      options: ['3', '2', '4', '6'],
      answer: 0,
      explain: 'Mínima pontuada = 3 semínimas, e em 6/4 cada semínima é um pulso.',
    },
    {
      id: 'm5-q26',
      section: '5.3',
      type: 'choice',
      prompt: 'Em 6/8, quantas semínimas pontuadas cabem em um compasso?',
      options: ['2', '3', '1', '6'],
      answer: 0,
      explain: 'Cada semínima pontuada vale 3 colcheias: 3 + 3 = 6 pulsos.',
    },
    {
      id: 'm5-q27',
      section: '5.3',
      type: 'choice',
      prompt: 'Nas fórmulas em 6, como os pulsos se agrupam?',
      options: ['De 3 em 3: 1 2 3 | 4 5 6', 'De 2 em 2: 1 2 | 3 4 | 5 6', 'Todos separados, sem grupos', 'De 4 em 4'],
      answer: 0,
    },

    // ---- 5.4 Movimento em 6 ----
    {
      id: 'm5-q28',
      section: '5.4',
      type: 'choice',
      prompt: 'Este desenho mostra o movimento de condução em:',
      visual: conduct(6, { hideNumbers: true }),
      options: ['6', '4', '3', '2'],
      answer: 0,
    },
    {
      id: 'm5-q29',
      section: '5.4',
      type: 'choice',
      prompt: 'O movimento em 6 é parecido com qual outro movimento?',
      options: ['Com o movimento em 2, dividindo cada tempo em 3', 'Com o movimento em 3, feito duas vezes', 'Com o movimento em 4', 'Com nenhum outro'],
      answer: 0,
    },
    {
      id: 'm5-q30',
      section: '5.4',
      type: 'choice',
      prompt: 'No movimento em 6, onde fica o pulso 4?',
      options: ['Em cima', 'Embaixo', 'Para fora', 'Para dentro'],
      answer: 0,
    },
    {
      id: 'm5-q31',
      section: '5.4',
      type: 'choice',
      prompt: 'Os compassos 6/8 e 6/4 também podem ser conduzidos:',
      options: ['Em 2 tempos, com 3 pulsos em cada tempo', 'Em 3 tempos, com 2 pulsos cada', 'Em 4 tempos', 'Em 1 tempo só'],
      answer: 0,
    },
    {
      id: 'm5-q32',
      section: '5.4',
      type: 'choice',
      prompt: 'Conduzindo 6/8 em 2, quais pulsos caem nas batidas dos tempos?',
      options: ['1 e 4', '1 e 6', '3 e 6', '2 e 5'],
      answer: 0,
    },
    {
      id: 'm5-q33',
      section: '5.4',
      type: 'choice',
      prompt: 'No movimento em 6, qual pulso começa no ponto destacado?',
      visual: conduct(6, { highlight: 4, hideNumbers: true }),
      options: ['4', '1', '3', '6'],
      answer: 0,
    },
  ],
}
