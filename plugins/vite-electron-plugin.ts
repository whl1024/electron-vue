import type { Plugin, ViteDevServer } from 'vite'
import type { ChildProcess } from 'child_process'
import { spawn } from 'cross-spawn'
import { build } from 'esbuild'
import { exec } from 'child_process'
import * as os from 'os'
import fs from 'fs'
import path from 'path'

interface ElectronPluginOptions {
  /**
   * 主进程入口文件
   */
  main?: string
  /**
   * 预加载脚本入口文件
   */
  preload?: string
  /**
   * 输出目录
   */
  outDir?: string
}

/**
 * Electron 构建和热重载插件
 */
export function electronPlugin(options: ElectronPluginOptions = {}): Plugin {
  const {
    main = 'electron/main/index.ts',
    preload = 'electron/preload/index.ts',
    outDir = 'build'
  } = options

  let electronProcess: ChildProcess | null = null
  let isDev = false
  let viteDevServerUrl = ''

  /**
   * 处理 Electron 进程退出
   */
  function handleElectronExit(code: number | null) {
    electronProcess = null
    
    // 用户主动关闭或异常退出
    if (code === null || code === 0) {
      console.log('\n👋 Electron 应用已关闭')
      process.exit(0)
    } else {
      console.error(`\n❌ Electron 进程异常退出，代码: ${code}`)
      console.log('💡 修复错误后，修改文件将自动重启\n')
    }
  }

  /**
   * 启动 Electron 进程
   */
  function startElectron(outfile: string, url: string): ChildProcess {
    console.log(`🚀 启动 Electron 应用 (URL: ${url})`)
    
    const child = spawn('electron', [outfile, url], {
      cwd: process.cwd(),
      stdio: ['inherit', 'inherit', 'pipe'], // 捕获 stderr 以过滤日志
      env: {
        ...process.env,
        ELECTRON_DISABLE_SECURITY_WARNINGS: 'true',
        // 抑制 DevTools 协议警告
        ELECTRON_ENABLE_LOGGING: isDev ? 'false' : undefined
      }
    })

    // 过滤 stderr 中的干扰日志
    if (child.stderr) {
      child.stderr.on('data', (data) => {
        const str = data.toString()
        // 忽略 Autofill 警告
        if (str.includes('Request Autofill.enable failed') || str.includes('Request Autofill.setAddresses failed')) {
          return
        }
        process.stderr.write(data)
      })
    }

    // 统一的退出处理
    child.on('exit', handleElectronExit)

    return child
  }

  /**
   * 停止 Electron 进程
   */
  function killElectronProcess(process: ChildProcess | null) {
    if (!process || !process.pid) return

    if (os.platform() === 'win32') {
      exec(`taskkill /pid ${process.pid} /f /t`, (error) => {
        if (error) {
          console.error('停止进程失败:', error)
        }
      })
    } else {
      process.kill()
    }
  }

  /**
   * 构建主进程
   */
  async function buildMain() {
    const mainPath = path.resolve(process.cwd(), main)
    const outFile = path.resolve(process.cwd(), outDir, 'main/index.js')

    // 获取 package.json 中的依赖
    const pkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf-8'))
    const external = ['electron', ...Object.keys(pkg.dependencies || {})]

    try {
      await build({
        entryPoints: [mainPath],
        bundle: true,
        platform: 'node',
        format: 'esm',
        target: 'node18',
        external,
        outfile: outFile,
        sourcemap: isDev,
        minify: !isDev,
        define: {
          'process.env.VITE_DEV_SERVER_URL': JSON.stringify(viteDevServerUrl)
        }
      })
      
      console.log('✅ 主进程构建完成')
    } catch (error) {
      console.error('❌ 主进程构建失败:', error)
      throw error
    }
  }

  /**
   * 构建预加载脚本
   */
  async function buildPreload() {
    const preloadPath = path.resolve(process.cwd(), preload)
    const outFile = path.resolve(process.cwd(), outDir, 'preload/index.js')

    // 获取 package.json 中的依赖
    const pkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf-8'))
    const external = ['electron', ...Object.keys(pkg.dependencies || {})]

    try {
      await build({
        entryPoints: [preloadPath],
        bundle: true,
        platform: 'node',
        format: 'esm',
        target: 'node18',
        external,
        outfile: outFile,
        sourcemap: isDev,
        minify: !isDev
      })
      
      console.log('✅ 预加载脚本构建完成')
    } catch (error) {
      console.error('❌ 预加载脚本构建失败:', error)
      throw error
    }
  }

  /**
   * 构建所有 Electron 进程
   */
  async function buildElectron() {
    console.log('🔨 构建 Electron 进程...')
    await Promise.all([buildMain(), buildPreload()])
  }

  /**
   * 等待服务器就绪
   */
  async function waitForServer(maxAttempts = 20): Promise<boolean> {
    const http = await import('http')
    const url = new URL(viteDevServerUrl)
    
    for (let i = 0; i < maxAttempts; i++) {
      try {
        const isReady = await new Promise<boolean>((resolve) => {
          const req = http.get({
            hostname: url.hostname,
            port: url.port,
            path: '/',
            timeout: 2000 // 增加超时时间
          }, (res) => {
            // 消耗响应数据，释放内存
            res.resume()
            // 只有返回 200 才算就绪
            resolve(res.statusCode === 200)
          })
          
          req.on('error', () => resolve(false))
          req.on('timeout', () => {
            req.destroy()
            resolve(false)
          })
        })
        
        if (isReady) {
          return true
        }
      } catch {
        // 继续重试
      }
      
      // 指数退避重试，避免请求过于频繁
      await new Promise(resolve => setTimeout(resolve, 100 * (i + 1)))
    }
    
    return false
  }

  /**
   * 重启 Electron（热重载）
   */
  async function restartElectron() {
    try {
      console.log('\n🔄 检测到 Electron 文件变化，重新构建...')
      
      // 重新构建
      await buildElectron()
      
      // 停止旧进程
      if (electronProcess) {
        // 移除退出监听器，防止触发 handleElectronExit
        electronProcess.removeAllListeners('exit')
        killElectronProcess(electronProcess)
      }
      
      // 等待进程完全退出
      await new Promise(resolve => setTimeout(resolve, 300))
      
      // 等待 Vite 服务器就绪
      console.log('⏳ 等待 Vite 服务器就绪...')
      const isReady = await waitForServer()
      
      if (!isReady) {
        console.warn('⚠️  Vite 服务器未响应，仍尝试启动 Electron')
      }
      
      // 启动新进程
      const outFile = path.resolve(process.cwd(), outDir, 'main/index.js')
      electronProcess = startElectron(outFile, viteDevServerUrl)
    } catch (error) {
      console.error('❌ 重启失败:', error)
    }
  }

  return {
    name: 'vite-electron-plugin',

    // 应用配置
    config(_config, { command }) {
      isDev = command === 'serve'
      
      if (isDev) {
        return {
          base: './',
          server: {
            port: 5173
          }
        }
      }
      
      return {
        base: './',
        build: {
          outDir: 'build/renderer',
          emptyOutDir: true
        }
      }
    },

    // 配置解析钩子
    async configResolved(config) {
      isDev = config.command === 'serve'
      
      if (isDev) {
        viteDevServerUrl = `http://localhost:${config.server.port || 5173}`
      }
    },

    // 开发服务器配置
    async configureServer(server: ViteDevServer) {
      const startFunc = () => {
        if (!server.httpServer) return

        const httpServer = server.httpServer

        // 等待服务器监听后启动 Electron
        httpServer.once('listening', async () => {
          // 动态获取实际端口
          const address = httpServer.address()
          const port = typeof address === 'string' ? 5173 : address?.port || 5173
          viteDevServerUrl = `http://localhost:${port}`
          
          console.log(`📡 Vite 开发服务器已就绪 (URL: ${viteDevServerUrl})`)
          
          // 构建 Electron 进程
          await buildElectron()
          
          // 启动 Electron
          const outFile = path.resolve(process.cwd(), outDir, 'main/index.js')
          electronProcess = startElectron(outFile, viteDevServerUrl)
        })

        // 处理服务器关闭
        httpServer.once('close', () => {
          killElectronProcess(electronProcess)
        })

        // 处理服务器错误
        httpServer.on('error', () => {
          killElectronProcess(electronProcess)
        })
      }

      startFunc()

      // 注册退出处理器
      const cleanup = () => {
        isRestarting = true // 避免退出时触发不必要的日志
        killElectronProcess(electronProcess)
        process.exit(0)
      }

      process.once('SIGINT', cleanup)
      process.once('SIGTERM', cleanup)
    },

    // 监听文件变化（热重载）
    async handleHotUpdate({ file, server }) {
      // 只处理 electron 目录下的文件
      if (!file.startsWith(path.resolve(process.cwd(), 'electron'))) {
        return // 返回 undefined，让 Vite 正常处理
      }

      // 异步处理，不阻塞 HMR
      setImmediate(() => restartElectron())

      // 返回空数组，阻止 Vite 进一步处理此文件
      return []
    },

    // 生产构建
    async buildStart() {
      if (!isDev) {
        await buildElectron()
      }
    }
  }
}
