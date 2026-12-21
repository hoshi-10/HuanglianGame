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

    <section v-if="record.phSequence.submitted" class="ph-section">
      <h2 class="task-title">调节流动相 pH</h2>
      <p class="experiment-text">
        请在 0～14 的范围内选择流动相 pH，每档为 1 个 pH 单位，选择后点击确认。
      </p>
      <div class="ph-control">
        <el-slider
          v-model="record.phDraft"
          :min="0"
          :max="14"
          :step="1"
          :marks="marks"
          :disabled="submitted"
          :format-tooltip="formatPh"
          aria-label="选择流动相 pH"
          show-stops
        />
        <div class="ph-value">
          <span>当前选择：pH</span>
          <el-input-number
            v-model="phDraft"
            :min="0"
            :max="14"
            :step="1"
            :precision="1"
            :disabled="submitted"
            step-strictly
            aria-label="流动相 pH 数值"
          />
        </div>
      </div>

      <div v-if="!submitted" class="experiment-actions">
        <el-button type="primary" class="experiment-primary-button" @click="confirmPh">
          确认 pH
        </el-button>
      </div>
      <div v-else class="ph-result">
        <p class="experiment-text">已提交</p>
        <div class="experiment-actions">
          <el-button type="primary" class="experiment-primary-button" @click="emit('finish')">
            继续上机
          </el-button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElMessage } from 'element-plus'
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
const marks = { 0: '0', 2: '2', 4: '4', 6: '6', 8: '8', 10: '10', 12: '12', 14: '14' }
const submitted = computed(() => store.phValue !== null)
// 输入框被清空时不把 undefined 写入持久化记录。
const phDraft = computed({
  get: () => record.value.phDraft,
  set: (value: number | undefined) => {
    if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 14) {
      record.value.phDraft = value
    }
  },
})

function formatPh(value: number) {
  return `pH=${value.toFixed(1)}`
}

function confirmPh() {
  if (!record.value.basicCompleted || !record.value.phSequence.submitted || submitted.value) return
  emit('submit')
  if (!store.setPhValue(record.value.phDraft)) {
    ElMessage.warning('请选择 0～14 范围内的 pH 档位')
  }
}
</script>

<style scoped>
.ph-image {
  display: block;
  width: 320px;
  max-width: 100%;
  height: auto;
  margin: 24px auto 35px;
}

.ph-section { margin-top: 40px; }

.ph-control {
  max-width: 720px;
  margin-top: 30px;
  padding: 0 12px;
}

.ph-value {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  margin-top: 40px;
  color: #606266;
  font-size: 18px;
}

.ph-result { margin-top: 35px; }
</style>
