import type { ModuleDef, RhythmItem, RhythmSpec } from '#shared/types'
import { bank, bar, n, rhythm } from './builder'

const { c, f } = bank(9)

// compassos usados nos exemplos (4/4); o número do compasso aparece acima da pauta
const num = (k: number): RhythmItem => ({ t: 'label', text: String(k) })
const A: RhythmItem[] = [num(1), n(2, 0), n(2, 2)]
const B: RhythmItem[] = [num(2), n(2, 4), n(2, 3)]
const C: RhythmItem[] = [num(3), n(2, 3), n(2, 1)]
const FIM: RhythmItem[] = [num(4), n(1, 0)]
const PERGUNTA: RhythmItem[] = [num(3), n(1, 1)]

const meio: RhythmSpec = { timeSig: [4, 4], items: [...A, bar('repeatStart'), ...B, bar(), ...C, bar('repeatEnd'), ...FIM, bar('final')] }
const inicio: RhythmSpec = { timeSig: [4, 4], items: [...A, bar(), ...B, bar('repeatEnd'), ...C, bar(), ...FIM, bar('final')] }
const casas: RhythmSpec = {
  timeSig: [4, 4],
  items: [...A, bar(), ...B, bar(), { t: 'volta', n: 1 }, ...PERGUNTA, bar('repeatEnd'), { t: 'volta', n: 2 }, ...FIM, bar('final')],
}

