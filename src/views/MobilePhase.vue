<template>
  <div class="experiment-page">
    <div class="experiment-container">
      <div class="experiment-header">
        <h1 class="experiment-title">流动相配制</h1>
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

      <template v-if="record.currentStage === 'preparation'">
      <p class="experiment-text">
        以乙腈-0.05 mol/L 磷酸二氢钾溶液（50∶50）为流动相，
        每 100 mL 中加入十二烷基硫酸钠 0.4 g，
        再以磷酸调节 pH 值为 4.0。
      </p>
      <p class="experiment-question">请选择本任务需要的全部仪器和试剂（多选）。</p>

      <MaterialSelection
        :key="attempt"
        v-model="record.selection"
        :groups="mobilePhaseGroups"
        :required-instruments="['ph']"
        :required-reagents="['yj', 'water', 'kh2po4', 'sds', 'h3po4-10']"
        :locked="false"
        @submit="clearFailureMessage"
        @fail="handleFailure"
      />

      <div v-if="record.selection.passed" class="preparation-section">
        <h2 class="task-title">基础配制</h2>
        <SequenceQuestion
          v-model="record.sequence"
          :steps="mobilePhaseSequence"
          :locked="record.basicCompleted"
          @submit="clearFailureMessage"
          @pass="record.basicCompleted = true"
          @fail="handleFailure"
        />
        <el-alert
          v-if="record.basicCompleted"
          class="preparation-result"
          title="基础配制步骤已确认"
          description="已完成本页操作。"
          type="success"
          :closable="false"
          show-icon
        />
        <div v-if="record.basicCompleted" class="experiment-actions">
          <el-button type="primary" class="experiment-primary-button" @click="goPhOperation">
            进入 pH 计操作
          </el-button>
        </div>
      </div>
      </template>
      <PhOperation
        v-else
        :key="attempt"
        @submit="clearFailureMessage"
        @fail="handleFailure"
        @finish="finishModule"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import SequenceQuestion from '../components/SequenceQuestion.vue'
import { mobilePhaseSequence } from '../data/mobilePhaseSequence'
import MaterialSelection from '../components/MaterialSelection.vue'
import { mobilePhaseGroups } from '../data/mobilePhaseMaterials'
import { useExperimentStore } from '../stores/experiment'
import PhOperation from './mobile-phase/PhOperation.vue'

defineOptions({ name: 'MobilePhasePage' })

const store = useExperimentStore()
const router = useRouter()
const route = useRoute()
const record = computed(() => store.mobilePhase)
const attempt = ref(0)
watch(() => route.fullPath, () => window.scrollTo({ top: 0 }))

function clearFailureMessage() {
  record.value.failureMessage = ''
}

function handleFailure(message: string) {
  store.resetMobilePhase(message)
  attempt.value += 1
  ElMessage.error('操作有误，已返回本模块第一步，请重新开始')
  router.replace({ name: 'MobilePhase', query: { stage: 'preparation' } })
  window.scrollTo({ top: 0 })
}

function goPhOperation() {
  if (!record.value.basicCompleted) return
  clearFailureMessage()
  router.push({ name: 'MobilePhase', query: { stage: 'ph' } })
}

function finishModule() {
  if (store.completeModule('MobilePhase')) {
    router.push({ name: 'Determination' })
  } else {
    ElMessage.error('请先完成基础配制、pH 计操作和 pH 确认')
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

.failure-result {
  margin-bottom: 30px;
}

:deep(.experiment-text),
:deep(.experiment-question) {
  color: #606266;
  font-size: 18px;
  line-height: 2;
}

:deep(.experiment-question) {
  margin-top: 20px;
}

.preparation-section,
.preparation-result {
  margin-top: 35px;
}

:deep(.task-title) {
  margin-bottom: 20px;
  color: #303133;
  font-size: 24px;
}

:deep(.experiment-actions) { margin-top: 35px; }

:deep(.experiment-primary-button) {
  min-width: 180px;
  max-width: 100%;
  height: auto;
  min-height: 52px;
  padding: 14px 24px;
  font-size: 18px;
  white-space: normal;
}

:deep(.experiment-primary-button > span) {
  white-space: normal;
  overflow-wrap: anywhere;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .experiment-container { padding: 40px 24px; }
  .experiment-title { font-size: 28px; }
  :deep(.experiment-text),
  :deep(.experiment-question) { font-size: 16px; }
}

</style>
