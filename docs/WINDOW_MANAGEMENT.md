# 窗口管理详细指南

## 🪟 窗口类型

### 1. 子窗口（Child Window）

子窗口依赖于父窗口（通常是主窗口），具有以下特点：

**特性：**
- 🔗 依赖父窗口：父窗口关闭时，子窗口也会关闭
- 📍 相对位置：通常在父窗口附近打开
- 🎯 任务栏：在 macOS 上不会在 Dock 中单独显示
- 🔄 生命周期：与父窗口绑定

**使用场景：**
- 设置对话框
- 编辑器面板
- 临时工具窗口
- 信息展示窗口

**创建方式：**
```typescript
await window.electronAPI.window.create({
  title: '设置',
  width: 700,
  height: 500,
  route: '/settings',
  isChild: true  // 默认值，可省略
})
```

### 2. 独立窗口（Independent Window）

独立窗口不依赖任何父窗口，是完全独立的应用窗口。

**特性：**
- 🆓 完全独立：主窗口关闭不影响独立窗口
- 📍 独立位置：可以自由移动到任何位置
- 🎯 任务栏：在任务栏/Dock 中单独显示
- 🔄 独立生命周期：需要手动关闭

**使用场景：**
- 主编辑器窗口
- 独立的工作区
- 多文档界面
- 持久化工具窗口

**创建方式：**
```typescript
await window.electronAPI.window.create({
  title: '独立编辑器',
  width: 900,
  height: 700,
  route: '/editor',
  isChild: false  // 明确指定为独立窗口
})
```

### 3. 模态窗口（Modal Window）

模态窗口是特殊的子窗口，会阻止用户与父窗口交互。

**特性：**
- 🚫 阻塞父窗口：必须先处理模态窗口
- 📍 居中显示：通常在父窗口中央
- 🎯 强制关注：用户必须先处理该窗口
- 🔄 临时性：通常用于确认操作

**使用场景：**
- 确认对话框
- 登录窗口
- 重要警告
- 表单提交

**创建方式：**
```typescript
await window.electronAPI.window.create({
  title: '确认操作',
  width: 400,
  height: 300,
  route: '/confirm',
  isChild: true,
  modal: true  // 启用模态模式
})
```

## 🔄 窗口模式

### 1. 普通模式（Normal Mode）

每次调用 `create` 都会创建一个新窗口，即使参数相同。

**特点：**
- ✅ 允许多个相同窗口
- ✅ 灵活性高
- ⚠️ 可能导致重复窗口

**使用场景：**
- 多文档编辑
- 比较视图
- 多个独立任务

**示例：**
```typescript
// 可以打开多个
await window.electronAPI.window.create({
  title: '文档1',
  route: '/document'
})

await window.electronAPI.window.create({
  title: '文档2',
  route: '/document'
})
// 会创建两个窗口
```

### 2. 单例模式（Singleton Mode）

同一个标识（route 或 id）只能存在一个窗口，重复打开会聚焦现有窗口。

**特点：**
- ✅ 避免重复窗口
- ✅ 用户体验好
- ✅ 节省资源

**使用场景：**
- 设置页面
- 关于页面
- 系统工具窗口
- 只需一个实例的功能

**示例：**
```typescript
// 第一次打开：创建新窗口
await window.electronAPI.window.create({
  title: '设置',
  route: '/settings',
  singleton: true  // 启用单例模式
})

// 第二次打开：聚焦现有窗口，不创建新窗口
await window.electronAPI.window.create({
  title: '设置',
  route: '/settings',
  singleton: true
})
```

**单例键（Singleton Key）：**
- 如果指定了 `route`，使用 route 作为单例键
- 如果没有 route，使用窗口 ID 作为单例键
- 相同单例键的窗口只能存在一个

## 📊 窗口组合模式

### 模式对比表

