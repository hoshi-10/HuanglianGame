export type ReferenceAnswer = 'A' | 'B' | 'C'
export interface SequenceStep { id: string; operation: string; content: string }
export interface AnswerRecord<T> {
  studentAnswer: T
  submitted: boolean
}
export interface SelectionRecord extends AnswerRecord<string[]> { selectedIds: string[] }
export interface SequenceRecord extends SelectionRecord { optionIds: string[] }
export const createSelectionRecord = (): SelectionRecord => ({
  selectedIds: [], studentAnswer: [], submitted: false,
})
export const createSequenceRecord = (): SequenceRecord => ({
  ...createSelectionRecord(), optionIds: [],
})
export const createCalibrationRecord = () => ({
  positioning: '', slope: '', studentAnswer: ['', ''], submitted: false,
})
export function isCorrectSequence(ids: string[], steps: SequenceStep[]): boolean {
  const operations = new Map(steps.map(step => [step.id, step.operation]))
  return ids.length === steps.length && new Set(ids).size === ids.length &&
    ids.every((id, index) => operations.has(id) && operations.get(id) === steps[index]?.operation)
}
export function createSampleRecord() {
  return {
    currentTask: 1 as 1 | 2 | 3 | 4,
    taskOne: { selection: createSelectionRecord(), operationCompleted: false },
    taskTwo: {
      selection: createSelectionRecord(), hclVolume: '', methanolVolume: '',
      studentAnswer: ['', ''], submitted: false, completed: false,
    },
    taskThree: { selection: createSelectionRecord(), operationCompleted: false },
    taskFour: { selection: createSelectionRecord(), sequence: createSequenceRecord(), completed: false },
  }
}
export function createMobilePhaseRecord() {
  return {
    currentStage: 'preparation' as 'preparation' | 'ph',
    selection: createSelectionRecord(), sequence: createSequenceRecord(),
    basicCompleted: false, phSequence: createSequenceRecord(),
    calibration: createCalibrationRecord(),
  }
}
export function createDeterminationRecord() {
  return {
    instrumentAnswer: null as string | null, filterAnswer: null as string | null,
    instrumentSelected: false, filterConfirmed: false,
    parametersConfirmed: false,
  }
}
export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
// 新版缓存与工厂结构逐项校验；旧版记录不转换为评分作答。
export function matchesRecord(value: unknown, template: unknown): boolean {
  if (template === null) return value === null || typeof value === 'string' || typeof value === 'number'
  if (Array.isArray(template)) return Array.isArray(value) &&
    value.every(item => typeof item === 'string') && value.length <= 100
  if (isObject(template)) return isObject(value) &&
    Object.entries(template).every(([key, item]) => matchesRecord(value[key], item))
  return typeof value === typeof template &&
    (typeof value !== 'number' || Number.isFinite(value))
}
