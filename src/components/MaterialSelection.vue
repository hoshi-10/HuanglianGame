<template>
  <section v-for="group in groups" :key="group.title" class="material-group">
    <h3 class="material-title">{{ group.title }}</h3>

    <div class="material-grid">
        <ImageAnswerOption
          v-for="(item, index) in group.items"
          :key="item.id"
          :label="String(index + 1)"
          :content="item.name"
          :image="item.image"
          :selected="record.selectedIds.includes(item.id)"
          :type="getOptionType(item.id)"
          :disabled="locked || record.submitted"
          @select="toggleItem(item.id)"
        />
    </div>
  </section>

  <div v-if="!record.submitted" class="selection-actions">
    <el-button type="primary" :disabled="locked" @click="confirmSelection">
      确认选择
    </el-button>
  </div>

  <el-alert
    v-if="record.submitted"
    class="selection-result"
    title="已提交，请继续完成本任务操作。"
    type="info"
    :closable="false"
    show-icon
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElMessage } from 'element-plus'
import ImageAnswerOption from './ImageAnswerOption.vue'
import { instruments, reagents, type Material } from '../data/sampleMaterials'
import type { SelectionRecord } from '../stores/answerRecords'

const record = defineModel<SelectionRecord>({ required: true })

const props = defineProps<{
  locked: boolean
  groups?: { title: string; items: Material[] }[]
}>()

const emit = defineEmits<{
  (event: 'submit'): void
}>()

const defaultGroups = [
  { title: '仪器组一', items: instruments },
  { title: '试剂', items: reagents },
]
const groups = computed(() => props.groups ?? defaultGroups)

function toggleItem(id: string) {
  if (props.locked || record.value.submitted) return

  const selected = record.value.selectedIds
  record.value = {
    ...record.value,
    selectedIds: selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id],
  }
}

function getOptionType(id: string) {
  return record.value.selectedIds.includes(id) ? 'primary' : 'default'
}

function confirmSelection() {
  if (props.locked || record.value.submitted) return
  if (!record.value.selectedIds.length) {
    ElMessage.warning('请选择仪器或试剂后再提交')
    return
  }
  record.value = {
    ...record.value, studentAnswer: [...record.value.selectedIds], submitted: true,
  }
  emit('submit')
}

</script>

<style scoped>
.material-group {
  margin-top: 35px;
}

.material-title {
  margin-bottom: 20px;
  color: #303133;
  font-size: 20px;
}

.material-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
}

.selection-actions,
.selection-result {
  margin-top: 35px;
}

@media (max-width: 1000px) {
  .material-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 800px) {
  .material-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .material-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
}

@media (max-width: 360px) {
  .material-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
