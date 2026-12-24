// ---------- Conteúdo ----------

export type Clef = 'treble' | 'alto' | 'bass'

/**
 * Posição na pauta: 0 = 1ª linha, 1 = 1º espaço, 2 = 2ª linha ... 8 = 5ª linha.
 * Valores negativos ficam abaixo da pauta e maiores que 8 acima (linhas suplementares).
 */
export interface StaffSpec {
  clef?: Clef
  notes?: number[]
  /** Destaca uma linha (1–5) ou espaço (1–4) da pauta, contando de baixo para cima */
  highlight?: { kind: 'line' | 'space'; index: number }
  /** Mostra o nome das notas abaixo da pauta */
  labels?: boolean
}

/** Figuras musicais pelo número de equivalência: 1 = semibreve … 64 = semifusa */
export type FigureValue = 1 | 2 | 4 | 8 | 16 | 32 | 64

export interface FigureRef {
  kind: 'note' | 'rest'
  value: FigureValue
}

export type BarStyle = 'single' | 'double' | 'final' | 'repeatStart' | 'repeatEnd'

export type Accidental = 'sharp' | 'flat' | 'natural' | 'dsharp' | 'dflat'
export type Dynamic = 'ppp' | 'pp' | 'p' | 'mp' | 'mf' | 'f' | 'ff' | 'fff'

export type RhythmItem =
  | {
      t: 'note'
      v: FigureValue
      pos?: number
      /** Ponto de aumento (1) ou ponto duplo (2) */
      dot?: 1 | 2
      /** Ligadura de valor com a próxima nota (mesma altura): os valores se somam */
      tie?: boolean
      /** Ligadura de portamento: abrange esta nota e as N seguintes */
      slur?: number
      /** Faz parte de uma tercina (3 figuras no lugar de 2) */
      triplet?: boolean
      /** Fermata sobre a nota */
      fermata?: boolean
      /** Acidente ocorrente: vale até o fim do compasso, para notas iguais na mesma altura */
      acc?: Accidental
      /** Destaque em cor */
      hl?: boolean
      /** Liga por traço esta nota e as próximas (total de N notas) */
      beam?: number
      /** Sinal de dinâmica abaixo da nota */
      dyn?: Dynamic
      /** Sinal de crescendo/decrescendo, desta nota até N notas adiante */
      hair?: { type: 'cresc' | 'dim'; span: number }
      /** Indicação escrita acima da nota (ex.: "poco rall.") */
      text?: string
    }
  | { t: 'rest'; v: FigureValue; dot?: 1 | 2; triplet?: boolean; fermata?: boolean }
  | { t: 'bar'; style: BarStyle }
  | { t: 'label'; text: string }
  /** Mudança de fórmula de compasso (compassos alternados) */
  | { t: 'sig'; top: number; bottom: number }
  /** Casa de ritornello: vai daqui até a próxima barra */
  | { t: 'volta'; n: number }

export interface RhythmSpec {
  items: RhythmItem[]
  timeSig?: [number, number]
  clef?: Clef
  /** Pauta de uma linha só (ritmo), em vez de cinco */
  singleLine?: boolean
  /** Mostra a contagem dos tempos abaixo das figuras */
  counts?: boolean
  /** Símbolo no lugar dos números: C (4/4) ou C cortado (2/2) */
  timeSymbol?: 'common' | 'cut'
  /** Texto abaixo de cada figura (nota ou pausa), na ordem — ex.: "TA" ou o nome da nota */
  lyrics?: string[]
  /** Armadura de clave: positivo = sustenidos, negativo = bemóis (exige clef) */
  keySig?: number
  /** Tempos do compasso inicial incompleto (anacruse) */
  pickup?: number
  /** Desacelera aos poucos a partir desta figura (índice entre notas e pausas) */
  rallFrom?: number
}

export interface StaffNote {
  /** Posição na clave de sol (0 = 1ª linha) */
  pos: number
  acc?: Accidental
  /** Destaque em cor */
  hl?: boolean
  /** Direção da haste desta nota (quando o evento tem figura com haste) */
  stem?: 'up' | 'down'
}

