<script setup lang="ts">
// Uníssono: duas notas soando juntas na mesma altura — com o mesmo nome ou com nomes diferentes (enarmônicas).
import { Play } from 'lucide-vue-next'
import type { NoteStaffSpec } from '#shared/types'

const { scheduleOrgan } = useAudio()

const CARDS: { title: string; sub: string; spec: NoteStaffSpec; midi: number; label: string }[] = [
  {
    title: 'Mesmo nome',
    sub: 'Lá + Lá',
    spec: { events: [{ notes: [{ pos: 5 }], v: 4, stems: 'both', label: 'Lá = Lá' }] },
    midi: 69,
    label: 'Lá',
  },
  {
    title: 'Nomes diferentes',
    sub: 'Lá♯ + Si♭ (enarmônicas)',
    spec: {
      events: [
        {
          notes: [
            { pos: 6, acc: 'flat', stem: 'up' },
            { pos: 5, acc: 'sharp', stem: 'down' },
          ],
          v: 4,
          label: 'Si♭ = Lá♯',
        },
      ],
    },
    midi: 70,
    label: 'Lá♯ / Si♭',
  },
]

const playing = ref<number | null>(null)
function listen(i: number) {
  const c = CARDS[i]!
  playing.value = i
  scheduleOrgan(c.midi, 0, 1.4, 0.12)
  scheduleOrgan(c.midi, 0, 1.4, 0.12)
  setTimeout(() => playing.value === i && (playing.value = null), 1500)
}
</script>

<template>
  <div class="uni">
    <div v-for="(c, i) in CARDS" :key="i" class="card" :class="{ on: playing === i }">
      <p class="t">{{ c.title }}</p>
      <p class="muted s">{{ c.sub }}</p>
      <MusicNoteStaff :spec="c.spec" :max-width="200" />
      <MusicPianoKeys :from="67" :to="72" :marks="{ [c.midi]: c.label }" :hl="[c.midi]" :names="false" :playable="false" />
      <button class="btn btn-ghost b" @click="listen(i)"><Play :size="14" fill="currentColor" /> Ouvir juntas</button>
    </div>
  </div>
</template>

<style scoped>
.uni {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
  transition: border-color 0.15s;
}

.card.on {
  border-color: var(--primary);
}

.t {
  text-align: center;
  font-weight: 900;
  font-size: 15px;
}

.s {
  text-align: center;
  font-size: 12px;
  margin-top: -6px;
}

.card :deep(.keys) {
  height: 100px;
}

.card :deep(.black) {
  height: 60px;
  width: 14%;
}

.b {
  min-height: 40px;
  font-size: 12px;
}
</style>
