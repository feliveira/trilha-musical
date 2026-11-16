<script setup lang="ts">
// Janela de movimento: o movimento deve ocupar a maior parte da janela — nem grande, nem pequeno demais.
import { Check, X } from 'lucide-vue-next'

type Kind = 'ok' | 'big' | 'small'
const kind = ref<Kind>('ok')

const OPTIONS: { id: Kind; label: string; good: boolean; text: string }[] = [
  { id: 'ok', label: 'Correto', good: true, text: 'O movimento usa **a maior parte da área** da janela, sem sair dela.' },
  { id: 'big', label: 'Grande demais', good: false, text: 'Movimento **expansivo demais**: os pontos saem da janela.' },
  { id: 'small', label: 'Pequeno demais', good: false, text: 'Movimento **pequeno demais**: fica encolhido num canto da janela.' },
]
const cur = computed(() => OPTIONS.find((o) => o.id === kind.value)!)

// janela de 220 × 220 centralizada numa área de 330 × 330
const WIN = { x: 55, y: 55, s: 220 }
const transform = computed(() => {
  const S = CONDUCT_SIZE
  if (kind.value === 'ok') {
    const k = 0.72
    return `translate(${165 - (S * k) / 2}px, ${165 - (S * k) / 2}px) scale(${k})`
  }
  if (kind.value === 'big') {
    const k = 1.08
    return `translate(${165 - (S * k) / 2}px, ${165 - (S * k) / 2}px) scale(${k})`
  }
  const k = 0.28
  return `translate(${WIN.x + WIN.s - S * k - 8}px, ${WIN.y + WIN.s - S * k - 8}px) scale(${k})`
})

const pat = conductPattern(4, 'right')
</script>

<template>
  <div class="win-card">
    <div class="opts">
      <button
        v-for="o in OPTIONS"
        :key="o.id"
        class="opt"
        :class="[{ on: kind === o.id }, o.good ? 'good' : 'bad']"
        @click="kind = o.id"
      >
        <component :is="o.good ? Check : X" :size="16" :stroke-width="3.2" />
        {{ o.label }}
      </button>
    </div>

    <svg viewBox="0 0 330 330" class="win-svg" role="img" :aria-label="`Janela de movimento: ${cur.label}`">
      <rect :x="WIN.x" :y="WIN.y" :width="WIN.s" :height="WIN.s" rx="10" class="window" :class="cur.good ? 'good' : 'bad'" />
      <text :x="WIN.x + 8" :y="WIN.y - 10" class="win-label">janela de movimento</text>
      <g :style="{ transform }" class="pattern">
        <path v-for="(d, i) in pat.paths" :key="i" :d="d" :style="{ stroke: BEAT_COLORS[i] }" class="seg" />
        <circle v-for="(p, i) in pat.points" :key="`p${i}`" :cx="p.x" :cy="p.y" r="11" :style="{ fill: BEAT_COLORS[i] }" />
      </g>
    </svg>

    <p class="caption" :class="cur.good ? 'good' : 'bad'"><RichText :text="cur.text" /></p>
  </div>
</template>

<style scoped>
.win-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.opts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}

.opt {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 42px;
  padding: 6px 4px;
  border: 2px solid var(--border);
  border-radius: var(--r-sm);
  font-size: 12px;
  font-weight: 800;
  color: var(--muted);
  background: var(--surface);
}

.opt.good svg {
  color: var(--success);
}

.opt.bad svg {
  color: var(--danger);
}

.opt.on.good {
  border-color: var(--success);
  background: var(--success-soft);
  color: var(--success-dark);
}

.opt.on.bad {
  border-color: var(--danger);
  background: var(--danger-soft);
  color: var(--danger-dark);
}

.win-svg {
  width: 100%;
  max-width: 300px;
  height: auto;
  margin: 0 auto;
  display: block;
  overflow: visible;
}

.window {
  fill: var(--surface-2);
  stroke-width: 3;
  stroke-dasharray: 9 7;
  transition: stroke 0.2s;
}

.window.good {
  stroke: var(--success);
}

.window.bad {
  stroke: var(--danger);
}

.win-label {
  font-size: 13px;
  font-weight: 800;
  fill: var(--muted);
}

.pattern {
  transition: transform 0.5s cubic-bezier(0.3, 1.2, 0.4, 1);
}

.seg {
  fill: none;
  stroke-width: 5;
  stroke-linecap: round;
}

.caption {
  text-align: center;
  font-size: 15px;
  min-height: 44px;
}

.caption.good {
  color: var(--success-dark);
}

.caption.bad {
  color: var(--danger-dark);
}
</style>
