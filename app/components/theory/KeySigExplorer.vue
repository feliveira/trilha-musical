<script setup lang="ts">
// Armadura de clave: escolha quantos sustenidos ou bemóis e veja como descobrir o nome da escala.
import { Play, Square, Minus, Plus } from 'lucide-vue-next'
import type { Clef } from '#shared/types'
import { FLAT, FLAT_KEYS, FLAT_ORDER, SHARP, SHARP_KEYS, SHARP_ORDER, keyName, majorScale, pitchLabel, pitchMidi, scaleOctave } from '~/utils/scales'

const props = withDefaults(defineProps<{ start?: 'sharp' | 'flat' }>(), { start: 'sharp' })
const type = ref<'sharp' | 'flat'>(props.start)
const count = ref(2)
const clef = ref<Clef>('treble')
const { playMidi, onInterrupt } = useAudio()

const CLEFS: { id: Clef; label: string }[] = [
  { id: 'treble', label: 'Sol' },
  { id: 'bass', label: 'Fá' },
  { id: 'alto', label: 'Dó' },
]

const sharp = computed(() => type.value === 'sharp')
const key = computed(() => (sharp.value ? SHARP_KEYS : FLAT_KEYS)[count.value]!)
const accs = computed(() => (sharp.value ? SHARP_ORDER : FLAT_ORDER).slice(0, count.value))
/** Acidente que revela o nome: último sustenido ou penúltimo bemol */
const mark = computed(() => {
  if (!count.value) return null
  if (sharp.value) return count.value - 1
  return count.value >= 2 ? count.value - 2 : null
})

const rule = computed(() => {
  const name = `**${keyName(key.value)}**`
  if (!count.value) return `Armadura **sem acidentes**: ${name}.`
  if (sharp.value) {
    return `O **último sustenido** é ${pitchLabel(accs.value[count.value - 1]!)}. **Uma nota acima** está ${pitchLabel(key.value)}: ${name}.`
  }
  if (count.value === 1) return `Com **um só bemol** não existe penúltimo: esta é para decorar. ${name}.`
  return `O **penúltimo bemol** é ${pitchLabel(accs.value[count.value - 2]!)}: ele dá o nome da escala. ${name}.`
})

const playing = ref(false)
let timers: ReturnType<typeof setTimeout>[] = []
function stop() {
  timers.forEach(clearTimeout)
  timers = []
  playing.value = false
}
function play() {
  if (playing.value) return stop()
  playing.value = true
  const notes = majorScale(key.value, scaleOctave(key.value)).map(pitchMidi)
  notes.forEach((m, i) => timers.push(setTimeout(() => playMidi(m, 0.4), i * 330)))
  timers.push(setTimeout(stop, notes.length * 330 + 200))
}
watch([type, count], stop)
onInterrupt(stop)
onBeforeUnmount(stop)
</script>

<template>
  <div class="tcard">
    <div class="tseg" role="radiogroup" aria-label="Tipo de acidente">
      <button role="radio" :aria-checked="sharp" :class="{ on: sharp }" @click="type = 'sharp'">Sustenidos {{ SHARP }}</button>
      <button role="radio" :aria-checked="!sharp" :class="{ on: !sharp }" @click="type = 'flat'">Bemóis {{ FLAT }}</button>
    </div>

    <div class="mid">
      <button class="btn btn-ghost sq" aria-label="Menos acidentes" :disabled="count === 0" @click="count--"><Minus :size="18" :stroke-width="3" /></button>
      <div class="sig">
        <MusicKeySignature :clef="clef" :type="type" :count="count" :mark="mark" :max-width="260" />
      </div>
      <button class="btn btn-ghost sq" aria-label="Mais acidentes" :disabled="count === 7" @click="count++"><Plus :size="18" :stroke-width="3" /></button>
    </div>

    <div class="order">
      <span
        v-for="(a, i) in sharp ? SHARP_ORDER : FLAT_ORDER"
        :key="i"
        class="acc"
        :class="{ on: i < count, mark: i === mark }"
      >{{ pitchLabel(a) }}</span>
    </div>

    <p class="name">{{ keyName(key) }}</p>
    <p class="tcaption rule"><RichText :text="rule" /></p>

    <div class="bottom">
      <div class="clefs" role="radiogroup" aria-label="Clave">
        <button v-for="c in CLEFS" :key="c.id" role="radio" :aria-checked="clef === c.id" :class="{ on: clef === c.id }" @click="clef = c.id">{{ c.label }}</button>
      </div>
      <button class="btn btn-ghost tgo" @click="play">
        <component :is="playing ? Square : Play" :size="16" fill="currentColor" /> {{ playing ? 'Parar' : 'Ouvir a escala' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.mid {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
}

.sq {
  width: 44px;
  min-height: 44px;
  padding: 0;
}

.order {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 4px;
}

.acc {
  display: grid;
  place-items: center;
  height: 32px;
  border-radius: var(--r-xs);
  border: 2px dashed var(--border);
  font-size: 13px;
  font-weight: 900;
  color: var(--faint);
}

.acc.on {
  border-style: solid;
  border-color: var(--primary-fill);
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.acc.mark {
  border-color: var(--flame);
  background: var(--flame-soft);
  color: var(--flame-dark);
}

.name {
  text-align: center;
  font-size: 24px;
  font-weight: 900;
  color: var(--primary-dark);
}

.rule {
  min-height: 46px;
  margin-top: -8px;
}

.bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.clefs {
  display: flex;
  gap: 4px;
}

.clefs button {
  height: 38px;
  padding: 0 14px;
  border: 2px solid var(--border);
  border-radius: var(--r-xs);
  font-size: 13px;
  font-weight: 800;
  color: var(--muted);
}

.clefs button.on {
  border-color: var(--primary);
  background: var(--primary-soft);
  color: var(--primary-dark);
}
</style>
