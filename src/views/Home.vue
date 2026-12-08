
<template>
  <div class="home-page">
    <div class="home-content">
      <h1 class="home-title">
        黄连中小檗碱含量测定虚拟仿真实验
      </h1>

      <el-button
        type="primary"
        size="large"
        class="start-button"
        @click="startExperiment"
      >
        开始实验
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

function startExperiment() {
  router.push({
    name: 'Preview',
  })
}
</script>

<style scoped>
.home-page {
  width: 100%;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f2f3f5;
}

.home-content {
  width: 100%;
  padding: 40px 24px;
  text-align: center;
}

.home-title {
  margin-bottom: 60px;
  color: #303133;
  font-size: 36px;
  font-weight: 700;
  letter-spacing: 2px;
}

.start-button {
  width: 180px;
  height: 52px;
  font-size: 18px;
  border-radius: 6px;
  background-color: #2878c8;
  border-color: #2878c8;
}

.start-button:hover {
  background-color: #1d65ad;
  border-color: #1d65ad;
}

@media (max-width: 768px) {
  .home-title {
    font-size: 26px;
    line-height: 1.6;
  }
}
</style>
