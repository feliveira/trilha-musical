<script setup lang="ts">
// Ligadura de valor (mesma altura: os valores se somam) e de portamento (alturas diferentes, sem interrupção).
import type { RhythmSpec } from '#shared/types'

const props = defineProps<{ variant: 'value' | 'portamento' }>()

const CARDS: { written: RhythmSpec; sounds: RhythmSpec; text: string }[] = [
  {
    written: { items: [{ t: 'note', v: 2, pos: 2, tie: true }, { t: 'note', v: 2, pos: 2 }] },
    sounds: { items: [{ t: 'note', v: 1, pos: 2 }] },
    text: 'mínima + mínima = semibreve',
  },
  {
    written: { items: [{ t: 'note', v: 8, pos: 7, tie: true }, { t: 'note', v: 8, pos: 7 }] },
    sounds: { items: [{ t: 'note', v: 4, pos: 7 }] },
    text: 'colcheia + colcheia = semínima',
  },
  {
    written: { items: [{ t: 'note', v: 4, pos: -2, tie: true }, { t: 'note', v: 4, pos: -2 }] },
    sounds: { items: [{ t: 'note', v: 2, pos: -2 }] },
    text: 'semínima + semínima = mínima',
  },
]

// comparação num trecho em 4/4: a ligadura atravessa a barra de compasso
const withTie: RhythmSpec = {
  timeSig: [4, 4],
  counts: true,
  items: [
    { t: 'note', v: 4, pos: 2 }, { t: 'note', v: 4, pos: 3 }, { t: 'note', v: 2, pos: 4, tie: true },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 2, pos: 4 }, { t: 'note', v: 2, pos: 2 },
    { t: 'bar', style: 'final' },
  ],
}
const withoutTie: RhythmSpec = {
  ...withTie,
  items: withTie.items.map((it) => (it.t === 'note' ? { ...it, tie: undefined } : it)),
}

const slurred: RhythmSpec = {
  timeSig: [4, 4],
  items: [
    { t: 'note', v: 4, pos: 4, slur: 1 }, { t: 'note', v: 4, pos: 3 },
    { t: 'note', v: 4, pos: 2, slur: 1 }, { t: 'note', v: 4, pos: 1 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 2, pos: 0, slur: 1 }, { t: 'note', v: 2, pos: 1 },
    { t: 'bar', style: 'final' },
  ],
}
const detached: RhythmSpec = {
  ...slurred,
  items: slurred.items.map((it) => (it.t === 'note' ? { ...it, slur: undefined } : it)),
}

const compare = ref<'with' | 'without'>('with')
const spec = computed(() =>
  props.variant === 'value'
    ? compare.value === 'with' ? withTie : withoutTie
    : compare.value === 'with' ? slurred : detached,
)
</script>

<template>
  <div class="ties">
    <div v-if="variant === 'value'" class="cards">
      <div v-for="(c, i) in CARDS" :key="i" class="card">
        <div class="pair">
          <div class="side">
            <span class="tag">escreve-se</span>
            <MusicRhythmStaff :spec="c.written" playable voice="organ" :bpm="66" :fixed-scale="1.1" />
          </div>
          <span class="eq">=</span>
          <div class="side">
            <span class="tag">soa</span>
            <MusicRhythmStaff :spec="c.sounds" playable voice="organ" :bpm="66" :fixed-scale="1.1" />
          </div>
        </div>
        <p class="sum">{{ c.text }}</p>
      </div>
    </div>

    <div class="compare">
      <p class="cmp-title">
        {{ variant === 'value' ? 'Compare: a ligadura atravessando a barra de compasso' : 'Compare: com e sem ligadura de portamento' }}
      </p>
      <div class="seg-ctrl" role="radiogroup">
        <button :class="{ on: compare === 'with' }" role="radio" :aria-checked="compare === 'with'" @click="compare = 'with'">
          Com ligadura
        </button>
        <button :class="{ on: compare === 'without' }" role="radio" :aria-checked="compare === 'without'" @click="compare = 'without'">
          Sem ligadura
        </button>
      </div>
      <MusicRhythmStaff :key="compare" :spec="spec" playable :metronome="variant === 'value'" voice="organ" :bpm="72" :max-width="440" />
      <p class="hint muted">
        <template v-if="variant === 'value'">
          {{ compare === 'with' ? 'Com ligadura: a nota do 3º tempo continua soando até o fim do 2º tempo do compasso seguinte — 4 tempos sem novo ataque.' : 'Sem ligadura: a mesma nota é tocada de novo no início do compasso.' }}
        </template>
        <template v-else>
          {{ compare === 'with' ? 'Com ligadura: o som passa de uma nota para a outra sem interrupção.' : 'Sem ligadura: cada nota é atacada separadamente.' }}
        </template>
      </p>
    </div>
  </div>
</template>

<style scoped>
.ties {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cards {
  display: grid;
  gap: 10px;
}

@media (min-width: 700px) {
  .cards {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.card,
.compare {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.pair {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: start;
  gap: 6px;
}

.side {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.side :deep(.play) {
  min-height: 36px;
  padding: 4px 12px;
  font-size: 12px;
}

.eq {
  margin-top: 52px;
  font-size: 26px;
  font-weight: 900;
  color: var(--faint);
}

.tag {
  font-size: 12px;
  font-weight: 900;
  color: var(--flame-dark);
}

.sum {
  text-align: center;
  font-size: 13px;
  font-weight: 800;
  color: var(--muted);
}

.cmp-title {
  font-weight: 900;
  font-size: 15px;
  text-align: center;
}

.seg-ctrl {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 4px;
  border-radius: var(--r-sm);
  background: var(--surface-2);
}

.seg-ctrl button {
  min-height: 40px;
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

.hint {
  font-size: 13px;
  text-align: center;
  min-height: 36px;
}
</style>
