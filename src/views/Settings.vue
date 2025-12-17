<script setup lang="ts">
import { ref } from 'vue'

const theme = ref('auto')
const language = ref('zh-CN')
const autoLaunch = ref(false)
const notifications = ref(true)

const saveSettings = () => {
  console.log('保存设置:', {
    theme: theme.value,
    language: language.value,
    autoLaunch: autoLaunch.value,
    notifications: notifications.value
  })
  alert('设置已保存！')
}
</script>

<template>
  <div class="settings">
    <div class="header">
      <h1>⚙️ 设置</h1>
      <p class="subtitle">配置您的应用程序</p>
    </div>

    <div class="settings-content">
      <div class="setting-group">
        <h2>🎨 外观</h2>
        <div class="setting-item">
          <label for="theme">主题</label>
          <select id="theme" v-model="theme" class="select">
            <option value="auto">跟随系统</option>
            <option value="light">浅色</option>
            <option value="dark">深色</option>
          </select>
        </div>
      </div>

      <div class="setting-group">
        <h2>🌍 语言</h2>
        <div class="setting-item">
          <label for="language">界面语言</label>
          <select id="language" v-model="language" class="select">
            <option value="zh-CN">简体中文</option>
            <option value="en-US">English</option>
            <option value="ja-JP">日本語</option>
          </select>
        </div>
      </div>

      <div class="setting-group">
        <h2>🚀 启动</h2>
        <div class="setting-item">
          <label>
            <input type="checkbox" v-model="autoLaunch" class="checkbox" />
            <span>开机自动启动</span>
          </label>
        </div>
      </div>

      <div class="setting-group">
        <h2>🔔 通知</h2>
        <div class="setting-item">
          <label>
            <input type="checkbox" v-model="notifications" class="checkbox" />
            <span>启用桌面通知</span>
          </label>
        </div>
      </div>

      <div class="actions">
        <button @click="saveSettings" class="btn btn-primary">
          保存设置
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.settings {
  padding: 2rem;
  max-width: 700px;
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

.settings-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.setting-group {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 1.5rem;
}

.setting-group h2 {
  margin-top: 0;
  margin-bottom: 1rem;
  font-size: 1.2rem;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0;
}

.setting-item label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.select {
  padding: 0.5rem 1rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.05);
  color: inherit;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s;
}

.select:hover {
  border-color: rgba(255, 255, 255, 0.3);
}

.select:focus {
  outline: none;
  border-color: #42b883;
}

.checkbox {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.actions {
  display: flex;
  justify-content: center;
  margin-top: 1rem;
}

.btn {
  padding: 0.8rem 2rem;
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

.btn-primary {
  background: #42b883;
  color: white;
}

.btn-primary:hover {
  background: #33a06f;
}
</style>

