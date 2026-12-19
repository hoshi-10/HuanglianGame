<template>
  <div class="experiment-page">
    <div class="experiment-container">
      <div class="experiment-header">
        <h1 class="experiment-title">上机检测与图谱辨析</h1>
      </div>

      <p class="experiment-text">
        系统根据前面选择的流动相 pH 展示对应的色谱图。当前实验选择：
        <strong>pH {{ phValueLabel }}</strong>
      </p>

      <section class="chromatogram-card">
        <h2 class="section-title">{{ chartTitle }}</h2>
        <figure class="chromatogram-figure">
          <img
            class="chromatogram-image"
            :src="chartImage"
            :alt="chartAlt"
          />
        </figure>

        <el-alert
          v-if="isQualified"
          title="pH 适配离子对体系，生物碱保留稳定，分离度符合药典要求。"
          type="success"
          :closable="false"
          show-icon
        />
        <el-alert
          v-else
          title="pH 偏离法定范围，离子对结合失效，检测结果异常。"
          description="图谱表现为峰拖尾、峰重叠或基线紊乱，无法用于可靠定量。"
          type="error"
          :closable="false"
          show-icon
        />
      </section>

      <el-alert
        class="simulation-note"
        title="教学情景说明"
        description="本仿真为基于离子对色谱机理与同类文献规律的教学情景演示，不是实测结果；实际样品中保留、选择性会随色谱柱批次、SDS 浓度、柱温发生偏移，正式检验必须按药典实测。"
        type="info"
        :closable="false"
        show-icon
      />

      <div v-if="!isCompleted" class="experiment-actions">
        <el-button
          type="primary"
          class="experiment-primary-button"
          @click="finishExperiment"
        >
          实验通关完成
        </el-button>
      </div>

      <el-alert
        v-else
        class="completion-result"
        title="实验通关完成"
        description="请观察色谱图，并根据实验过程和结果撰写实验报告。"
        type="success"
        :closable="false"
        show-icon
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useExperimentStore } from '../stores/experiment'

defineOptions({ name: 'ChromatogramPage' })

const store = useExperimentStore()
const phValueLabel = computed(() =>
  store.phValue === null ? '未记录' : store.phValue.toFixed(1),
)
const isQualified = computed(() => store.phStatus === 'qualified')
const isCompleted = computed(() =>
  store.completedModules.includes('Chromatogram'),
)

const chartImage = computed(() => {
  const base = `${import.meta.env.BASE_URL}images/色谱图/`
  if (store.phValue === 4) return `${base}chromatogram-ph4.0.png`
  return store.phValue !== null && store.phValue < 4
    ? `${base}chromatogram-ph3.0.png`
    : `${base}chromatogram-ph5.0.png`
})

const chartTitle = computed(() =>
  isQualified.value ? '标准合格色谱图' : '异常不合格色谱图',
)

const chartAlt = computed(() =>
  isQualified.value
    ? 'pH 4.0 标准合格色谱图'
    : `pH ${store.phValue?.toFixed(1) ?? '未知'} 异常色谱图`,
)

function finishExperiment() {
  if (store.phValue === null || store.phStatus === 'unset') {
    ElMessage.error('未找到已确认的 pH 结果，请返回流动相配制完成操作')
    return
  }

  if (!store.completeModule('Chromatogram')) {
    ElMessage.error('实验未完成，请检查前序模块进度')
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
.experiment-actions,
.completion-result {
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
