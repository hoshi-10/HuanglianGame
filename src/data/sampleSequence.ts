import type { SequenceStep } from '../stores/answerRecords'

export const sampleSequence: SequenceStep[] = [
  { id: 'mix-1', operation: 'mix', content: '摇匀' },
  { id: 'filter', operation: 'filter', content: '用定性滤纸过滤' },
  { id: 'pipette', operation: 'pipette', content: '用移液管取续滤液 2 mL' },
  { id: 'flask', operation: 'flask', content: '置 10 mL 容量瓶中' },
  { id: 'dilute', operation: 'dilute', content: '加甲醇至刻度定容' },
  { id: 'mix-2', operation: 'mix', content: '摇匀' },
  {
    id: 'membrane',
    operation: 'membrane',
    content: '用一次性针式滤头（微孔滤膜）过滤取续滤液',
  },
]
