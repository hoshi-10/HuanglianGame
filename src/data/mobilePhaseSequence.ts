import type { SequenceStep } from '../stores/answerRecords'

export const mobilePhaseSequence: SequenceStep[] = [
  { id: 'buffer', operation: 'buffer', content: '配制 0.05 mol/L 磷酸二氢钾溶液' },
  { id: 'sds', operation: 'sds', content: '加入 SDS 完全溶解' },
  { id: 'mix', operation: 'mix', content: '乙腈等比例混合' },
  { id: 'ph', operation: 'ph', content: '调 pH' },
  { id: 'filter', operation: 'filter', content: '用 0.45 µm 有机相膜过滤' },
  { id: 'degas', operation: 'degas', content: '超声脱气 10–15 min' },
  {
    id: 'storage',
    operation: 'storage',
    content: '装玻璃瓶，室温避光保存，标签写清配制日期、批号、pH、配制人',
  },
]
