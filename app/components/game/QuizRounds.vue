<script setup lang="ts" generic="R extends { options: { id: string; label: string }[]; answerId: string }">
// Partida de perguntas em rodadas (usada pelos jogos de escalas do Ensaio).
import { X, Check } from 'lucide-vue-next'

const props = defineProps<{
  game: string
  mode: string
  title: string
  modeLabel: string
  rounds: number
  generate: (prev?: R) => R
  prompt: (r: R) => string
  feedback: (r: R) => string
  hint?: string
}>()

const { sfx } = useAudio()
const { streak } = useUser()
const { outcome, finish, reset } = useGameSubmit(props.game, props.mode)

const phase = ref<'playing' | 'saving' | 'done'>('playing')
const round = ref(0)
const current = ref(props.generate()) as Ref<R>
const picked = ref<string | null>(null)
const score = ref(0)
const combo = ref(0)
const startedAt = ref(Date.now())
const elapsed = ref(0)

const answered = computed(() => picked.value !== null)
const correct = computed(() => picked.value === current.value.answerId)

function start() {
  reset()
  round.value = 0
  score.value = 0
  combo.value = 0
  picked.value = null
  current.value = props.generate()
  startedAt.value = Date.now()
  phase.value = 'playing'
}

function choose(id: string) {
  if (answered.value) return
  picked.value = id
  if (id === current.value.answerId) {
    score.value++
    combo.value++
    sfx.correct()
    if (combo.value >= 3) setTimeout(() => sfx.combo(), 200)
  } else {
    combo.value = 0
    sfx.wrong()
  }
}

async function next() {
  if (!answered.value || phase.value !== 'playing') return
  if (round.value + 1 >= props.rounds) {
    elapsed.value = Date.now() - startedAt.value
    phase.value = 'saving'
    sfx.complete()
    await finish(score.value)
    phase.value = 'done'
    return
  }
  round.value++
  picked.value = null
  current.value = props.generate(current.value)
}

function onKey(e: KeyboardEvent) {
  if (phase.value !== 'playing') return
  if (e.key === 'Enter') return next()
  const n = Number(e.key)
  if (n >= 1 && n <= current.value.options.length && !answered.value) choose(current.value.options[n - 1]!.id)
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <GameResult
    v-if="phase === 'done' && outcome"
    :title="`${title} · ${modeLabel}`"
    :score="outcome.score"
    :max="rounds"
    score-label="acertos"
    :best="outcome.best"
    :xp-gain="outcome.xpGain"
    :new-best="outcome.newBest"
    :streak-up="outcome.streakUp"
    :streak="streak"
    :time-ms="elapsed"
    :saved="outcome.saved"
    @retry="start"
    @exit="navigateTo('/ensaio')"
  />

  <template v-else>
    <FocusTopBar :progress="(round + (answered ? 1 : 0)) / rounds" @close="navigateTo('/ensaio')">
      <span class="count">{{ round + 1 }}/{{ rounds }}</span>
    </FocusTopBar>

    <main class="stage">
      <p class="eyebrow">{{ title }} · {{ modeLabel }}</p>
      <h1><RichText :text="prompt(current)" /></h1>

      <div :key="round" class="board rise-in">
        <slot :round="current" :answered="answered" />
      </div>

      <div class="options">
        <button
          v-for="(o, i) in current.options"
          :key="`${round}-${o.id}`"
          class="opt"
          :class="{
            ok: answered && o.id === current.answerId,
            bad: answered && o.id === picked && !correct,
            dim: answered && o.id !== current.answerId && o.id !== picked,
          }"
          :disabled="answered"
          @click="choose(o.id)"
        >
          <span class="k">{{ i + 1 }}</span>
          {{ o.label }}
        </button>
      </div>
    </main>

    <footer class="footer" :class="answered ? (correct ? 'ok' : 'bad') : ''">
      <div class="inner">
        <p v-if="answered" class="fb rise-in">
          <span class="fb-icon round"><component :is="correct ? Check : X" :size="26" :stroke-width="3.5" /></span>
          <span>
            <strong>{{ correct ? 'Isso aí!' : 'Quase!' }}</strong>
            <small><RichText :text="feedback(current)" /></small>
          </span>
        </p>
        <p v-else class="muted hint">{{ hint ?? 'Escolha uma opção.' }}</p>
        <button
          class="btn main"
          :class="answered ? (correct ? 'btn-success' : 'btn-danger') : ''"
          :disabled="!answered || phase === 'saving'"
          @click="next"
        >
          {{ phase === 'saving' ? 'Salvando…' : 'Continuar' }}
        </button>
      </div>
    </footer>
  </template>
</template>

<style scoped>
.count {
  font-weight: 900;
  color: var(--muted);
  min-width: 44px;
  text-align: right;
}

.stage {
  flex: 1;
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  padding: 20px 16px 200px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.eyebrow {
  font-size: 13px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--primary);
}

h1 {
  font-size: 21px;
  margin-top: -10px;
}

.board {
  padding: 16px 12px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-lg);
}

.options {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.opt {
  position: relative;
  min-height: 64px;
  padding: 10px 8px;
  border: 2px solid var(--border);
  background: var(--surface);
  border-radius: var(--r-md);
  box-shadow: 0 4px 0 var(--border);
  font-size: 18px;
  font-weight: 900;
  transition:
    transform 0.06s,
    box-shadow 0.06s;
  margin-bottom: 4px;
}

.opt:active:not(:disabled) {
  transform: translateY(4px);
  box-shadow: none;
}

.k {
  position: absolute;
  top: 4px;
  left: 8px;
  font-size: 10px;
  font-weight: 900;
  color: var(--faint);
}

.opt.ok {
  border-color: var(--success);
  background: var(--success-soft);
  box-shadow: 0 4px 0 var(--success-shadow);
  color: var(--success-dark);
}

.opt.bad {
  border-color: var(--danger);
  background: var(--danger-soft);
  box-shadow: 0 4px 0 var(--danger-shadow);
  color: var(--danger-dark);
  animation: shake 0.4s ease;
}

.opt.dim {
  opacity: 0.45;
}

.footer {
  position: fixed;
  inset: auto 0 0 0;
  background: var(--surface);
  border-top: 2px solid var(--border);
  padding: 14px 16px calc(14px + env(safe-area-inset-bottom));
}

.footer.ok {
  background: var(--success-soft);
  border-top-color: transparent;
}

.footer.bad {
  background: var(--danger-soft);
  border-top-color: transparent;
}

.inner {
  max-width: 600px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.fb {
  display: flex;
  align-items: center;
  gap: 10px;
}

.fb > span:last-child {
  display: flex;
  flex-direction: column;
}

.fb strong {
  font-size: 19px;
}

.ok .fb strong {
  color: var(--success-dark);
}

.bad .fb strong {
  color: var(--danger-dark);
}

.fb small {
  font-size: 13px;
  color: var(--muted);
}

.fb-icon {
  flex: none;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--surface);
}

.ok .fb-icon {
  color: var(--success);
}

.bad .fb-icon {
  color: var(--danger);
}

.hint {
  font-size: 14px;
}

.main {
  min-width: 160px;
  margin-left: auto;
}

@media (max-width: 520px) {
  .main {
    width: 100%;
  }
}
</style>
