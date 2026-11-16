<script setup lang="ts">
// Próximo acidente: dada uma escala, qual sustenido/bemol entra para formar a próxima da sequência.
import { ArrowRight } from 'lucide-vue-next'
import { ACIDENTES_ROUNDS } from '#shared/utils/games'
import { gameMeta } from '~/data/games'
import type { AccRound } from '~/utils/gameGen'

definePageMeta({ layout: 'focus' })

const route = useRoute()
const meta = gameMeta('acidentes')
const mode = route.query.modo === 'bemois' ? 'bemois' : 'sustenidos'
const sharp = mode === 'sustenidos'
const modeLabel = meta.modes.find((m) => m.id === mode)!.label
const word = sharp ? 'sustenido' : 'bemol'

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
      <div class="seq">
        <div class="key now">
          <p class="name">{{ keyName(round.current) }}</p>
          <div class="accs">
            <span v-for="(a, i) in round.have" :key="i" class="acc">{{ pitchLabel(a) }}</span>
            <span v-if="!round.have.length" class="none">sem acidentes</span>
          </div>
        </div>
        <ArrowRight :size="26" :stroke-width="3" class="arrow" />
        <div class="key next">
          <p class="name">{{ answered ? keyName(round.next) : 'próxima escala' }}</p>
          <div class="accs">
            <span v-for="(a, i) in round.have" :key="i" class="acc">{{ pitchLabel(a) }}</span>
            <span class="acc q" :class="{ shown: answered }">{{ answered ? pitchLabel(round.answer) : '?' }}</span>
          </div>
        </div>
      </div>
    </template>
  </GameQuizRounds>
</template>

<style scoped>
.seq {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 8px;
}

.key {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 110px;
  padding: 12px;
  border-radius: var(--r-md);
  background: var(--surface-2);
}

.key.next {
  border: 2px dashed var(--border-strong);
  background: transparent;
}

.name {
  font-size: 17px;
  font-weight: 900;
  color: var(--primary-dark);
}

.next .name {
  color: var(--muted);
}

.accs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.acc {
  padding: 3px 7px;
  border-radius: var(--r-xs);
  background: var(--surface);
  border: 2px solid var(--border);
  font-size: 13px;
  font-weight: 900;
}

.acc.q {
  border-style: dashed;
  border-color: var(--gold);
  color: var(--gold-dark);
  background: var(--gold-soft);
}

.acc.q.shown {
  border-style: solid;
  background: var(--gold-fill);
  color: var(--on-gold);
  animation: pop-in 0.35s ease;
}

.none {
  font-size: 13px;
  font-weight: 700;
  color: var(--muted);
}

.arrow {
  color: var(--faint);
}
</style>
