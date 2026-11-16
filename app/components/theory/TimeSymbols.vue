<script setup lang="ts">
// 4/4 também é escrito como C; 2/2 como C cortado.
import type { RhythmSpec } from '#shared/types'

const CARDS: { sig: [number, number]; symbol: 'common' | 'cut'; name: string; spec: RhythmSpec }[] = [
  {
    sig: [4, 4],
    symbol: 'common',
    name: 'C',
    spec: {
      timeSig: [4, 4],
      timeSymbol: 'common',
      counts: true,
      items: [
        { t: 'note', v: 4, pos: 2 }, { t: 'note', v: 4, pos: 3 }, { t: 'note', v: 2, pos: 4 },
        { t: 'bar', style: 'final' },
      ],
    },
  },
  {
    sig: [2, 2],
    symbol: 'cut',
    name: 'C cortado',
    spec: {
      timeSig: [2, 2],
      timeSymbol: 'cut',
      counts: true,
      items: [
        { t: 'note', v: 2, pos: 2 }, { t: 'note', v: 2, pos: 4 },
        { t: 'bar', style: 'final' },
      ],
    },
  },
]
const GLYPH = { common: '\u{1D134}', cut: '\u{1D135}' } as const
</script>

<template>
  <div class="symbols">
    <div v-for="c in CARDS" :key="c.symbol" class="card">
      <div class="eq">
        <span class="frac"><span>{{ c.sig[0] }}</span><span>{{ c.sig[1] }}</span></span>
        <span class="is">=</span>
        <span class="glyph music">{{ GLYPH[c.symbol] }}</span>
      </div>
      <p class="name">{{ c.sig[0] }}/{{ c.sig[1] }} = <strong>{{ c.name }}</strong></p>
      <MusicRhythmStaff :spec="c.spec" playable metronome :bpm="c.sig[1] === 2 ? 60 : 76" :fixed-scale="1.15" />
    </div>
  </div>
</template>

<style scoped>
.symbols {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 14px 10px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.eq {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 80px;
}

.frac {
  display: flex;
  flex-direction: column;
  line-height: 0.92;
  font-size: 34px;
  font-weight: 900;
  text-align: center;
}

.is {
  font-size: 26px;
  font-weight: 900;
  color: var(--faint);
}

.glyph {
  font-size: 64px;
  line-height: 1;
  color: var(--primary-dark);
}

.name {
  font-size: 14px;
  text-align: center;
}

.card :deep(.play) {
  min-height: 38px;
  font-size: 13px;
}
</style>
