<script setup lang="ts">
// Próximo acidente: dada uma escala, qual sustenido/bemol entra para formar a próxima da sequência.
import { ArrowRight } from 'lucide-vue-next'
import { ACIDENTES_ROUNDS } from '#shared/utils/games'
import { gameMeta } from '~/data/games'
import type { Clef } from '#shared/types'
import type { AccRound } from '~/utils/gameGen'
import { keyName, pitchLabel } from '~/utils/scales'

definePageMeta({ layout: 'focus' })

const route = useRoute()
const meta = gameMeta('acidentes')
const mode = route.query.modo === 'bemois' ? 'bemois' : 'sustenidos'
const sharp = mode === 'sustenidos'
const modeLabel = meta.modes.find((m) => m.id === mode)!.label
const word = sharp ? 'sustenido' : 'bemol'

// clave da armadura, escolhida pelo aluno (lembrada neste aparelho)
const CLEF_KEY = 'trilha:armadura-clave'
const CLEFS: { id: Clef; label: string }[] = [
  { id: 'treble', label: 'Sol' },
  { id: 'bass', label: 'Fá' },
  { id: 'alto', label: 'Dó' },
]
const clef = ref<Clef>('treble')
onMounted(() => {
  try {
    const saved = localStorage.getItem(CLEF_KEY) as Clef | null
    if (saved && CLEFS.some((c) => c.id === saved)) clef.value = saved
  } catch {}
})
function setClef(c: Clef) {
  clef.value = c
  try {
    localStorage.setItem(CLEF_KEY, c)
  } catch {}
}

const gen = (prev?: AccRound) => genAccRound(sharp, prev)
const prompt = (r: AccRound) => `Qual ${word} entra para formar a escala seguinte a **${keyName(r.current)}**?`
function feedback(r: AccRound) {
  const how = sharp
    ? `A 5ª nota de ${keyName(r.current)} é ${pitchLabel(r.next)}: a próxima é **${keyName(r.next)}**, e o VII grau vira **${pitchLabel(r.answer)}**.`
    : `A 4ª nota de ${keyName(r.current)} é ${pitchLabel(r.next)}: a próxima é **${keyName(r.next)}**, e o IV grau vira **${pitchLabel(r.answer)}**.`
  return how
}
</script>

<template>
  <GameQuizRounds
    game="acidentes"
    :mode="mode"
    :title="meta.title"
    :mode-label="modeLabel"
    :rounds="ACIDENTES_ROUNDS"
    :generate="gen"
    :prompt="prompt"
    :feedback="feedback"
    :hint="sharp ? 'Dica: ordem dos sustenidos: Fá Dó Sol Ré Lá Mi Si.' : 'Dica: ordem dos bemóis: Si Mi Lá Ré Sol Dó Fá.'"
  >
    <template #default="{ round, answered }">
      <div class="clefs" role="radiogroup" aria-label="Clave da armadura">
        <span class="muted">Clave:</span>
        <button v-for="c in CLEFS" :key="c.id" role="radio" :aria-checked="clef === c.id" :class="{ on: clef === c.id }" @click="setClef(c.id)">
          <span class="music g">{{ CLEF_GLYPH[c.id] }}</span> {{ c.label }}
        </button>
      </div>
      <div class="seq">
        <div class="key now">
          <p class="name">{{ keyName(round.current) }}</p>
          <MusicKeySignature :clef="clef" :type="sharp ? 'sharp' : 'flat'" :count="round.index" />
          <p class="list">{{ round.have.length ? round.have.map(pitchLabel).join(' ') : 'sem acidentes' }}</p>
        </div>
        <ArrowRight :size="24" :stroke-width="3" class="arrow" />
        <div class="key next">
          <p class="name">{{ answered ? keyName(round.next) : 'próxima escala' }}</p>
          <MusicKeySignature :clef="clef" :type="sharp ? 'sharp' : 'flat'" :count="round.index" ask :reveal="answered" />
          <p class="list">
            <template v-if="answered">{{ [...round.have, round.answer].map(pitchLabel).join(' ') }}</template>
            <template v-else>?</template>
          </p>
        </div>
      </div>
    </template>
  </GameQuizRounds>
</template>

<style scoped>
.clefs {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-bottom: 12px;
  font-size: 13px;
  font-weight: 800;
}

.clefs button {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 36px;
  padding: 0 12px;
  border: 2px solid var(--border);
  border-radius: var(--r-xs);
  background: var(--surface);
  color: var(--muted);
  font-weight: 800;
}

.clefs button.on {
  border-color: var(--primary);
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.clefs .g {
  font-size: 22px;
  line-height: 1;
}

.seq {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 6px;
}

.key {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px;
  border-radius: var(--r-md);
  background: var(--surface-2);
}

.key.next {
  border: 2px dashed var(--border-strong);
  background: transparent;
}

.name {
  font-size: 16px;
  font-weight: 900;
  color: var(--primary-dark);
}

.next .name {
  color: var(--muted);
}

.list {
  min-height: 18px;
  font-size: 12px;
  font-weight: 800;
  color: var(--muted);
  text-align: center;
}

.arrow {
  color: var(--faint);
}
</style>
