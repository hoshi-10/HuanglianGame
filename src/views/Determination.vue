<template>
  <div class="experiment-page">
    <div class="experiment-container">
      <div class="experiment-header">
        <h1 class="experiment-title">液相色谱测定</h1>
      </div>


      <section>
        <h2 class="task-title">选择仪器</h2>
        <p class="experiment-question">请选择本任务需要的仪器。</p>

        <div class="material-grid">
          <ImageAnswerOption
            v-for="(item, index) in instrumentsTwo"
            :key="item.id"
            :label="String(index + 1)"
            :content="item.name"
            :image="item.image ?? ''"
            :selected="record.instrumentAnswer === item.id"
            :type="record.instrumentAnswer === item.id ? 'primary' : 'default'"
            :disabled="record.instrumentSelected"
            @select="selectInstrument(item.id)"
          />
        </div>
      </section>

      <section v-if="record.instrumentSelected" class="task-section">
        <h2 class="task-title">选择滤头</h2>
        <p class="experiment-question">请选择供流动相过滤使用的滤头类型。</p>

        <div class="filter-options">
          <AnswerOption
            v-for="(option, index) in filterOptions"
            :key="option.id"
            :label="String.fromCharCode(65 + index)"
            :content="option.content"
            :type="record.filterAnswer === option.id ? 'primary' : 'default'"
            :disabled="record.filterConfirmed"
            @select="selectFilter(option.id)"
          />
        </div>
      </section>

      <section v-if="record.filterConfirmed" class="task-section">
        <h2 class="task-title">确认色谱参数</h2>

        <el-card class="parameter-card" shadow="never">
          <p>检测波长：345 nm</p>
          <p>流速：1.0 mL/min</p>
          <p>色谱柱：C18 色谱柱</p>
        </el-card>

        <div v-if="!record.parametersConfirmed" class="experiment-actions">
          <el-button
            type="primary"
            class="experiment-primary-button"
            @click="confirmParameters"
          >
            确认色谱参数
          </el-button>
        </div>
      </section>

      <template v-if="record.parametersConfirmed">
        <section class="task-section">
          <h2 class="task-title">模块连接与自检</h2>
          <ul class="reading-list">
            <li>工作站能识别<strong>泵、自动进样器、柱温箱、DAD</strong>全部模块，无离线或通讯报错。</li>
            <li>各模块<strong>状态指示灯</strong>为绿色常亮，无红色报警。</li>
            <li>若有<strong>漏液报警</strong>，先擦干感应器，再执行<strong>System Off → System On</strong>复位。</li>
            <li>柱温箱需<strong>提前预热30分钟</strong>，柱温稳定后再进样。</li>
          </ul>
        </section>

        <section class="task-section">
          <h2 class="task-title">系统压力判定</h2>
          <ul class="reading-list">
            <li>常规HPLC日常运行压力稳定在<strong>100～300 bar</strong>属正常。</li>
            <li>等度洗脱时泵压波动<strong>≤±5 bar</strong>为稳定。</li>
            <li>梯度洗脱压力<strong>1%～2%</strong>的上下浮动属正常。</li>
            <li>压力上限建议设在<strong>最大耐受压力的70%～80%</strong>以下。</li>
            <li>压力呈<strong>心电图式剧烈波动</strong>，多为单向阀脏污或管路气泡。</li>
          </ul>
        </section>

        <section class="task-section">
          <h2 class="task-title">基线判定</h2>
          <ul class="reading-list">
            <li>紫外检测器基线噪声<strong>≤±2 μV</strong>，漂移<strong>≤±5 μV/h</strong>。</li>
            <li>基线持续上升，多为<strong>氘灯能量衰减</strong>，需更换或清洁灯窗。</li>
            <li>基线噪声大，先排查<strong>流通池气泡或污染</strong>。</li>
            <li>基线漂移还可能是<strong>色谱柱未平衡、柱温未稳</strong>。</li>
          </ul>
        </section>

        <section class="task-section">
          <h2 class="task-title">DAD预热判定</h2>
          <ul class="reading-list">
            <li>氘灯点亮后需<strong>预热稳定</strong>，能量读数不再下降方可采集。</li>
            <li>采集前在DAD参数中勾选<strong>保存全部光谱</strong>，否则后续无法做峰纯度。</li>
            <li>预热是否到位，以<strong>基线噪声达标</strong>为最终判据，而非仅看时间。</li>
          </ul>
        </section>

        <section class="task-section">
          <h2 class="task-title">自检通过后用冲洗液平衡系统</h2>
          <div class="reading-text">
            <p>柱内存的是纯乙腈，<strong>先用50%乙腈水过渡20min</strong>，再换流动相平衡。</p>
            <p>直接上50:50含盐流动相，柱内乙腈与水相混合会<strong>局部过热、产生气泡</strong>。</p>
            <p>平衡至<strong>基线平直、压力稳定</strong>，约需<strong>30～60min</strong>，SDS在柱上吸附平衡较慢。</p>
            <p>注意：不同流动相色谱柱清洗液会有不同。</p>
          </div>
        </section>
      </template>

      <div v-if="record.parametersConfirmed" class="experiment-actions">
        <el-button
          type="primary"
          class="experiment-primary-button"
          @click="continueExperiment"
        >
          继续实验
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import AnswerOption from '../components/AnswerOption.vue'
import ImageAnswerOption from '../components/ImageAnswerOption.vue'
import { instrumentsTwo } from '../data/mobilePhaseMaterials'
import { filterOptions } from '../data/assessment'
import { useExperimentStore } from '../stores/experiment'

