import { sampleSequence } from '../data/sampleSequence'
import { mobilePhaseSequence } from '../data/mobilePhaseSequence'
import { phOperationSequence } from '../data/phOperationSequence'

export type ReferenceAnswer = 'A' | 'B' | 'C'

export interface SequenceStep {
  id: string
  operation: string
  content: string
}

export interface SequenceRecord {
  optionIds: string[]
  selectedIds: string[]
  passed: boolean
}

export function createSequenceRecord(): SequenceRecord {
  return { optionIds: [], selectedIds: [], passed: false }
}

export function isCorrectSequence(ids: string[], steps: SequenceStep[]): boolean {
  const operations = new Map(steps.map((step) => [step.id, step.operation]))
  return ids.length === steps.length && new Set(ids).size === ids.length &&
    ids.every((id, index) => operations.has(id) && operations.get(id) === steps[index]?.operation)
}

function isSequenceRecord(value: unknown, steps: SequenceStep[]): value is SequenceRecord {
  if (!isObject(value) || !Array.isArray(value.optionIds) || !Array.isArray(value.selectedIds) ||
    typeof value.passed !== 'boolean') return false
  const validIds = new Set(steps.map((step) => step.id))
  const options: unknown[] = value.optionIds
  const selected: unknown[] = value.selectedIds
  return options.every((id) => typeof id === 'string' && validIds.has(id)) &&
    new Set(options).size === options.length &&
    (options.length === 0 || options.length === validIds.size) &&
    selected.every((id) => typeof id === 'string' && options.includes(id)) &&
    new Set(selected).size === selected.length &&
    (!value.passed || isCorrectSequence(selected as string[], steps))
}

export interface SelectionRecord {
  selectedIds: string[]
  passed: boolean
  wrongItemId: string | null
}

export interface SamplePreparationRecord {
  currentTask: 1 | 2 | 3 | 4
  failureMessage: string
  taskOne: {
    selection: SelectionRecord
    operationCompleted: boolean
  }
  taskTwo: {
    selection: SelectionRecord
    hclVolume: string
    methanolVolume: string
    completed: boolean
  }
  taskThree: {
    selection: SelectionRecord
    operationCompleted: boolean
  }
  taskFour: {
    selection: SelectionRecord
    sequence: SequenceRecord
    completed: boolean
  }
}

export function createSelectionRecord(): SelectionRecord {
  return { selectedIds: [], passed: false, wrongItemId: null }
}

export function createSampleRecord(): SamplePreparationRecord {
  return {
    currentTask: 1,
    failureMessage: '',
    taskOne: { selection: createSelectionRecord(), operationCompleted: false },
    taskTwo: {
      selection: createSelectionRecord(),
      hclVolume: '',
      methanolVolume: '',
      completed: false,
    },
    taskThree: { selection: createSelectionRecord(), operationCompleted: false },
    taskFour: { selection: createSelectionRecord(), sequence: createSequenceRecord(), completed: false },
  }
}

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isSelectionRecord(value: unknown): value is SelectionRecord {
  return isObject(value) && Array.isArray(value.selectedIds) &&
    value.selectedIds.every((id: unknown) => typeof id === 'string') &&
    typeof value.passed === 'boolean' &&
    (value.wrongItemId === null || typeof value.wrongItemId === 'string')
}

export interface DeterminationRecord {
  instrumentSelected: boolean
  filterConfirmed: boolean
  parametersConfirmed: boolean
  balancePrepared: boolean
  failureMessage: string
}

export function createDeterminationRecord(): DeterminationRecord {
  return {
    instrumentSelected: false,
    filterConfirmed: false,
    parametersConfirmed: false,
    balancePrepared: false,
    failureMessage: '',
  }
}

export function restoreDeterminationRecord(value: unknown): DeterminationRecord | null {
  if (value === undefined) return createDeterminationRecord()
  if (!isObject(value) ||
    typeof value.instrumentSelected !== 'boolean' ||
    typeof value.filterConfirmed !== 'boolean' ||
    typeof value.parametersConfirmed !== 'boolean' ||
    typeof (value.balancePrepared ?? false) !== 'boolean' ||
    typeof value.failureMessage !== 'string' ||
    (value.filterConfirmed && !value.instrumentSelected) ||
    (value.parametersConfirmed && !value.filterConfirmed) ||
    ((value.balancePrepared ?? false) && !value.parametersConfirmed)) return null

  return {
    instrumentSelected: value.instrumentSelected,
    filterConfirmed: value.filterConfirmed,
    parametersConfirmed: value.parametersConfirmed,
    balancePrepared: (value.balancePrepared as boolean | undefined) ?? false,
    failureMessage: value.failureMessage,
  }
}

