<script setup lang="ts">
import { ref, onMounted } from 'vue'

const appVersion = ref('')
const systemInfo = ref({
  platform: '',
  arch: '',
  electron: '',
  chrome: '',
  node: ''
})

onMounted(async () => {
  if (window.electronAPI) {
    appVersion.value = await window.electronAPI.app.getVersion()
    const sys = window.electronAPI.system
    systemInfo.value = {
      platform: sys.platform,
      arch: sys.arch,
      electron: sys.versions.electron,
      chrome: sys.versions.chrome,
      node: sys.versions.node
    }
  }
})
</script>

<template>
  <div class="about">
    <div class="header">
      <h1>📖 关于</h1>
      <p class="subtitle">Electron + Vue3 + Vite + TypeScript 开发模板</p>
    </div>

    <div class="content">
      <div class="info-section">
        <h2>📦 应用信息</h2>
        <div class="info-grid">
          <div class="info-item">
            <span class="label">应用名称:</span>
            <span class="value">Electron Vue App</span>
          </div>
          <div class="info-item">
            <span class="label">版本:</span>
            <span class="value">{{ appVersion || 'N/A' }}</span>
          </div>
        </div>
      </div>

      <div class="info-section">
        <h2>🖥️ 系统信息</h2>
        <div class="info-grid">
          <div class="info-item">
            <span class="label">平台:</span>
            <span class="value">{{ systemInfo.platform }}</span>
          </div>
          <div class="info-item">
            <span class="label">架构:</span>
            <span class="value">{{ systemInfo.arch }}</span>
          </div>
          <div class="info-item">
            <span class="label">Electron:</span>
            <span class="value">{{ systemInfo.electron }}</span>
          </div>
          <div class="info-item">
            <span class="label">Chrome:</span>
            <span class="value">{{ systemInfo.chrome }}</span>
          </div>
          <div class="info-item">
            <span class="label">Node.js:</span>
            <span class="value">{{ systemInfo.node }}</span>
          </div>
        </div>
      </div>

      <div class="info-section">
        <h2>✨ 特性</h2>
        <ul class="features">
          <li>⚡️ Vue 3 + Vite - 快速的热模块替换</li>
          <li>🔷 TypeScript - 完整的类型支持</li>
          <li>🔌 自定义 Electron 插件</li>
          <li>🔥 主进程热重载</li>
          <li>🪟 多窗口管理</li>
          <li>🛡️ 安全最佳实践</li>
          <li>📦 构建优化</li>
          <li>🎯 类型安全的 IPC</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.about {
  padding: 2rem;
  max-width: 800px;
  margin: 0 auto;
}

.header {
  text-align: center;
  margin-bottom: 2rem;
}

.header h1 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.subtitle {
  font-size: 1.1rem;
  opacity: 0.7;
}

.content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.info-section {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 1.5rem;
}

.info-section h2 {
  margin-top: 0;
  margin-bottom: 1rem;
  font-size: 1.3rem;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.info-item .label {
  font-size: 0.9rem;
  opacity: 0.7;
}

.info-item .value {
  font-weight: 600;
  color: #42b883;
}

.features {
  list-style: none;
  padding: 0;
  margin: 0;
}

.features li {
  padding: 0.5rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.features li:last-child {
  border-bottom: none;
}
</style>

