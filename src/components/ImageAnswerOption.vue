<template>
  <AnswerOption
    :label="label"
    :content="content"
    :type="type"
    :disabled="disabled"
    :aria-pressed="selected"
    compact
    @select="emit('select')"
  >
    <template #image>
      <img v-if="image" class="image-option-image" :src="image" alt="" />
    </template>
  </AnswerOption>
</template>

<script setup lang="ts">
import AnswerOption from './AnswerOption.vue'

withDefaults(defineProps<{
  label: string
  content: string
  image?: string
  selected: boolean
  type?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
  disabled?: boolean
}>(), { type: 'default', disabled: false })

const emit = defineEmits<{ (event: 'select'): void }>()
</script>

<style scoped>
.image-option-image {
  display: block;
  width: 100%;
  height: 120px;
  margin-bottom: 10px;
  object-fit: contain;
  background-color: #ffffff;
  border-radius: 4px;
}

@media (max-width: 600px) {
  .image-option-image {
    height: 100px;
  }
}
</style>