| 组合 | isChild | singleton | 特点 | 适用场景 |
|------|---------|-----------|------|----------|
| 普通子窗口 | true | false | 依赖主窗口，可多开 | 编辑器面板、工具窗口 |
| 单例子窗口 | true | true | 依赖主窗口，只能一个 | 设置、关于 |
| 独立窗口 | false | false | 完全独立，可多开 | 多文档编辑器 |
| **单例独立窗口** | **false** | **true** | **完全独立，只能一个** | **主控制台、调试器、工具面板** |
| 模态窗口 | true | - | 阻塞父窗口 | 确认对话框 |

> 💡 **提示**：独立窗口（`isChild: false`）也完全支持单例模式（`singleton: true`），这样可以创建既独立于主窗口又保持唯一性的窗口。

### 实际案例

#### 案例1：文本编辑器

```typescript
// 主窗口
const mainWindow = windowManager.createMainWindow()

// 独立的文档窗口（可以打开多个）
await window.electronAPI.window.create({
  title: '文档1.txt',
  route: '/editor',
  isChild: false,  // 独立窗口
  singleton: false  // 允许多个
})

// 单例的设置窗口（只能一个）
await window.electronAPI.window.create({
  title: '设置',
  route: '/settings',
  isChild: true,   // 子窗口
  singleton: true  // 单例
})
```

#### 案例2：IDE 工作区

```typescript
// 主编辑器（独立窗口，可以打开多个文件）
await window.electronAPI.window.create({
  title: 'Workspace',
  route: '/workspace',
  isChild: false,
  singleton: false
})

// 调试窗口（单例独立窗口）
// 关键：独立于主窗口，主窗口关闭不影响它
//       同时只能存在一个，重复打开会聚焦
await window.electronAPI.window.create({
  title: 'Debugger',
  route: '/debugger',
  isChild: false,   // 独立窗口
  singleton: true   // 单例模式
})

// 设置（模态子窗口）
await window.electronAPI.window.create({
  title: 'Preferences',
  route: '/preferences',
  isChild: true,
  modal: true
})
```

#### 案例3：单例独立窗口的实际应用

```typescript
// 场景：需要一个持久化的工具窗口，不受主窗口影响

// 第一次打开：创建调试控制台（独立窗口 + 单例）
await window.electronAPI.window.create({
  title: 'Debug Console',
  route: '/debug',
  isChild: false,   // 不依赖主窗口，主窗口关闭后仍保留
  singleton: true   // 只能有一个实例
})

// 关闭主窗口 -> 调试控制台仍然运行

// 再次尝试打开：会聚焦现有的调试控制台，而不是创建新窗口
await window.electronAPI.window.create({
  title: 'Debug Console',
  route: '/debug',
  isChild: false,
  singleton: true   // 聚焦现有窗口
})

// 优势：
// 1. 独立性：不受主窗口生命周期影响
// 2. 唯一性：避免多个相同的工具窗口
// 3. 持久性：可以长期保持运行状态
```

## 🎯 最佳实践

### 1. 选择合适的窗口类型

```typescript
// ✅ 好：设置页面使用单例子窗口
await window.electronAPI.window.create({
  route: '/settings',
  isChild: true,
  singleton: true
})

// ❌ 差：设置页面使用普通窗口（可能打开多个）
await window.electronAPI.window.create({
  route: '/settings',
  isChild: true,
  singleton: false
})
```

### 2. 合理使用独立窗口

```typescript
// ✅ 好：需要持久化的工作窗口使用独立窗口
await window.electronAPI.window.create({
  route: '/editor',
  isChild: false
})

// ❌ 差：临时对话框使用独立窗口
await window.electronAPI.window.create({
  route: '/alert',
  isChild: false  // 应该使用子窗口
})
```

### 3. 注意生命周期

```typescript
// ⚠️ 注意：关闭主窗口会关闭所有子窗口
// 但不会关闭独立窗口

// 子窗口会被关闭
await window.electronAPI.window.create({
  route: '/panel',
  isChild: true
})

// 独立窗口不会被关闭
await window.electronAPI.window.create({
  route: '/editor',
  isChild: false
})
```

