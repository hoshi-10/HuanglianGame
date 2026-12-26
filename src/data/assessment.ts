import { sampleSequence } from './sampleSequence'
import { mobilePhaseSequence } from './mobilePhaseSequence'
import { phOperationSequence } from './phOperationSequence'
import { isCorrectSequence, type SequenceStep } from '../stores/answerRecords'

export type StudentAnswer = string | string[]
export interface QuestionConfig {
  id: string
  module: string
  title: string
  points: number
  kind: 'single' | 'multiple' | 'volumes' | 'sequence' | 'observation' | 'paired'
  answer: StudentAnswer
  options?: { id: string; content: string }[]
  steps?: SequenceStep[]
  explanation?: string
}
export const calibrationOptions = [
  { id: 'A', content: '混合磷酸盐（pH 6.86，25℃）' },
  { id: 'B', content: '硼砂（pH 9.18，25℃）' },
  { id: 'C', content: '邻苯二甲酸氢钾（pH 4.00，25℃）' },
]
export const filterOptions = [
  { id: 'organic', content: '有机系 0.45 μm 滤头过滤' },
  { id: 'aqueous', content: '水系 0.45 μm 滤头过滤' },
]
export const questions: QuestionConfig[] = [
  {
    id: 'reference', module: 'ReferenceSolution', title: '小檗碱对照品溶液制备',
    points: 5, kind: 'single', answer: 'B',
    explanation: '药典凡例中明确指出，精密称定应精确至所取重量的千分之一。这意味着，如果需要称取5mg的对照品，精确度需要达到0.001mg，即百万分之一的准确度。然而，一般的实验室配备的是十万分之一的微量天平，因此，为了确保称量的准确性，称取量应至少为10mg，最好不少于8mg。',
  },
  { id: 'sample-one', module: 'SamplePreparation', title: '任务一：仪器和试剂', points: 5, kind: 'multiple', answer: ['wfzytp', 'zxp', 'ehs', 'hlfm'] },
  {
    id: 'sample-two', module: 'SamplePreparation', title: '任务二：仪器和试剂', points: 5, kind: 'multiple',
    answer: ['qfzytp', 'yyg', 'lt', 'jc', 'hcl'],
    explanation: '加入盐酸-甲醇混合液后，需用天平称定重量，称样量越大相对误差越小，所以此处可以用千分之一天平。',
  },
  { id: 'volumes', module: 'SamplePreparation', title: '盐酸和甲醇体积', points: 5, kind: 'volumes', answer: ['0.5', '49.5'] },
  { id: 'sample-three', module: 'SamplePreparation', title: '任务三：仪器和试剂', points: 5, kind: 'multiple', answer: ['qfzytp', 'csy', 'dg', 'jc'] },
  {
    id: 'sample-four', module: 'SamplePreparation', title: '任务四：仪器和试剂', points: 5, kind: 'multiple',
    answer: ['lz', 'ld', 'rlp', 'dg', 'yyg', 'lm-045-yj', 'tjt', 'jc'],
    explanation: "第二次应当用一次性针式滤头（0.45 μm 微孔滤膜）过滤，不能用定性滤纸漏斗过滤。第一次“滤过”是提取后的粗滤，可以用定性滤纸；但“加甲醇至刻度，摇匀，滤过，取续滤液”这一步是进样前的精滤，必须用微孔滤膜。\n定性滤纸孔径约 10—20 μm，只能截留粗颗粒，细颗粒、滤纸纤维仍可能进入 HPLC 柱，堵塞柱头筛板或造成压力升高、峰形拖尾；\n滤纸还可能吸附小檗碱等生物碱，导致滤液浓度偏低、峰面积偏小；\nHPLC 进样前常规用 0.45 μm 滤膜；若是 3 μm 以下小粒径柱或 UHPLC，可用 0.22 μm；",
  },
  { id: 'sample-sequence', module: 'SamplePreparation', title: '任务四：步骤排序', points: 5, kind: 'sequence', steps: sampleSequence, answer: sampleSequence.map(step => step.id) },
  { id: 'mobile-selection', module: 'MobilePhase', title: '流动相仪器和试剂', points: 5, kind: 'multiple', answer: ['ph', 'yj', 'water', 'kh2po4', 'sds', 'h3po4-10'] },
  { id: 'mobile-sequence', module: 'MobilePhase', title: '基础配制排序', points: 5, kind: 'sequence', steps: mobilePhaseSequence, answer: mobilePhaseSequence.map(step => step.id) },
  { id: 'ph-sequence', module: 'MobilePhase', title: 'pH计操作排序', points: 5, kind: 'sequence', steps: phOperationSequence, answer: phOperationSequence.map(step => step.id) },
  {
    id: 'ph-calibration', module: 'MobilePhase', title: 'pH计校准缓冲溶液',
    points: 5, kind: 'paired', answer: ['A', 'C'],
    explanation: '口诀：“中性定位、酸性或碱性定斜率”。\n测酸性样品：6.86 + 4.00 两点校准。\n测碱性样品：6.86 + 9.18 两点校准。\n测量范围宽或电极老化：做三点校准。\n校准顺序：先中性后酸性或碱性，两点校准更可靠。\n另：温度补偿：缓冲液pH随温度变化，须查表按实测温度取值。',
  },
  {
    id: 'determination-filter', module: 'Determination', title: '液相色谱测定：滤头选择',
    points: 5, kind: 'single', answer: 'organic', options: filterOptions,
  },
]
export interface SubmittedAnswer { studentAnswer: StudentAnswer; submitted: boolean }
export function normalizeVolume(value: string): number {
  const text = value.trim().replace(/(?:ml|毫升)$/i, '').trim()
  return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text) ? Number(text) : NaN
}
export function gradeQuestion(question: QuestionConfig, record: SubmittedAnswer): number {
  if (!record.submitted) return 0
  const actual = record.studentAnswer
  const expected = question.answer
  let correct = false
  if (question.kind === 'sequence') {
    correct = Array.isArray(actual) && isCorrectSequence(actual, question.steps ?? [])
  } else if (question.kind === 'paired') {
    correct = Array.isArray(actual) && Array.isArray(expected) && actual.length === expected.length &&
      actual.every((value, index) => value === expected[index])
  } else if (question.kind === 'volumes') {
    correct = Array.isArray(actual) && Array.isArray(expected) && actual.length === expected.length &&
      actual.every((value, index) => normalizeVolume(value) === normalizeVolume(expected[index]!))
  } else if (Array.isArray(expected)) {
    correct = Array.isArray(actual) && actual.length === expected.length &&
      new Set(actual).size === actual.length && expected.every(id => actual.includes(id))
  } else {
    correct = actual === expected
  }
  return correct ? question.points : 0
}
