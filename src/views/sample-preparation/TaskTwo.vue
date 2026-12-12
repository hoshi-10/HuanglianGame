<template>
  <div>
    <h2 class="task-title">任务二</h2>
    <p class="experiment-text">
      精密加入甲醇-盐酸（100∶1）的混合溶液 50 mL，密塞，称定重量。
    </p>
    <p class="experiment-question">请选择本任务需要的全部仪器和试剂（多选）。</p>

    <MaterialSelection
      v-model="record.selection"
      :required-instruments="['qfzytp', 'yyg']"
      :required-reagents="['jc', 'hcl']"
      :locked="locked || record.completed"
      @submit="emit('submit')"
      @fail="emit('fail', $event)"
    />

    <div v-if="record.selection.passed" class="volume-question">
      <p class="experiment-question">
        分别量取盐酸和甲醇于放置有称好并过筛的黄连粉末的锥形瓶中。
      </p>
      <el-form label-position="top" class="volume-form" @submit.prevent="confirmVolumes">
        <el-form-item label="盐酸（mL）">
          <el-input
            v-model="record.hclVolume"
            inputmode="decimal"
            placeholder="请输入盐酸体积"
            :disabled="locked || record.completed"
          />
        </el-form-item>
        <el-form-item label="甲醇（mL）">
          <el-input
            v-model="record.methanolVolume"
            inputmode="decimal"
            placeholder="请输入甲醇体积"
            :disabled="locked || record.completed"
          />
        </el-form-item>
      </el-form>

      <div class="experiment-actions">
        <el-button
          type="primary"
          class="experiment-primary-button"
          :disabled="locked"
          @click="confirmVolumes"
        >
          确认答案
        </el-button>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MaterialSelection from '../../components/MaterialSelection.vue'
import { useExperimentStore } from '../../stores/experiment'

const store = useExperimentStore()
const record = computed(() => store.samplePreparation.taskTwo)

const props = defineProps<{ locked: boolean }>()
const emit = defineEmits<{
  (event: 'complete'): void
  (event: 'submit'): void
  (event: 'fail', message: string): void
}>()

function confirmVolumes() {
  if (props.locked || !record.value.selection.passed) return

  emit('submit')

  if (!record.value.hclVolume.trim() || !record.value.methanolVolume.trim()) {
    emit('fail', '体积未填写完整，已返回本模块任务一，请重新开始。')
    return
  }

  const hcl = Number(record.value.hclVolume.trim())
  const methanol = Number(record.value.methanolVolume.trim())

  if (!Number.isFinite(hcl) || !Number.isFinite(methanol) || hcl !== 0.5 || methanol !== 49.5) {
    emit('fail', '体积填写错误，请返回本模块第一步重新开始。')
    return
  }

  record.value.completed = true
  emit('complete')
}
</script>

<style scoped>
.volume-question {
  margin-top: 35px;
}

.volume-form {
  max-width: 480px;
  margin-top: 24px;
}
</style>