export const modulo09: ModuleDef = {
  id: 9,
  title: 'Ritornello',
  subtitle: 'Barras de repetição e casas de ritornello',
  available: true,

  theory: [
    {
      id: '9.1',
      title: 'Barras de ritornello',
      blocks: [
        {
          kind: 'p',
          text: 'Quando um trecho precisa ser tocado de novo, não é preciso escrevê-lo outra vez: basta colocá-lo entre **barras de ritornello** (barras de repetição).',
        },
        {
          kind: 'def',
          term: 'Barras de ritornello',
          text: 'Indicam que o trecho entre elas deve ser executado **duas vezes**. São formadas por uma linha **grossa** e uma **fina**, com **dois pontos** virados para o lado do trecho que se repete.',
        },
        {
          kind: 'compare',
          tabs: [
            {
              label: 'No meio da música',
              spec: meio,
              order: ['1', '2', '3', '2', '3', '4'],
              caption: 'A barra **inicial** abre o trecho e a barra **final** manda voltar até ela. Os compassos 2 e 3 são tocados **duas vezes**.',
              bpm: 104,
            },
            {
              label: 'Desde o começo',
              spec: inicio,
              order: ['1', '2', '1', '2', '3', '4'],
              caption: 'Quando a repetição começa no **início da música**, a barra inicial costuma não aparecer: volta-se ao primeiro compasso.',
              bpm: 104,
            },
          ],
        },
        {
          kind: 'warn',
          text: 'Cada ritornello manda repetir **uma vez só**. Ao chegar à barra final pela **segunda vez**, siga em frente.',
        },
      ],
    },
    {
      id: '9.2',
      title: 'Casas de ritornello',
      blocks: [
        {
          kind: 'def',
          term: 'Casas de ritornello',
          text: 'Usadas quando o trecho é tocado **duas vezes**, mas com o **final diferente**: muda o último compasso, ou os últimos.',
        },
        {
          kind: 'p',
          text: 'As casas são colchetes numerados acima da pauta. Siga a numeração:',
        },
        {
          kind: 'steps',
          items: [
            'Na **primeira passagem**, toque o que está na **casa 1** e volte.',
            'Na **segunda passagem**, **pule a casa 1**.',
            'Vá direto para a **casa 2** e continue a música.',
          ],
        },
        {
          kind: 'compare',
          tabs: [
            {
              label: 'Com casas 1 e 2',
              spec: casas,
              order: ['1', '2', '3', '1', '2', '4'],
              caption: 'O compasso 3 é a **casa 1** e o compasso 4 é a **casa 2**. Repare que o compasso 3 só é tocado na primeira vez.',
              bpm: 104,
            },
          ],
        },
        { kind: 'warn', text: 'O erro mais comum é tocar a casa 1 e a casa 2 **em seguida**. Na segunda vez, a casa 1 é sempre **pulada**.' },
      ],
    },
  ],

  questions: [
    c('9.1', 'O que indicam as barras de ritornello?', ['Que o trecho entre elas é tocado duas vezes', 'Que a música terminou', 'Que é preciso tocar mais forte', 'Que o compasso mudou']),
    c('9.1', 'Quantas vezes é tocado o trecho entre as barras de ritornello?', ['Duas', 'Uma', 'Três', 'Quatro']),
    c('9.1', 'O que diferencia a barra de ritornello da barra final?', ['Os dois pontos ao lado da barra', 'A cor da barra', 'O tamanho da barra', 'O número acima da barra']),
    c('9.1', 'Que barra é esta, no fim do trecho?', ['Barra final de ritornello', 'Barra inicial de ritornello', 'Barra dupla', 'Barra simples'], { visual: rhythm({ items: [n(4, 3), n(4, 1), n(2, 2), bar('repeatEnd')] }) }),
    c('9.1', 'Que barra é esta, no começo do trecho?', ['Barra inicial de ritornello', 'Barra final de ritornello', 'Barra final', 'Barra dupla'], { visual: rhythm({ items: [bar('repeatStart'), n(4, 3), n(4, 1), n(2, 2), bar()] }) }),
    c('9.1', 'Para que lado ficam os dois pontos da barra de ritornello?', ['Para o lado do trecho que se repete', 'Sempre para a esquerda', 'Sempre para a direita', 'Acima da pauta']),
    c('9.1', 'Em que ordem os compassos deste trecho são tocados?', ['1 2 3 2 3 4', '1 2 3 4', '1 2 3 1 2 3 4', '1 2 2 3 3 4'], { visual: rhythm(meio) }),
    c('9.1', 'E neste, em que ordem os compassos são tocados?', ['1 2 1 2 3 4', '1 2 3 4', '1 1 2 2 3 4', '1 2 3 4 1 2'], { visual: rhythm(inicio), explain: 'Sem a barra inicial, a repetição volta ao começo da música.' }),
    c('9.1', 'Ao chegar pela segunda vez à barra final de ritornello, o músico deve:', ['Seguir em frente', 'Repetir de novo', 'Parar de tocar', 'Voltar ao início da música']),
    f('9.1', 'O trecho entre as barras de ___ deve ser executado ___ vezes.', ['ritornello', 'duas'], ['compasso', 'três', 'valor']),
    c('9.2', 'Quando usamos as casas de ritornello?', ['Quando o trecho se repete com final diferente', 'Quando o trecho não se repete', 'Quando a música muda de tonalidade', 'Quando há uma fermata']),
    c('9.2', 'Na primeira passagem, o músico toca:', ['A casa 1', 'A casa 2', 'As duas casas', 'Nenhuma das casas']),
    c('9.2', 'Na segunda passagem, o músico:', ['Pula a casa 1 e toca a casa 2', 'Toca a casa 1 e depois a casa 2', 'Toca só a casa 1', 'Pula as duas casas']),
    c('9.2', 'Em que ordem os compassos deste trecho são tocados?', ['1 2 3 1 2 4', '1 2 3 4', '1 2 3 1 2 3 4', '1 2 3 4 1 2'], { visual: rhythm(casas), explain: 'O compasso 3 é a casa 1: só é tocado na primeira vez.' }),
    c('9.2', 'Neste trecho, quantas vezes o compasso da casa 1 é tocado?', ['Uma', 'Duas', 'Três', 'Nenhuma'], { visual: rhythm(casas) }),
    c('9.2', 'Que parte do trecho muda nas casas de ritornello?', ['O último compasso ou os últimos', 'O primeiro compasso', 'A clave', 'A armadura']),
    f('9.2', 'Na repetição, pulamos a casa ___ e tocamos a casa ___.', ['1', '2'], ['3', '4']),
    c('9.2', 'Qual destas execuções está ERRADA para um trecho com casas 1 e 2?', ['Na segunda vez, tocar a casa 1 e a casa 2 em seguida', 'Na primeira vez, tocar a casa 1', 'Na segunda vez, pular a casa 1', 'Na segunda vez, tocar a casa 2']),
  ],
}
