import type { SoundDemo } from '#shared/types'

/**
 * Sons gerados com Web Audio — sem arquivos externos.
 * Notas/demonstrações sempre tocam (ação do usuário); efeitos podem ser silenciados.
 */

let ctx: AudioContext | null = null
let master: GainNode | null = null

// ---------- iPhone / iPad ----------
// No iOS (Safari e Chrome usam o mesmo motor WebKit), o Web Audio:
// 1. fica MUDO quando a chave lateral de silencioso está ligada, porque a página
//    entra na categoria de áudio "ambiente" (como sons de teclado);
// 2. só é liberado dentro de certos eventos de toque (touchend/click);
// 3. pode ficar "interrupted" depois de ligações ou ao voltar do segundo plano.
// Solução em camadas:
// - pedir a sessão "playback" (iOS 17+) ANTES de criar o AudioContext;
// - manter um <audio> silencioso tocando em loop enquanto a página está aberta:
//   com mídia HTML tocando, o iOS trata a página como player de música e o
//   Web Audio passa a ignorar a chave de silencioso (iOS antigos e Chrome);
// - retomar (ou recriar) o contexto a cada gesto.

function isIOS() {
  if (typeof navigator === 'undefined') return false
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

function requestPlaybackSession() {
  try {
    const nav = navigator as Navigator & { audioSession?: { type: string } }
    if (nav.audioSession && nav.audioSession.type !== 'playback') nav.audioSession.type = 'playback'
  } catch {}
}

function createContext() {
  if (ctx && ctx.state !== 'closed') return ctx
  requestPlaybackSession()
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = 0.9
  master.connect(ctx.destination)
  return ctx
}

/** Descarta um contexto travado; o próximo som cria outro */
function resetContext() {
  const old = ctx
  ctx = null
  master = null
  try {
    void old?.close().catch(() => {})
  } catch {}
}

function audio() {
  const c = createContext()
  if (c.state !== 'running') void c.resume().catch(() => {})
  return { c, out: master! }
}

/** Estado atual do áudio (para o teste de som no perfil) */
export function audioState(): string {
  return ctx?.state ?? 'sem contexto'
}

let silentEl: HTMLAudioElement | null = null

function silentWavUrl() {
  // WAV PCM 16-bit mono, 22.050 Hz, 0,5 s de silêncio
  const rate = 22050
  const samples = rate / 2
  const bytes = samples * 2
  const buf = new ArrayBuffer(44 + bytes)
  const v = new DataView(buf)
  const w = (o: number, s: string) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)))
  w(0, 'RIFF'); v.setUint32(4, 36 + bytes, true); w(8, 'WAVE')
  w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true)
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true)
  w(36, 'data'); v.setUint32(40, bytes, true)
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }))
}

function playSilentLoop() {
  if (!isIOS() || document.visibilityState !== 'visible') return
  try {
    if (!silentEl) {
      silentEl = document.createElement('audio')
      silentEl.src = silentWavUrl()
      silentEl.loop = true
      silentEl.preload = 'auto'
      silentEl.setAttribute('playsinline', '')
      silentEl.setAttribute('x-webkit-airplay', 'deny')
      ;(silentEl as HTMLAudioElement & { disableRemotePlayback?: boolean }).disableRemotePlayback = true
    }
    if (silentEl.paused) void silentEl.play().catch(() => {})
  } catch {}
}

let resuming = false

function unlockAudio() {
  // 1º a mídia HTML (muda a categoria de áudio), depois o Web Audio
  playSilentLoop()
  try {
    const c = createContext()
    if (c.state !== 'running' && !resuming) {
      resuming = true
      c.resume()
        .catch(() => resetContext())
        .finally(() => (resuming = false))
    }
    // um "tique" silencioso dentro do gesto libera o contexto no iOS
    const src = c.createBufferSource()
    src.buffer = c.createBuffer(1, 1, 22050)
    src.connect(c.destination)
    src.start(0)
  } catch {
    resetContext()
  }
}

let unlockInstalled = false

/** Instala os ouvintes de gesto que mantêm o áudio liberado (chamado por um plugin client-side) */
export function installAudioUnlock() {
  if (unlockInstalled || typeof window === 'undefined') return
  unlockInstalled = true
  requestPlaybackSession()
  const opts = { capture: true, passive: true } as const
  for (const ev of ['touchend', 'pointerup', 'click', 'keydown']) {
    window.addEventListener(ev, unlockAudio, opts)
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (ctx && ctx.state !== 'running') void ctx.resume().catch(() => resetContext())
    } else {
      // sem tocar mídia em segundo plano (evita o player na tela de bloqueio)
      silentEl?.pause()
    }
  })
}

interface ToneOpts {
  start?: number
  dur?: number
  type?: OscillatorType
  vol?: number
  attack?: number
  filter?: number
}

