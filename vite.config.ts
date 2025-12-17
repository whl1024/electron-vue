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
  // 开发服务器配置
  server: {
    port: 5173,
    strictPort: true
  },
  // 构建优化
  build: {
    // 生产环境移除 console
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    },
    // 代码分割
    rollupOptions: {
      output: {
        manualChunks: {
          'vue-vendor': ['vue']
        },
        // 优化 chunk 命名
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]'
      }
    },
    // chunk 大小警告限制
    chunkSizeWarningLimit: 1000
  }
})
