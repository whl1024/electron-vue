import { ipcRenderer } from 'electron'

/**
 * 对话框 API
 */
export const dialogAPI = {
  /**
   * 显示信息对话框
   */
  showMessage: (options: {
    type?: 'info' | 'warning' | 'error' | 'question'
    title?: string
    message: string
    buttons?: string[]
  }) => ipcRenderer.invoke('dialog:showMessage', options),

  /**
   * 显示确认对话框
   */
  showConfirm: (message: string, title?: string) => 
    ipcRenderer.invoke('dialog:showConfirm', { message, title }),

  /**
   * 打开文件选择对话框
   */
  showOpenDialog: (options?: {
    title?: string
    defaultPath?: string
    filters?: Array<{ name: string; extensions: string[] }>
    properties?: Array<'openFile' | 'openDirectory' | 'multiSelections'>
  }) => ipcRenderer.invoke('dialog:showOpenDialog', options),

  /**
   * 打开保存文件对话框
   */
  showSaveDialog: (options?: {
    title?: string
    defaultPath?: string
    filters?: Array<{ name: string; extensions: string[] }>
  }) => ipcRenderer.invoke('dialog:showSaveDialog', options)
}

/**
 * 对话框 API 类型定义
 */
export type DialogAPI = typeof dialogAPI

