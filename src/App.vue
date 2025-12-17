<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const isElectron = ref(false)

onMounted(() => {
  isElectron.value = !!window.electronAPI
})
</script>

<template>
  <div class="app">
    <!-- 路由导航 -->
    <nav v-if="isElectron" class="nav">
      <router-link to="/" class="nav-link" :class="{ active: route.path === '/' }">
        🏠 首页
      </router-link>
      <router-link to="/about" class="nav-link" :class="{ active: route.path === '/about' }">
        📖 关于
      </router-link>
      <router-link to="/settings" class="nav-link" :class="{ active: route.path === '/settings' }">
        ⚙️ 设置
      </router-link>
    </nav>

    <!-- 路由视图 -->
    <div class="view-container">
      <router-view />
    </div>

    <!-- 非 Electron 环境提示 -->
    <div v-if="!isElectron" class="warning">
      ⚠️ 当前运行在浏览器环境中，Electron API 不可用
    </div>
  </div>
</template>

<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen,
    Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
}

.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.nav {
  display: flex;
  gap: 1rem;
  padding: 1rem 2rem;
  background: rgba(255, 255, 255, 0.05);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.nav-link {
  padding: 0.5rem 1rem;
  text-decoration: none;
  color: inherit;
  border-radius: 4px;
  transition: all 0.3s;
  font-weight: 500;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.1);
}

.nav-link.active {
  background: rgba(66, 184, 131, 0.2);
  color: #42b883;
}

.view-container {
  flex: 1;
  overflow-y: auto;
}

.warning {
  margin: 2rem;
  padding: 1rem;
  background: rgba(245, 108, 108, 0.1);
  border: 1px solid rgba(245, 108, 108, 0.3);
  border-radius: 6px;
  text-align: center;
  color: #f56c6c;
}
</style>
