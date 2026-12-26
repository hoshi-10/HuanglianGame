<template>
  <div>
    <h2 class="task-title">pH 计操作</h2>
    <img class="ph-image" :src="phImage" alt="pH 计实物图" />

    <SequenceQuestion
      v-model="record.phSequence"
      :steps="phOperationSequence"
      :locked="record.phSequence.submitted"
      @submit="emit('submit')"
    />

    <section v-if="record.phSequence.submitted" class="calibration-section">
      <h2 class="task-title">校准缓冲溶液选择</h2>
      <p class="experiment-question">
        此实验中pH计定位校正选择（）缓冲溶液，斜率校正选择（）缓冲溶液。
      </p>
      <div v-for="field in calibrationFields" :key="field.key" class="calibration-group">
        <h3 class="calibration-title">{{ field.title }}</h3>
        <div class="calibration-options">
          <AnswerOption
            v-for="option in calibrationOptions"
            :key="option.id"
            :label="option.id"
            :content="option.content"
            :type="record.calibration[field.key] === option.id ? 'primary' : 'default'"
            :disabled="record.calibration.submitted"
            @select="record.calibration[field.key] = option.id"
          />
        </div>
      </div>
      <div v-if="!record.calibration.submitted" class="experiment-actions">
        <el-button type="primary" class="experiment-primary-button" @click="confirmCalibration">
          确认答案
        </el-button>
      </div>
      <p v-else class="experiment-text">已提交</p>
    </section>

    <div v-if="record.calibration.submitted" class="experiment-actions">
      <el-button type="primary" class="experiment-primary-button" @click="emit('finish')">
        继续上机
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElMessage } from 'element-plus'
import AnswerOption from '../../components/AnswerOption.vue'
import { calibrationOptions } from '../../data/assessment'
import SequenceQuestion from '../../components/SequenceQuestion.vue'
import { phOperationSequence } from '../../data/phOperationSequence'
import { useExperimentStore } from '../../stores/experiment'

const emit = defineEmits<{
  (event: 'submit'): void
  (event: 'finish'): void
}>()
const store = useExperimentStore()
const record = computed(() => store.mobilePhase)
const phImage = `${import.meta.env.BASE_URL}images/仪器组二/ph.jpg`
const calibrationFields = [
  { key: 'positioning', title: '定位校正' },
  { key: 'slope', title: '斜率校正' },
] as const

function confirmCalibration() {
  if (record.value.calibration.submitted) return
  if (!store.submitCalibration()) {
    ElMessage.warning('请选择定位校正和斜率校正的缓冲溶液')
    return
  }
  emit('submit')
  emit('finish')
}
</script>

<style scoped>
.calibration-section,
.calibration-group {
  margin-top: 35px;
}

.calibration-title {
  margin-bottom: 20px;
  color: #303133;
  font-size: 20px;
}

.calibration-options {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ph-image {
  display: block;
  width: 320px;
  max-width: 100%;
  height: auto;
  margin: 24px auto 35px;
}

</style>
