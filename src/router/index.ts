import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Preview from '../views/Preview.vue'
import ReferenceSolution from '../views/ReferenceSolution.vue'
import SamplePreparation from '../views/SamplePreparation.vue'
import MobilePhase from '../views/MobilePhase.vue'
import Determination from '../views/Determination.vue'
import Chromatogram from '../views/Chromatogram.vue'
import ExperimentResult from '../views/ExperimentResult.vue'
import {
  useExperimentStore,
  MODULE_ORDER,
  type ModuleName,
} from '../stores/experiment'

// 创建路由
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: '/experiment-result',
      name: 'ExperimentResult',
      component: ExperimentResult,
      meta: { title: '实验结果' },
    },
    {
      path: '/',
      name: 'Home',
      component: Home,
      meta: {
        title: '实验首页',
      },
    },
    {
      path: '/preview',
      name: 'Preview',
      component: Preview,
      meta: {
        title: '实验预习',
        moduleIndex: 0,
      },
    },
    {
  path: '/reference-solution',
  name: 'ReferenceSolution',
  component: ReferenceSolution,
  meta: { title: '小檗碱对照品溶液制备', moduleIndex: 1 }
},
  
    {
      path: '/sample-preparation',
      name: 'SamplePreparation',
      component: SamplePreparation,
      meta: {
        title: '黄连供试品制备',
        moduleIndex: 2,
      },
    },
    {
      path: '/mobile-phase',
      name: 'MobilePhase',
      component: MobilePhase,
      meta: {
        title: '流动相配制',
        moduleIndex: 3,
      },
    },
    {
      path: '/determination',
      name: 'Determination',
      component: Determination,
      meta: {
        title: '液相色谱测定',
        moduleIndex: 4,
      },
    },
    {
      path: '/chromatogram',
      name: 'Chromatogram',
      component: Chromatogram,
      meta: {
        title: '上机检测与图谱辨析',
        moduleIndex: 5,
      },
    },
  ],
})

// 路由权限控制
router.beforeEach((to) => {
  // 首页始终允许访问
  if (to.name === 'Home') {
    return true
  }

  const store = useExperimentStore()

  // 全部实验完成后才公开成绩和答案，不改变当前实验模块记录。
  if (to.name === 'ExperimentResult') {
    return store.isExperimentComplete && store.questionResults.every(item => item.submitted)
      ? true : { name: store.currentModule }
  }

  // 获取目标模块名称
  const targetModule = String(to.name)

  // 判断是否属于六大实验模块
  const targetIndex = MODULE_ORDER.indexOf(
    targetModule as ModuleName,
  )

  // 不属于实验模块，允许访问
  if (targetIndex === -1) {
    return true
  }

  // 未解锁时，返回当前已经解锁的模块
  if (!store.isModuleUnlocked(targetModule)) {
    return {
      name: store.currentModule,
    }
  }

  // 任务使用独立的 URL 历史记录，允许回看，但不能跳过前置任务。
  if (to.name === 'SamplePreparation') {
    const record = store.samplePreparation
    if (to.query.task === undefined) {
      return {
        name: 'SamplePreparation',
        query: { ...to.query, task: String(record.currentTask) },
        replace: true,
      }
    }

    const rawTask = to.query.task
    const task = typeof rawTask === 'string' && ['1', '2', '3', '4'].includes(rawTask)
      ? Number(rawTask) : 0
    const allowed = task === 1 ||
      (task === 2 && record.taskOne.operationCompleted) ||
      (task === 3 && record.taskOne.operationCompleted && record.taskTwo.completed) ||
      (task === 4 && record.taskOne.operationCompleted && record.taskTwo.completed &&
        record.taskThree.operationCompleted)

    if (!allowed) {
      return {
        name: 'SamplePreparation',
        query: { task: '1' },
        replace: true,
      }
    }

    record.currentTask = task as 1 | 2 | 3 | 4
  }

  if (to.name === 'MobilePhase') {
    const record = store.mobilePhase
    if (to.query.stage === undefined) {
      return {
        name: 'MobilePhase',
        query: { ...to.query, stage: record.currentStage },
        replace: true,
      }
    }
    const stage = to.query.stage
    if ((stage !== 'preparation' && stage !== 'ph') ||
      (stage === 'ph' && !record.basicCompleted)) {
      return {
        name: 'MobilePhase',
        query: { stage: 'preparation' },
        replace: true,
      }
    }
    record.currentStage = stage
  }

  // 同步当前访问的实验模块
  store.setCurrentModule(targetModule as ModuleName)

  return true
})

export default router
