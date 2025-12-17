# Preload 模块化组织

本项目采用模块化的方式组织 preload 代码，提高可维护性和扩展性。

## 📁 目录结构

```
electron/preload/
├── index.ts              # 主入口文件，负责组装和暴露 API
├── modules/              # API 模块目录
│   ├── app.ts           # 应用相关 API
│   ├── window.ts        # 窗口控制 API
│   ├── system.ts        # 系统信息 API
│   ├── dialog.ts        # 对话框 API
│   ├── ipc.ts           # 通用 IPC 通信 API
│   └── demo.ts          # 演示/示例 API
└── README.md            # 本文档
```

## 🎯 设计原则

1. **模块化**：按功能域拆分 API
2. **类型安全**：每个模块导出自己的类型
3. **单一职责**：每个模块只负责一类功能
4. **易于扩展**：添加新模块非常简单

## 📝 添加新模块

### 1. 创建模块文件

在 `modules/` 目录下创建新文件，例如 `clipboard.ts`:

```typescript
import { ipcRenderer } from 'electron'

/**
 * 剪贴板 API
 */
export const clipboardAPI = {
  /**
   * 读取文本
   */
  readText: () => ipcRenderer.invoke('clipboard:readText'),

  /**
   * 写入文本
   */
  writeText: (text: string) => ipcRenderer.invoke('clipboard:writeText', text)
}

/**
 * 剪贴板 API 类型定义
 */
export type ClipboardAPI = typeof clipboardAPI
```

### 2. 在主入口文件中导入

编辑 `index.ts`：

```typescript
import { clipboardAPI } from './modules/clipboard'

const electronAPI = {
  // ... 其他 API
  clipboard: clipboardAPI
}
```

### 3. 更新类型定义

编辑 `electron/types/electron.d.ts`：

```typescript
export interface ClipboardAPI {
  readText: () => Promise<string>
  writeText: (text: string) => Promise<void>
}

export interface ElectronAPI {
  // ... 其他 API
  clipboard: ClipboardAPI
}
```

### 4. 在主进程中添加处理器

编辑 `electron/main/index.ts`：

```typescript
import { clipboard } from 'electron'

ipcMain.handle('clipboard:readText', () => {
  return clipboard.readText()
})

ipcMain.handle('clipboard:writeText', (_, text: string) => {
  clipboard.writeText(text)
})
```

### 5. 在渲染进程中使用

```typescript
// 读取剪贴板
const text = await window.electronAPI.clipboard.readText()

// 写入剪贴板
await window.electronAPI.clipboard.writeText('Hello World')
```

## 🔄 模块示例

### 简单模块（只读数据）

```typescript
// modules/config.ts
export const configAPI = {
  appName: 'My Electron App',
  version: '1.0.0',
  isDev: process.env.NODE_ENV === 'development'
}

export type ConfigAPI = typeof configAPI
```

### IPC 通信模块

```typescript
// modules/file.ts
import { ipcRenderer } from 'electron'

export const fileAPI = {
  read: (path: string) => ipcRenderer.invoke('file:read', path),
  write: (path: string, data: string) => ipcRenderer.invoke('file:write', path, data),
  exists: (path: string) => ipcRenderer.invoke('file:exists', path)
}

export type FileAPI = typeof fileAPI
```

### 事件监听模块

```typescript
// modules/updater.ts
import { ipcRenderer } from 'electron'

export const updaterAPI = {
  checkForUpdates: () => ipcRenderer.invoke('updater:check'),
  
  onUpdateAvailable: (callback: (info: any) => void) => {
    const listener = (_: any, info: any) => callback(info)
    ipcRenderer.on('updater:available', listener)
    return () => ipcRenderer.removeListener('updater:available', listener)
  }
}

export type UpdaterAPI = typeof updaterAPI
```

## 🎨 最佳实践

### 1. 命名规范

- 模块文件：小写，短横线分隔，如 `file-system.ts`
- API 对象：`xxxAPI`，如 `fileSystemAPI`
- 类型定义：与 API 对象同名的类型

### 2. 文档注释

每个 API 方法都应该有 JSDoc 注释：

```typescript
/**
 * 读取文件内容
 * @param path 文件路径
 * @returns 文件内容
 */
read: (path: string) => ipcRenderer.invoke('file:read', path)
```

### 3. 错误处理

在模块中可以添加错误处理：

```typescript
export const fileAPI = {
  read: async (path: string) => {
    try {
      return await ipcRenderer.invoke('file:read', path)
    } catch (error) {
      console.error('读取文件失败:', error)
      throw error
    }
  }
}
```

### 4. 参数验证

对于复杂参数，可以添加验证：

```typescript
export const windowAPI = {
  create: (options?: WindowOptions) => {
    if (options?.width && options.width < 200) {
      console.warn('窗口宽度太小，已调整为 200')
      options.width = 200
    }
    return ipcRenderer.invoke('window:create', options)
  }
}
```

## 🔍 调试技巧

### 查看已暴露的 API

在渲染进程的控制台中：

```javascript
console.log(window.electronAPI)
console.log(Object.keys(window.electronAPI))
```

### 模块加载日志

主入口文件会在控制台输出：

```
✅ Electron API 已成功暴露到渲染进程
📦 可用模块: app, window, system, dialog, ipc, demo
```

## 📚 相关文档

- [Electron Security](https://www.electronjs.org/docs/latest/tutorial/security)
- [Context Isolation](https://www.electronjs.org/docs/latest/tutorial/context-isolation)
- [IPC Communication](https://www.electronjs.org/docs/latest/tutorial/ipc)