export interface NoteEvent {
  notes: StaffNote[]
  /** Figura (padrão: semibreve) */
  v?: FigureValue
  /** 'both' = uníssono em duas vozes (haste para cima e para baixo) */
  stems?: 'up' | 'down' | 'both'
  /** Texto abaixo da pauta (ex.: nome da nota) */
  label?: string
  /** Segunda linha de texto (ex.: grau em algarismo romano) */
  sub?: string
}

export interface NoteStaffSpec {
  events: NoteEvent[]
  /** Marcas entre notas vizinhas: "T" (tom) ou "st" (semitom) */
  steps?: { from: number; text: string }[]
}

export type Hand = 'right' | 'left'
export type ConductBeats = 2 | 3 | 4 | 6 | 9 | 12

/** Ilustrações usadas em questões e opções */
export type Visual =
  | { type: 'staff'; spec: StaffSpec }
  | { type: 'figures'; items: FigureRef[]; join?: boolean }
  | { type: 'rhythm'; spec: RhythmSpec }
  | { type: 'timeSig'; top: number; bottom: number; symbol?: 'common' | 'cut' }
  | { type: 'beams'; values: (8 | 16)[] }
  | { type: 'noteParts'; highlight: 'head' | 'stem' | 'flag' }
  | { type: 'barline'; style: BarStyle }
  /** Desenho do movimento de condução; highlight destaca o ponto de um tempo */
  | { type: 'conduct'; beats: ConductBeats; hand?: Hand; highlight?: number; hideNumbers?: boolean }
  /** Intervalo na clave de sol: posições na pauta (0 = 1ª linha) */
  | { type: 'interval'; low: number; high: number; harmonic?: boolean; count?: boolean }
  | { type: 'endecagram'; clef?: Clef }
  /** Notas na clave de sol com acidentes (escalas, semitons, uníssonos) */
  | { type: 'notes'; spec: NoteStaffSpec }
  /** Teclado de piano com teclas marcadas (midi → rótulo) */
  | { type: 'keys'; from: number; to: number; marks: Record<number, string> }
  /** Armadura de clave: positivo = sustenidos, negativo = bemóis */
  | { type: 'keySig'; count: number; clef?: Clef }
  /** Sinal de dinâmica escrito (ex.: "mf") */
  | { type: 'dyn'; text: Dynamic }

/** Uma aba do bloco de comparação */
export interface CompareTab {
  label: string
  spec: RhythmSpec
  caption: string
  /** true = certo, false = errado; sem valor = só comparação */
  good?: boolean
  bpm?: number
  metronome?: boolean
  voice?: 'piano' | 'organ'
  /** Ordem em que os compassos são tocados (ritornello) */
  order?: string[]
  /** Curva de 0 a 1 (intensidade ou velocidade) desenhada abaixo da pauta */
  curve?: number[]
}

export type SoundDemo =
  | 'melody'
  | 'harmony'
  | 'rhythm'
  | 'timbre'
  | 'duration'
  | 'pitch'
  | 'intensity'

