import { reagents, type Material } from './sampleMaterials'

const imageRoot = `${import.meta.env.BASE_URL}images/仪器组二/`

export const instrumentsTwo: Material[] = [
  { id: 'ph', name: '电位计（pH 计）', image: `${imageRoot}ph.jpg` },
  { id: 'hplc', name: '液相色谱仪', image: `${imageRoot}hplc.jpg` },
  { id: 'lt-045um', name: '0.45 μm 滤头', image: `${imageRoot}lt-045um.jpg` },
  { id: 'uv-vis', name: '紫外可见分光光度计', image: `${imageRoot}uv-vis.jpg` },
  { id: 'fl', name: '荧光光度计', image: `${imageRoot}fl.jpg` },
  { id: 'gc', name: '气相色谱仪', image: `${imageRoot}gc.jpg` },
  { id: 'aas', name: '原子吸收光谱仪', image: `${imageRoot}aas.jpg` },
]

export const mobilePhaseGroups = [
  { title: '仪器组二', items: instrumentsTwo },
  {
    title: '试剂',
    items: [
      ...reagents,
      { id: 'water', name: '水' },
      { id: 'h3po4-10', name: '10%（v/v）磷酸' },
    ],
  },
]
