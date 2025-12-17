/**
 * Electron API 类型定义
 * 扩展 Window 接口，提供完整的类型支持
 */

/**
 * 应用相关 API 类型
 */
export interface AppAPI {
  /** 获取应用版本 */
  getVersion: () => Promise<string>
  /** 获取应用路径 */
  getPath: (name: string) => Promise<string>
  /** 获取应用名称 */
  getName: () => Promise<string>
  /** 退出应用 */
  quit: () => Promise<void>
}

/**
 * 窗口控制 API 类型
 */
export interface WindowAPI {
  /** 最小化窗口 */
  minimize: () => Promise<void>
  /** 最大化/还原窗口 */
  maximize: () => Promise<boolean>
  /** 关闭窗口 */
  close: () => Promise<void>
  /** 检查是否最大化 */
  isMaximized: () => Promise<boolean>
  /** 创建新窗口 */
  create: (options?: {
    width?: number
    height?: number
    title?: string
    modal?: boolean
    route?: string
    isChild?: boolean  // 是否为子窗口（默认 true）
    singleton?: boolean  // 是否为单例窗口（默认 false）
  }) => Promise<{ id: string; success: boolean }>
  /** 获取所有窗口 */
  getAll: () => Promise<Array<{
    id: number
    title: string
    bounds: { x: number; y: number; width: number; height: number }
  }>>
  /** 关闭所有子窗口 */
  closeAllChildren: () => Promise<void>
  /** 设置窗口大小 */
  setSize: (width: number, height: number) => Promise<void>
  /** 设置窗口位置 */
  setPosition: (x: number, y: number) => Promise<void>
  /** 居中窗口 */
  center: () => Promise<void>
}

/**
 * 系统信息 API 类型
 */
export interface SystemAPI {
  /** 平台信息 */
  platform: NodeJS.Platform
  /** 架构信息 */
  arch: string
  /** 版本信息 */
  versions: {
    electron: string
    chrome: string
    node: string
    v8: string
  }
  /** 环境变量 */
  env: {
    NODE_ENV: string
  }
}

/**
 * 对话框 API 类型
 */
export interface DialogAPI {
  /** 显示信息对话框 */
  showMessage: (options: {
    type?: 'info' | 'warning' | 'error' | 'question'
    title?: string
    message: string
    buttons?: string[]
  }) => Promise<{ response: number }>
  /** 显示确认对话框 */
  showConfirm: (message: string, title?: string) => Promise<boolean>
  /** 打开文件选择对话框 */
  showOpenDialog: (options?: {
    title?: string
    defaultPath?: string
    filters?: Array<{ name: string; extensions: string[] }>
    properties?: Array<'openFile' | 'openDirectory' | 'multiSelections'>
  }) => Promise<{ canceled: boolean; filePaths: string[] }>
  /** 打开保存文件对话框 */
  showSaveDialog: (options?: {
    title?: string
    defaultPath?: string
    filters?: Array<{ name: string; extensions: string[] }>
  }) => Promise<{ canceled: boolean; filePath?: string }>
}

/**
 * 通用 IPC 通信 API 类型
 */
export interface IpcAPI {
  /** 发送消息到主进程 */
  send: (channel: string, ...args: any[]) => void
  /** 发送消息到主进程并等待响应 */
  invoke: <T = any>(channel: string, ...args: any[]) => Promise<T>
  /** 监听来自主进程的消息 */
  on: (channel: string, listener: (event: any, ...args: any[]) => void) => () => void
  /** 监听一次消息 */
  once: (channel: string, listener: (event: any, ...args: any[]) => void) => void
  /** 移除监听器 */
  removeListener: (channel: string, listener: (...args: any[]) => void) => void
  /** 移除所有监听器 */
  removeAllListeners: (channel: string) => void
}

/**
 * 演示 API 类型
 */
export interface DemoAPI {
  asyncTask: (data: any) => Promise<{
    success: boolean
    message: string
    timestamp: number
  }>
}

/**
 * Electron API 完整类型定义
 */
export interface ElectronAPI {
  /** 应用相关 API */
  app: AppAPI
  /** 窗口控制 API */
  window: WindowAPI
  /** 系统信息 API */
  system: SystemAPI
  /** 对话框 API */
  dialog: DialogAPI
  /** 通用 IPC 通信 API */
  ipc: IpcAPI
  /** 演示 API */
  demo: DemoAPI
}

/**
 * 扩展 Window 接口
 */
declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

export {}

