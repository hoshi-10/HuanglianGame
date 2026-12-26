<template>
  <div class="experiment-page">
    <div v-if="canViewResults" class="experiment-container">
      <header class="result-header">
        <h1 class="experiment-title">实验结果</h1>
        <p class="total-score" aria-label="实验总分">
          {{ store.totalScore }}<span> / {{ store.maxScore }} 分</span>
        </p>
      </header>

      <section class="result-section">
        <h2 class="section-title">各模块得分</h2>
        <div class="module-grid">
          <div v-for="item in store.moduleScores" :key="item.module" class="module-score">
            <span>{{ moduleNames[item.module] }}</span>
            <strong>{{ item.maxScore ? `${item.score} / ${item.maxScore} 分` : '不计分' }}</strong>
          </div>
        </div>
      </section>

      <section class="result-section">
        <h2 class="section-title">错题汇总（{{ store.wrongQuestions.length }} 题）</h2>
        <p v-if="!store.wrongQuestions.length" class="result-text">全部答对，没有错题。</p>
        <ul v-else class="wrong-question-list">
          <li v-for="item in store.wrongQuestions" :key="item.id">
            <a :href="`#question-${item.id}`" @click.prevent="goToQuestion(item.id)">
              第 {{ questionNumber(item.id) }} 题：{{ item.title }}
            </a>
          </li>
        </ul>
      </section>

      <section class="result-section">
        <h2 class="section-title">答案与解析</h2>
        <article
          v-for="(item, index) in store.questionResults"
          :id="`question-${item.id}`"
          :key="item.id"
          class="question-result"
          :class="{ 'question-result--wrong': item.correct === false }"
        >
          <div class="question-heading">
            <h3>第 {{ index + 1 }} 题：{{ item.title }}</h3>
            <el-tag :type="item.correct ? 'success' : 'danger'">
              {{ item.correct ? '正确' : '错误' }} · {{ item.score }} / {{ item.points }} 分
            </el-tag>
          </div>
          <p class="result-text"><strong>你的答案：</strong>{{ formatAnswer(item, item.studentAnswer) }}</p>
          <p class="result-text"><strong>正确答案：</strong>{{ formatAnswer(item, item.answer) }}</p>
          <p v-if="item.explanation" class="result-text explanation">
            <strong>解析：</strong>{{ item.explanation }}
          </p>
        </article>
      </section>

      <section class="result-section">
        <h2 class="section-title">课后思考</h2>
        <ol class="thinking-questions">
          <li>分离哪些成分需要调节流动相pH值？</li>
        </ol>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useExperimentStore, type ModuleName } from '../stores/experiment'
import { instruments, reagents } from '../data/sampleMaterials'
import { mobilePhaseGroups } from '../data/mobilePhaseMaterials'
import { calibrationOptions, type QuestionConfig, type StudentAnswer } from '../data/assessment'

defineOptions({ name: 'ExperimentResultPage' })

const store = useExperimentStore()
const canViewResults = computed(() => store.isExperimentComplete &&
  store.questionResults.every(item => item.submitted))
const moduleNames: Record<ModuleName, string> = {
  Preview: '实验预习',
  ReferenceSolution: '小檗碱对照品溶液制备',
  SamplePreparation: '黄连供试品制备',
  MobilePhase: '流动相配制',
  Determination: '液相色谱测定',
  Chromatogram: '上机检测与图谱辨析',
}
const materialNames = new Map([
  ...instruments, ...reagents, ...mobilePhaseGroups.flatMap(group => group.items),
].map(item => [item.id, item.name]))

function formatAnswer(question: QuestionConfig, answer: StudentAnswer): string {
  const values = Array.isArray(answer) ? answer : [answer]
  if (question.options) {
    return values.map(id => question.options?.find(option => option.id === id)?.content ?? id).join('、') || '未作答'
  }
  if (question.kind === 'paired') {
    const label = (id?: string) => {
      const option = calibrationOptions.find(item => item.id === id)
      return option ? `${option.id}：${option.content}` : '未选择'
    }
    return `定位校正：${label(values[0])}；斜率校正：${label(values[1])}`
  }
  if (question.kind === 'multiple') {
    return values.map(id => materialNames.get(id) ?? id).join('、') || '未选择'
  }
  if (question.kind === 'sequence') {
    const steps = new Map(question.steps?.map(step => [step.id, step.content]))
    return values.map(id => steps.get(id) ?? id).join(' → ') || '未排列'
  }
  if (question.kind === 'volumes') {
    const volumeLabel = (value?: string) => value
      ? `${value.trim().replace(/(?:ml|毫升)$/i, '').trim()} mL` : '未填写'
    return `盐酸 ${volumeLabel(values[0])}；甲醇 ${volumeLabel(values[1])}`
  }
  if (question.kind === 'observation') return answer ? `已确认观察 pH ${values[0]} 图谱` : '未确认观察'
  return values.join('、') || '未作答'
}

function questionNumber(id: string) {
  return store.questionResults.findIndex(item => item.id === id) + 1
}

function goToQuestion(id: string) {
  document.getElementById(`question-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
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

.result-header {
  margin-bottom: 40px;
  text-align: center;
}

.experiment-title {
  margin-bottom: 24px;
  color: #303133;
  font-size: 36px;
  font-weight: 700;
  letter-spacing: 2px;
}

.total-score {
  color: #2878c8;
  font-size: 64px;
  font-weight: 700;
}

.total-score span {
  font-size: 24px;
}

.result-section {
  margin-top: 30px;
  padding: 28px;
  background-color: #ffffff;
  border-radius: 8px;
}

.section-title {
  margin-bottom: 24px;
  color: #303133;
  font-size: 24px;
}

.module-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 32px;
}

.module-score,
.question-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.module-score,
.result-text,
.wrong-question-list,
.thinking-questions {
  color: #606266;
  font-size: 18px;
  line-height: 2;
  overflow-wrap: anywhere;
}

.wrong-question-list,
.thinking-questions {
  padding-left: 24px;
}

.wrong-question-list a {
  color: #2878c8;
}

.question-result {
  padding: 24px 0;
  scroll-margin-top: 24px;
}

.question-result + .question-result {
  border-top: 1px solid #ebeef5;
}

.question-heading {
  margin-bottom: 16px;
}

.question-heading h3 {
  font-size: 20px;
}

.question-result--wrong .question-heading h3 {
  color: #c0392b;
}

.explanation {
  margin-top: 12px;
  white-space: pre-line;
}

@media (max-width: 768px) {
  .experiment-container { padding: 40px 24px; }
  .experiment-title { font-size: 28px; }
  .total-score { font-size: 48px; }
  .total-score span { font-size: 20px; }
  .result-section { padding: 18px; }
  .module-grid { grid-template-columns: minmax(0, 1fr); }
  .module-score,
  .result-text,
  .wrong-question-list,
  .thinking-questions { font-size: 16px; }
}
</style>
