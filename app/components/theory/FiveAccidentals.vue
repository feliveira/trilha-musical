<script setup lang="ts">
// Os cinco acidentes sobre a mesma nota (Sol): quanto cada um sobe, desce ou anula.
import { Play } from 'lucide-vue-next'
import type { Accidental, RhythmSpec } from '#shared/types'
import { ACC_GLYPH } from '~/utils/keysig'

const { playMidi, onInterrupt } = useAudio()
const LIST: { id: Accidental; result: string; name: string; effect: string; say: string; from: number; to: number }[] = [
  { id: 'sharp', result: 'Sol♯', name: 'Sustenido', effect: 'sobe 1 semitom', say: 'Sol sustenido', from: 67, to: 68 },
  { id: 'flat', result: 'Sol♭', name: 'Bemol', effect: 'desce 1 semitom', say: 'Sol bemol', from: 67, to: 66 },
  { id: 'dsharp', result: 'soa como Lá', name: 'Dobrado sustenido', effect: 'sobe 2 semitons (1 tom)', say: 'Sol dobrado sustenido', from: 67, to: 69 },
  { id: 'dflat', result: 'soa como Fá', name: 'Dobrado bemol', effect: 'desce 2 semitons (1 tom)', say: 'Sol dobrado bemol', from: 67, to: 65 },
  { id: 'natural', result: 'Sol', name: 'Bequadro', effect: 'anula a alteração', say: 'Sol (natural de novo)', from: 68, to: 67 },
]
const sel = ref(0)
const cur = computed(() => LIST[sel.value]!)

// no bequadro, a 1ª nota já vem alterada, para mostrar a alteração sendo anulada
const spec = computed<RhythmSpec>(() => ({
  clef: 'treble',
  lyrics: [cur.value.id === 'natural' ? 'Sol♯' : 'Sol', cur.value.result],
  items: [
    { t: 'note', v: 1, pos: 2, acc: cur.value.id === 'natural' ? 'sharp' : undefined },
    { t: 'note', v: 1, pos: 2, acc: cur.value.id, hl: true },
  ],
}))
const marks = computed(() => ({ [cur.value.from]: cur.value.id === 'natural' ? 'Sol♯' : 'Sol', [cur.value.to]: cur.value.id === 'natural' ? 'Sol' : '●' }))

let timer: ReturnType<typeof setTimeout> | undefined
function listen() {
  clearTimeout(timer)
  playMidi(cur.value.from, 0.6)
  timer = setTimeout(() => playMidi(cur.value.to, 0.8), 650)
}
onInterrupt(() => clearTimeout(timer))
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="tcard">
    <div class="kinds" role="radiogroup" aria-label="Acidente">
      <button v-for="(a, i) in LIST" :key="a.id" role="radio" :aria-checked="sel === i" :aria-label="a.name" :class="{ on: sel === i }" @click="sel = i">
        <span class="music g">{{ ACC_GLYPH[a.id] }}</span>
      </button>
    </div>
    <p class="title">{{ cur.name }} <small>{{ cur.effect }}</small></p>
    <MusicRhythmStaff :key="cur.id" :spec="spec" :max-width="250" />
    <MusicPianoKeys :from="64" :to="72" :marks="marks" :hl="[cur.from]" :alt="[cur.to]" :names="false" />
    <p class="tcaption">Fala-se: <strong>{{ cur.say }}</strong></p>
    <button class="btn btn-ghost tgo" @click="listen"><Play :size="16" fill="currentColor" /> Ouvir as duas notas</button>
  </div>
</template>

<style scoped>
.kinds {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 6px;
}

.kinds button {
  height: 58px;
  display: grid;
  place-items: center;
  border: 2px solid var(--border);
  border-radius: var(--r-sm);
  background: var(--surface);
  box-shadow: 0 3px 0 var(--border);
}

.kinds button.on {
  border-color: var(--primary);
  background: var(--primary-soft);
  box-shadow: 0 3px 0 var(--primary-shadow);
}

.g {
  font-size: 32px;
  line-height: 1;
  color: var(--primary-dark);
}

.title {
  text-align: center;
  font-size: 20px;
  font-weight: 900;
}

.title small {
  display: block;
  font-size: 14px;
  color: var(--flame-dark);
}
</style>
