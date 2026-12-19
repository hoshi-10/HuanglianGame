export interface Material {
  id: string
  name: string
  image?: string
}

function createMaterials(group: string, entries: [string, string][]): Material[] {
  return entries.map(([id, name]) => ({
    id,
    name,
    image: `${import.meta.env.BASE_URL}images/${group}/${id}.jpg`,
  }))
}

export const instruments = createMaterials('仪器组一', [
  ['wfzytp', '万分之一分析天平'],
  ['qfzytp', '千分之一分析天平'],
  ['swfzytp', '十万分之一分析天平'],
  ['zxp', '锥形瓶'],
  ['ddg', '滴定管'],
  ['yyg', '移液管'],
  ['dg', '滴管'],
  ['fyld', '分液漏斗'],
  ['lt', '量筒'],
  ['tl-gjb', '薄层用硅胶板'],
  ['csy', '超声仪'],
  ['ehs', '二号筛'],
  ['lz', '滤纸'],
  ['tjt', '铁架台'],
  ['rlp', '容量瓶'],
  ['lt-045um', '0.45 μm 滤头'],
  ['zslt', '一次性针式滤头（微孔滤膜）'],
])

// 暂无普通漏斗图片，保留可选择的文字项，不使用分液漏斗替代。
instruments.push({ id: 'ld', name: '漏斗' })

export const reagents = createMaterials('试剂', [
  ['jc', '甲醇'],
  ['yj', '乙腈'],
  ['kh2po4', '磷酸二氢钾'],
  ['sds', '十二烷基硫酸钠（SDS）'],
  ['h3po4', '磷酸'],
  ['h2so4', '硫酸'],
  ['hcl', '盐酸'],
  ['naoh', '氢氧化钠'],
  ['hlyp', '黄连饮片'],
  ['xjz-dzp', '小檗碱对照品'],
  ['lf', '氯仿'],
  ['ysyz', '乙酸乙酯'],
  ['hlfm', '黄连粉末'],
  ['hlj-dzp', '黄连碱对照品'],
])
