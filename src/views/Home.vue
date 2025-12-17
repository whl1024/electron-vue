<script setup lang="ts">
import { ref, onMounted } from 'vue'
import HelloWorld from '../components/HelloWorld.vue'

const isElectron = ref(false)

// 系统信息
const appVersion = ref('')
const systemInfo = ref({
  platform: '',
  arch: '',
  electron: '',
  chrome: '',
  node: ''
})

// 任务结果
const taskResult = ref('')
const loading = ref(false)

// 窗口计数
const windowCount = ref(0)

onMounted(async () => {
  isElectron.value = !!window.electronAPI
  
  if (isElectron.value) {
    appVersion.value = await window.electronAPI.app.getVersion()
    const sys = window.electronAPI.system
    systemInfo.value = {
      platform: sys.platform,
      arch: sys.arch,
      electron: sys.versions.electron,
      chrome: sys.versions.chrome,
      node: sys.versions.node
    }
    await updateWindowCount()
  }
})

// 窗口控制
const minimizeWindow = async () => {
  if (isElectron.value) {
    await window.electronAPI.window.minimize()
  }
}

const maximizeWindow = async () => {
  if (isElectron.value) {
    await window.electronAPI.window.maximize()
  }
}

const closeWindow = async () => {
  if (isElectron.value) {
    await window.electronAPI.window.close()
  }
}

// 执行异步任务
const runAsyncTask = async () => {
  if (!isElectron.value) return
  
  loading.value = true
  taskResult.value = ''
  
  try {
    const result = await window.electronAPI.demo.asyncTask({
      message: 'Hello from Vue!',
      timestamp: Date.now()
    })
    
    taskResult.value = `任务完成! 消息: ${result.message}, 时间戳: ${result.timestamp}`
  } catch (error) {
    taskResult.value = `任务失败: ${error}`
  } finally {
    loading.value = false
  }
}

// 更新窗口计数
const updateWindowCount = async () => {
  if (isElectron.value) {
    const windows = await window.electronAPI.window.getAll()
    windowCount.value = windows.length
  }
}

// 创建新窗口
const createNewWindow = async () => {
  if (!isElectron.value) return
  
  try {
    await window.electronAPI.window.create({
      width: 600,
      height: 400,
      title: '子窗口'
    })
    await updateWindowCount()
  } catch (error) {
    console.error('创建窗口失败:', error)
  }
}

// 打开不同路由的窗口
const openAboutWindow = async () => {
  if (!isElectron.value) return
  
  try {
    await window.electronAPI.window.create({
      width: 800,
      height: 600,
      title: '关于页面',
      route: '/about',
      isChild: true  // 子窗口
    })
    await updateWindowCount()
  } catch (error) {
    console.error('创建窗口失败:', error)
  }
}

const openSettingsWindow = async () => {
  if (!isElectron.value) return
  
  try {
    await window.electronAPI.window.create({
      width: 700,
      height: 500,
      title: '设置页面',
      route: '/settings',
      isChild: true  // 子窗口
    })
    await updateWindowCount()
  } catch (error) {
    console.error('创建窗口失败:', error)
  }
}

// 打开独立窗口
const openIndependentWindow = async () => {
  if (!isElectron.value) return
  
  try {
    await window.electronAPI.window.create({
      width: 900,
      height: 700,
      title: '独立窗口',
      route: '/about',
      isChild: false  // 独立窗口，不依赖主窗口
    })
    await updateWindowCount()
  } catch (error) {
    console.error('创建独立窗口失败:', error)
  }
}

// 打开单例窗口（子窗口）
const openSingletonWindow = async () => {
  if (!isElectron.value) return
  
  try {
    await window.electronAPI.window.create({
      width: 700,
      height: 500,
      title: '设置（单例子窗口）',
      route: '/settings',
      isChild: true,
      singleton: true  // 单例模式，同一个路由只能打开一个窗口
    })
    await updateWindowCount()
  } catch (error) {
    console.error('创建单例窗口失败:', error)
  }
}

// 打开独立单例窗口
const openIndependentSingletonWindow = async () => {
  if (!isElectron.value) return
  
  try {
    await window.electronAPI.window.create({
      width: 800,
      height: 600,
      title: '关于（单例独立窗口）',
      route: '/about',
      isChild: false,   // 独立窗口
      singleton: true   // 单例模式
    })
    await updateWindowCount()
  } catch (error) {
    console.error('创建独立单例窗口失败:', error)
  }
}

// 关闭所有子窗口
const closeAllChildWindows = async () => {
  if (!isElectron.value) return
  
  try {
    await window.electronAPI.window.closeAllChildren()
    await updateWindowCount()
  } catch (error) {
    console.error('关闭子窗口失败:', error)
  }
}
</script>

