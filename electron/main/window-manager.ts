import { BrowserWindow } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * 窗口配置选项
 */
export interface WindowOptions {
  width?: number
  height?: number
  minWidth?: number
  minHeight?: number
  title?: string
  show?: boolean
  parent?: BrowserWindow
  modal?: boolean
  route?: string  // 路由路径，如 '/about' 或 '/settings'
  isChild?: boolean  // 是否为子窗口（默认 true）
  singleton?: boolean  // 是否为单例窗口（默认 false）
}

/**
 * 窗口管理器
 * 负责创建、管理和销毁应用中的所有窗口
 */
class WindowManager {
  private windows: Map<string, BrowserWindow> = new Map()
  private mainWindowId = 'main'
  private singletonMap: Map<string, string> = new Map() // route/id -> windowId 映射

  
  /**
   * 创建主窗口
   */
  createMainWindow(): BrowserWindow {
    if (this.windows.has(this.mainWindowId)) {
      const existingWindow = this.windows.get(this.mainWindowId)!
      existingWindow.focus()
      return existingWindow
    }

    const win = new BrowserWindow({
      width: 1200,
      height: 800,
      minWidth: 800,
      minHeight: 600,
      title: 'Electron Vue App',
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        preload: path.join(__dirname, '../preload/index.js'),
        sandbox: false,
        webSecurity: true
      },
      show: false,
      backgroundColor: '#ffffff',
      titleBarStyle: 'default',
      ...(process.platform === 'darwin' ? {
        titleBarStyle: 'hiddenInset'
      } : {})
    })

    this.registerWindow(this.mainWindowId, win, false, undefined, false)
    this.setupWindowEvents(win, this.mainWindowId, true, false, undefined, false)
    this.loadContent(win)

