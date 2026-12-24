<script setup lang="ts">
import { Lightbulb, TriangleAlert, Check, X } from 'lucide-vue-next'
import type { TheoryBlock } from '#shared/types'

defineProps<{ block: TheoryBlock }>()
const FAMILY_COLORS = ['--fam-7', '--fam-6', '--fam-5', '--fam-4']
</script>

<template>
  <p v-if="block.kind === 'p'" class="para"><RichText :text="block.text" /></p>

  <div v-else-if="block.kind === 'def'" class="def">
    <p class="def-term">{{ block.term }}</p>
    <p><RichText :text="block.text" /></p>
  </div>

  <div v-else-if="block.kind === 'tip'" class="callout tip">
    <Lightbulb :size="22" :stroke-width="2.4" />
    <p><RichText :text="block.text" /></p>
  </div>

  <div v-else-if="block.kind === 'warn'" class="callout warn">
    <TriangleAlert :size="22" :stroke-width="2.4" />
    <p><RichText :text="block.text" /></p>
  </div>

  <TheorySoundWave v-else-if="block.kind === 'wave'" />

  <div v-else-if="block.kind === 'instruments'" class="families">
    <div
      v-for="(f, i) in block.families"
      :key="f.name"
      class="family"
      :style="{ '--c': `var(${FAMILY_COLORS[i % FAMILY_COLORS.length]})` }"
    >
      <p class="fam-name">{{ f.name }} <span>{{ f.items.length }}</span></p>
      <div class="fam-items">
        <span v-for="it in f.items" :key="it" class="fam-item">{{ it }}</span>
      </div>
    </div>
  </div>

  <TheorySoundCards v-else-if="block.kind === 'cards'" :items="block.items" />
  <TheoryNoteStaircase v-else-if="block.kind === 'staircase'" />
  <TheoryOctaveKeys v-else-if="block.kind === 'octaves'" />
  <TheoryStaffAnatomy v-else-if="block.kind === 'staffAnatomy'" />
  <TheoryClefExplorer v-else-if="block.kind === 'clefs'" />

  <h2 v-else-if="block.kind === 'h'" class="sub">{{ block.text }}</h2>
  <TheoryFiguresTable v-else-if="block.kind === 'figuresTable'" />
  <TheoryChocolateBar v-else-if="block.kind === 'chocolate'" />
  <TheoryNoteAnatomy v-else-if="block.kind === 'noteAnatomy'" />
  <TheoryBeamExamples v-else-if="block.kind === 'beams'" />
  <TheoryBarlineGallery v-else-if="block.kind === 'barlines'" />
  <TheoryTimeSigExplorer v-else-if="block.kind === 'timeSig'" />
  <TheoryPulseVsRhythm v-else-if="block.kind === 'pulse'" />
  <TheoryEndecagramExplorer v-else-if="block.kind === 'endecagram'" />
  <TheoryReadingModes v-else-if="block.kind === 'readingModes'" />
  <TheoryMoveWindow v-else-if="block.kind === 'moveWindow'" />
  <TheoryInvisibleTable v-else-if="block.kind === 'invisibleTable'" />
  <TheoryConductingPattern v-else-if="block.kind === 'conducting'" :beats="block.beats" />
  <TheoryMetronomeDemo v-else-if="block.kind === 'metronome'" />
  <TheoryTempoRange v-else-if="block.kind === 'tempoRange'" :min="block.min" :max="block.max" />
  <TheoryTieExamples v-else-if="block.kind === 'ties'" :variant="block.variant" />
  <TheoryDotExplorer v-else-if="block.kind === 'dots'" />
  <TheoryIntervalExplorer v-else-if="block.kind === 'intervals'" />
  <TheoryMetersExplorer v-else-if="block.kind === 'meters'" :sigs="block.sigs" />
  <TheoryTimeSymbols v-else-if="block.kind === 'timeSymbols'" />
  <TheoryTripletCompare v-else-if="block.kind === 'triplets'" />
  <TheoryFermataDemo v-else-if="block.kind === 'fermata'" />
  <TheoryToneSemitone v-else-if="block.kind === 'toneSemitone'" />
  <TheoryAccidentalsDemo v-else-if="block.kind === 'accidentals'" />
  <TheorySemitoneTypes v-else-if="block.kind === 'semitoneTypes'" />
  <TheoryUnisonDemo v-else-if="block.kind === 'unison'" />
  <TheoryChromaticScale v-else-if="block.kind === 'chromatic'" />
  <TheoryScaleDegrees v-else-if="block.kind === 'degrees'" />
  <TheoryMajorPattern v-else-if="block.kind === 'majorPattern'" />
  <TheoryKeyCircle v-else-if="block.kind === 'keyCircle'" :mode="block.mode" />
  <TheoryCompareTabs v-else-if="block.kind === 'compare'" :tabs="block.tabs" :curve-label="block.curveLabel" />
  <TheoryKeySigExplorer v-else-if="block.kind === 'keySig'" :start="block.start" />
  <TheoryFiveAccidentals v-else-if="block.kind === 'fiveAccidentals'" />
  <TheoryDynamicsScale v-else-if="block.kind === 'dynamics'" />
  <TheoryAccentExplorer v-else-if="block.kind === 'accents'" :mode="block.mode" />
  <TheoryInitialRhythm v-else-if="block.kind === 'initialRhythm'" />
  <TheoryDottedSubdivision v-else-if="block.kind === 'dottedSubdivision'" />
  <TheoryPhraseMap v-else-if="block.kind === 'phrases'" />
  <TheoryInterpretCards v-else-if="block.kind === 'interpret'" />

  <div v-else-if="block.kind === 'doDont'" class="dodont">
    <div class="dd do">
      <p class="dd-title"><Check :size="18" :stroke-width="3" /> {{ block.doTitle ?? 'Faça' }}</p>
      <ul>
        <li v-for="t in block.do" :key="t"><RichText :text="t" /></li>
      </ul>
    </div>
    <div class="dd dont">
      <p class="dd-title"><X :size="18" :stroke-width="3" /> {{ block.dontTitle ?? 'Evite' }}</p>
      <ul>
        <li v-for="t in block.dont" :key="t"><RichText :text="t" /></li>
      </ul>
    </div>
  </div>

  <ol v-else-if="block.kind === 'steps'" class="steps">
    <li v-for="(t, i) in block.items" :key="i">
      <span class="step-n">{{ i + 1 }}</span>
      <p><RichText :text="t" /></p>
    </li>
  </ol>
  <figure v-else-if="block.kind === 'rhythm'" class="fig">
    <MusicRhythmStaff :spec="block.spec" playable :metronome="block.metronome" />
    <figcaption v-if="block.caption" class="muted">{{ block.caption }}</figcaption>
  </figure>

  <figure v-else-if="block.kind === 'staff'" class="fig">
    <StaffSvg :spec="block.spec" interactive />
    <figcaption v-if="block.caption" class="muted">{{ block.caption }}</figcaption>
  </figure>
