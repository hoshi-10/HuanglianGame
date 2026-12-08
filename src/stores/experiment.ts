import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

// ================================
// 一、六大实验模块
// ================================

export const MODULE_ORDER = [
  'Preview',
  'ReferenceSolution',
  'SamplePreparation',
  'MobilePhase',
  'Determination',
  'Chromatogram',
] as const

// 实验模块名称类型
export type ModuleName = typeof MODULE_ORDER[number]

// pH 检测状态类型
export type PhStatus = 'unset' | 'qualified' | 'abnormal'

// 色谱图类型
export type ChromatogramType = 'normal' | 'abnormal' | null


// ================================
// 二、创建 Pinia 实验状态
// ================================

export const useExperimentStore = defineStore('experiment', () => {

  // 当前所在实验模块
  const currentModule = ref<ModuleName>('Preview')

  // 已完成的实验模块
  const completedModules = ref<ModuleName[]>([])

  // 当前模块内部进行到第几步
  const currentTaskStep = ref<number>(1)

  // pH 测量结果
  const phValue = ref<number | null>(null)

  // pH 检测状态
  const phStatus = ref<PhStatus>('unset')


  // ================================
  // 三、计算实验进度
  // ================================

  const progress = computed(() => {
    return Math.round(
      (completedModules.value.length / MODULE_ORDER.length) * 100,
    )
  })


  // ================================
  // 四、根据 pH 判断色谱图类型
  // ================================

  const chromatogramType = computed<ChromatogramType>(() => {

    // 尚未测量 pH
    if (phStatus.value === 'unset') {
      return null
    }

    // pH = 4.0，正常色谱图
    if (phStatus.value === 'qualified') {
      return 'normal'
    }

    // pH = 3.0 或 5.0，异常色谱图
    return 'abnormal'
  })


  // ================================
  // 五、判断实验模块是否解锁
  // ================================

  function isModuleUnlocked(moduleName: string): boolean {

    const index = MODULE_ORDER.indexOf(moduleName as ModuleName)

    // 不属于六大实验模块，允许访问
    if (index === -1) {
      return true
    }

    // 第一个模块始终解锁
    if (index === 0) {
      return true
    }

    // 已完成的模块允许重新进入
    if (completedModules.value.includes(moduleName as ModuleName)) {
      return true
    }

    // 获取上一个模块
    const previousModule = MODULE_ORDER[index - 1]

    // 防止数组索引不存在
    if (previousModule === undefined) {
      return false
    }

    // 完成上一个模块才能解锁当前模块
    return completedModules.value.includes(previousModule)
  }


  // ================================
  // 六、设置当前实验模块
  // ================================

  function setCurrentModule(moduleName: ModuleName) {

    currentModule.value = moduleName

    // 进入模块时，从第一步开始
    currentTaskStep.value = 1
  }


  // ================================
  // 七、设置当前实验步骤
  // ================================

  function setCurrentTaskStep(step: number) {

    // 步骤不能小于 1
    currentTaskStep.value = Math.max(1, Math.floor(step))
  }


  // ================================
  // 八、当前模块步骤出错时重置
  // ================================

  function resetCurrentModuleStep() {

    // 回到当前模块第一步
    currentTaskStep.value = 1
  }


  // ================================
  // 九、设置 pH 测量结果
  // ================================

  function setPhValue(value: number): boolean {

    // 只允许选择老师要求的三个 pH 值
    if (![3.0, 4.0, 5.0].includes(value)) {
      return false
    }

    phValue.value = value

    // pH = 4.0，配制合格
    if (value === 4.0) {
      phStatus.value = 'qualified'
    } else {
      // pH = 3.0 或 5.0，配制异常
      phStatus.value = 'abnormal'
    }

    return true
  }


  // ================================
  // 十、完成实验模块
  // ================================

  function completeModule(moduleName: ModuleName): boolean {

    // 未解锁的模块不能完成
    if (!isModuleUnlocked(moduleName)) {
      return false
    }

    // 流动相配制模块必须先完成 pH 测量
    // 注意：pH = 3.0 或 5.0 也允许继续实验
    if (moduleName === 'MobilePhase' && phStatus.value === 'unset') {
      return false
    }

    // 避免重复记录完成状态
    if (!completedModules.value.includes(moduleName)) {
      completedModules.value.push(moduleName)
    }

    // 获取当前模块的位置
    const currentIndex = MODULE_ORDER.indexOf(moduleName)

    // 如果不是最后一个模块，自动进入下一个模块
    if (currentIndex < MODULE_ORDER.length - 1) {

      const nextModule = MODULE_ORDER[currentIndex + 1]

      // 防止数组索引不存在
      if (nextModule !== undefined) {
        currentModule.value = nextModule
        currentTaskStep.value = 1
      }

    } else {

      // 六大模块全部完成
      currentModule.value = 'Chromatogram'
    }

    return true
  }


  // ================================
  // 十一、重置整个实验
  // ================================

  function resetExperiment() {

    currentModule.value = 'Preview'

    completedModules.value = []

    currentTaskStep.value = 1

    phValue.value = null

    phStatus.value = 'unset'
  }


  // ================================
  // 十二、对外提供状态和方法
  // ================================

  return {

    // 实验状态
    currentModule,
    completedModules,
    currentTaskStep,
    phValue,
    phStatus,

    // 计算属性
    progress,
    chromatogramType,

    // 实验操作方法
    isModuleUnlocked,
    setCurrentModule,
    setCurrentTaskStep,
    resetCurrentModuleStep,
    setPhValue,
    completeModule,
    resetExperiment,

  }

})