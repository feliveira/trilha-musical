<script setup lang="ts">
import { Play } from 'lucide-vue-next'
import type { Clef } from '#shared/types'

type Mode = 'separate' | 'aligned' | 'endecagram'
const mode = ref<Mode>('separate')
const active = ref<Clef | null>(null)
const { playMidi, onInterrupt } = useAudio()
let timers: ReturnType<typeof setTimeout>[] = []

const STEPS: { id: Mode; label: string; text: string }[] = [
  {
    id: 'separate',
    label: '1. Separadas',
    text: 'O mesmo **Dó3** escrito em cada clave. Parece que estão em lugares diferentes, mas o som é **exatamente igual**.',
  },
  {
    id: 'aligned',
    label: '2. Alinhadas',
    text: 'Cada pauta vai para a sua altura: a de **Sol** sobe (é mais aguda), a de **Fá** desce (é mais grave). Pela linha laranja, as três notas ficam **na mesma altura**.',
  },
  {
    id: 'endecagram',
    label: '3. Endecagrama',
    text: 'Unindo as linhas temos um sistema de **11 linhas**: o **endecagrama**. A linha do meio (a 6ª) é a do **Dó3**.',
  },
]

const current = computed(() => STEPS.find((s) => s.id === mode.value)!)

function listen() {
  timers.forEach(clearTimeout)
  timers = []
  ;(['treble', 'alto', 'bass'] as Clef[]).forEach((c, i) => {
    timers.push(
      setTimeout(() => {
        active.value = c
        playMidi(60, 0.7)
      }, i * 750),
    )
  })
  timers.push(setTimeout(() => (active.value = null), 2400))
}

onInterrupt(() => {
  timers.forEach(clearTimeout)
  timers = []
  active.value = null
})
onBeforeUnmount(() => timers.forEach(clearTimeout))
</script>

<template>
  <div class="endeca-card">
    <div class="seg-ctrl" role="tablist">
      <button
        v-for="s in STEPS"
        :key="s.id"
        role="tab"
        :aria-selected="mode === s.id"
        :class="{ on: mode === s.id }"
        @click="mode = s.id"
      >
        {{ s.label }}
      </button>
    </div>

    <MusicEndecagramSvg :mode="mode" :active="active" />

    <p class="caption"><RichText :text="current.text" /></p>

    <button class="btn btn-ghost listen" @click="listen">
      <Play :size="18" fill="currentColor" /> Ouvir as três notas
    </button>
  </div>
</template>

<style scoped>
.endeca-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.seg-ctrl {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
  padding: 4px;
  border-radius: var(--r-sm);
  background: var(--surface-2);
}

.seg-ctrl button {
  min-height: 40px;
  padding: 6px 4px;
  border-radius: var(--r-xs);
  font-size: 13px;
  font-weight: 800;
  color: var(--muted);
}

.seg-ctrl button.on {
  background: var(--surface);
  color: var(--primary-dark);
  box-shadow: 0 2px 0 var(--border-strong);
}

.caption {
  min-height: 66px;
  font-size: 15px;
  line-height: 1.5;
  text-align: center;
}

.listen {
  align-self: center;
  min-height: 44px;
  font-size: 14px;
}
</style>
