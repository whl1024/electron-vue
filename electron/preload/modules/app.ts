import { ipcRenderer } from 'electron'

/**
 * 应用相关 API
 */
export const appAPI = {
  /**
   * 获取应用版本
   */
  getVersion: () => ipcRenderer.invoke('app:getVersion'),

  /**
   * 获取应用路径
   */
  getPath: (name: string) => ipcRenderer.invoke('app:getPath', name),

  /**
   * 获取应用名称
   */
  getName: () => ipcRenderer.invoke('app:getName'),

  /**
   * 退出应用
   */
  quit: () => ipcRenderer.invoke('app:quit')
}

/**
 * 应用 API 类型定义
 */
export type AppAPI = typeof appAPI

