<script setup lang="ts">
import { ref } from 'vue'

defineProps<{ msg: string }>()

const count = ref(0)
</script>

<template>
  <h1>{{ msg }}</h1>

  <div class="card">
    <button type="button" @click="count++">count is {{ count }}</button>
    <p>
      编辑 <code>components/HelloWorld.vue</code> 测试热更新
    </p>
  </div>

  <p class="description">
    这是一个基于 Electron + Vue3 + Vite + TypeScript 的开发模板
  </p>
  <p class="features">
    ✨ 特性：自定义 Electron 插件 | 主进程热重载 | 类型安全 | 构建优化
  </p>
</template>

<style scoped>
.description {
  margin: 1.5rem 0;
  font-size: 1.1rem;
  color: #888;
}

.features {
  color: #42b883;
  font-weight: 500;
  margin-top: 1rem;
}

.read-the-docs {
  color: #888;
}
</style>
