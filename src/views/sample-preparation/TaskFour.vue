<template>
  <div>
    <h2 class="task-title">任务四</h2>
    <p class="experiment-text">
      摇匀，滤过，精密量取续滤液 2 mL，置 10 mL 量瓶中，
      加甲醇至刻度，摇匀，滤过，取续滤液，即得。
    </p>
    <p class="experiment-question">请选择本任务需要的全部仪器和试剂（多选）。</p>

    <MaterialSelection
      v-model="record.selection"
      :required-instruments="['lz', 'ld', 'rlp', 'yyg', 'lm-045-yj']"
      :required-reagents="['jc']"
      :locked="locked || record.completed"
      @submit="emit('submit')"
      @fail="emit('fail', $event)"
    />

    <div v-if="record.selection.passed" class="procedure-section">
      <SequenceQuestion
        v-model="record.sequence"
        :steps="sampleSequence"
        :locked="locked || record.completed"
        @submit="emit('submit')"
        @pass="record.completed = true"
        @fail="emit('fail', $event)"
      />

      <el-alert
        v-if="record.completed"
        class="procedure-result"
        title="黄连供试品制备完成"
        description="已完成全部制备步骤，可以进入流动相配制。"
        type="success"
        :closable="false"
        show-icon
      />
      <div v-if="record.completed" class="experiment-actions">
        <el-button
          type="primary"
          class="experiment-primary-button"
          :disabled="locked"
          @click="emit('finish')"
        >
          完成本模块，进入流动相配制
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import SequenceQuestion from '../../components/SequenceQuestion.vue'
import { sampleSequence } from '../../data/sampleSequence'
import MaterialSelection from '../../components/MaterialSelection.vue'
import { useExperimentStore } from '../../stores/experiment'

defineProps<{ locked: boolean }>()
const emit = defineEmits<{
  (event: 'submit'): void
  (event: 'finish'): void
  (event: 'fail', message: string): void
}>()
const store = useExperimentStore()
const record = computed(() => store.samplePreparation.taskFour)
</script>

<style scoped>
.procedure-section {
  margin-top: 35px;
}

.procedure-result {
  margin-top: 35px;
}
</style>
