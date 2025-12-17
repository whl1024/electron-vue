import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { electronPlugin } from './plugins/vite-electron-plugin'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    electronPlugin({
      main: 'electron/main/index.ts',
      preload: 'electron/preload/index.ts',
      outDir: 'build'
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@electron': path.resolve(__dirname, 'electron')
    }
  },
  // 构建优化
  build: {
    // 目标环境：Electron 使用较新的 Chromium，可直接使用 esnext
    target: 'esnext',
    // 确保输出目录在构建前清空
    emptyOutDir: true
  }
})
