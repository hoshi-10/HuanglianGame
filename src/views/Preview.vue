<template>
  <div class="experiment-page">
    <div class="experiment-container">

      <!-- 页面标题 -->
      <div class="experiment-header">
        <h1 class="experiment-title">实验预习</h1>

        <p class="experiment-description">
          在开始实验之前，请先阅读黄连中小檗碱含量测定的实验要求，
          了解实验依据和相关测定标准。
        </p>
      </div>

      <!-- 实验要求图片 -->
      <div class="preview-image">
        <img
          src="/images/yuxi.png"
          alt="黄连中小檗碱含量测定实验要求"
        />
      </div>

      <!-- 药典查询说明 -->
      <p class="experiment-text">
        除了阅读实验要求图片，你也可以点击
        <el-link
          href="https://db2.ouryao.com/yd2020/view.php?id=f99df794e8"
          type="primary"
          target="_blank"
          :underline="true"
        >
          网址
        </el-link>
        查看《中国药典》2020 年版中黄连含量测定的相关内容。
      </p>

      <!-- 完成预习 -->
      <div class="experiment-actions">
        <el-button
          type="primary"
          class="experiment-primary-button"
          @click="finishPreview"
        >
          完成预习，进入实验
        </el-button>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useExperimentStore } from '../stores/experiment'

defineOptions({
  name: 'PreviewPage',
})

const router = useRouter()
const experimentStore = useExperimentStore()

// 完成预习，进入下一个实验模块
function finishPreview() {
  const success = experimentStore.completeModule('Preview')

  if (success) {
    router.push({
      name: 'ReferenceSolution',
    })
  } else {
    ElMessage.error('预习完成失败，请重试')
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

.experiment-description {
  color: #606266;
  font-size: 18px;
  line-height: 2;
}

.preview-image {
  text-align: center;
}

.preview-image img {
  display: block;
  max-width: 100%;
  height: auto;
  margin: 0 auto;
}

.experiment-text {
  margin-top: 30px;
  color: #606266;
  font-size: 18px;
  line-height: 2;
}

.experiment-actions {
  margin-top: 50px;
}

.experiment-primary-button {
  width: 180px;
  height: 52px;
  font-size: 18px;
  border-radius: 6px;
  background-color: #2878c8;
  border-color: #2878c8;
}

.experiment-primary-button:hover {
  background-color: #1d65ad;
  border-color: #1d65ad;
}

@media (max-width: 768px) {
  .experiment-container {
    padding: 40px 24px;
  }

  .experiment-title {
    font-size: 28px;
  }

  .experiment-description,
  .experiment-text {
    font-size: 16px;
  }
}
</style>