export type TheoryBlock =
  | { kind: 'p'; text: string }
  | { kind: 'def'; term: string; text: string }
  | { kind: 'tip'; text: string }
  | { kind: 'warn'; text: string }
  | { kind: 'wave' }
  | { kind: 'instruments'; families: { name: string; items: string[] }[] }
  | { kind: 'cards'; items: { title: string; text: string; play?: SoundDemo }[] }
  | { kind: 'staircase' }
  | { kind: 'octaves' }
  | { kind: 'staffAnatomy' }
  | { kind: 'staff'; spec: StaffSpec; caption?: string }
  | { kind: 'clefs' }
  | { kind: 'h'; text: string }
  | { kind: 'figuresTable' }
  | { kind: 'chocolate' }
  | { kind: 'noteAnatomy' }
  | { kind: 'beams' }
  | { kind: 'rhythm'; spec: RhythmSpec; caption?: string; metronome?: boolean }
  | { kind: 'barlines' }
  | { kind: 'timeSig' }
  | { kind: 'pulse' }
  | { kind: 'endecagram' }
  | { kind: 'readingModes' }
  | { kind: 'moveWindow' }
  | { kind: 'invisibleTable' }
  | { kind: 'doDont'; do: string[]; dont: string[]; doTitle?: string; dontTitle?: string }
  | { kind: 'conducting'; beats: ConductBeats }
  | { kind: 'metronome' }
  | { kind: 'tempoRange'; min: number; max: number }
  | { kind: 'ties'; variant: 'value' | 'portamento' }
  | { kind: 'dots' }
  | { kind: 'intervals' }
  | { kind: 'meters'; sigs: [number, number][] }
  | { kind: 'timeSymbols' }
  | { kind: 'steps'; items: string[] }
  | { kind: 'triplets' }
  | { kind: 'fermata' }
  | { kind: 'toneSemitone' }
  | { kind: 'accidentals' }
  | { kind: 'semitoneTypes' }
  | { kind: 'unison' }
  | { kind: 'chromatic' }
  | { kind: 'degrees' }
  | { kind: 'majorPattern' }
  | { kind: 'keyCircle'; mode: 'sharp' | 'flat' }
  | { kind: 'compare'; tabs: CompareTab[]; curveLabel?: string }
  | { kind: 'keySig'; start?: 'sharp' | 'flat' }
  | { kind: 'fiveAccidentals' }
  | { kind: 'dynamics' }
  | { kind: 'accents'; mode: 'meters' | 'simple' | 'compound' }
  | { kind: 'initialRhythm' }
  | { kind: 'dottedSubdivision' }
  | { kind: 'phrases' }
  | { kind: 'interpret' }

export interface TheorySection {
  id: string // ex.: "1.1"
  title: string
  blocks: TheoryBlock[]
}

export interface ChoiceQuestion {
  id: string
  section: string
  type: 'choice'
  prompt: string
  staff?: StaffSpec
  /** Símbolo musical grande exibido acima das opções (ex.: uma clave) */
  glyph?: string
  /** Ilustração exibida acima das opções */
  visual?: Visual
  options: string[]
  /** Ilustração de cada opção (o texto em options continua sendo usado no feedback) */
  optionVisuals?: Visual[]
  /** Índice da opção correta */
  answer: number
  explain?: string
}

export interface FillQuestion {
  id: string
  section: string
  type: 'fill'
  prompt?: string
  /** Frase com lacunas marcadas por "___" */
  text: string
  /** Respostas em ordem, uma para cada lacuna */
  answers: string[]
  /** Palavras extras (distratores). As respostas corretas são adicionadas automaticamente. */
  distractors: string[]
  explain?: string
}

export type Question = ChoiceQuestion | FillQuestion

export interface ModuleDef {
  id: number
  title: string
  subtitle: string
  available: boolean
  theory: TheorySection[]
  questions: Question[]
}

// ---------- Usuário ----------

export interface ModuleProgress {
  bestScore: number // 0–100
  attempts: number
  theoryRead: boolean
  lastPlayedAt?: string
}

export interface GameStat {
  best: number
  plays: number
  lastPlayedAt?: string
}

export interface UserDoc {
  email: string
  /** Nome exibido no perfil e no ranking (opcional; sem ele usamos o início do e-mail) */
  name?: string
  /** XP total acumulado (nunca zera) */
  xp: number
  streak: number
  bestStreak: number
  lastActiveDate: string | null // YYYY-MM-DD no fuso do usuário
  modules: Record<string, ModuleProgress>
  /** XP da semana atual do ranking (zera toda segunda-feira) */
  weeklyXp?: number
  /** Semana ISO a que weeklyXp se refere, ex.: "2026-W45" */
  weekKey?: string | null
  /** Quantas vezes o usuário terminou a semana em 1º lugar */
  weeklyWins?: number
  lastWinWeek?: string
  /** Recordes dos jogos do Ensaio, por jogo/modo */
  games?: Record<string, GameStat>
  createdAt: string
  updatedAt: string
}

export interface RankingEntry {
  name: string
  xp: number
  streak: number
  wins: number
  isMe?: boolean
}

export interface RankingResponse {
  week: string
  endsAt: string
  entries: RankingEntry[]
  myPosition: number | null
  myWeeklyXp: number
  lastWinners: string[]
}
