import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import {
  createSampleRecord,
  createMobilePhaseRecord,
  createDeterminationRecord,
  restoreDeterminationRecord,
  restoreMobilePhaseRecord,
  isObject,
  restoreSampleRecord,
  type ReferenceAnswer,
} from './answerRecords'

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

  const referenceAnswer = ref<ReferenceAnswer | null>(null)
  const samplePreparation = ref(createSampleRecord())
  const mobilePhase = ref(createMobilePhaseRecord())
  const determination = ref(createDeterminationRecord())
  const storageKey = 'huanglian-experiment-v1'

  // 在路由校验之前恢复进度，防止刷新时已解锁的页面被重定向。
  try {
    const raw = localStorage.getItem(storageKey)
    const saved: unknown = raw ? JSON.parse(raw) : null
    const restoredSample = isObject(saved) ? restoreSampleRecord(saved.samplePreparation) : null
    const restoredMobile = isObject(saved) ? restoreMobilePhaseRecord(saved.mobilePhase) : null
    const restoredDetermination = isObject(saved)
      ? restoreDeterminationRecord(saved.determination) : null
    if (isObject(saved) && saved.version === 1 &&
      MODULE_ORDER.includes(saved.currentModule as ModuleName) &&
      Array.isArray(saved.completedModules) &&
      saved.completedModules.every((name: unknown) => MODULE_ORDER.includes(name as ModuleName)) &&
      typeof saved.currentTaskStep === 'number' && Number.isInteger(saved.currentTaskStep) &&
      saved.currentTaskStep >= 1 &&
      (saved.phValue === null || (typeof saved.phValue === 'number' &&
        Number.isInteger(saved.phValue) && saved.phValue >= 0 && saved.phValue <= 14)) &&
      (saved.referenceAnswer === null || ['A', 'B', 'C'].includes(saved.referenceAnswer as string)) &&
      restoredSample && restoredMobile && restoredDetermination) {
      currentModule.value = saved.currentModule as ModuleName
      completedModules.value = [...new Set(saved.completedModules as ModuleName[])]
      currentTaskStep.value = saved.currentTaskStep
      phValue.value = saved.phValue as number | null
      phStatus.value = phValue.value === null ? 'unset' :
        phValue.value === 4 ? 'qualified' : 'abnormal'
      referenceAnswer.value = saved.referenceAnswer as ReferenceAnswer | null
      samplePreparation.value = restoredSample
      mobilePhase.value = restoredMobile
      determination.value = restoredDetermination
      if (!restoredMobile.phSequence.passed) {
        phValue.value = null
        phStatus.value = 'unset'
      }
      if ((!restoredMobile.basicCompleted || !restoredMobile.phSequence.passed ||
        phValue.value === null) && completedModules.value.includes('MobilePhase')) {
        completedModules.value = completedModules.value.filter((name) => MODULE_ORDER.indexOf(name) < 3)
        phValue.value = null
        phStatus.value = 'unset'
        if (MODULE_ORDER.indexOf(currentModule.value) > 3) {
          currentModule.value = 'MobilePhase'
          currentTaskStep.value = 1
        }
      }
      // 原来的逐步点击不等同于排序答对，升级后撤销相关模块解锁。
      if (!restoredSample.taskFour.completed && completedModules.value.includes('SamplePreparation')) {
        completedModules.value = completedModules.value.filter((name) => MODULE_ORDER.indexOf(name) < 2)
        phValue.value = null
        phStatus.value = 'unset'
        mobilePhase.value = createMobilePhaseRecord()
        if (MODULE_ORDER.indexOf(currentModule.value) > 2) {
          currentModule.value = 'SamplePreparation'
          currentTaskStep.value = restoredSample.currentTask
        }
      }
      if (!restoredDetermination.balancePrepared && completedModules.value.includes('Determination')) {
        completedModules.value = completedModules.value.filter((name) => MODULE_ORDER.indexOf(name) < 4)
        if (MODULE_ORDER.indexOf(currentModule.value) > 4) {
          currentModule.value = 'Determination'
          currentTaskStep.value = 1
        }
      }
      if (!restoredDetermination.parametersConfirmed &&
        completedModules.value.includes('Determination')) {
        completedModules.value = completedModules.value.filter((name) => MODULE_ORDER.indexOf(name) < 4)
        if (MODULE_ORDER.indexOf(currentModule.value) > 4) {
          currentModule.value = 'Determination'
          currentTaskStep.value = 1
        }
      }
    }
  } catch {
    // 缓存损坏或浏览器禁用存储时，使用初始状态继续实验。
  }

  watch(
    [currentModule, completedModules, currentTaskStep, phValue, referenceAnswer, samplePreparation, mobilePhase, determination],
    () => {
      try {
        localStorage.setItem(storageKey, JSON.stringify({
          version: 1,
          currentModule: currentModule.value,
          completedModules: completedModules.value,
          currentTaskStep: currentTaskStep.value,
          phValue: phValue.value,
          referenceAnswer: referenceAnswer.value,
          samplePreparation: samplePreparation.value,
          mobilePhase: mobilePhase.value,
          determination: determination.value,
        }))
      } catch {
        // 存储不可用不影响当前页面答题。
      }
    },
    { deep: true, flush: 'sync' },
  )

  function resetSamplePreparation(message = '') {
    samplePreparation.value = createSampleRecord()
    samplePreparation.value.failureMessage = message
    currentTaskStep.value = 1
    // 重做已完成模块时撤销本模块及后续模块的解锁记录。
    completedModules.value = completedModules.value.filter((name) => MODULE_ORDER.indexOf(name) < 2)
    phValue.value = null
    phStatus.value = 'unset'
    mobilePhase.value = createMobilePhaseRecord()
    determination.value = createDeterminationRecord()
  }

  function resetMobilePhase(message = '') {
    mobilePhase.value = createMobilePhaseRecord()
    mobilePhase.value.failureMessage = message
    currentTaskStep.value = 1
    completedModules.value = completedModules.value.filter((name) => MODULE_ORDER.indexOf(name) < 3)
    phValue.value = null
    phStatus.value = 'unset'
    determination.value = createDeterminationRecord()
  }

  function resetDetermination(message = '') {
    determination.value = createDeterminationRecord()
    determination.value.failureMessage = message
    currentTaskStep.value = 1
    completedModules.value = completedModules.value.filter((name) => MODULE_ORDER.indexOf(name) < 4)
  }


  // ================================
  // 三、计算实验进度
  // ================================

  const progress = computed(() => {
    return Math.round(
      (completedModules.value.length / MODULE_ORDER.length) * 100,
    )
  })

  const isExperimentComplete = computed(() =>
    MODULE_ORDER.every((moduleName) => completedModules.value.includes(moduleName)),
  )

  const hasProgress = computed(() => {
    const sample = samplePreparation.value
    const mobile = mobilePhase.value

    return completedModules.value.length > 0 ||
      currentModule.value !== 'Preview' ||
      referenceAnswer.value !== null ||
      sample.currentTask !== 1 ||
      sample.failureMessage !== '' ||
      sample.taskOne.operationCompleted ||
      sample.taskOne.selection.selectedIds.length > 0 ||
      sample.taskOne.selection.passed ||
      sample.taskTwo.selection.selectedIds.length > 0 ||
      sample.taskTwo.selection.passed ||
      sample.taskTwo.hclVolume !== '' ||
      sample.taskTwo.methanolVolume !== '' ||
      sample.taskTwo.completed ||
      sample.taskThree.selection.selectedIds.length > 0 ||
      sample.taskThree.selection.passed ||
      sample.taskThree.operationCompleted ||
      sample.taskFour.selection.selectedIds.length > 0 ||
      sample.taskFour.selection.passed ||
      sample.taskFour.sequence.selectedIds.length > 0 ||
      sample.taskFour.completed ||
      mobile.currentStage !== 'preparation' ||
      mobile.failureMessage !== '' ||
      mobile.selection.selectedIds.length > 0 ||
      mobile.selection.passed ||
      mobile.sequence.selectedIds.length > 0 ||
      mobile.basicCompleted ||
      determination.value.instrumentSelected ||
      determination.value.filterConfirmed ||
      determination.value.parametersConfirmed ||
      determination.value.failureMessage !== '' ||
      phValue.value !== null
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

    // 正常返回或刷新时恢复该模块的任务，不清空作答。
    currentTaskStep.value = moduleName === 'SamplePreparation'
      ? samplePreparation.value.currentTask
      : moduleName === 'MobilePhase' && mobilePhase.value.currentStage === 'ph' ? 2 : 1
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

    // pH 档位为 0～14；操作步骤通过后才能提交一次实验结果。
    if (!Number.isInteger(value) || value < 0 || value > 14 ||
      !mobilePhase.value.basicCompleted || !mobilePhase.value.phSequence.passed ||
      phValue.value !== null) {
      return false
    }

    phValue.value = value

    // pH = 4.0，配制合格
    if (value === 4.0) {
      phStatus.value = 'qualified'
    } else {
      // pH 偏高或偏低，保留异常结果用于后续图谱观察。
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

    if (moduleName === 'SamplePreparation' && !samplePreparation.value.taskFour.completed) {
      return false
    }

    if (moduleName === 'Determination' && !determination.value.balancePrepared) {
      return false
    }

    // 流动相配制模块必须先完成 pH 测量
    // 注意：pH 偏高或偏低也允许继续实验。
    if (moduleName === 'MobilePhase' &&
      (!mobilePhase.value.basicCompleted || !mobilePhase.value.phSequence.passed ||
        phStatus.value === 'unset')) {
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

    referenceAnswer.value = null
    resetSamplePreparation()
    determination.value = createDeterminationRecord()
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
    referenceAnswer,
    samplePreparation,
    mobilePhase,
    determination,

    // 计算属性
    progress,
    hasProgress,
    isExperimentComplete,
    chromatogramType,

    // 实验操作方法
    isModuleUnlocked,
    setCurrentModule,
    setCurrentTaskStep,
    resetCurrentModuleStep,
    setPhValue,
    completeModule,
    resetExperiment,
    resetSamplePreparation,
    resetMobilePhase,
    resetDetermination,

  }

})