export interface MobilePhaseRecord {
  currentStage: 'preparation' | 'ph'
  selection: SelectionRecord
  sequence: SequenceRecord
  basicCompleted: boolean
  failureMessage: string
  phSequence: SequenceRecord
  phDraft: number
}

export function createMobilePhaseRecord(): MobilePhaseRecord {
  return {
    currentStage: 'preparation',
    selection: createSelectionRecord(),
    sequence: createSequenceRecord(),
    basicCompleted: false,
    failureMessage: '',
    phSequence: createSequenceRecord(),
    phDraft: 7,
  }
}

export function restoreMobilePhaseRecord(value: unknown): MobilePhaseRecord | null {
  if (value === undefined) return createMobilePhaseRecord()
  if (!isObject(value) || !isSelectionRecord(value.selection)) return null
  // 旧版逐步点击不等同于排序答对，只保留器材选择。
  if (!('sequence' in value)) {
    return {
      currentStage: 'preparation',
      selection: value.selection,
      sequence: createSequenceRecord(),
      basicCompleted: false,
      failureMessage: typeof value.failureMessage === 'string' ? value.failureMessage : '',
      phSequence: createSequenceRecord(),
      phDraft: 7,
    }
  }
  if (!isSequenceRecord(value.sequence, mobilePhaseSequence) ||
    typeof value.basicCompleted !== 'boolean' || typeof value.failureMessage !== 'string' ||
    (value.sequence.optionIds.length > 0 && !value.selection.passed) ||
    value.basicCompleted !== value.sequence.passed) return null
  const currentStage = value.currentStage ?? 'preparation'
  const phSequence = value.phSequence ?? createSequenceRecord()
  const phDraft = value.phDraft ?? 7
  if ((currentStage !== 'preparation' && currentStage !== 'ph') ||
    !isSequenceRecord(phSequence, phOperationSequence) ||
    typeof phDraft !== 'number' || !Number.isInteger(phDraft) || phDraft < 0 || phDraft > 14 ||
    (currentStage === 'ph' && !value.basicCompleted) ||
    (phSequence.optionIds.length > 0 && !value.basicCompleted)) return null
  return {
    currentStage,
    selection: value.selection,
    sequence: value.sequence,
    basicCompleted: value.basicCompleted,
    failureMessage: value.failureMessage,
    phSequence,
    phDraft,
  }
}

export function isSampleRecord(value: unknown): value is SamplePreparationRecord {
  if (!isObject(value) || !isObject(value.taskOne) || !isObject(value.taskTwo)) return false
  const one = value.taskOne
  const two = value.taskTwo
  const three = value.taskThree
  const four = value.taskFour
  if (!isObject(three) || !isObject(four)) return false
  return typeof value.currentTask === 'number' && [1, 2, 3, 4].includes(value.currentTask) &&
    typeof value.failureMessage === 'string' &&
    isSelectionRecord(one.selection) && typeof one.operationCompleted === 'boolean' &&
    isSelectionRecord(two.selection) && typeof two.hclVolume === 'string' &&
    typeof two.methanolVolume === 'string' && typeof two.completed === 'boolean' &&
    (!one.operationCompleted || one.selection.passed) &&
    (value.currentTask < 2 || one.operationCompleted) &&
    (!two.completed || (two.selection.passed && one.operationCompleted)) &&
    (value.currentTask < 3 || two.completed) &&
    isSelectionRecord(three.selection) && typeof three.operationCompleted === 'boolean' &&
    (!three.operationCompleted || (three.selection.passed && two.completed)) &&
    (value.currentTask < 4 || three.operationCompleted) &&
    isSelectionRecord(four.selection) && isSequenceRecord(four.sequence, sampleSequence) &&
    // 回看前面的任务不撤销已经保存的排序。
    (four.sequence.optionIds.length === 0 || (four.selection.passed && three.operationCompleted)) &&
    typeof four.completed === 'boolean' && four.completed === four.sequence.passed
}

// 旧版只保存任务一、二，补齐新增任务后再使用相同的校验规则。
export function restoreSampleRecord(value: unknown): SamplePreparationRecord | null {
  if (!isObject(value)) return null
  const defaults = createSampleRecord()
  const oldFour = value.taskFour
  const taskFour = isObject(oldFour) && !('sequence' in oldFour)
    ? { selection: oldFour.selection, sequence: createSequenceRecord(), completed: false }
    : oldFour ?? defaults.taskFour
  const candidate = {
    ...value,
    taskThree: value.taskThree ?? defaults.taskThree,
    taskFour,
  }
  return isSampleRecord(candidate) ? candidate : null
}
