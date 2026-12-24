<template>
  <div class="experiment-page">
    <div class="experiment-container">
      <div class="experiment-header">
        <h1 class="experiment-title">上机检测与图谱辨析</h1>
      </div>

      <p class="experiment-text">
        本检测采用药典规定流动相 pH=4 作为标准条件。在实际检验工作中，受缓冲液配制、pH 计操作误差等因素影响，流动相 pH 可能发生偏移。请依次选择 pH=3、pH=4、pH=5，观察对比色谱图谱变化。
      </p>

      <section class="chromatogram-card">
        <div class="ph-options" role="group" aria-label="切换 pH 色谱图">
          <el-button
            v-for="ph in phOptions"
            :key="ph"
            :type="activePh === ph ? 'primary' : 'default'"
            :aria-pressed="activePh === ph"
            @click="activePh = ph"
          >
            pH {{ ph.toFixed(1) }}{{ store.observations[String(ph)]?.submitted ? '（已观察）' : '' }}
          </el-button>
        </div>
        <h2 class="section-title">pH {{ activePh.toFixed(1) }} 色谱图</h2>
        <figure class="chromatogram-figure">
          <img
            :key="activePh"
            ref="chartElement"
            class="chromatogram-image"
            :src="chartImage"
            :alt="chartAlt"
            @load="observeCurrentChart"
            @error="stopObserving"
          />
        </figure>
      </section>

      <el-alert
        class="simulation-note"
        title="教学情景说明"
        description="本仿真为基于离子对色谱机理与同类文献规律的教学情景演示，不是实测结果；实际样品中保留、选择性会随色谱柱批次、SDS 浓度、柱温发生偏移，正式检验必须按药典实测。提示：图中 pH 梯度下色谱分离差异为教学示意，用于强化“pH 是色谱条件优化关键参数”的认知，不能直接作为实测数据解读。"
        type="info"
        :closable="false"
        show-icon
      />

      <p class="experiment-text">已观察 {{ observedCount }}/3 张{{ observationsCompleted ? '' : '，请浏览全部三张色谱图后查看结果。' }}</p>
      <div class="experiment-actions">
        <el-button
          type="primary"
          class="experiment-primary-button"
          :disabled="!observationsCompleted"
          @click="finishExperiment"
        >
          完成实验，查看结果
        </el-button>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useExperimentStore } from '../stores/experiment'

defineOptions({ name: 'ChromatogramPage' })

const store = useExperimentStore()
const router = useRouter()
const phOptions = [3, 4, 5] as const
const activePh = ref<3 | 4 | 5>(3)
const chartElement = ref<HTMLImageElement | null>(null)
let chartObserver: IntersectionObserver | null = null
const observedCount = computed(() => phOptions.filter(ph => store.observations[String(ph)]?.submitted).length)
const observationsCompleted = computed(() => observedCount.value === phOptions.length)

const chartImage = computed(() => {
  const base = `${import.meta.env.BASE_URL}images/色谱图/`
  return `${base}chromatogram-ph${activePh.value.toFixed(1)}.png`
})

const chartAlt = computed(() => `pH ${activePh.value.toFixed(1)} 色谱图`)

function stopObserving() {
  chartObserver?.disconnect()
  chartObserver = null
}

// 图片成功加载且至少一半进入可见区域后，自动记录本张图的观察状态。
function observeCurrentChart() {
  stopObserving()
  const image = chartElement.value
  const ph = activePh.value
  if (!image?.complete || image.naturalWidth === 0 ||
    document.visibilityState !== 'visible' || store.observations[String(ph)]?.submitted) return

  chartObserver = new IntersectionObserver(entries => {
    if (chartElement.value !== image || activePh.value !== ph ||
      document.visibilityState !== 'visible') return
    if (entries.some(entry => entry.target === image && entry.isIntersecting && entry.intersectionRatio >= 0.5)) {
      if (store.confirmObservation(ph)) stopObserving()
    }
  }, { threshold: 0.5 })
  chartObserver.observe(image)
}

watch([activePh, chartElement], observeCurrentChart, { flush: 'post' })
onMounted(() => {
  document.addEventListener('visibilitychange', observeCurrentChart)
  observeCurrentChart()
})
onBeforeUnmount(() => {
  stopObserving()
  document.removeEventListener('visibilitychange', observeCurrentChart)
})

function finishExperiment() {
  if (!observationsCompleted.value) {
    ElMessage.info('请先浏览全部三张色谱图')
    return
  }

  if (store.completeModule('Chromatogram')) {
    router.push({ name: 'ExperimentResult' })
  } else {
    ElMessage.info('请先完成前面的实验操作和题目提交')
  }
}
</script>

<style scoped>
.experiment-page {
  width: 100%;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  background-color: #f2f3f5;
}

.experiment-container {
  width: 100%;
  max-width: 1200px;
  padding: 60px 40px;
}

.experiment-header {
  margin-bottom: 40px;
}

.experiment-title {
  margin-bottom: 24px;
  color: #303133;
  font-size: 36px;
  font-weight: 700;
  letter-spacing: 2px;
}

.experiment-text {
  color: #606266;
  font-size: 18px;
  line-height: 2;
}

.chromatogram-card {
  margin-top: 30px;
  padding: 28px;
  background-color: #ffffff;
  border-radius: 8px;
}

.section-title {
  margin-bottom: 24px;
  color: #303133;
  font-size: 24px;
}

.ph-options {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 24px;
}

.ph-options .el-button {
  margin-left: 0;
  height: auto;
  min-height: 44px;
  padding: 12px 20px;
  white-space: normal;
}

.chromatogram-figure {
  margin: 0 0 24px;
  text-align: center;
}

.chromatogram-image {
  display: block;
  width: min(100%, 766px);
  height: auto;
  margin: 0 auto;
  background-color: #ffffff;
}

.simulation-note,
.experiment-actions {
  margin-top: 30px;
}

.experiment-primary-button {
  min-width: 180px;
  max-width: 100%;
  height: auto;
  min-height: 52px;
  padding: 14px 24px;
  font-size: 18px;
  white-space: normal;
}

@media (max-width: 768px) {
  .experiment-container {
    padding: 40px 24px;
  }

  .experiment-title {
    font-size: 28px;
  }

  .experiment-text {
    font-size: 16px;
  }

  .chromatogram-card {
    padding: 18px;
  }
}
</style>
