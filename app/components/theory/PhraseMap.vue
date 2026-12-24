<script setup lang="ts">
// Uma melodia de 8 compassos dividida em 2 frases, cada uma com 2 semifrases.
import type { FigureValue, RhythmItem, RhythmSpec } from '#shared/types'

const n = (v: FigureValue, pos: number, x: Partial<Extract<RhythmItem, { t: 'note' }>> = {}): RhythmItem => ({ t: 'note', v, pos, ...x })
const bar = (style: 'single' | 'final' = 'single'): RhythmItem => ({ t: 'bar', style })

const PHRASES: { title: string; text: string; spec: RhythmSpec }[] = [
  {
    title: 'Frase 1',
    text: 'Termina numa nota de "pergunta": o sentido fica em aberto, pedindo a frase seguinte.',
    spec: {
      timeSig: [4, 4],
      items: [
        n(4, 2, { dyn: 'mp', hair: { type: 'cresc', span: 4 } }), n(4, 4), n(4, 3), n(4, 2), bar(),
        n(2, 5, { hair: { type: 'dim', span: 1 } }), n(2, 3), bar(),
        n(4, 1, { hair: { type: 'cresc', span: 2 } }), n(4, 3), n(4, 2), n(4, 0), bar(),
        n(1, -1), bar('single'),
      ],
    },
  },
  {
    title: 'Frase 2',
    text: 'Termina na tônica (Dó): a ideia musical se completa. É o sentido de conclusão.',
    spec: {
      timeSig: [4, 4],
      items: [
        n(4, 2, { dyn: 'mp', hair: { type: 'cresc', span: 4 } }), n(4, 4), n(4, 3), n(4, 2), bar(),
        n(2, 5, { hair: { type: 'dim', span: 1 } }), n(2, 4), bar(),
        n(4, 3, { hair: { type: 'dim', span: 4 } }), n(4, 2), n(4, 1), n(4, -1), bar(),
        n(1, -2), bar('final'),
      ],
    },
  },
]
</script>

<template>
  <div class="tcard">
    <section v-for="(p, i) in PHRASES" :key="i" class="phrase">
      <p class="t">{{ p.title }} <small>4 compassos: 2 em cada semifrase</small></p>
      <div class="fit">
          <MusicRhythmStaff :spec="p.spec" playable voice="organ" :bpm="84" :max-width="620" :play-label="`Ouvir a frase ${i + 1}`" />
          <div class="semis"><span>1ª semifrase</span><span>2ª semifrase</span></div>
      </div>
      <p class="tcaption">{{ p.text }}</p>
    </section>
  </div>
</template>

<style scoped>
.phrase + .phrase {
  padding-top: 14px;
  border-top: 2px solid var(--border);
}

.t {
  font-size: 17px;
  font-weight: 900;
  color: var(--primary-dark);
}

.t small {
  font-size: 12px;
  color: var(--muted);
}

.fit {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 560px;
  margin: 0 auto;
}

.semis {
  order: -1;
  display: grid;
  grid-template-columns: 1.12fr 0.88fr;
  gap: 6px;
  margin: 6px 0 0 11%;
}

.semis span {
  padding: 3px 0 4px;
  border-radius: var(--r-xs);
  text-align: center;
  font-size: 12px;
  font-weight: 900;
  color: var(--on-primary);
  background: var(--fam-1);
}

.semis span:last-child {
  background: var(--gold-fill);
  color: var(--on-gold);
}
</style>
