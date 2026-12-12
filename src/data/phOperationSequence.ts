import type { SequenceStep } from '../stores/answerRecords'

export const phOperationSequence: SequenceStep[] = [
  { id: 'power', operation: 'power', content: '开机' },
  { id: 'temperature', operation: 'temperature', content: '温度调节' },
  { id: 'position', operation: 'position', content: '定位校正' },
  { id: 'slope', operation: 'slope', content: '斜率校正' },
  { id: 'immerse', operation: 'immerse', content: '浸入流动相' },
]
