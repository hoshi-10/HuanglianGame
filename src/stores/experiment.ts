import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import {
  createSampleRecord, createMobilePhaseRecord, createDeterminationRecord,
  createCalibrationRecord, isObject, matchesRecord, type ReferenceAnswer,
} from './answerRecords'
import { questions, gradeQuestion, type SubmittedAnswer } from '../data/assessment'

export const MODULE_ORDER = [
  'Preview', 'ReferenceSolution', 'SamplePreparation', 'MobilePhase', 'Determination', 'Chromatogram',
] as const
export type ModuleName = typeof MODULE_ORDER[number]

export const useExperimentStore = defineStore('experiment', () => {
  const currentModule = ref<ModuleName>('Preview')
  const completedModules = ref<ModuleName[]>([])
  const currentTaskStep = ref(1)
  const referenceAnswer = ref<ReferenceAnswer | null>(null)
  const referenceRecord = ref({ studentAnswer: '', submitted: false })
  const samplePreparation = ref(createSampleRecord())
  const mobilePhase = ref(createMobilePhaseRecord())
  const determination = ref(createDeterminationRecord())
  // 三种图谱各记录一次观察状态。
  const observations = ref<Record<string, SubmittedAnswer>>({
    '3': { studentAnswer: '', submitted: false },
    '4': { studentAnswer: '', submitted: false },
    '5': { studentAnswer: '', submitted: false },
  })
  const storageKey = 'huanglian-assessment-v2'

  function snapshot() {
    return {
      version: 2, currentModule: currentModule.value, completedModules: completedModules.value,
      currentTaskStep: currentTaskStep.value,
      referenceAnswer: referenceAnswer.value, referenceRecord: referenceRecord.value,
      samplePreparation: samplePreparation.value, mobilePhase: mobilePhase.value,
      determination: determination.value, observations: observations.value,
    }
  }
  try {
    const raw = localStorage.getItem(storageKey)
    const saved: unknown = raw ? JSON.parse(raw) : null
    // 新题补入旧缓存，保留已有作答与观察记录。
    if (isObject(saved) && isObject(saved.mobilePhase) && saved.mobilePhase.calibration === undefined) {
      saved.mobilePhase.calibration = createCalibrationRecord()
    }
    if (isObject(saved) && saved.version === 2 && matchesRecord(saved, snapshot()) &&
      MODULE_ORDER.includes(saved.currentModule as ModuleName) &&
      Array.isArray(saved.completedModules) &&
      saved.completedModules.every(name => MODULE_ORDER.includes(name as ModuleName)) &&
      (saved.referenceAnswer === null || ['A', 'B', 'C'].includes(String(saved.referenceAnswer))) &&
      [1, 2, 3, 4].includes((saved.samplePreparation as ReturnType<typeof createSampleRecord>).currentTask) &&
      ['preparation', 'ph'].includes((saved.mobilePhase as ReturnType<typeof createMobilePhaseRecord>).currentStage)) {
      const state = saved as unknown as ReturnType<typeof snapshot>
      currentModule.value = state.currentModule
      completedModules.value = [...new Set(state.completedModules)]
      currentTaskStep.value = state.currentTaskStep
      referenceAnswer.value = state.referenceAnswer
      referenceRecord.value = state.referenceRecord
      samplePreparation.value = state.samplePreparation
      // 兼容已有 v2 缓存，仅恢复保留字段。
      const mobile = state.mobilePhase
      mobilePhase.value = { currentStage: mobile.currentStage, selection: mobile.selection,
        sequence: mobile.sequence, basicCompleted: mobile.basicCompleted, phSequence: mobile.phSequence,
        calibration: mobile.calibration }
      const measured = state.determination
      determination.value = { instrumentAnswer: measured.instrumentAnswer,
        filterAnswer: measured.filterAnswer, instrumentSelected: measured.instrumentSelected,
        filterConfirmed: measured.filterConfirmed, parametersConfirmed: measured.parametersConfirmed }
      observations.value = state.observations
      // 旧版已完成实验需补交新题；不清空已有答案。
      if (!mobile.calibration.submitted && completedModules.value.includes('MobilePhase')) {
        completedModules.value = completedModules.value.filter(name => MODULE_ORDER.indexOf(name) < 3)
        currentModule.value = 'MobilePhase'
        mobilePhase.value.currentStage = 'ph'
        currentTaskStep.value = 2
      }
    }
  } catch {
    // 缓存损坏或存储禁用时使用初始状态，不读取旧版通关记录。
  }
  watch(
    [currentModule, completedModules, currentTaskStep, referenceAnswer, referenceRecord,
      samplePreparation, mobilePhase, determination, observations],
    () => {
      try { localStorage.setItem(storageKey, JSON.stringify(snapshot())) } catch {
        // 存储不可用不影响当前作答。
      }
    }, { deep: true, flush: 'sync' },
  )

  const questionResults = computed(() => {
    const sample = samplePreparation.value
    const mobile = mobilePhase.value
    const records: Record<string, SubmittedAnswer> = {
      reference: referenceRecord.value,
      'sample-one': sample.taskOne.selection, 'sample-two': sample.taskTwo.selection,
      volumes: sample.taskTwo, 'sample-three': sample.taskThree.selection,
      'sample-four': sample.taskFour.selection, 'sample-sequence': sample.taskFour.sequence,
      'mobile-selection': mobile.selection, 'mobile-sequence': mobile.sequence,
      'ph-sequence': mobile.phSequence,
      'ph-calibration': mobile.calibration,
      'determination-filter': {
        studentAnswer: determination.value.filterAnswer ?? '',
        submitted: determination.value.filterConfirmed,
      },
    }
    return questions.map(question => {
      const record = records[question.id]!
      const score = gradeQuestion(question, record)
      return { ...question, studentAnswer: record.studentAnswer, submitted: record.submitted,
        score, correct: record.submitted ? score === question.points : null }
    })
  })
  const totalScore = computed(() => questionResults.value.reduce((sum, item) => sum + item.score, 0))
  const maxScore = computed(() => questions.reduce((sum, item) => sum + item.points, 0))
  const moduleScores = computed(() => MODULE_ORDER.map(module => ({
    module,
    score: questionResults.value.filter(item => item.module === module).reduce((sum, item) => sum + item.score, 0),
    maxScore: questions.filter(item => item.module === module).reduce((sum, item) => sum + item.points, 0),
  })))
  const wrongQuestions = computed(() => questionResults.value.filter(item => item.correct === false))
  const progress = computed(() => Math.round(completedModules.value.length / MODULE_ORDER.length * 100))
  const isExperimentComplete = computed(() => MODULE_ORDER.every(module => completedModules.value.includes(module)))
  const hasProgress = computed(() => completedModules.value.length > 0 ||
    currentModule.value !== 'Preview' || referenceAnswer.value !== null ||
    JSON.stringify(samplePreparation.value) !== JSON.stringify(createSampleRecord()) ||
    JSON.stringify(mobilePhase.value) !== JSON.stringify(createMobilePhaseRecord()) ||
    determination.value.instrumentSelected)

  function isModuleUnlocked(name: string) {
    const index = MODULE_ORDER.indexOf(name as ModuleName)
    return index <= 0 || completedModules.value.includes(MODULE_ORDER[index - 1]!)
  }
  function setCurrentModule(name: ModuleName) {
    currentModule.value = name
    currentTaskStep.value = name === 'SamplePreparation' ? samplePreparation.value.currentTask :
      name === 'MobilePhase' && mobilePhase.value.currentStage === 'ph' ? 2 : 1
  }
  function setCurrentTaskStep(step: number) { currentTaskStep.value = Math.max(1, Math.floor(step)) }
  function submitReference() {
    if (referenceRecord.value.submitted || referenceAnswer.value === null) return false
    referenceRecord.value = { studentAnswer: referenceAnswer.value, submitted: true }
    return true
  }
  function submitCalibration() {
    const record = mobilePhase.value.calibration
    if (!mobilePhase.value.phSequence.submitted || record.submitted ||
      !['A', 'B', 'C'].includes(record.positioning) || !['A', 'B', 'C'].includes(record.slope)) return false
    record.studentAnswer = [record.positioning, record.slope]
    record.submitted = true
    return true
  }
  function confirmObservation(ph: 3 | 4 | 5) {
    if (!completedModules.value.includes('Determination')) return false
    const record = observations.value[String(ph)]!
    if (record.submitted) return false
    observations.value[String(ph)] = { studentAnswer: String(ph), submitted: true }
    return true
  }
  function completeModule(name: ModuleName) {
    if (!isModuleUnlocked(name)) return false
    if (questionResults.value.some(item => item.module === name && !item.submitted)) return false
    if (name === 'ReferenceSolution' && !referenceRecord.value.submitted) return false
    if (name === 'SamplePreparation' && !samplePreparation.value.taskFour.completed) return false
    if (name === 'MobilePhase' && (!mobilePhase.value.basicCompleted ||
      !mobilePhase.value.phSequence.submitted)) return false
    if (name === 'Determination' && (!determination.value.instrumentSelected ||
      !determination.value.filterConfirmed || !determination.value.parametersConfirmed)) return false
    if (name === 'Chromatogram' && !Object.values(observations.value).every(record => record.submitted)) return false
    if (!completedModules.value.includes(name)) completedModules.value.push(name)
    const next = MODULE_ORDER[MODULE_ORDER.indexOf(name) + 1]
    if (next) { currentModule.value = next; currentTaskStep.value = 1 }
    return true
  }
  function resetExperiment() {
    currentModule.value = 'Preview'
    completedModules.value = []
    currentTaskStep.value = 1
    referenceAnswer.value = null
    referenceRecord.value = { studentAnswer: '', submitted: false }
    samplePreparation.value = createSampleRecord()
    mobilePhase.value = createMobilePhaseRecord()
    determination.value = createDeterminationRecord()
    for (const ph of ['3', '4', '5']) observations.value[ph] = { studentAnswer: '', submitted: false }
  }
  return {
    currentModule, completedModules, currentTaskStep, referenceAnswer, referenceRecord,
    samplePreparation, mobilePhase, determination, observations,
    questionResults, totalScore, maxScore, moduleScores, wrongQuestions,
    progress, hasProgress, isExperimentComplete,
    isModuleUnlocked, setCurrentModule, setCurrentTaskStep, submitReference, submitCalibration,
    confirmObservation, completeModule, resetExperiment,
  }
})
