<script setup lang="ts">
// Teclado de piano para mostrar tons, semitons, acidentes e escalas.
const props = withDefaults(
  defineProps<{
    from?: number
    to?: number
    /** Rótulos dentro das teclas (midi → texto) */
    marks?: Record<number, string>
    /** Teclas em destaque principal */
    hl?: number[]
    /** Teclas em destaque secundário (ex.: o acidente novo) */
    alt?: number[]
    active?: number | null
    /** Arcos acima das teclas (ex.: T / st entre notas) */
    arcs?: { a: number; b: number; text: string; st?: boolean }[]
    names?: boolean
    playable?: boolean
  }>(),
  { from: 60, to: 72, marks: () => ({}), hl: () => [], alt: () => [], active: null, arcs: () => [], names: true, playable: true },
)
const emit = defineEmits<{ press: [midi: number] }>()
const { playMidi } = useAudio()
const pressed = ref<number | null>(null)

const WHITE_PC = [0, 2, 4, 5, 7, 9, 11]
const isWhite = (m: number) => WHITE_PC.includes(((m % 12) + 12) % 12)

const whites = computed(() => {
  const out: number[] = []
  for (let m = props.from; m <= props.to; m++) if (isWhite(m)) out.push(m)
  return out
})
const W = computed(() => whites.value.length)
const blacks = computed(() => {
  const out: { m: number; left: number }[] = []
  for (let m = props.from + 1; m < props.to; m++) {
    if (isWhite(m)) continue
    const i = whites.value.indexOf(m - 1)
    if (i >= 0) out.push({ m, left: ((i + 1) / W.value) * 100 })
  }
  return out
})

/** Centro horizontal (%) de uma tecla */
function centerOf(m: number) {
  if (isWhite(m)) return ((whites.value.indexOf(m) + 0.5) / W.value) * 100
  return ((whites.value.indexOf(m - 1) + 1) / W.value) * 100
}

const nameOf = (m: number) => NOTE_NAMES[WHITE_PC.indexOf(((m % 12) + 12) % 12)]

function press(m: number) {
  if (props.playable) playMidi(m, 0.6)
  pressed.value = m
  setTimeout(() => pressed.value === m && (pressed.value = null), 250)
  emit('press', m)
}

const cls = (m: number) => ({
  hl: props.hl.includes(m),
  alt: props.alt.includes(m),
  on: props.active === m || pressed.value === m,
})
</script>

<template>
  <div class="piano" :class="{ 'with-arcs': arcs.length }">
    <div v-if="arcs.length" class="arcs" aria-hidden="true">
      <span
        v-for="(a, i) in arcs"
        :key="i"
        class="arc"
        :class="{ st: a.st }"
        :style="{ left: `${Math.min(centerOf(a.a), centerOf(a.b))}%`, width: `${Math.abs(centerOf(a.b) - centerOf(a.a))}%` }"
      >
        <b>{{ a.text }}</b>
      </span>
    </div>
    <div class="keys">
      <button
        v-for="m in whites"
        :key="m"
        class="white"
        :class="cls(m)"
        :aria-label="marks[m] ?? nameOf(m)"
        @click="press(m)"
      >
        <span v-if="marks[m]" class="mark">{{ marks[m] }}</span>
        <span v-else-if="names" class="nm">{{ nameOf(m) }}</span>
      </button>
      <button
        v-for="b in blacks"
        :key="b.m"
        class="black"
        :class="cls(b.m)"
        :style="{ left: `${b.left}%` }"
        :aria-label="marks[b.m] ?? 'tecla preta'"
        @click="press(b.m)"
      >
        <span v-if="marks[b.m]" class="mark">{{ marks[b.m] }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.piano {
  width: 100%;
  user-select: none;
}

.arcs {
  position: relative;
  height: 34px;
}

.arc {
  position: absolute;
  bottom: 2px;
  height: 16px;
  border: 2px solid var(--border-strong);
  border-bottom: none;
  border-radius: 10px 10px 0 0;
  corner-shape: round;
}

.arc b {
  position: absolute;
  left: 50%;
  top: -17px;
  transform: translateX(-50%);
  font-size: 11px;
  font-weight: 900;
  color: var(--muted);
  white-space: nowrap;
}

.arc.st {
  border-color: var(--flame);
}

.arc.st b {
  color: var(--flame-dark);
}

.keys {
  position: relative;
  display: flex;
  height: 150px;
}

.white {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  padding-bottom: 8px;
  margin-right: 2px;
  border: 2px solid var(--border-strong);
  border-top: none;
  border-radius: 0 0 8px 8px;
  corner-shape: round;
  background: #fff;
  box-shadow: 0 4px 0 var(--border-strong);
  transition:
    background 0.1s,
    transform 0.06s;
}

.white:last-child {
  margin-right: 0;
}

.black {
  position: absolute;
  top: 0;
  width: 9%;
  max-width: 34px;
  height: 92px;
  transform: translateX(-50%);
  display: flex;
  justify-content: center;
  align-items: flex-end;
  padding-bottom: 6px;
  border-radius: 0 0 6px 6px;
  corner-shape: round;
  background: #3a4252;
  box-shadow: 0 3px 0 #1f2633;
  z-index: 1;
  transition: background 0.1s;
}

.nm,
.mark {
  font-size: 11px;
  font-weight: 800;
  color: var(--muted);
  line-height: 1.1;
  text-align: center;
}

.mark {
  font-weight: 900;
  color: var(--text);
}

.black .mark {
  color: #fff;
  font-size: 10px;
  writing-mode: vertical-rl;
  transform: rotate(180deg);
}

.white.hl {
  background: var(--primary-fill);
}

.white.alt {
  background: var(--gold-fill);
}

.black.hl {
  background: var(--primary);
}

.black.alt {
  background: var(--gold-dark);
}

.white.on {
  background: var(--primary);
  transform: translateY(2px);
}

.white.on .nm,
.white.on .mark {
  color: #fff;
}

.black.on {
  background: var(--primary-dark);
}
</style>