// ---------- Quem está tocando ----------
// Cada componente que usa useAudio() é um "dono". Quando outro dono começa a tocar,
// os sons anteriores param (e o componente anterior é avisado para parar animações);
// quando o componente sai da tela, os sons dele param também.

interface Voice {
  owner: number
  gain: GainNode
  srcs: AudioScheduledSourceNode[]
}

const voices = new Set<Voice>()
let tagOwner = 0
let currentOwner = 0
let ownerSeq = 0
const interrupts = new Map<number, () => void>()

function track(gain: GainNode, srcs: AudioScheduledSourceNode[]) {
  const v: Voice = { owner: tagOwner, gain, srcs }
  voices.add(v)
  srcs[srcs.length - 1]!.onended = () => voices.delete(v)
}

/** Silencia (com um fade bem curto) as vozes cujo dono satisfaz o filtro */
function silence(match: (owner: number) => boolean) {
  if (!ctx) return
  const t = ctx.currentTime
  for (const v of [...voices]) {
    if (!match(v.owner)) continue
    try {
      const g = v.gain.gain
      g.cancelScheduledValues(t)
      g.setValueAtTime(g.value, t)
      g.linearRampToValueAtTime(0, t + 0.04)
    } catch {}
    for (const src of v.srcs) {
      try {
        src.stop(t + 0.06)
      } catch {}
    }
    voices.delete(v)
  }
}

function claim(owner: number) {
  tagOwner = owner
  if (currentOwner === owner) return
  const prev = currentOwner
  currentOwner = owner
  silence((o) => o !== owner)
  const cb = interrupts.get(prev)
  if (cb) {
    try {
      cb()
    } catch {}
  }
}

/** Para todos os sons (ex.: ao trocar de página) */
export function stopAllAudio() {
  silence(() => true)
  const cb = interrupts.get(currentOwner)
  currentOwner = 0
  if (cb) {
    try {
      cb()
    } catch {}
  }
}

function tone(freq: number, o: ToneOpts = {}) {
  const { c, out } = audio()
  const { start = 0, dur = 0.5, type = 'triangle', vol = 0.22, attack = 0.012, filter } = o
  const t = c.currentTime + start + 0.01
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  let node: AudioNode = osc
  if (filter) {
    const f = c.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = filter
    osc.connect(f)
    node = f
  }
  node.connect(g).connect(out)
  osc.start(t)
  osc.stop(t + dur + 0.05)
  track(g, [osc])
}

/** Timbre suave tipo "piano de brinquedo" */
function pianoNote(midi: number, start = 0, dur = 0.7, vol = 0.22) {
  const f = midiToFreq(midi)
  tone(f, { start, dur, type: 'triangle', vol })
  tone(f * 2, { start, dur: dur * 0.6, type: 'sine', vol: vol * 0.25 })
}

/** Timbre de órgão: som sustentado (não decai), ideal para ouvir ligaduras */
function organNote(midi: number, start = 0, dur = 0.7, vol = 0.16, fade = false) {
  const { c, out } = audio()
  const f = midiToFreq(midi)
  const t = c.currentTime + start + 0.01
  const end = t + Math.max(0.06, dur)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.025)
  if (fade) {
    // diminui aos poucos até o silêncio (como na fermata bem executada)
    g.gain.setValueAtTime(vol, t + 0.12)
    g.gain.linearRampToValueAtTime(0.0001, end)
  } else {
    g.gain.setValueAtTime(vol, end - 0.03)
    g.gain.exponentialRampToValueAtTime(0.0001, end + 0.04)
  }
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 2400
  lp.connect(g).connect(out)
  const oscs: OscillatorNode[] = []
  for (const [mult, type, level] of [[1, 'triangle', 1], [2, 'sine', 0.35], [0.5, 'sine', 0.3]] as const) {
    const osc = c.createOscillator()
    oscs.push(osc)
    const og = c.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(f * mult, t)
    og.gain.value = level
    osc.connect(og).connect(lp)
    osc.start(t)
    osc.stop(end + 0.08)
  }
  track(g, oscs)
}

const MUTE_KEY = 'trilha:muted'
const muted = ref(false)
let mutedLoaded = false

