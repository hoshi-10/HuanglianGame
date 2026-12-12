<template>
  <div class="experiment-page">
    <div class="experiment-container">
      <div class="experiment-header">
        <h1 class="experiment-title">黄连供试品制备</h1>
      </div>

      <div v-if="record.failureMessage" class="failure-result" role="alert">
        <el-alert
          title="本次操作有误，已返回任务一，请重新开始"
          :description="record.failureMessage"
          type="error"
          :closable="false"
          show-icon
        />
      </div>

      <div :key="attempt">
        <TaskOne
          v-if="record.currentTask === 1"
          :locked="false"
          @submit="clearFailureMessage"
          @next="goTaskTwo"
          @fail="handleFailure"
        />
        <TaskTwo
          v-else-if="record.currentTask === 2"
          :locked="false"
          @submit="clearFailureMessage"
          @complete="completeTaskTwo"
          @fail="handleFailure"
        />
        <TaskThree
          v-else-if="record.currentTask === 3"
          :locked="false"
          @submit="clearFailureMessage"
          @next="goTaskFour"
          @fail="handleFailure"
        />
        <TaskFour
          v-else
          :locked="false"
          @submit="clearFailureMessage"
          @finish="finishModule"
          @fail="handleFailure"
        />
      </div>


    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import { useExperimentStore } from '../stores/experiment'
import TaskOne from './sample-preparation/TaskOne.vue'
import TaskTwo from './sample-preparation/TaskTwo.vue'
import TaskThree from './sample-preparation/TaskThree.vue'
import TaskFour from './sample-preparation/TaskFour.vue'

defineOptions({ name: 'SamplePreparationPage' })

const experimentStore = useExperimentStore()
const router = useRouter()
const route = useRoute()
const record = computed(() => experimentStore.samplePreparation)
const attempt = ref(0)

watch(() => route.fullPath, () => window.scrollTo({ top: 0 }))

function goTaskTwo() {
  if (record.value.currentTask !== 1 || !record.value.taskOne.operationCompleted) return
  clearFailureMessage()
  router.push({ name: 'SamplePreparation', query: { task: '2' } })
}

function handleFailure(message: string) {
  // 判错后立即清空整个模块，刷新只能恢复重新开始后的任务一。
  experimentStore.resetSamplePreparation(message)
  attempt.value += 1
  ElMessage.error('操作有误，已返回本模块任务一，请重新开始')
  router.replace({ name: 'SamplePreparation', query: { task: '1' } })
  window.scrollTo({ top: 0 })
}

function clearFailureMessage() {
  if (record.value.failureMessage) {
    record.value.failureMessage = ''
  }
}

function completeTaskTwo() {
  if (record.value.currentTask !== 2 || !record.value.taskTwo.completed) return
  clearFailureMessage()
  router.push({ name: 'SamplePreparation', query: { task: '3' } })
}

function goTaskFour() {
  if (record.value.currentTask !== 3 || !record.value.taskThree.operationCompleted) return
  clearFailureMessage()
  router.push({ name: 'SamplePreparation', query: { task: '4' } })
}

function finishModule() {
  if (record.value.currentTask !== 4 || !record.value.taskFour.completed) return
  if (experimentStore.completeModule('SamplePreparation')) {
    router.push({ name: 'MobilePhase' })
  } else {
    ElMessage.error('模块完成失败，请重试')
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

:deep(.task-title) {
  margin-bottom: 20px;
  color: #303133;
  font-size: 24px;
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

.failure-result {
  margin-bottom: 30px;
}

:deep(.experiment-actions) {
  margin-top: 35px;
}

:deep(.experiment-primary-button) {
  min-width: 180px;
  max-width: 100%;
  width: auto;
  height: auto;
  min-height: 52px;
  padding: 14px 32px;
  font-size: 18px;
  white-space: normal;
  border-radius: 6px;
}

:deep(.experiment-primary-button > span) {
  white-space: normal;
  overflow-wrap: anywhere;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .experiment-container {
    padding: 40px 24px;
  }

  .experiment-title {
    font-size: 28px;
  }

  :deep(.experiment-text),
  :deep(.experiment-question) {
    font-size: 16px;
  }
}
</style>
