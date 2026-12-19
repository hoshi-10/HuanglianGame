<template>
  <div class="experiment-page">
    <div class="experiment-container">
      <div class="experiment-header">
        <h1 class="experiment-title">液相色谱测定</h1>
      </div>

      <el-alert
        v-if="record.failureMessage"
        class="failure-result"
        title="本次操作有误，已返回本模块第一步，请重新开始"
        :description="record.failureMessage"
        type="error"
        :closable="false"
        show-icon
      />

      <section>
        <h2 class="task-title">选择仪器</h2>
        <p class="experiment-question">请选择本任务需要的仪器。</p>

        <div class="material-grid">
          <ImageAnswerOption
            v-for="(item, index) in instrumentsTwo"
            :key="item.id"
            :label="String(index + 1)"
            :content="item.name"
            :image="item.image ?? ''"
            :selected="record.instrumentSelected && item.id === 'hplc'"
            :type="record.instrumentSelected && item.id === 'hplc' ? 'success' : 'default'"
            :disabled="record.instrumentSelected"
            @select="selectInstrument(item.id)"
          />
        </div>
      </section>

      <section v-if="record.instrumentSelected" class="task-section">
        <h2 class="task-title">选择滤头</h2>
        <p class="experiment-question">请选择供流动相过滤使用的滤头类型。</p>

        <div class="filter-options">
          <AnswerOption
            label="A"
            content="有机系 0.45 μm 滤头过滤"
            :type="record.filterConfirmed ? 'success' : 'default'"
            :disabled="record.filterConfirmed"
            @select="selectFilter('organic')"
          />
          <AnswerOption
            label="B"
            content="水系 0.45 μm 滤头过滤"
            :disabled="record.filterConfirmed"
            @select="selectFilter('aqueous')"
          />
        </div>
      </section>

      <section v-if="record.filterConfirmed" class="task-section">
        <h2 class="task-title">确认色谱参数</h2>

        <el-card class="parameter-card" shadow="never">
          <p>检测波长：345 nm</p>
          <p>流速：1.0 mL/min</p>
          <p>色谱柱：C18 色谱柱</p>
        </el-card>

        <div v-if="!record.parametersConfirmed" class="experiment-actions">
          <el-button
            type="primary"
            class="experiment-primary-button"
            @click="confirmParameters"
          >
            确认色谱参数
          </el-button>
        </div>
      </section>

      <div v-if="record.parametersConfirmed" class="experiment-actions">
        <el-button
          type="primary"
          class="experiment-primary-button"
          :disabled="record.balancePrepared"
          @click="balanceSystem"
        >
          {{ record.balancePrepared ? '系统已平衡，准备进样' : '平衡系统、准备进样' }}
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import AnswerOption from '../components/AnswerOption.vue'
import ImageAnswerOption from '../components/ImageAnswerOption.vue'
import { instrumentsTwo } from '../data/mobilePhaseMaterials'
import { useExperimentStore } from '../stores/experiment'

defineOptions({ name: 'DeterminationPage' })

const router = useRouter()
const store = useExperimentStore()
const record = computed(() => store.determination)

function selectInstrument(id: string) {
  if (record.value.instrumentSelected) return

  if (id !== 'hplc') {
    handleFailure('仪器选择错误，请选择液相色谱仪。')
    return
  }

  record.value.instrumentSelected = true
}

function selectFilter(type: 'organic' | 'aqueous') {
  if (record.value.filterConfirmed) return

  if (type !== 'organic') {
    handleFailure('滤头类型选择错误，应使用有机系 0.45 μm 滤头。')
    return
  }

  record.value.filterConfirmed = true
}

function handleFailure(message: string) {
  store.resetDetermination(message)
  ElMessage.error('操作有误，已返回本模块第一步，请重新开始')
  window.scrollTo({ top: 0 })
}

function confirmParameters() {
  if (!record.value.filterConfirmed || record.value.parametersConfirmed) return
  record.value.parametersConfirmed = true
}

function balanceSystem() {
  if (!record.value.parametersConfirmed || record.value.balancePrepared) return

  record.value.balancePrepared = true
  if (store.completeModule('Determination')) {
    router.push({ name: 'Chromatogram' })
  } else {
    record.value.balancePrepared = false
    ElMessage.error('请先完成仪器选择、滤头选择和参数确认')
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

.failure-result,
.task-section {
  margin-bottom: 35px;
}

.task-section {
  margin-top: 50px;
}

.task-title {
  margin-bottom: 20px;
  color: #303133;
  font-size: 24px;
}

.experiment-question {
  margin-top: 20px;
  color: #606266;
  font-size: 18px;
  line-height: 2;
}

.material-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
  margin-top: 24px;
}

.filter-options {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 24px;
}

.parameter-card {
  max-width: 600px;
  color: #606266;
  font-size: 18px;
  line-height: 1.8;
}

.parameter-card p + p {
  margin-top: 8px;
}

.experiment-actions {
  margin-top: 35px;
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

@media (max-width: 1000px) {
  .material-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}

@media (max-width: 800px) {
  .material-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@media (max-width: 768px) {
  .experiment-container { padding: 40px 24px; }
  .experiment-title { font-size: 28px; }
  .experiment-question { font-size: 16px; }
}

@media (max-width: 600px) {
  .material-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