### 4. 单例模式使用技巧

```typescript
// ✅ 好：使用有意义的 route 作为单例键
await window.electronAPI.window.create({
  route: '/settings',  // 单例键：/settings
  singleton: true
})

// ✅ 好：相同功能的窗口使用相同的 route
await window.electronAPI.window.create({
  route: '/settings',  // 会聚焦现有窗口
  singleton: true
})

// ⚠️ 注意：不同 route 会创建不同的单例窗口
await window.electronAPI.window.create({
  route: '/preferences',  // 单例键：/preferences（不同的窗口）
  singleton: true
})
```

## 🔍 调试技巧

### 查看窗口状态

```typescript
// 在主进程中
import { windowManager } from './window-manager'

// 获取所有窗口
const allWindows = windowManager.getAllWindows()
console.log('总窗口数:', allWindows.length)

// 获取子窗口
const mainWindow = windowManager.getMainWindow()
const children = windowManager.getChildWindows(mainWindow)
console.log('子窗口数:', children.length)

// 获取独立窗口
const independent = windowManager.getIndependentWindows()
console.log('独立窗口数:', independent.length)

// 检查单例窗口
const hasSingleton = windowManager.hasSingletonWindow('/settings')
console.log('设置窗口存在:', hasSingleton)
```

### 日志输出

窗口管理器会自动输出详细日志：

```
✅ 窗口已创建: window-123 (总计: 2)
👶 创建子窗口: settings
✅ 单例窗口已创建: settings-singleton (键: /settings, 总计: 3)
♻️  单例窗口已存在，聚焦: /settings
🆓 创建独立窗口: editor-1
♻️  窗口已销毁: window-123 (剩余: 2)
```

## 📚 API 参考

### WindowOptions 接口

```typescript
interface WindowOptions {
  width?: number           // 窗口宽度（默认：800）
  height?: number          // 窗口高度（默认：600）
  minWidth?: number        // 最小宽度（默认：400）
  minHeight?: number       // 最小高度（默认：300）
  title?: string           // 窗口标题
  show?: boolean           // 是否立即显示（默认：false）
  parent?: BrowserWindow   // 父窗口（自动设置）
  modal?: boolean          // 是否为模态窗口（默认：false）
  route?: string           // Vue Router 路径
  isChild?: boolean        // 是否为子窗口（默认：true）
  singleton?: boolean      // 是否为单例（默认：false）
}
```

### 创建窗口

```typescript
window.electronAPI.window.create(options: WindowOptions): Promise<{
  id: string
  success: boolean
}>
```

### 窗口管理方法

```typescript
// 获取所有窗口
windowManager.getAllWindows(): BrowserWindow[]

// 获取子窗口
windowManager.getChildWindows(parent: BrowserWindow): BrowserWindow[]

// 获取独立窗口
windowManager.getIndependentWindows(): BrowserWindow[]

// 检查单例窗口
windowManager.hasSingletonWindow(key: string): boolean

// 获取单例窗口
windowManager.getSingletonWindow(key: string): BrowserWindow | null

// 关闭所有子窗口
windowManager.closeAllChildWindows(): void

// 关闭所有窗口
windowManager.closeAllWindows(): void
```

## ⚠️ 注意事项

1. **父窗口关闭**：所有子窗口会自动关闭，但独立窗口不受影响
2. **单例键冲突**：确保不同功能使用不同的 route 或 id
3. **模态窗口**：必须是子窗口（`isChild: true`）
4. **内存管理**：独立窗口需要手动关闭，否则会一直占用内存
5. **窗口数量**：建议限制同时打开的窗口数量，避免资源占用过多

## 🔗 相关文档

- [Electron BrowserWindow](https://www.electronjs.org/docs/latest/api/browser-window)
- [窗口管理器源码](../electron/main/window-manager.ts)
- [Vue Router 集成](../README.md#vue-router)

