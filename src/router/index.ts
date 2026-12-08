import { createRouter, createWebHistory } from 'vue-router'
import { defineComponent, h } from 'vue'
import Home from '../views/Home.vue'
import Preview from '../views/Preview.vue'
import ReferenceSolution from '../views/ReferenceSolution.vue'
import {
  useExperimentStore,
  MODULE_ORDER,
  type ModuleName,
} from '../stores/experiment'

// 临时占位页面
// 后续制作真实页面时，再替换成对应的 Vue 页面组件
const ModulePlaceholder = defineComponent({
  setup() {
    return () => h('div', '实验页面正在建设中...')
  },
})

// 创建路由
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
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
      component: ModulePlaceholder,
      meta: {
        title: '黄连供试品制备',
        moduleIndex: 2,
      },
    },
    {
      path: '/mobile-phase',
      name: 'MobilePhase',
      component: ModulePlaceholder,
      meta: {
        title: '流动相配制',
        moduleIndex: 3,
      },
    },
    {
      path: '/determination',
      name: 'Determination',
      component: ModulePlaceholder,
      meta: {
        title: '液相色谱测定',
        moduleIndex: 4,
      },
    },
    {
      path: '/chromatogram',
      name: 'Chromatogram',
      component: ModulePlaceholder,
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

  // 同步当前访问的实验模块
  store.setCurrentModule(targetModule as ModuleName)

  return true
})

export default router