export function useAudio() {
  if (import.meta.client && !mutedLoaded) {
    mutedLoaded = true
    try {
      muted.value = localStorage.getItem(MUTE_KEY) === '1'
    } catch {}
  }

  const owner = ++ownerSeq
  if (getCurrentInstance()) {
    onBeforeUnmount(() => {
      silence((o) => o === owner)
      if (currentOwner === owner) currentOwner = 0
      interrupts.delete(owner)
    })
  }

  /** Avisa o componente quando outro som começar (para parar timers e animações) */
  function onInterrupt(cb: () => void) {
    interrupts.set(owner, cb)
  }

  function toggleMute() {
    muted.value = !muted.value
    try {
      localStorage.setItem(MUTE_KEY, muted.value ? '1' : '0')
    } catch {}
  }

  function playMidi(midi: number, dur = 0.7) {
    claim(owner)
    pianoNote(midi, 0, dur)
  }

  /** Agenda uma nota daqui a `start` segundos */
  function scheduleNote(midi: number, start: number, dur: number, vol = 0.22) {
    claim(owner)
    pianoNote(midi, start, dur, vol)
  }

  /** Nota sustentada (órgão) daqui a `start` segundos */
  function scheduleOrgan(midi: number, start: number, dur: number, vol = 0.16, fade = false) {
    claim(owner)
    organNote(midi, start, dur, vol, fade)
  }

  /** Clique de metrônomo; o 1º tempo do compasso é mais forte */
  function scheduleClick(start: number, accent: boolean | 'mid' = false) {
    claim(owner)
    const freq = accent === true ? 1760 : accent === 'mid' ? 1560 : 1320
    const vol = accent === true ? 0.08 : accent === 'mid' ? 0.055 : 0.035
    tone(freq, { start, dur: 0.06, type: 'square', vol, attack: 0.002, filter: 4000 })
  }

  function playSequence(midis: number[], step = 0.32, dur = 0.5) {
    claim(owner)
    midis.forEach((m, i) => pianoNote(m, i * step, dur))
    return midis.length * step * 1000
  }

  /** Toca uma demonstração e retorna a duração em ms */
  function playDemo(kind: SoundDemo): number {
    claim(owner)
    const C4 = 60
    switch (kind) {
      case 'melody':
        return playSequence([C4, C4 + 4, C4 + 7, C4 + 12, C4 + 7], 0.34, 0.45)
      case 'harmony':
        ;[C4, C4 + 4, C4 + 7, C4 + 12].forEach((m) => pianoNote(m, 0, 1.6, 0.16))
        return 1600
      case 'rhythm': {
        // longo, curto, curto, (silêncio), longo
        const beats: [number, number][] = [
          [0, 0.55],
          [0.6, 0.18],
          [0.9, 0.18],
          [1.6, 0.6],
        ]
        beats.forEach(([s, d]) => pianoNote(C4 + 7, s, d, 0.24))
        return 2300
      }
      case 'timbre': {
        const f = midiToFreq(C4 + 9)
        tone(f, { start: 0, dur: 0.9, type: 'sine', vol: 0.3 })
        tone(f, { start: 1.0, dur: 0.9, type: 'sawtooth', vol: 0.14, filter: 2200 })
        tone(f, { start: 2.0, dur: 0.9, type: 'square', vol: 0.09, filter: 1600 })
        return 3000
      }
      case 'duration':
        pianoNote(C4 + 7, 0, 0.18)
        pianoNote(C4 + 7, 0.6, 1.8)
        return 2400
      case 'pitch':
        pianoNote(C4 - 12, 0, 0.7, 0.3)
        pianoNote(C4 + 4, 0.75, 0.7)
        pianoNote(C4 + 24, 1.5, 0.8, 0.18)
        return 2300
      case 'intensity':
        pianoNote(C4 + 7, 0, 0.9, 0.035)
        pianoNote(C4 + 7, 1.0, 0.9, 0.38)
        return 1900
    }
  }

  const sfx = {
    correct() {
      if (muted.value) return
      tagOwner = owner // efeitos não interrompem outros sons
      tone(midiToFreq(76), { dur: 0.16, type: 'triangle', vol: 0.18 })
      tone(midiToFreq(81), { start: 0.09, dur: 0.3, type: 'triangle', vol: 0.18 })
    },
    wrong() {
      if (muted.value) return
      tagOwner = owner // efeitos não interrompem outros sons
      tone(midiToFreq(50), { dur: 0.16, type: 'square', vol: 0.06, filter: 900 })
      tone(midiToFreq(46), { start: 0.13, dur: 0.3, type: 'square', vol: 0.06, filter: 900 })
    },
    complete() {
      if (muted.value) return
      tagOwner = owner // efeitos não interrompem outros sons
      ;[72, 76, 79, 84].forEach((m, i) => pianoNote(m, i * 0.11, 0.5, 0.18))
      ;[72, 76, 79, 84].forEach((m) => pianoNote(m, 0.5, 1.2, 0.08))
    },
    tap() {
      if (muted.value) return
      tagOwner = owner // efeitos não interrompem outros sons
      tone(1200, { dur: 0.04, type: 'sine', vol: 0.05, attack: 0.003 })
    },
    combo() {
      if (muted.value) return
      tagOwner = owner // efeitos não interrompem outros sons
      ;[79, 84, 88].forEach((m, i) => tone(midiToFreq(m), { start: i * 0.06, dur: 0.18, type: 'triangle', vol: 0.12 }))
    },
  }

  return { muted, toggleMute, playMidi, playSequence, playDemo, scheduleNote, scheduleOrgan, scheduleClick, sfx, onInterrupt }
}
