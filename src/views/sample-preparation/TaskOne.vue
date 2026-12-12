<template>
  <div>
    <h2 class="task-title">任务一</h2>
    <p class="experiment-text">
      取本品粉末（过二号筛）约 0.2 g，精密称定，置具塞锥形瓶中。
    </p>
    <p class="experiment-question">请选择本任务需要的全部仪器和试剂（多选）。</p>

    <MaterialSelection
      v-model="record.selection"
      :required-instruments="['wfzytp', 'zxp', 'ehs']"
      :required-reagents="['hlfm']"
      :locked="locked"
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
        确认：精密称定约 0.2 g 黄连粉末过二号筛
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MaterialSelection from '../../components/MaterialSelection.vue'
import { useExperimentStore } from '../../stores/experiment'

const store = useExperimentStore()
const record = computed(() => store.samplePreparation.taskOne)

const props = defineProps<{ locked: boolean }>()
const emit = defineEmits<{
  (event: 'next'): void
  (event: 'submit'): void
  (event: 'fail', message: string): void
}>()

function confirmOperation() {
  if (props.locked || !record.value.selection.passed) return
  record.value.operationCompleted = true
  emit('next')
}
</script>
