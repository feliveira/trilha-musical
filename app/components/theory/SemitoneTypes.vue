<script setup lang="ts">
// Semitom cromático (mesmo nome) × diatônico (nomes diferentes) × naturais (Mi–Fá, Si–Dó).
import { Play } from 'lucide-vue-next'
import type { NoteStaffSpec } from '#shared/types'
import type { Pitch } from '~/utils/scales'
import { accType, pitchLabel, pitchMidi, pitchPos } from '~/utils/scales'

type Id = 'crom' | 'diat' | 'nat'
const sel = ref<Id>('crom')
const { playMidi } = useAudio()

const P = (step: number, acc: -1 | 0 | 1, oct = 4): Pitch => ({ step, acc, oct })

const CASES: Record<Id, { title: string; text: string; pairs: [Pitch, Pitch][] }> = {
  crom: {
    title: 'Semitom cromático',
    text: 'Duas notas de **nomes iguais**, mas com **sons diferentes**.',
    pairs: [[P(5, 0), P(5, 1)], [P(1, 0), P(1, -1)]],
  },
  diat: {
    title: 'Semitom diatônico',
    text: 'Duas notas de **nomes diferentes** e **sons diferentes**.',
    pairs: [[P(5, 0), P(6, -1)], [P(3, 1), P(4, 0)]],
  },
  nat: {
    title: 'Semitons naturais',
    text: '**Mi–Fá** e **Si–Dó** são semitons **diatônicos** e também **naturais**: formados por notas **sem acidentes**.',
    pairs: [[P(2, 0), P(3, 0)], [P(6, 0), P(0, 0, 5)]],
  },
}

const cur = computed(() => CASES[sel.value])
const pairIdx = ref(0)
watch(sel, () => (pairIdx.value = 0))
const pair = computed(() => cur.value.pairs[pairIdx.value]!)

const spec = computed<NoteStaffSpec>(() => ({
  events: pair.value.map((p) => ({ notes: [{ pos: pitchPos(p), acc: accType(p.acc) }], label: pitchLabel(p) })),
}))
const midis = computed(() => pair.value.map(pitchMidi))
const marks = computed(() => Object.fromEntries(pair.value.map((p) => [pitchMidi(p), pitchLabel(p)])))

function listen() {
  playMidi(midis.value[0]!, 0.6)
  setTimeout(() => playMidi(midis.value[1]!, 0.8), 650)
}
</script>

<template>
  <div class="st-card">
    <div class="tabs" role="tablist">
      <button v-for="(c, id) in CASES" :key="id" role="tab" :aria-selected="sel === id" :class="{ on: sel === id }" @click="sel = id">
        {{ c.title.replace('Semitom ', '').replace('Semitons ', '') }}
      </button>
    </div>

    <p class="title">{{ cur.title }}</p>
    <p class="text"><RichText :text="cur.text" /></p>

    <div class="pairs">
      <button v-for="(p, i) in cur.pairs" :key="i" :class="{ on: pairIdx === i }" @click="pairIdx = i">
        {{ pitchLabel(p[0]) }} – {{ pitchLabel(p[1]) }}
      </button>
    </div>

    <MusicNoteStaff :spec="spec" :max-width="260" />
    <MusicPianoKeys :from="60" :to="72" :marks="marks" :hl="midis" :names="false" />

    <button class="btn btn-ghost go" @click="listen"><Play :size="16" fill="currentColor" /> Ouvir o semitom</button>
  </div>
</template>

<style scoped>
.st-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
  padding: 4px;
  border-radius: var(--r-sm);
  background: var(--surface-2);
}

.tabs button {
  min-height: 40px;
  border-radius: var(--r-xs);
  font-size: 13px;
  font-weight: 800;
  color: var(--muted);
  text-transform: capitalize;
}

.tabs button.on {
  background: var(--surface);
  color: var(--primary-dark);
  box-shadow: 0 2px 0 var(--border-strong);
}

.title {
  text-align: center;
  font-size: 18px;
  font-weight: 900;
  color: var(--primary-dark);
}

.text {
  text-align: center;
  font-size: 15px;
  margin-top: -6px;
}

.pairs {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.pairs button {
  min-height: 36px;
  padding: 0 14px;
  border: 2px solid var(--border);
  border-radius: var(--r-xs);
  font-size: 13px;
  font-weight: 800;
  color: var(--muted);
  background: var(--surface);
}

.pairs button.on {
  border-color: var(--primary);
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.go {
  align-self: center;
  min-height: 44px;
  font-size: 14px;
}
</style>
