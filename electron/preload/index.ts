import { contextBridge } from 'electron'

// 导入所有 API 模块
import { appAPI } from './modules/app'
import { windowAPI } from './modules/window'
import { systemAPI } from './modules/system'
import { dialogAPI } from './modules/dialog'
import { ipcAPI } from './modules/ipc'
import { demoAPI } from './modules/demo'

/**
 * Electron API 定义
 * 通过 contextBridge 安全地暴露给渲染进程
 */
const electronAPI = {
  /**
   * 应用相关 API
   */
  app: appAPI,

  /**
   * 窗口控制 API
   */
  window: windowAPI,

  /**
   * 系统信息 API
   */
  system: systemAPI,

  /**
   * 对话框 API
   */
  dialog: dialogAPI,

  /**
   * 通用 IPC 通信 API
   */
  ipc: ipcAPI,

  /**
   * 演示/示例 API
   */
  demo: demoAPI
}

/**
 * 在渲染进程中暴露 API
 */
try {
  contextBridge.exposeInMainWorld('electronAPI', electronAPI)
  console.log('✅ Electron API 已成功暴露到渲染进程')
  console.log('📦 可用模块:', Object.keys(electronAPI).join(', '))
} catch (error) {
  console.error('❌ 暴露 Electron API 失败:', error)
}

/**
 * 类型导出（用于 TypeScript 类型检查）
 */
export type ElectronAPI = typeof electronAPI

