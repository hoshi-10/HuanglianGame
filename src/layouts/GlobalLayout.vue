<template>
  <div class="global-layout">
    <RouterView />
  </div>
</template>

<script setup lang="ts">
</script>

<style>
/* 全局基础样式 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body,
#app {
  width: 100%;
  min-height: 100%;
}

body {
  font-family: "Microsoft YaHei", Arial, sans-serif;
  background-color: #f2f3f5;
  color: #303133;
}

.global-layout {
  width: 100%;
  min-height: 100vh;
  background-color: #f2f3f5;
}

/* 全局主要按钮样式 */
.el-button--primary {
  min-width: 180px;
  height: 52px;
  font-size: 18px;
  border-radius: 6px;
  background-color: #2878c8;
  border-color: #2878c8;
}

.el-button--primary:hover,
.el-button--primary:focus {
  background-color: #1d65ad;
  border-color: #1d65ad;
}
</style>