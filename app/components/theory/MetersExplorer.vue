<script setup lang="ts">
// Fórmulas de compasso: número de cima = quantos tempos; número de baixo = qual figura vale 1 tempo.
import type { FigureValue, RhythmSpec } from '#shared/types'

const props = defineProps<{ sigs: [number, number][] }>()
const sel = ref(0)
const sig = computed(() => props.sigs[sel.value]!)
const top = computed(() => sig.value[0])
const bottom = computed(() => sig.value[1] as FigureValue)

const EXAMPLES: Record<string, RhythmSpec['items']> = {
  '4/4': [
    { t: 'note', v: 4, pos: 2 }, { t: 'note', v: 4, pos: 3 }, { t: 'note', v: 4, pos: 4 }, { t: 'note', v: 4, pos: 3 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 2, pos: 2 }, { t: 'note', v: 2, pos: 4 },
    { t: 'bar', style: 'final' },
  ],
  '3/4': [
    { t: 'note', v: 4, pos: 2 }, { t: 'note', v: 4, pos: 3 }, { t: 'note', v: 4, pos: 4 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 2, pos: 5 }, { t: 'note', v: 4, pos: 4 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 2, pos: 2, dot: 1 },
    { t: 'bar', style: 'final' },
  ],
  '3/2': [
    { t: 'note', v: 2, pos: 2 }, { t: 'note', v: 2, pos: 3 }, { t: 'note', v: 2, pos: 4 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 1, pos: 5 }, { t: 'note', v: 2, pos: 4 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 1, pos: 2, dot: 1 },
    { t: 'bar', style: 'final' },
  ],
  '2/4': [
    { t: 'note', v: 4, pos: 2 }, { t: 'note', v: 4, pos: 4 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 2, pos: 3 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 4, pos: 4 }, { t: 'note', v: 8, pos: 3 }, { t: 'note', v: 8, pos: 2 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 2, pos: 2 },
    { t: 'bar', style: 'final' },
  ],
  '6/8': [
    { t: 'note', v: 8, pos: 2, beam: 3 }, { t: 'note', v: 8, pos: 3 }, { t: 'note', v: 8, pos: 4 },
    { t: 'note', v: 8, pos: 5, beam: 3 }, { t: 'note', v: 8, pos: 4 }, { t: 'note', v: 8, pos: 3 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 4, pos: 2, dot: 1 }, { t: 'note', v: 4, pos: 4, dot: 1 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 4, pos: 3 }, { t: 'note', v: 8, pos: 2 }, { t: 'note', v: 4, pos: 4 }, { t: 'note', v: 8, pos: 3 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 2, pos: 2, dot: 1 },
    { t: 'bar', style: 'final' },
  ],
  '6/4': [
    { t: 'note', v: 4, pos: 2 }, { t: 'note', v: 4, pos: 3 }, { t: 'note', v: 4, pos: 4 },
    { t: 'note', v: 4, pos: 5 }, { t: 'note', v: 4, pos: 4 }, { t: 'note', v: 4, pos: 3 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 2, pos: 2, dot: 1 }, { t: 'note', v: 2, pos: 4, dot: 1 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 1, pos: 2, dot: 1 },
    { t: 'bar', style: 'final' },
  ],
  '9/8': [
    { t: 'note', v: 8, pos: 2, beam: 3 }, { t: 'note', v: 8, pos: 3 }, { t: 'note', v: 8, pos: 4 },
    { t: 'note', v: 4, pos: 5, dot: 1 }, { t: 'note', v: 4, pos: 4, dot: 1 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 2, pos: 3, dot: 1 }, { t: 'note', v: 4, pos: 2, dot: 1 },
    { t: 'bar', style: 'final' },
  ],
  '12/8': [
    { t: 'note', v: 8, pos: 2, beam: 3 }, { t: 'note', v: 8, pos: 3 }, { t: 'note', v: 8, pos: 4 },
    { t: 'note', v: 4, pos: 5, dot: 1 }, { t: 'note', v: 4, pos: 4, dot: 1 }, { t: 'note', v: 4, pos: 3, dot: 1 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 2, pos: 4, dot: 1 }, { t: 'note', v: 2, pos: 2, dot: 1 },
    { t: 'bar', style: 'final' },
  ],
  '2/2': [
    { t: 'note', v: 2, pos: 2 }, { t: 'note', v: 2, pos: 4 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 1, pos: 3 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 4, pos: 4 }, { t: 'note', v: 4, pos: 3 }, { t: 'note', v: 2, pos: 2 },
    { t: 'bar', style: 'single' },
    { t: 'note', v: 1, pos: 2 },
    { t: 'bar', style: 'final' },
  ],
}

