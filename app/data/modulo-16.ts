import type { ModuleDef } from '#shared/types'
import { bank } from './builder'

const { c, f } = bank(16)

export const modulo16: ModuleDef = {
  id: 16,
  title: 'Frases e interpretação',
  subtitle: 'Frases, semifrases, interpretação e indicações interpretativas',
  available: true,

  theory: [
    {
      id: '16.1',
      title: 'Frases e semifrases',
      blocks: [
        { kind: 'p', text: 'A música também tem frases, como um texto. Cada uma traz uma **ideia** com começo, meio e fim.' },
        {
          kind: 'def',
          term: 'Frase',
          text: 'Unidade musical com **sentido de conclusão**. Nos nossos hinos, costuma ter **4 compassos**.',
        },
        { kind: 'def', term: 'Semifrase', text: 'Cada uma das partes em que a frase se divide. Geralmente são **2 semifrases** por frase.' },
        { kind: 'phrases' },
        {
          kind: 'def',
          term: 'Frasear',
          text: 'É **deixar claro**, pela acentuação e pela dinâmica, **onde cada frase começa e onde termina**.',
        },
        {
          kind: 'warn',
          text: 'Não use as **vírgulas menores** de respiração para descobrir as semifrases: elas podem aparecer em outros lugares. Há hinos em que as semifrases são separadas por **vírgulas maiores**, como o **Hino 19**.',
        },
      ],
    },
    {
      id: '16.2',
      title: 'Interpretação musical',
      blocks: [
        {
          kind: 'def',
          term: 'Interpretação musical',
          text: 'É a arte de **compreender as intenções e os sentimentos do compositor** e transmiti-los pelo som do instrumento. É a **expressão musical**.',
        },
        {
          kind: 'p',
          text: 'Ela leva em conta a **intensidade** do som, a **forma de execução** e a **velocidade**, entre outros aspectos. Tocar as notas certas é só o começo: a interpretação dá sentido a elas.',
        },
        {
          kind: 'warn',
          text: 'A interpretação **não depende da fórmula de compasso**. Um hino em **2/2**, por exemplo, não deve ser tocado mais rápido nem mais forte só por causa da fórmula.',
        },
      ],
    },
    {
      id: '16.3',
      title: 'Indicações interpretativas',
      blocks: [
        {
          kind: 'p',
          text: 'Alguns hinos trazem no início uma **indicação de como interpretá-los**. Toque em cada uma para saber do que esses hinos falam e como devem soar:',
        },
        { kind: 'interpret' },
        {
          kind: 'tip',
          text: 'Solene ou majestoso? No **solene** falamos **com Deus**; no **majestoso** falamos **entre nós** sobre a grandeza de Deus.',
        },
        {
          kind: 'p',
          text: 'As indicações são **exemplos**. Cada hino tem uma expressão própria, que o músico descobre **lendo a poesia**. O **Hino 142**, por exemplo, pede uma interpretação **com humildade**, porque é um clamor a Deus.',
        },
        {
          kind: 'tip',
          text: 'Você chegou ao fim da trilha! Volte aos módulos para buscar as 3 estrelas e continue treinando no **Ensaio**. E leve cada conceito para o hinário: é lá que ele ganha vida.',
        },
      ],
    },
  ],

  questions: [
    c('16.1', 'O que é uma frase musical?', ['Uma unidade musical com sentido de conclusão', 'Um compasso com letra', 'Uma nota longa', 'Um grupo de três figuras']),
    c('16.1', 'Nos nossos hinos, uma frase costuma ter quantos compassos?', ['4', '2', '8', '16']),
    c('16.1', 'Em quantas semifrases a frase geralmente se divide?', ['2', '3', '4', '6']),
    c('16.1', 'Se a frase tem 4 compassos e 2 semifrases, cada semifrase costuma ter:', ['2 compassos', '1 compasso', '4 compassos', '3 compassos']),
    c('16.1', 'O que é frasear?', ['Deixar claro onde cada frase começa e termina', 'Tocar todas as notas iguais', 'Cantar a letra do hino', 'Repetir o trecho duas vezes']),
    c('16.1', 'Que recursos usamos para frasear?', ['A acentuação e a dinâmica', 'A clave e a armadura', 'O ritornello e as casas', 'O metrônomo e o diapasão']),
    c('16.1', 'As vírgulas menores de respiração servem para definir as semifrases?', ['Não', 'Sim, sempre', 'Sim, só nos hinos em 3']),
    f('16.1', 'A ___ é uma ideia musical completa, geralmente dividida em duas ___.', ['frase', 'semifrases'], ['escala', 'claves', 'barras']),
    c('16.2', 'Interpretação musical é:', ['Compreender e transmitir os sentimentos do compositor', 'Tocar o mais rápido possível', 'Ler a armadura de clave', 'Contar os compassos em voz alta']),
    c('16.2', 'O que a interpretação leva em conta?', ['Intensidade, forma de execução e velocidade', 'Só a fórmula de compasso', 'Só o número do hino', 'O tamanho da orquestra']),
    c('16.2', 'Um hino em 2/2 deve ser tocado mais rápido por causa da fórmula?', ['Não: a fórmula não define a interpretação', 'Sim, sempre mais rápido', 'Sim, e também mais forte']),
    f('16.2', 'A interpretação é a ___ musical e não depende da fórmula de ___.', ['expressão', 'compasso'], ['escala', 'clave', 'repetição']),
    c('16.3', 'Hinos em que falamos a Deus sobre a Sua grandeza têm a indicação:', ['Solene', 'Majestoso', 'Com humildade', 'Com júbilo']),
    c('16.3', 'Hinos em que falamos entre nós sobre a grandeza de Deus têm a indicação:', ['Majestoso', 'Solene', 'Com submissão', 'Com veneração']),
    c('16.3', 'Qual indicação combina com a felicidade de sermos salvos?', ['Com júbilo', 'Com humildade', 'Com submissão', 'Solene']),
    c('16.3', 'Qual indicação pede reverência e adoração, com som mais suave que o solene?', ['Com veneração', 'Majestoso', 'Com júbilo', 'Com humildade']),
    c('16.3', 'Hinos em que reconhecemos erros e pedimos perdão são tocados:', ['Com humildade', 'Com júbilo', 'De modo majestoso', 'De modo solene']),
    c('16.3', 'Como deve soar um hino "com submissão"?', ['Com suavidade e cuidado', 'De maneira imponente', 'Com grandiosidade', 'Muito forte e rápido']),
    c('16.3', 'Como deve soar um hino "majestoso"?', ['De maneira imponente', 'Com muita suavidade', 'Bem devagar e fraco', 'Com leveza']),
    c('16.3', 'Se o hino não traz indicação, como descobrir a expressão dele?', ['Analisando a sua poesia', 'Olhando a fórmula de compasso', 'Contando os compassos', 'Olhando a clave']),
    c('16.3', 'Por que o Hino 142 é interpretado com humildade?', ['Porque é um clamor a Deus', 'Porque está em 2/2', 'Porque tem poucos compassos', 'Porque é um hino rápido']),
  ],
}
