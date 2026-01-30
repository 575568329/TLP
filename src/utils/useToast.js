/**
 * Toast 提示工具
 * 提供全局的 Toast 提示功能
 */
import { createApp, h } from 'vue'
import Toast from '../components/Toast.vue'

let toastInstance = null
let toastContainer = null

/**
 * 显示 Toast 提示
 * @param {Object} options - Toast 配置
 * @param {string} options.message - 提示消息
 * @param {string} options.type - 类型: 'info' | 'success' | 'warning' | 'error'
 * @param {number} options.duration - 持续时间（毫秒）
 */
export function showToast(options) {
  const { message, type = 'info', duration = 3000 } = options

  // 创建容器（如果不存在）
  if (!toastContainer) {
    toastContainer = document.createElement('div')
    toastContainer.id = 'toast-container'
    document.body.appendChild(toastContainer)
  }

  // 清除之前的实例
  if (toastInstance) {
    toastInstance.unmount()
  }

  // 创建新的 Toast 实例
  const toastApp = createApp({
    render() {
      return h(Toast, {
        message,
        type,
        duration,
        show: true,
        'onUpdate:show': (val) => {
          if (!val) {
            toastApp.unmount()
            toastInstance = null
          }
        }
      })
    }
  })

  toastInstance = toastApp
  toastApp.mount(toastContainer)
}

/**
 * 快捷方法 - 显示信息提示
 */
export function showInfo(message, duration) {
  showToast({ message, type: 'info', duration })
}

/**
 * 快捷方法 - 显示成功提示
 */
export function showSuccess(message, duration) {
  showToast({ message, type: 'success', duration })
}

/**
 * 快捷方法 - 显示警告提示
 */
export function showWarning(message, duration) {
  showToast({ message, type: 'warning', duration })
}

/**
 * 快捷方法 - 显示错误提示
 */
export function showError(message, duration) {
  showToast({ message, type: 'error', duration })
}

export default {
  showToast,
  showInfo,
  showSuccess,
  showWarning,
  showError
}
