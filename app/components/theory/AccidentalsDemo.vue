<script setup lang="ts">
// Sustenido sobe meio tom; bemol desce meio tom. Escolha a nota e veja onde fica no teclado.
import { Play, ArrowUp, ArrowDown } from 'lucide-vue-next'
import type { NoteStaffSpec } from '#shared/types'
import type { Pitch } from '~/utils/scales'
import { FLAT, SHARP, accType, pitchLabel, pitchLongName, pitchMidi, pitchPos } from '~/utils/scales'

const kind = ref<1 | -1>(1)
const step = ref(5) // Lá
const { playMidi } = useAudio()

const natural = computed<Pitch>(() => ({ step: step.value, acc: 0, oct: 4 }))
const altered = computed<Pitch>(() => ({ step: step.value, acc: kind.value, oct: 4 }))

const spec = computed<NoteStaffSpec>(() => ({
  events: [
    { notes: [{ pos: pitchPos(natural.value) }], label: pitchLabel(natural.value) },
    { notes: [{ pos: pitchPos(altered.value), acc: accType(kind.value), hl: true }], label: pitchLabel(altered.value) },
  ],
}))

const nm = computed(() => pitchMidi(natural.value))
const am = computed(() => pitchMidi(altered.value))
const from = computed(() => (step.value === 0 && kind.value === -1 ? 59 : 60))
const to = computed(() => (step.value === 6 && kind.value === 1 ? 72 : 71))
const marks = computed(() => ({ [nm.value]: pitchLabel(natural.value), [am.value]: pitchLabel(altered.value) }))
const lands = computed(() => {
  const white = [0, 2, 4, 5, 7, 9, 11].includes(((am.value % 12) + 12) % 12)
  return white ? 'Repare: aqui não há tecla preta no caminho, então a nota alterada cai numa tecla branca!' : ''
})

function listen() {
  playMidi(nm.value, 0.6)
  setTimeout(() => playMidi(am.value, 0.8), 650)
}
</script>

<template>
  <div class="acc-card">
    <div class="kinds">
      <button class="kind" :class="{ on: kind === 1 }" @click="kind = 1">
        <span class="music g">{{ SHARP }}</span>
        <span><b>Sustenido</b><small><ArrowUp :size="13" :stroke-width="3" /> sobe 1 semitom</small></span>
      </button>
      <button class="kind" :class="{ on: kind === -1 }" @click="kind = -1">
        <span class="music g">{{ FLAT }}</span>
        <span><b>Bemol</b><small><ArrowDown :size="13" :stroke-width="3" /> desce 1 semitom</small></span>
      </button>
    </div>

    <div class="notes" role="radiogroup" aria-label="Nota">
      <button v-for="(n, i) in NOTE_NAMES" :key="n" :class="{ on: step === i }" @click="step = i">{{ n }}</button>
    </div>

    <MusicNoteStaff :spec="spec" :max-width="260" />

    <p class="say">
      Escreve-se o <strong>{{ kind === 1 ? 'sustenido' : 'bemol' }}</strong> à esquerda da nota, mas fala-se primeiro a nota:
      <strong class="big">“{{ pitchLongName(altered) }}”</strong>
    </p>

    <MusicPianoKeys :key="`${from}-${to}`" :from="from" :to="to" :marks="marks" :hl="[nm]" :alt="[am]" :names="false" />
    <p v-if="lands" class="muted small">{{ lands }}</p>

    <button class="btn btn-ghost go" @click="listen"><Play :size="16" fill="currentColor" /> Ouvir {{ pitchLabel(natural) }} → {{ pitchLabel(altered) }}</button>
  </div>
</template>

<style scoped>
.acc-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.kinds {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.kind {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border: 2px solid var(--border);
  border-radius: var(--r-sm);
  background: var(--surface);
  box-shadow: 0 3px 0 var(--border);
  text-align: left;
}

.kind.on {
  border-color: var(--primary);
  background: var(--primary-soft);
  box-shadow: 0 3px 0 var(--primary-shadow);
}

.kind .g {
  font-size: 34px;
  line-height: 1;
  color: var(--primary-dark);
  width: 26px;
  text-align: center;
}

.kind b {
  display: block;
  font-size: 15px;
}

.kind small {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 11px;
  font-weight: 800;
  color: var(--muted);
}

.notes {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 4px;
}

.notes button {
  min-height: 36px;
  border: 2px solid var(--border);
  border-radius: var(--r-xs);
  font-size: 12px;
  font-weight: 800;
  color: var(--muted);
  background: var(--surface);
}

.notes button.on {
  border-color: var(--primary);
  background: var(--primary-fill);
  color: var(--on-primary);
}

.say {
  text-align: center;
  font-size: 14px;
}

.say .big {
  display: block;
  font-size: 20px;
  color: var(--flame-dark);
}

.small {
  font-size: 13px;
  text-align: center;
}

.go {
  align-self: center;
  min-height: 44px;
  font-size: 14px;
}
</style>
