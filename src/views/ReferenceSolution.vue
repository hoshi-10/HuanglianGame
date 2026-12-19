<template>
  <div class="experiment-page">
    <div class="experiment-container">

      <!-- 页面标题 -->
      <div class="experiment-header">
        <h1 class="experiment-title">
          小檗碱对照品溶液制备
        </h1>
      </div>

      <!-- 实验背景 -->
      <div class="experiment-content">
        <p class="experiment-text">
          背景：配制 10 mL、90.5 μg/mL 盐酸小檗碱对照品溶液。
        </p>

        <p class="experiment-question">
          请选出兼顾药典“精密称定”要求、称量误差小、对照品消耗合理的最优方案：
        </p>
      </div>

      <!-- 选择题 -->
<div class="answer-list">

  <AnswerOption
    label="A"
    content="直接称量 0.905 mg 对照品，选用十万分之一（分度值 0.01 mg）天平，定容至 10 mL"
    :type="getOptionType('A')"
    :disabled="answered"
    @select="selectAnswer('A')"
  />

  <AnswerOption
    label="B"
    content="称取约 9.05 mg 对照品，选用十万分之一（分度值 0.01 mg）天平，定容至 10 mL 得到储备液，再逐级稀释得到目标浓度"
    :type="getOptionType('B')"
    :disabled="answered"
    @select="selectAnswer('B')"
  />

  <AnswerOption
    label="C"
    content="直接称量 0.905 mg 对照品，选用万分之一（分度值 0.1 mg）天平，定容至 10 mL"
    :type="getOptionType('C')"
    :disabled="answered"
    @select="selectAnswer('C')"
  />

</div>
      <!-- 答题结果 -->
      <div v-if="answered" class="answer-result">

        <el-alert
          v-if="isCorrect"
          title="回答正确！"
          description="恭喜你，成功选择了最优方案！"
          type="success"
          :closable="false"
          show-icon
        />

        <el-alert
          v-else
          title="这次没关系！"
          description="请重新开始本模块，再次选择正确的配制方案。"
          type="error"
          :closable="false"
          show-icon
        />

        <!-- 选项解析 -->
        <el-card class="explanation-card" shadow="never">
          <template #header>
            <span class="explanation-title">选项解析</span>
          </template>

          <div class="explanation-item">
            药典凡例中明确指出，精密称定应精确至所取重量的千分之一。这意味着，如果需要称取5mg的对照品，精确度需要达到0.001mg，即百万分之一的准确度。然而，一般的实验室配备的是十万分之一的微量天平，因此，为了确保称量的准确性，称取量应至少为10mg，最好不少于8mg。
          </div>
        </el-card>

        <!-- 正确答案：进入下一页 -->
        <div v-if="isCorrect" class="experiment-actions">
          <el-button
            type="primary"
            class="experiment-primary-button"
            @click="goNext"
          >
            进入下一页
          </el-button>
        </div>

        <!-- 错误答案：重新开始当前模块 -->
        <div v-else class="experiment-actions">
          <el-button
            type="primary"
            class="experiment-primary-button"
            @click="restartModule"
          >
            重新开始本模块
          </el-button>
        </div>

      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import AnswerOption from '../components/AnswerOption.vue'
import { useExperimentStore } from '../stores/experiment'

defineOptions({
  name: 'ReferenceSolutionPage',
})

type AnswerOption = 'A' | 'B' | 'C'

const router = useRouter()
const experimentStore = useExperimentStore()

// 当前选择的答案
const { referenceAnswer: selectedAnswer } = storeToRefs(experimentStore)

// 是否已经答题
const answered = computed(() => selectedAnswer.value !== null)

// 是否回答正确
const isCorrect = computed(() => selectedAnswer.value === 'B')

// 选择答案
function selectAnswer(option: AnswerOption) {
  if (answered.value) {
    return
  }

  selectedAnswer.value = option
}

// 根据答题结果设置选项颜色
function getOptionType(option: AnswerOption) {
  if (!answered.value) {
    return 'default'
  }

  if (option === 'B') {
    return 'success'
  }

  if (option === selectedAnswer.value) {
    return 'danger'
  }

  return 'default'
}

// 回答正确，进入下一页
function goNext() {
  const success = experimentStore.completeModule('ReferenceSolution')

  if (success) {
    router.push({
      name: 'SamplePreparation',
    })
  } else {
    ElMessage.error('进入下一关失败，请重试')
  }
}

// 重试时清空当前模块的答案，正常返回与刷新不清空。
function restartModule() {
  selectedAnswer.value = null
  window.scrollTo({ top: 0 })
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

.experiment-text,
.experiment-question {
  color: #606266;
  font-size: 18px;
  line-height: 2;
}

.experiment-question {
  margin-top: 20px;
}

.answer-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-top: 35px;
}

.answer-result {
  margin-top: 35px;
}

.explanation-card {
  margin-top: 24px;
  border-radius: 6px;
}

.explanation-title {
  font-size: 20px;
  font-weight: 700;
  color: #303133;
}

.explanation-item {
  color: #606266;
  font-size: 16px;
  line-height: 2;
}

.experiment-actions {
  margin-top: 35px;
}

.experiment-primary-button {
  min-width: 180px;
  width: auto;
  height: 52px;
  padding: 0 32px;
  font-size: 18px;
  white-space: nowrap;
  border-radius: 6px;
  background-color: #2878c8;
  border-color: #2878c8;
}

.experiment-primary-button:hover {
  background-color: #1d65ad;
  border-color: #1d65ad;
}

@media (max-width: 768px) {
  .experiment-container {
    padding: 40px 24px;
  }

  .experiment-title {
    font-size: 28px;
  }

  .experiment-text,
  .experiment-question {
    font-size: 16px;
  }
}
</style>