defineOptions({ name: 'DeterminationPage' })

const router = useRouter()
const store = useExperimentStore()
const record = computed(() => store.determination)

function selectInstrument(id: string) {
  if (record.value.instrumentSelected) return
  record.value.instrumentAnswer = id
  record.value.instrumentSelected = true
}
function selectFilter(type: string) {
  if (record.value.filterConfirmed) return
  record.value.filterAnswer = type
  record.value.filterConfirmed = true
}

function confirmParameters() {
  if (!record.value.filterConfirmed || record.value.parametersConfirmed) return
  record.value.parametersConfirmed = true
}

function continueExperiment() {
  if (!record.value.parametersConfirmed) return

  if (store.completeModule('Determination')) {
    router.push({ name: 'Chromatogram' })
  } else {
    ElMessage.error('请先完成仪器选择、滤头选择和参数确认')
  }
}
</script>

<style scoped>
.experiment-page {
  width: 100%;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  background-color: #f2f3f5;
}

.experiment-container {
  width: 100%;
  max-width: 1200px;
  padding: 60px 40px;
}

.experiment-header {
  margin-bottom: 40px;
}

.experiment-title {
  margin-bottom: 24px;
  color: #303133;
  font-size: 36px;
  font-weight: 700;
  letter-spacing: 2px;
}

.failure-result,
.task-section {
  margin-bottom: 35px;
}

.task-section {
  margin-top: 50px;
}

.task-title {
  margin-bottom: 20px;
  color: #303133;
  font-size: 24px;
}

.experiment-question {
  margin-top: 20px;
  color: #606266;
  font-size: 18px;
  line-height: 2;
}

.reading-list,
.reading-text {
  color: #606266;
  font-size: 18px;
  line-height: 2;
  overflow-wrap: anywhere;
}

.reading-list {
  padding-left: 24px;
}

.reading-list li + li,
.reading-text p + p {
  margin-top: 8px;
}

.material-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
  margin-top: 24px;
}

.filter-options {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 24px;
}

.parameter-card {
  max-width: 600px;
  color: #606266;
  font-size: 18px;
  line-height: 1.8;
}

.parameter-card p + p {
  margin-top: 8px;
}

.experiment-actions {
  margin-top: 35px;
}

.experiment-primary-button {
  min-width: 180px;
  max-width: 100%;
  height: auto;
  min-height: 52px;
  padding: 14px 24px;
  font-size: 18px;
  white-space: normal;
}

@media (max-width: 1000px) {
  .material-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}

@media (max-width: 800px) {
  .material-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@media (max-width: 768px) {
  .experiment-container { padding: 40px 24px; }
  .experiment-title { font-size: 28px; }
  .experiment-question { font-size: 16px; }
  .reading-list,
  .reading-text { font-size: 16px; }
}

@media (max-width: 600px) {
  .material-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
