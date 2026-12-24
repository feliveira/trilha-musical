<script setup lang="ts">
// Acento métrico: tempos fortes, meio fortes e fracos, e a subdivisão dos compassos simples e compostos.
import { Play, Square } from 'lucide-vue-next'
import type { RhythmItem, RhythmSpec } from '#shared/types'

const props = defineProps<{ mode: 'meters' | 'simple' | 'compound' }>()
const { scheduleClick, onInterrupt } = useAudio()

type Level = 'F' | 'mF' | 'f'
interface Opt {
  label: string
  sig: [number, number]
  tempos: number
  /** Partes em que cada tempo é dividido */
  parts: number
  note: string
}
const OPTS: Record<string, Opt[]> = {
  meters: [
    { label: 'Binário', sig: [2, 4], tempos: 2, parts: 1, note: '1º tempo **Forte**, 2º tempo **fraco**.' },
    { label: 'Ternário', sig: [3, 4], tempos: 3, parts: 1, note: '1º tempo **Forte**, 2º e 3º tempos **fracos**.' },
    { label: 'Quaternário', sig: [4, 4], tempos: 4, parts: 1, note: '1º **Forte**, 2º **fraco**, 3º **meio Forte**, 4º **fraco**.' },
  ],
  simple: [
    { label: '2/4', sig: [2, 4], tempos: 2, parts: 2, note: 'Cada tempo vale uma **semínima**, que se divide em **2 colcheias**: a 1ª metade é **Forte** e a 2ª é **fraca**.' },
    { label: '3/4', sig: [3, 4], tempos: 3, parts: 2, note: 'São 3 tempos, cada um dividido em **2 partes**: **Forte** e **fraca**.' },
    { label: '4/4', sig: [4, 4], tempos: 4, parts: 2, note: 'São 4 tempos, cada um dividido em **2 partes**: **Forte** e **fraca**.' },
  ],
  compound: [
    { label: '6/8', sig: [6, 8], tempos: 2, parts: 3, note: '**2 tempos** de 3 pulsos. Cada tempo vale uma **semínima pontuada**.' },
    { label: '9/8', sig: [9, 8], tempos: 3, parts: 3, note: '**3 tempos** de 3 pulsos. Cada tempo vale uma **semínima pontuada**.' },
    { label: '12/8', sig: [12, 8], tempos: 4, parts: 3, note: '**4 tempos** de 3 pulsos. Cada tempo vale uma **semínima pontuada**.' },
  ],
}
const opts = computed(() => OPTS[props.mode]!)
const sel = ref(0)
const cur = computed(() => opts.value[sel.value]!)

const cells = computed(() => {
  const { tempos, parts } = cur.value
  return Array.from({ length: tempos * parts }, (_, i) => {
    const tempo = Math.floor(i / parts)
    let level: Level = i % parts === 0 ? 'F' : 'f'
    if (parts === 1) level = tempo === 0 ? 'F' : tempos === 4 && tempo === 2 ? 'mF' : 'f'
    return { tempo, level, first: i % parts === 0 }
  })
})
const HEIGHT: Record<Level, string> = { F: '100%', mF: '68%', f: '36%' }
const NAME: Record<Level, string> = { F: 'Forte', mF: 'meio Forte', f: 'fraco' }

const spec = computed<RhythmSpec>(() => {
  const { tempos, parts, sig } = cur.value
  const items: RhythmItem[] = []
  for (let i = 0; i < tempos * parts; i++) {
    items.push({ t: 'note', v: parts === 1 ? 4 : 8, beam: parts > 1 && i % parts === 0 ? parts : undefined })
  }
  items.push({ t: 'bar', style: 'single' })
  return { timeSig: sig, singleLine: true, items }
})

const active = ref(-1)
const playing = ref(false)
let timers: ReturnType<typeof setTimeout>[] = []
function stop() {
  timers.forEach(clearTimeout)
  timers = []
  playing.value = false
  active.value = -1
}
function play() {
  if (playing.value) return stop()
  playing.value = true
  const n = cells.value.length
  const dur = props.mode === 'meters' ? 0.62 : 0.36
  const total = n * (n > 8 ? 2 : 3)
  for (let k = 0; k < total; k++) {
    const c = cells.value[k % n]!
    const accent = k % n === 0 ? true : c.level === 'f' ? false : 'mid'
    scheduleClick(0.12 + k * dur, accent)
    timers.push(setTimeout(() => (active.value = k % n), (0.12 + k * dur) * 1000))
  }
  timers.push(setTimeout(stop, (0.12 + total * dur) * 1000))
}
watch(sel, stop)
onInterrupt(stop)
onBeforeUnmount(stop)
</script>

<template>
  <div class="tcard">
    <div class="tseg" role="tablist">
      <button v-for="(o, i) in opts" :key="o.label" role="tab" :aria-selected="sel === i" :class="{ on: sel === i }" @click="sel = i">{{ o.label }}</button>
    </div>

    <div class="cells" :style="{ gridTemplateColumns: `repeat(${cur.tempos}, minmax(0, 1fr))` }">
      <div v-for="t in cur.tempos" :key="t" class="tempo">
        <div class="cols">
          <span
            v-for="(c, i) in cells.filter((x) => x.tempo === t - 1)"
            :key="i"
            class="col"
            :class="[c.level, { on: active === (t - 1) * cur.parts + i }]"
          >
            <i :style="{ height: HEIGHT[c.level] }" />
            <b>{{ c.level }}</b>
          </span>
        </div>
        <small>{{ t }}º tempo</small>
      </div>
    </div>
    <p class="legend"><span v-for="l in (mode === 'meters' ? ['F', 'mF', 'f'] : ['F', 'f']) as Level[]" :key="l"><b>{{ l }}</b> {{ NAME[l] }}</span></p>

    <MusicRhythmStaff :key="sel" :spec="spec" :max-width="420" />
    <p class="tcaption"><RichText :text="cur.note" /></p>

    <button class="btn tgo" @click="play">
      <component :is="playing ? Square : Play" :size="16" fill="currentColor" /> {{ playing ? 'Parar' : 'Sentir os acentos' }}
    </button>
  </div>
</template>

<style scoped>
.cells {
  display: grid;
  gap: 8px;
}

.tempo {
  text-align: center;
}

.tempo small {
  font-size: 11px;
  font-weight: 800;
  color: var(--muted);
}

.cols {
  display: flex;
  gap: 3px;
  height: 96px;
}

.col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  gap: 3px;
}

.col i {
  width: 100%;
  border-radius: var(--r-xs);
  background: var(--fam-1);
  transition: background 0.1s;
}

.col.F i {
  background: var(--fam-6);
}

.col.mF i {
  background: var(--fam-4);
}

.col.on i {
  background: var(--gold);
}

.col b {
  font-size: 12px;
  font-weight: 900;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px 16px;
  font-size: 13px;
  color: var(--muted);
}
</style>
