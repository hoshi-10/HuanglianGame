<template>
  <el-button
    class="answer-option"
    :class="{ 'answer-option--compact': compact }"
    :type="type"
    :disabled="disabled"
    @click="emit('select')"
  >
    <span class="option-content">
      <slot name="image" />
      <strong v-if="!hideLabel">{{ label }}.</strong>
      {{ content }}
    </span>
  </el-button>
</template>

<script setup lang="ts">
interface Props {
  label?: string
  content: string
  type?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
  disabled?: boolean
  compact?: boolean
  hideLabel?: boolean
}

withDefaults(defineProps<Props>(), {
  type: 'default',
  disabled: false,
  compact: false,
  hideLabel: false,
})

const emit = defineEmits<{
  (event: 'select'): void
}>()
</script>

<style scoped>
.answer-option {
  width: 100%;
  min-height: 80px;
  height: auto;
  margin-left: 0;
  padding: 18px 28px;
  justify-content: flex-start;
  text-align: left;
  white-space: normal;
  font-size: 17px;
  line-height: 1.8;
  border-radius: 6px;
}

.option-content {
  display: block;
  width: 100%;
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-word;
  text-align: left;
  line-height: 1.8;
}

/* 正确状态：加深绿色 */
.answer-option.el-button--success {
  --el-button-bg-color: #398526c6;
  --el-button-border-color: #398526c6;
  --el-button-text-color: #ffffff;
  --el-button-hover-bg-color: #398526c6;
  --el-button-hover-border-color: #398526c6;
  --el-button-hover-border-color: #398526c6;
  --el-button-hover-text-color: #ffffff;
  --el-button-active-bg-color: #326f21c6;
  --el-button-active-border-color: #326f21c6;
  --el-button-disabled-bg-color: #398526c6;
  --el-button-disabled-border-color: #398526c6;
  --el-button-disabled-text-color: #ffffff;
}

/* 错误状态：加深红色 */
.answer-option.el-button--danger {
  --el-button-bg-color: #c0392bba;
  --el-button-border-color: #c0392bba;
  --el-button-text-color: #ffffff;
  --el-button-hover-bg-color: #c0392bba;
  --el-button-hover-border-color: #c03a2bba;
  --el-button-hover-text-color: #ffffff;
  --el-button-active-bg-color: #c039a2bba;
  --el-button-active-border-color: #c03a2bba;
  --el-button-disabled-bg-color: #c0392bba;
  --el-button-disabled-border-color: #c0392bba;
  --el-button-disabled-text-color: #ffffff;
}

@media (max-width: 768px) {
  .answer-option {
    min-height: 72px;
    padding: 16px 18px;
    font-size: 15px;
  }

  .option-content {
    font-size: 15px;
  }
}

/* 紧凑模式只用于图片题，普通文字题保持原有样式。 */
.answer-option.answer-option--compact {
  min-width: 0;
  min-height: 190px;
  padding: 10px;
  align-items: stretch;
  font-size: 15px;
}

.answer-option--compact :deep(> span) {
  width: 100%;
  min-width: 0;
}

.answer-option--compact .option-content {
  font-size: 15px;
  line-height: 1.5;
}
</style>
