<template>
  <div class="sequence-question">
    <p class="experiment-question">
      请按正确的实验操作顺序依次选择，排列完成后点击“确认答案”。
    </p>
    <p v-if="!record.submitted" class="sequence-hint">
      点击已排列的步骤可撤销该项
    </p>

    <div class="sequence-heading">
      <h3 class="sequence-title">已排列步骤</h3>
      <el-button
        v-if="record.selectedIds.length > 0 && !record.submitted"
        size="small"
        :disabled="locked"
        @click="clearSelection"
      >
        清空排序
      </el-button>
    </div>
    <p v-if="!record.selectedIds.length" class="sequence-empty">暂未选择步骤</p>
    <div class="sequence-list sequence-selected">
      <AnswerOption
        v-for="item in selectedSteps"
        :key="item.id"
        hide-label
        :content="item.content"
        type="default"
        :disabled="locked || record.submitted"
        @select="removeStep(item.id)"
      />
    </div>

    <h3 class="sequence-title">可选步骤</h3>
    <div class="sequence-list sequence-options">
      <AnswerOption
        v-for="item in shuffledSteps"
        :key="item.id"
        hide-label
        :content="item.content"
        :type="record.selectedIds.includes(item.id) ? 'primary' : 'default'"
        :disabled="locked || record.submitted || record.selectedIds.includes(item.id)"
        @select="selectStep(item.id)"
      />
    </div>

    <p v-if="record.submitted" class="sequence-hint">已提交</p>
    <div v-if="!record.submitted" class="sequence-actions">
      <el-button type="primary" :disabled="locked" @click="confirmAnswer">
        确认答案
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElMessage } from 'element-plus'
import AnswerOption from './AnswerOption.vue'
import { isCorrectSequence, type SequenceRecord, type SequenceStep } from '../stores/answerRecords'

const props = defineProps<{ steps: SequenceStep[]; locked: boolean }>()
const record = defineModel<SequenceRecord>({ required: true })
const emit = defineEmits<{
  (event: 'submit'): void
}>()
const stepMap = computed(() => new Map(props.steps.map((step) => [step.id, step])))

function resolveSteps(ids: string[]) {
  return ids.flatMap((id) => {
    const step = stepMap.value.get(id)
    return step ? [step] : []
  })
}

const selectedSteps = computed(() => resolveSteps(record.value.selectedIds))
const shuffledSteps = computed(() => resolveSteps(record.value.optionIds))

// 仅首次进入生成排列，刷新和回看均复用保存的选项顺序。
if (!record.value.optionIds.length) {
  const ids = props.steps.map((step) => step.id)
  for (let index = ids.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    const current = ids[index]!
    ids[index] = ids[randomIndex]!
    ids[randomIndex] = current
  }
  // 随机结果若恰好为正确顺序，交换两个不同操作，确保题目确实打乱。
  if (ids.length > 1 && isCorrectSequence(ids, props.steps)) {
    const first = ids[0]!
    const different = ids.findIndex((id) =>
      stepMap.value.get(id)?.operation !== stepMap.value.get(first)?.operation,
    )
    if (different > 0) {
      ids[0] = ids[different]!
      ids[different] = first
    }
  }
  record.value = { ...record.value, optionIds: ids }
}

function selectStep(id: string) {
  if (props.locked || record.value.submitted || record.value.selectedIds.includes(id)) return
  record.value = { ...record.value, selectedIds: [...record.value.selectedIds, id] }
}

function removeStep(id: string) {
  if (props.locked || record.value.submitted) return
  record.value = {
    ...record.value,
    selectedIds: record.value.selectedIds.filter((item) => item !== id),
  }
}

function clearSelection() {
  if (props.locked || record.value.submitted) return
  record.value = { ...record.value, selectedIds: [] }
}

function confirmAnswer() {
  if (props.locked || record.value.submitted) return
  if (record.value.selectedIds.length !== props.steps.length) {
    ElMessage.warning('请排列全部步骤后再提交')
    return
  }
  record.value = {
    ...record.value, studentAnswer: [...record.value.selectedIds], submitted: true,
  }
  emit('submit')
}

</script>

<style scoped>
.sequence-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 30px;
  margin-bottom: 20px;
}

.sequence-heading .sequence-title {
  margin: 0;
}

.sequence-title {
  margin-top: 30px;
  margin-bottom: 20px;
  color: #303133;
  font-size: 20px;
}

.sequence-list {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  align-items: start;
  gap: 12px;
}

.sequence-list :deep(.answer-option) {
  min-width: 0;
  min-height: 0;
  height: auto;
  padding: 8px 10px;
  font-size: 15px;
}

.sequence-list :deep(.answer-option > span) {
  width: 100%;
  min-width: 0;
}

.sequence-list :deep(.option-content) {
  font-size: 15px;
  line-height: 1.5;
}

@media (max-width: 1000px) {
  .sequence-list {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 800px) {
  .sequence-list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .sequence-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 360px) {
  .sequence-list {
    grid-template-columns: minmax(0, 1fr);
  }
}

.sequence-empty,
.sequence-hint {
  margin-top: 16px;
  color: #606266;
  font-size: 16px;
  line-height: 1.8;
}

.sequence-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 35px;
}

.sequence-actions .el-button {
  margin-left: 0;
}
</style>
