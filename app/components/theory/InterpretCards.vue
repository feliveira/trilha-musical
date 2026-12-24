<script setup lang="ts">
// As seis indicações interpretativas usadas nos hinos: do que o hino fala e como deve soar.
import { Church, Crown, Sun, HeartHandshake, Feather, CloudRain } from 'lucide-vue-next'

const CARDS = [
  { icon: Church, name: 'Solene', when: 'Falamos **a Deus** e a Jesus Cristo sobre a Sua grandeza.', how: 'Grandioso, mas respeitoso.' },
  { icon: Crown, name: 'Majestoso', when: 'Falamos **entre nós** sobre a grandeza de Deus e de Jesus Cristo.', how: 'Imponente.' },
  { icon: Sun, name: 'Com júbilo', when: 'Reconhecemos a **felicidade** de sermos filhos de Deus e salvos por Jesus Cristo.', how: 'Com contentamento.' },
  { icon: HeartHandshake, name: 'Com veneração', when: 'Chegamos diante de Deus com **reverência e adoração**.', how: 'Mais suave do que o solene.' },
  { icon: Feather, name: 'Com submissão', when: 'Reconhecemos como **somos pequenos** diante de Deus e declaramos nosso amor e o desejo de salvação.', how: 'Com suavidade e cuidado.' },
  { icon: CloudRain, name: 'Com humildade', when: 'Reconhecemos **erros e fraquezas** e pedimos perdão e piedade.', how: 'Com leveza, crescendo em alguns momentos pelo clamor da alma.' },
]
const sel = ref(0)
</script>

<template>
  <div class="tcard">
    <div class="grid" role="tablist">
      <button v-for="(c, i) in CARDS" :key="c.name" role="tab" :aria-selected="sel === i" :class="{ on: sel === i }" @click="sel = i">
        <component :is="c.icon" :size="24" :stroke-width="2.3" />
        <span>{{ c.name }}</span>
      </button>
    </div>
    <div :key="sel" class="detail">
      <p class="n">{{ CARDS[sel]!.name }}</p>
      <p><b>Do que fala:</b> <RichText :text="CARDS[sel]!.when" /></p>
      <p><b>Como soa:</b> {{ CARDS[sel]!.how }}</p>
    </div>
  </div>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.grid button {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 12px 4px;
  border: 2px solid var(--border);
  border-radius: var(--r-sm);
  background: var(--surface);
  box-shadow: 0 3px 0 var(--border);
  font-size: 13px;
  font-weight: 800;
  color: var(--muted);
}

.grid button.on {
  border-color: var(--primary);
  background: var(--primary-soft);
  box-shadow: 0 3px 0 var(--primary-shadow);
  color: var(--primary-dark);
}

.detail {
  display: grid;
  gap: 6px;
  min-height: 132px;
  padding: 14px 16px;
  border-radius: var(--r-sm);
  background: var(--surface-2);
  font-size: 15px;
  animation: pop-in 0.25s ease;
}

.n {
  font-size: 20px;
  font-weight: 900;
  color: var(--primary-dark);
}
</style>
