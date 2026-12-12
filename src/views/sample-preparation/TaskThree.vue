<template>
  <div>
    <h2 class="task-title">任务三</h2>
    <p class="experiment-text">
      超声处理（功率 250 W，频率 40 kHz）30 分钟，放冷，
      再称定重量，用甲醇补足减失的重量。
    </p>
    <p class="experiment-question">请选择本任务需要的全部仪器和试剂（多选）。</p>

    <MaterialSelection
      v-model="record.selection"
      :required-instruments="['qfzytp', 'csy', 'dg']"
      :required-reagents="['jc']"
      :locked="locked || record.operationCompleted"
      @submit="emit('submit')"
      @fail="emit('fail', $event)"
    />

    <div v-if="record.selection.passed" class="experiment-actions">
      <el-button
        type="primary"
        class="experiment-primary-button"
        :disabled="locked"
        @click="confirmOperation"
      >
        确认：超声提取 30 min、放冷补重
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MaterialSelection from '../../components/MaterialSelection.vue'
import { useExperimentStore } from '../../stores/experiment'

const props = defineProps<{ locked: boolean }>()
const emit = defineEmits<{
  (event: 'submit'): void
  (event: 'next'): void
  (event: 'fail', message: string): void
}>()
const store = useExperimentStore()
const record = computed(() => store.samplePreparation.taskThree)

function confirmOperation() {
  if (props.locked || !record.value.selection.passed) return
  emit('submit')
  record.value.operationCompleted = true
  emit('next')
}
</script>
