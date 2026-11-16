<script setup lang="ts">
// Escolha o intervalo e veja a contagem: do 1º som (inclusive) ao 2º som (inclusive).
import { Play, Minus, Plus } from 'lucide-vue-next'

const size = ref(3)
const low = ref(-2) // Dó3
const harmonic = ref(false)
const active = ref<number | null>(null)
const { playMidi, scheduleNote, onInterrupt } = useAudio()
let timers: ReturnType<typeof setTimeout>[] = []

const SIZES = [2, 3, 4, 5, 6, 7, 8, 9, 10]
const high = computed(() => low.value + size.value - 1)
const simple = computed(() => size.value <= 8)
const name = (pos: number) => noteNameOf(diatonicAt('treble', pos))
const midi = (pos: number) => diatonicToMidi(diatonicAt('treble', pos))
const between = computed(() => Array.from({ length: size.value }, (_, i) => name(low.value + i)))

function clearTimers() {
  timers.forEach(clearTimeout)
  timers = []
}

function listen() {
  clearTimers()
  active.value = null
  if (harmonic.value) {
    scheduleNote(midi(low.value), 0, 1.4)
    scheduleNote(midi(high.value), 0, 1.4)
  } else {
    scheduleNote(midi(low.value), 0, 0.7)
    scheduleNote(midi(high.value), 0.75, 0.9)
  }
}

function count() {
  clearTimers()
  for (let i = 0; i < size.value; i++) {
    timers.push(
      setTimeout(() => {
        active.value = i
        playMidi(midi(low.value + i), 0.35)
      }, i * 330),
    )
  }
  timers.push(setTimeout(() => (active.value = null), size.value * 330 + 300))
}

function moveLow(d: number) {
  low.value = Math.min(4, Math.max(-3, low.value + d))
}

onInterrupt(() => {
  clearTimers()
  active.value = null
})
onBeforeUnmount(clearTimers)
</script>

<template>
  <div class="ivl-card">
    <div class="seg-ctrl" role="radiogroup" aria-label="Tipo de intervalo">
      <button :class="{ on: !harmonic }" role="radio" :aria-checked="!harmonic" @click="harmonic = false">
        Melódico <small>(uma depois da outra)</small>
      </button>
      <button :class="{ on: harmonic }" role="radio" :aria-checked="harmonic" @click="harmonic = true">
        Harmônico <small>(ao mesmo tempo)</small>
      </button>
    </div>

    <div class="sizes" role="radiogroup" aria-label="Intervalo">
      <button v-for="s in SIZES" :key="s" class="size" :class="{ on: size === s, comp: s > 8 }" @click="size = s">
        {{ s }}ª
      </button>
    </div>

    <MusicIntervalStaff :low="low" :high="high" :harmonic="harmonic" ladder :active="active" />

    <div class="info">
      <p class="title">
        <b>{{ size }}ª</b> — de {{ name(low) }} a {{ name(high) }}
        <span class="badge" :class="simple ? 'simple' : 'comp'">{{ simple ? 'simples' : 'composto' }}</span>
      </p>
      <p class="muted">
        {{ size }} notas: {{ between.join(', ') }}.
        {{ simple ? 'Até 8 notas: intervalo simples.' : 'Mais de 8 notas: intervalo composto.' }}
      </p>
    </div>

    <div class="controls">
      <div class="base">
        <button class="btn btn-ghost sq" aria-label="Descer a primeira nota" @click="moveLow(-1)"><Minus :size="16" :stroke-width="3" /></button>
        <span>1ª nota: <b>{{ name(low) }}</b></span>
        <button class="btn btn-ghost sq" aria-label="Subir a primeira nota" @click="moveLow(1)"><Plus :size="16" :stroke-width="3" /></button>
      </div>
      <div class="acts">
        <button class="btn btn-ghost" @click="count">Contar</button>
        <button class="btn" @click="listen"><Play :size="16" fill="currentColor" /> Ouvir</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ivl-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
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
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 46px;
  padding: 4px;
  border-radius: var(--r-xs);
  font-size: 13px;
  font-weight: 800;
  color: var(--muted);
  line-height: 1.2;
}

.seg-ctrl small {
  font-size: 11px;
  font-weight: 700;
}

.seg-ctrl button.on {
  background: var(--surface);
  color: var(--primary-dark);
  box-shadow: 0 2px 0 var(--border-strong);
}

.sizes {
  display: grid;
  grid-template-columns: repeat(9, minmax(0, 1fr));
  gap: 4px;
}

.size {
  min-height: 40px;
  border: 2px solid var(--border);
  border-radius: var(--r-xs);
  background: var(--surface);
  font-size: 14px;
  font-weight: 900;
  color: var(--muted);
}

.size.comp {
  border-style: dashed;
}

.size.on {
  border-color: var(--primary);
  border-style: solid;
  background: var(--primary-fill);
  color: var(--on-primary);
}

.info {
  text-align: center;
  font-size: 14px;
}

.title {
  font-size: 17px;
  margin-bottom: 2px;
}

.title b {
  font-size: 22px;
  color: var(--primary-dark);
}

.badge {
  display: inline-block;
  margin-left: 6px;
  padding: 2px 8px;
  border-radius: var(--r-xs);
  font-size: 12px;
  font-weight: 900;
  vertical-align: middle;
}

.badge.simple {
  background: var(--success-soft);
  color: var(--success-dark);
}

.badge.comp {
  background: var(--gold-soft);
  color: var(--gold-dark);
}

.controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.base {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.sq {
  width: 40px;
  min-height: 40px;
  padding: 0;
}

.acts {
  display: flex;
  gap: 8px;
}

.acts .btn {
  min-height: 44px;
  font-size: 14px;
}
</style>
