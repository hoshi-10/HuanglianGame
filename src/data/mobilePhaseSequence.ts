import type { SequenceStep } from '../stores/answerRecords'

export const mobilePhaseSequence: SequenceStep[] = [
  { id: 'buffer', operation: 'buffer', content: '配 1 L：取 500 mL 0.05 mol/L 磷酸二氢钾溶液' },
  { id: 'sds', operation: 'sds', content: '加 SDS 4.0 g（按最终流动相 0.4 g/100 mL 计），搅拌溶解' },
  { id: 'ph', operation: 'ph', content: '用磷酸调 pH 至 4.0' },
  { id: 'mix', operation: 'mix', content: '加乙腈 500 mL，混匀' },
  { id: 'filter', operation: 'filter', content: '用 0.45 μm 有机相兼容滤膜过滤，弃初滤液 20—30 mL' },
  { id: 'degas', operation: 'degas', content: '转入敞口或松盖容器超声脱气 10—15 min' },
]