    return win
  }

  /**
   * 创建子窗口
   */
  createChildWindow(
    id: string,
    options: WindowOptions = {}
  ): BrowserWindow {
    const {
      width = 800,
      height = 600,
      minWidth = 400,
      minHeight = 300,
      title = 'Child Window',
      show = false,
      parent,
      modal = false,
      route,
      isChild = true,  // 默认为子窗口
      singleton = false  // 默认非单例
    } = options

    // 单例模式检查
    if (singleton) {
      const singletonKey = route || id
      const existingWindowId = this.singletonMap.get(singletonKey)
      
      if (existingWindowId && this.windows.has(existingWindowId)) {
        const existingWindow = this.windows.get(existingWindowId)!
        // 如果窗口已存在，聚焦并返回
        if (!existingWindow.isDestroyed()) {
          existingWindow.show()
          existingWindow.focus()
          console.log(`♻️  单例窗口已存在，聚焦: ${singletonKey}`)
          return existingWindow
        } else {
          // 窗口已销毁，清理映射
          this.singletonMap.delete(singletonKey)
        }
      }
    }

    // 检查窗口 ID 是否已存在
    if (this.windows.has(id)) {
      const existingWindow = this.windows.get(id)!
      if (!existingWindow.isDestroyed()) {
        existingWindow.show()
        existingWindow.focus()
        console.log(`⚠️  窗口 ID 已存在，聚焦: ${id}`)
        return existingWindow
      }
    }

    // 创建窗口配置
    const windowConfig: any = {
      width,
      height,
      minWidth,
      minHeight,
      title,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        preload: path.join(__dirname, '../preload/index.js'),
        sandbox: false,
        webSecurity: true
      },
      show,
      backgroundColor: '#ffffff'
    }

    // 根据 isChild 决定是否设置父窗口
    if (isChild) {
      windowConfig.parent = parent || this.getMainWindow()
      windowConfig.modal = modal
      const windowType = singleton ? '单例子窗口' : '子窗口'
      console.log(`👶 创建${windowType}: ${id}${modal ? ' (模态)' : ''}`)
    } else {
      const windowType = singleton ? '单例独立窗口' : '独立窗口'
      console.log(`🆓 创建${windowType}: ${id}`)
    }

    const win = new BrowserWindow(windowConfig)

    // 注册窗口
    this.registerWindow(id, win, singleton, route, isChild)
    this.setupWindowEvents(win, id, false, singleton, route, isChild)
    this.loadContent(win, route)

    return win
  }

  /**
   * 获取主窗口
   */
  getMainWindow(): BrowserWindow | null {
    return this.windows.get(this.mainWindowId) || null
  }

  /**
   * 获取指定窗口
   */
  getWindow(id: string): BrowserWindow | null {
    return this.windows.get(id) || null
  }

  /**
   * 获取所有窗口
   */
  getAllWindows(): BrowserWindow[] {
    return Array.from(this.windows.values())
  }

  /**
   * 关闭指定窗口
   */
  closeWindow(id: string): void {
    const win = this.windows.get(id)
    if (win && !win.isDestroyed()) {
      win.close()
    }
  }

  /**
   * 关闭所有窗口（除了主窗口）
   */
  closeAllChildWindows(): void {
    this.windows.forEach((win, id) => {
      if (id !== this.mainWindowId && !win.isDestroyed()) {
        win.destroy()
      }
    })
  }

  /**
   * 关闭所有窗口
   */
  closeAllWindows(): void {
    this.windows.forEach((win) => {
      if (!win.isDestroyed()) {
        win.destroy()
      }
    })
  }

  /**
   * 注册窗口
   */
  private registerWindow(
    id: string, 
    win: BrowserWindow, 
    singleton: boolean = false,
    route?: string,
    isChild: boolean = true
  ): void {
    this.windows.set(id, win)
    
    // 单例模式：记录映射
    if (singleton) {
      const singletonKey = route || id
      this.singletonMap.set(singletonKey, id)
      const windowType = isChild ? '单例子窗口' : '单例独立窗口'
      console.log(`✅ ${windowType}已创建: ${id} (键: ${singletonKey}, 总计: ${this.windows.size})`)
    } else {
      console.log(`✅ 窗口已创建: ${id} (总计: ${this.windows.size})`)
    }
  }

  /**
   * 注销窗口
   */
  private unregisterWindow(
    id: string,
    singleton: boolean = false,
    route?: string,
    isChild: boolean = true
  ): void {
    this.windows.delete(id)
    
    // 单例模式：清理映射
    if (singleton) {
      const singletonKey = route || id
      this.singletonMap.delete(singletonKey)
      const windowType = isChild ? '单例子窗口' : '单例独立窗口'
      console.log(`♻️  ${windowType}已销毁: ${id} (键: ${singletonKey}, 剩余: ${this.windows.size})`)
    } else {
      console.log(`♻️  窗口已销毁: ${id} (剩余: ${this.windows.size})`)
    }
  }

  /**
   * 设置窗口事件
   */
  private setupWindowEvents(
    win: BrowserWindow,
    id: string,
    isMainWindow: boolean,
    singleton: boolean = false,
    route?: string,
    isChild: boolean = true
  ): void {
    // 仅主窗口打开开发者工具 - 尽早打开
    if (isMainWindow) {
      const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL
      if (VITE_DEV_SERVER_URL) {
        win.webContents.openDevTools({ mode: 'right', activate: false })
      }
    }

    // 窗口准备好后显示
    win.once('ready-to-show', () => {
      win.show()
    })

    // 窗口关闭时清理
    win.on('closed', () => {
      this.unregisterWindow(id, singleton, route, isChild)
    })

    // 拦截新窗口
    win.webContents.setWindowOpenHandler(({ url }) => {
      if (url.startsWith('http')) {
        require('electron').shell.openExternal(url)
        return { action: 'deny' }
      }
      return { action: 'allow' }
    })
  }

  /**
   * 加载内容
   */
  private loadContent(win: BrowserWindow, route?: string): void {
    const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL

    // 构建完整的 URL（包含路由）
    const buildUrl = (baseUrl: string) => {
      if (route) {
        // 确保路由以 # 开头（哈希路由模式）
        const hash = route.startsWith('#') ? route : `#${route}`
        return `${baseUrl}${hash}`
      }
      return baseUrl
    }

    if (VITE_DEV_SERVER_URL) {
      // 开发环境
      const url = buildUrl(VITE_DEV_SERVER_URL)
      win.loadURL(url)
    } else {
      // 生产环境
      const filePath = path.join(__dirname, '../renderer/index.html')
      if (route) {
        // 使用 hash 参数
        win.loadFile(filePath, { hash: route.replace(/^#?\//, '') })
      } else {
        win.loadFile(filePath)
      }
    }
  }

  /**
   * 获取窗口数量
   */
  getWindowCount(): number {
    return this.windows.size
  }

  /**
   * 检查是否有打开的窗口
   */
  hasOpenWindows(): boolean {
    
    return this.windows.size > 0
  }

  /**
   * 检查单例窗口是否存在
   */
  hasSingletonWindow(key: string): boolean {
    const windowId = this.singletonMap.get(key)
    if (!windowId) return false
    
    const win = this.windows.get(windowId)
    return win !== undefined && !win.isDestroyed()
  }

  /**
   * 获取单例窗口
   */
  getSingletonWindow(key: string): BrowserWindow | null {
    const windowId = this.singletonMap.get(key)
    if (!windowId) return null
    
    const win = this.windows.get(windowId)
    return (win && !win.isDestroyed()) ? win : null
  }

  /**
   * 获取所有子窗口
   */
  getChildWindows(parent: BrowserWindow): BrowserWindow[] {
    const children: BrowserWindow[] = []
    this.windows.forEach((win) => {
      if (win.getParentWindow() === parent) {
        children.push(win)
      }
    })
    return children
  }

  /**
   * 获取所有独立窗口（无父窗口的非主窗口）
   */
  getIndependentWindows(): BrowserWindow[] {
    const independent: BrowserWindow[] = []
    this.windows.forEach((win, id) => {
      if (id !== this.mainWindowId && !win.getParentWindow()) {
        independent.push(win)
      }
    })
    
    return independent
  }
}

// 导出单例
export const windowManager = new WindowManager()

