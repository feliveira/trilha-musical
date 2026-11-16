<script setup lang="ts">
// Leitura rítmica (fala "TA"), leitura métrica (fala o nome da nota) e solfejo (canta).
import { Drum, MessageCircle, Mic } from 'lucide-vue-next'
import type { RhythmSpec } from '#shared/types'

type Mode = 'ritmica' | 'metrica' | 'solfejo'
const mode = ref<Mode>('ritmica')

const NOTES: { v: 4 | 2; pos: number }[] = [
  { v: 4, pos: -2 },
  { v: 4, pos: -1 },
  { v: 4, pos: 0 },
  { v: 4, pos: -2 },
  { v: 4, pos: 0 },
  { v: 4, pos: 1 },
  { v: 2, pos: 2 },
]
const NAMES = ['Dó', 'Ré', 'Mi', 'Dó', 'Mi', 'Fá', 'Sol']

function build(singleLine: boolean, lyrics: string[]): RhythmSpec {
  const n = NOTES.map((x) => ({ t: 'note' as const, v: x.v, pos: singleLine ? undefined : x.pos }))
  return {
    timeSig: [4, 4],
    clef: singleLine ? undefined : 'treble',
    singleLine,
    lyrics,
    items: [...n.slice(0, 4), { t: 'bar', style: 'single' }, ...n.slice(4), { t: 'bar', style: 'final' }],
  }
}

const MODES = {
  ritmica: {
    title: 'Leitura rítmica',
    icon: Drum,
    say: 'Fale "TA"',
    text: 'Falar a sílaba **"TA"** em cada figura, executando o **ritmo** com precisão. A altura das notas não importa aqui.',
    spec: build(true, Array(7).fill('TA')),
    monotone: true,
  },
  metrica: {
    title: 'Leitura métrica',
    icon: MessageCircle,
    say: 'Fale o nome',
    text: 'Falar o **nome da nota**, **sem cantar**, executando o ritmo com precisão.',
    spec: build(false, NAMES),
    monotone: true,
  },
  solfejo: {
    title: 'Solfejo',
    icon: Mic,
    say: 'Cante',
    text: '**Cantar** as notas na **altura** certa, dizendo o nome de cada uma, dentro do ritmo escrito.',
    spec: build(false, NAMES),
    monotone: false,
  },
} as const

const cur = computed(() => MODES[mode.value])
</script>

<template>
  <div class="modes">
    <div class="tabs" role="tablist">
      <button
        v-for="(m, key) in MODES"
        :key="key"
        role="tab"
        :aria-selected="mode === key"
        class="tab"
        :class="{ on: mode === key }"
        @click="mode = key"
      >
        <component :is="m.icon" :size="22" :stroke-width="2.4" />
        <span>{{ m.title }}</span>
      </button>
    </div>

    <div :key="mode" class="body">
      <p class="text"><RichText :text="cur.text" /></p>
      <MusicRhythmStaff
        :spec="cur.spec"
        playable
        metronome
        :monotone="cur.monotone"
        :bpm="72"
        :play-label="cur.say"
        :max-width="460"
      />
    </div>
  </div>
</template>

<style scoped>
.modes {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}

.tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-height: 70px;
  padding: 8px 4px;
  border: 2px solid var(--border);
  border-radius: var(--r-sm);
  background: var(--surface);
  box-shadow: 0 3px 0 var(--border);
  font-size: 12px;
  font-weight: 800;
  color: var(--muted);
  line-height: 1.2;
  text-align: center;
}

.tab.on {
  border-color: var(--primary);
  background: var(--primary-soft);
  box-shadow: 0 3px 0 var(--primary-shadow);
  color: var(--primary-dark);
}

.body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  animation: pop-in 0.3s ease;
}

.text {
  font-size: 15px;
  line-height: 1.5;
  text-align: center;
  min-height: 46px;
}
</style>
