import { ipcRenderer } from 'electron'

/**
 * 通用 IPC 通信 API
 */
export const ipcAPI = {
  /**
   * 发送消息到主进程
   */
  send: (channel: string, ...args: any[]) => {
    ipcRenderer.send(channel, ...args)
  },

  /**
   * 发送消息到主进程并等待响应
   */
  invoke: <T = any>(channel: string, ...args: any[]): Promise<T> => {
    return ipcRenderer.invoke(channel, ...args)
  },

  /**
   * 监听来自主进程的消息
   */
  on: (channel: string, listener: (event: any, ...args: any[]) => void) => {
    ipcRenderer.on(channel, listener)
    // 返回取消监听函数
    return () => {
      ipcRenderer.removeListener(channel, listener)
    }
  },

  /**
   * 监听一次消息
   */
  once: (channel: string, listener: (event: any, ...args: any[]) => void) => {
    ipcRenderer.once(channel, listener)
  },

  /**
   * 移除监听器
   */
  removeListener: (channel: string, listener: (...args: any[]) => void) => {
    ipcRenderer.removeListener(channel, listener)
  },

  /**
   * 移除所有监听器
   */
  removeAllListeners: (channel: string) => {
    ipcRenderer.removeAllListeners(channel)
  }
}

/**
 * IPC API 类型定义
 */
export type IpcAPI = typeof ipcAPI

