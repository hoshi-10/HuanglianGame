<template>
  <div>
    <h2 class="task-title">任务二</h2>
    <p class="experiment-text">
      精密加入甲醇-盐酸（100∶1）的混合溶液 50 mL，密塞，称定重量。
    </p>
    <p class="experiment-question">请选择本任务需要的全部仪器和试剂（多选）。</p>

    <MaterialSelection
      v-model="record.selection"
      :locked="locked || record.completed"
      @submit="emit('submit')"
    />

    <div v-if="record.selection.submitted" class="volume-question">
      <p class="experiment-question">
        分别量取盐酸_____mL和甲醇_____mL于放置有称好并过筛的黄连粉末的锥形瓶中。
      </p>
      <p class="experiment-text">
        混合液<strong>临用现配</strong>，甲醇与盐酸均易挥发，久置比例漂移。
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
          {{ record.submitted ? '已提交，继续' : '确认答案' }}
        </el-button>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElMessage } from 'element-plus'
import MaterialSelection from '../../components/MaterialSelection.vue'
import { useExperimentStore } from '../../stores/experiment'

const store = useExperimentStore()
const record = computed(() => store.samplePreparation.taskTwo)

const props = defineProps<{ locked: boolean }>()
const emit = defineEmits<{
  (event: 'complete'): void
  (event: 'submit'): void
}>()

function confirmVolumes() {
  if (props.locked || !record.value.selection.submitted) return
  if (!record.value.submitted) {
    if (!record.value.hclVolume.trim() || !record.value.methanolVolume.trim()) {
      ElMessage.warning('请填写完整体积后再提交')
      return
    }
    record.value.studentAnswer = [record.value.hclVolume, record.value.methanolVolume]
    record.value.submitted = true
    record.value.completed = true
    emit('submit')
  }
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