</template>

<style scoped>
.sub {
  font-size: 21px;
  margin-top: 10px;
  padding-top: 18px;
  border-top: 2px solid var(--border);
}

.para {
  font-size: 17px;
  line-height: 1.6;
}

.def {
  padding: 16px 18px;
  border-radius: var(--r-md);
  background: var(--primary-soft);
  font-size: 17px;
  line-height: 1.55;
}

.def-term {
  font-size: 13px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--primary);
  margin-bottom: 4px;
}

.callout {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 14px 16px;
  border-radius: var(--r-md);
  font-size: 16px;
}

.callout svg {
  flex: none;
  margin-top: 1px;
}

.tip {
  background: var(--gold-soft);
}

.tip svg {
  color: var(--gold-dark);
}

.warn {
  background: var(--danger-soft);
}

.warn svg {
  color: var(--danger);
}

.families {
  display: grid;
  gap: 10px;
}

@media (min-width: 600px) {
  .families {
    grid-template-columns: 1fr 1fr;
  }
}

.family {
  padding: 14px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.fam-name {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 900;
  font-size: 16px;
  color: var(--text);
  margin-bottom: 8px;
}

.fam-name span {
  font-size: 12px;
  min-width: 24px;
  height: 24px;
  padding: 0 6px;
  display: grid;
  place-items: center;
  border-radius: var(--r-xs);
  background: var(--c);
  color: var(--on-primary);
}

.fam-items {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.fam-item {
  font-size: 13px;
  font-weight: 700;
  padding: 4px 9px;
  border-radius: var(--r-xs);
  background: var(--surface-2);
}

.dodont {
  display: grid;
  gap: 10px;
}

@media (min-width: 600px) {
  .dodont {
    grid-template-columns: 1fr 1fr;
  }
}

.dd {
  padding: 14px 16px;
  border-radius: var(--r-md);
  font-size: 15px;
  line-height: 1.5;
}

.dd ul {
  margin: 0;
  padding-left: 18px;
  display: grid;
  gap: 6px;
}

.dd-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 900;
  margin-bottom: 8px;
}

.do {
  background: var(--success-soft);
}

.do .dd-title {
  color: var(--success-dark);
}

.dont {
  background: var(--danger-soft);
}

.dont .dd-title {
  color: var(--danger-dark);
}

.steps {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 8px;
}

.steps li {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 12px 14px;
  border-radius: var(--r-md);
  background: var(--surface);
  border: 2px solid var(--border);
  font-size: 16px;
  line-height: 1.45;
}

.step-n {
  flex: none;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: var(--r-xs);
  background: var(--primary-fill);
  color: var(--on-primary);
  font-weight: 900;
  font-size: 14px;
}

.fig {
  margin: 0;
  padding: 16px;
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: var(--r-md);
}

.fig figcaption {
  margin-top: 10px;
  font-size: 13px;
  text-align: center;
}
</style>
