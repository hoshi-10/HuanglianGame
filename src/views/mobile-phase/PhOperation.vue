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

    <div v-if="record.phSequence.submitted" class="experiment-actions">
      <el-button type="primary" class="experiment-primary-button" @click="emit('finish')">
        继续上机
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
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
</script>

<style scoped>
.ph-image {
  display: block;
  width: 320px;
  max-width: 100%;
  height: auto;
  margin: 24px auto 35px;
}

</style>
