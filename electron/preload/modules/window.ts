import { ipcRenderer } from 'electron'

/**
 * 窗口控制 API
 */
export const windowAPI = {
  /**
   * 最小化窗口
   */
  minimize: () => ipcRenderer.invoke('window:minimize'),

  /**
   * 最大化/还原窗口
   */
  maximize: () => ipcRenderer.invoke('window:maximize'),

  /**
   * 关闭窗口
   */
  close: () => ipcRenderer.invoke('window:close'),

  /**
   * 检查是否最大化
   */
  isMaximized: () => ipcRenderer.invoke('window:isMaximized'),

  /**
   * 创建新窗口
   */
  create: (options?: any) => ipcRenderer.invoke('window:create', options),

  /**
   * 获取所有窗口
   */
  getAll: () => ipcRenderer.invoke('window:getAll'),

  /**
   * 关闭所有子窗口
   */
  closeAllChildren: () => ipcRenderer.invoke('window:closeAllChildren'),

  /**
   * 设置窗口大小
   */
  setSize: (width: number, height: number) => 
    ipcRenderer.invoke('window:setSize', { width, height }),

  /**
   * 设置窗口位置
   */
  setPosition: (x: number, y: number) => 
    ipcRenderer.invoke('window:setPosition', { x, y }),

  /**
   * 居中窗口
   */
  center: () => ipcRenderer.invoke('window:center')
}

/**
 * 窗口 API 类型定义
 */
export type WindowAPI = typeof windowAPI

