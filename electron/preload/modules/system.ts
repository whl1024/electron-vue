/**
 * 系统信息 API
 */
export const systemAPI = {
  /**
   * 平台信息
   */
  platform: process.platform,

  /**
   * 架构信息
   */
  arch: process.arch,

  /**
   * 版本信息
   */
  versions: {
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    node: process.versions.node,
    v8: process.versions.v8
  },

  /**
   * 环境变量（只读）
   */
  env: {
    NODE_ENV: process.env.NODE_ENV || 'production'
  }
}

/**
 * 系统 API 类型定义
 */
export type SystemAPI = typeof systemAPI