const spec = computed<RhythmSpec>(() => ({
  timeSig: [top.value, bottom.value],
  counts: true,
  items: EXAMPLES[`${top.value}/${bottom.value}`] ?? [],
}))

const info = computed(() => figureInfo(bottom.value))
/** Nas fórmulas em 6, 9 e 12 o método fala em "pulsos" */
const unit = computed(() => (top.value >= 6 ? 'pulsos' : 'tempos'))
const unitOne = computed(() => (top.value >= 6 ? 'pulso' : 'tempo'))
const bpmFor = computed(() => (bottom.value === 2 ? 60 : bottom.value === 8 ? 132 : top.value === 6 ? 100 : 76))
</script>

<template>
  <div class="meters">
    <div v-if="sigs.length > 1" class="tabs" role="tablist">
      <button
        v-for="(s, i) in sigs"
        :key="i"
        role="tab"
        :aria-selected="sel === i"
        class="tab"
        :class="{ on: sel === i }"
        @click="sel = i"
      >
        <span>{{ s[0] }}</span><span>{{ s[1] }}</span>
      </button>
    </div>

    <div :key="sel" class="body">
      <div class="explain">
        <div class="item">
          <span class="badge big">{{ top }}</span>
          <div>
            <p class="tag">Número de cima</p>
            <p><strong>{{ top }} {{ unit }}</strong> em cada compasso.</p>
            <div class="beats"><span v-for="n in top" :key="n" class="beat">{{ n }}</span></div>
          </div>
        </div>
        <div class="item">
          <span class="badge big">{{ bottom }}</span>
          <div>
            <p class="tag">Número de baixo</p>
            <p>O {{ bottom }} é a <strong>{{ info.name }}</strong>: cada {{ unitOne }} vale uma {{ info.name }}.</p>
            <div class="fig-row">
              <MusicFigureIcon v-for="n in top" :key="n" kind="note" :value="bottom" :size="34" />
            </div>
          </div>
        </div>
      </div>

      <div class="tscroll">
        <MusicRhythmStaff :spec="spec" playable metronome :bpm="bpmFor" :max-width="620" :style="{ minWidth: top >= 9 ? '480px' : undefined }" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.meters {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.tabs {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 64px;
  padding: 6px 0;
  line-height: 0.95;
  font-size: 24px;
  font-weight: 900;
  border: 2px solid var(--border);
  border-radius: var(--r-sm);
  box-shadow: 0 3px 0 var(--border);
  background: var(--surface);
  color: var(--muted);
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
  gap: 14px;
  animation: pop-in 0.3s ease;
}

.explain {
  display: grid;
  gap: 10px;
}

@media (min-width: 600px) {
  .explain {
    grid-template-columns: 1fr 1fr;
  }
}

.item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 12px;
  border-radius: var(--r-sm);
  background: var(--surface-2);
  font-size: 15px;
}

.badge.big {
  flex: none;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: var(--r-sm);
  background: var(--primary-fill);
  color: var(--on-primary);
  font-size: 24px;
  font-weight: 900;
}

.tag {
  font-size: 11px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--primary);
}

.beats {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.beat {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: var(--r-xs);
  background: var(--surface);
  border: 2px solid var(--primary-shadow);
  font-weight: 900;
  color: var(--primary-dark);
}

.fig-row {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 6px;
}
</style>