<template>
  <div class="home">
    <div class="logos">
      <a href="https://www.electronjs.org/" target="_blank">
        <img src="/vite.svg" class="logo electron" alt="Electron logo" />
      </a>
      <a href="https://vite.dev" target="_blank">
        <img src="/vite.svg" class="logo" alt="Vite logo" />
      </a>
      <a href="https://vuejs.org/" target="_blank">
        <img src="../assets/vue.svg" class="logo vue" alt="Vue logo" />
      </a>
    </div>

    <HelloWorld msg="Electron + Vue + Vite + TypeScript" />

    <div v-if="isElectron" class="electron-section">
      <h2>🚀 Electron API 示例</h2>

      <!-- 系统信息 -->
      <div class="info-card">
        <h3>📊 系统信息</h3>
        <div class="info-grid">
          <div class="info-item">
            <span class="label">应用版本:</span>
            <span class="value">{{ appVersion }}</span>
          </div>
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
            <span class="label">Node:</span>
            <span class="value">{{ systemInfo.node }}</span>
          </div>
        </div>
      </div>

      <!-- 窗口控制 -->
      <div class="info-card">
        <h3>🪟 窗口控制</h3>
        <div class="button-group">
          <button @click="minimizeWindow" class="btn btn-secondary">
            最小化
          </button>
          <button @click="maximizeWindow" class="btn btn-secondary">
            最大化/还原
          </button>
          <button @click="closeWindow" class="btn btn-danger">
            关闭窗口
          </button>
        </div>
      </div>

      <!-- IPC 通信示例 -->
      <div class="info-card">
        <h3>💬 IPC 通信示例</h3>
        <button 
          @click="runAsyncTask" 
          :disabled="loading"
          class="btn btn-primary"
        >
          {{ loading ? '执行中...' : '执行异步任务' }}
        </button>
        <div v-if="taskResult" class="result">
          {{ taskResult }}
        </div>
      </div>

      <!-- 多窗口管理 -->
      <div class="info-card">
        <h3>🪟 多窗口管理 (当前窗口数: {{ windowCount }})</h3>
        
        <div class="window-section">
          <h4>基础窗口</h4>
          <div class="button-group">
            <button @click="createNewWindow" class="btn btn-primary">
              普通子窗口
            </button>
            <button @click="openAboutWindow" class="btn btn-info">
              关于页面（子窗口）
            </button>
            <button @click="openSettingsWindow" class="btn btn-info">
              设置页面（子窗口）
            </button>
          </div>
        </div>

        <div class="window-section">
          <h4>高级模式</h4>
          <div class="button-group">
            <button @click="openIndependentWindow" class="btn btn-success">
              独立窗口（不依赖主窗口）
            </button>
            <button @click="openSingletonWindow" class="btn btn-warning">
              单例子窗口（重复打开会聚焦）
            </button>
            <button @click="openIndependentSingletonWindow" class="btn btn-purple">
              单例独立窗口（独立+单例）
            </button>
          </div>
        </div>

        <div class="window-section">
          <h4>批量操作</h4>
          <div class="button-group">
            <button @click="closeAllChildWindows" class="btn btn-danger">
              关闭所有子窗口
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.logos {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 2rem;
  margin-bottom: 2rem;
}

.logo {
  height: 6em;
  padding: 1.5em;
  will-change: filter;
  transition: filter 300ms;
}

.logo:hover {
  filter: drop-shadow(0 0 2em #646cffaa);
}

.logo.vue:hover {
  filter: drop-shadow(0 0 2em #42b883aa);
}

.logo.electron:hover {
  filter: drop-shadow(0 0 2em #9feaf9aa);
}

.electron-section {
  margin-top: 3rem;
}

.electron-section h2 {
  text-align: center;
  margin-bottom: 2rem;
  font-size: 2rem;
}

.info-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}

.info-card h3 {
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

.button-group {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.btn {
  padding: 0.6rem 1.5rem;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.btn-primary {
  background: #42b883;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #33a06f;
}

.btn-secondary {
  background: #646cff;
  color: white;
}

.btn-secondary:hover {
  background: #535bf2;
}

.btn-info {
  background: #3498db;
  color: white;
}

.btn-info:hover {
  background: #2980b9;
}

.btn-danger {
  background: #f56c6c;
  color: white;
}

.btn-danger:hover {
  background: #f45454;
}

.btn-success {
  background: #67c23a;
  color: white;
}

.btn-success:hover {
  background: #5daf34;
}

.btn-warning {
  background: #e6a23c;
  color: white;
}

.btn-warning:hover {
  background: #d39330;
}

.btn-purple {
  background: #9b59b6;
  color: white;
}

.btn-purple:hover {
  background: #8e44ad;
}

.result {
  margin-top: 1rem;
  padding: 1rem;
  background: rgba(66, 184, 131, 0.1);
  border: 1px solid rgba(66, 184, 131, 0.3);
  border-radius: 6px;
  font-family: monospace;
}

.window-section {
  margin-top: 1.5rem;
}

.window-section:first-child {
  margin-top: 0;
}

.window-section h4 {
  margin: 0 0 0.8rem 0;
  font-size: 1rem;
  opacity: 0.8;
}
</style>
