
<template>
  <div class="home-page">
    <div class="home-content">
      <h1 class="home-title">
        黄连中小檗碱含量测定虚拟仿真实验
      </h1>

      <p class="home-description">
        某批黄连原料，按药典测定小檗碱并判断是否符合限度；若不合格，分析是样品、前处理、色谱条件还是操作问题。
      </p>

      <el-button
        v-if="!hasProgress || isExperimentComplete"
        type="primary"
        size="large"
        class="start-button"
        @click="startExperiment"
      >
        开始实验
      </el-button>

      <div v-else class="home-actions">
        <el-button
          type="primary"
          size="large"
          class="start-button"
          @click="continueExperiment"
        >
          继续实验
        </el-button>
        <el-button
          size="large"
          class="restart-button"
          @click="restartExperiment"
        >
          重新开始
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import { useExperimentStore } from '../stores/experiment'

defineOptions({ name: 'HomePage' })

const router = useRouter()
const experimentStore = useExperimentStore()
const hasProgress = computed(() => experimentStore.hasProgress)
const isExperimentComplete = computed(() => experimentStore.isExperimentComplete)

function startExperiment() {
  if (isExperimentComplete.value) {
    experimentStore.resetExperiment()
  }

  router.push({
    name: 'Preview',
  })
}

function continueExperiment() {
  const moduleName = experimentStore.currentModule

  if (moduleName === 'SamplePreparation') {
    router.push({
      name: moduleName,
      query: { task: String(experimentStore.samplePreparation.currentTask) },
    })
    return
  }

  if (moduleName === 'MobilePhase') {
    router.push({
      name: moduleName,
      query: { stage: experimentStore.mobilePhase.currentStage },
    })
    return
  }

  router.push({ name: moduleName })
}

async function restartExperiment() {
  try {
    await ElMessageBox.confirm(
      '重新开始会清除当前实验进度和作答记录，确定重新开始吗？',
      '重新开始实验',
      {
        confirmButtonText: '确定重新开始',
        cancelButtonText: '继续当前实验',
        type: 'warning',
      },
    )

    experimentStore.resetExperiment()
    await router.push({ name: 'Preview' })
  } catch {
    // 用户取消时保留现有进度。
  }
}
</script>

<style scoped>
.home-page {
  width: 100%;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f2f3f5;
}

.home-content {
  width: 100%;
  padding: 40px 24px;
  text-align: center;
}

.home-title {
  margin-bottom: 24px;
  color: #303133;
  font-size: 36px;
  font-weight: 700;
  letter-spacing: 2px;
}

.home-description {
  max-width: 900px;
  margin: 0 auto 40px;
  color: #606266;
  font-size: 18px;
  line-height: 2;
}

.start-button {
  width: 180px;
  height: 52px;
  font-size: 18px;
  border-radius: 6px;
  background-color: #2878c8;
  border-color: #2878c8;
}

.home-actions {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.home-actions .start-button,
.restart-button {
  margin-left: 0;
}

.restart-button {
  min-width: 180px;
  height: 52px;
  font-size: 18px;
  border-radius: 6px;
}

.start-button:hover {
  background-color: #1d65ad;
  border-color: #1d65ad;
}

@media (max-width: 768px) {
  .home-description {
    font-size: 16px;
  }

  .home-title {
    font-size: 26px;
    line-height: 1.6;
  }
}
</style>
