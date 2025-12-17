import { ipcRenderer } from 'electron'

/**
 * 演示/示例 API
 */
export const demoAPI = {
  /**
   * 异步任务示例
   */
  asyncTask: (data: any) => ipcRenderer.invoke('demo:asyncTask', data)
}

/**
 * 演示 API 类型定义
 */
export type DemoAPI = typeof demoAPI

