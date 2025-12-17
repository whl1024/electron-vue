import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import { windowManager } from './window-manager'

/**
 * 应用初始化
 */
async function initialize() {
  // 使用窗口管理器创建主窗口
  windowManager.createMainWindow()
}

/**
 * 应用就绪事件
 */
app.whenReady().then(() => {
  console.log('🚀 Electron 应用启动')
  console.log('📦 Electron 版本:', process.versions.electron)
  console.log('📦 Node 版本:', process.versions.node)
  console.log('📦 Chrome 版本:', process.versions.chrome)

  initialize()

  // macOS 特定：点击 dock 图标时重新创建窗口
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      initialize()
    }
  })
})

/**
 * 所有窗口关闭事件
 */
app.on('window-all-closed', () => {
  // macOS 下除非用户明确退出，否则保持应用运行
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

/**
 * IPC 通信示例
 */

// 获取应用版本
ipcMain.handle('app:getVersion', () => {
  return app.getVersion()
})

// 获取应用路径
ipcMain.handle('app:getPath', (_, name: string) => {
  return app.getPath(name as any)
})

// 最小化窗口
ipcMain.handle('window:minimize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  win?.minimize()
})

// 最大化/还原窗口
ipcMain.handle('window:maximize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (win?.isMaximized()) {
    win.unmaximize()
    return false
  } else {
    win?.maximize()
    return true
  }
})

// 关闭窗口
ipcMain.handle('window:close', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  win?.close()
})

// 检查是否最大化
ipcMain.handle('window:isMaximized', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  return win?.isMaximized() || false
})

// 创建新窗口
ipcMain.handle('window:create', (event, options) => {
  const id = `window-${Date.now()}`
  const win = windowManager.createChildWindow(id, options)
  return { id, success: true }
})

// 获取所有窗口信息
ipcMain.handle('window:getAll', () => {
  const windows = windowManager.getAllWindows()
  return windows.map(win => ({
    id: win.id,
    title: win.getTitle(),
    bounds: win.getBounds()
  }))
})

// 关闭所有子窗口
ipcMain.handle('window:closeAllChildren', () => {
  windowManager.closeAllChildWindows()
})

// 示例：处理异步任务
ipcMain.handle('demo:asyncTask', async (_, data: any) => {
  console.log('收到来自渲染进程的数据:', data)
  
  // 模拟异步操作
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  return {
    success: true,
    message: '任务完成',
    timestamp: Date.now()
  }
})

/**
 * 对话框相关处理器
 */

// 显示信息对话框
ipcMain.handle('dialog:showMessage', async (event, options) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (!win) return { response: 0 }
  
  const result = await dialog.showMessageBox(win, {
    type: options.type || 'info',
    title: options.title,
    message: options.message,
    buttons: options.buttons || ['确定']
  })
  
  return result
})

// 显示确认对话框
ipcMain.handle('dialog:showConfirm', async (event, { message, title }) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (!win) return false
  
  const result = await dialog.showMessageBox(win, {
    type: 'question',
    title: title || '确认',
    message,
    buttons: ['取消', '确定'],
    defaultId: 1,
    cancelId: 0
  })
  
  return result.response === 1
})

// 打开文件选择对话框
ipcMain.handle('dialog:showOpenDialog', async (event, options = {}) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (!win) return { canceled: true, filePaths: [] }
  
  return await dialog.showOpenDialog(win, options)
})

// 打开保存文件对话框
ipcMain.handle('dialog:showSaveDialog', async (event, options = {}) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (!win) return { canceled: true }
  
  return await dialog.showSaveDialog(win, options)
})

/**
 * 进程异常处理
 */
process.on('uncaughtException', (error) => {
  console.error('未捕获的异常:', error)
})

process.on('unhandledRejection', (reason) => {
  console.error('未处理的 Promise 拒绝:', reason)
})

