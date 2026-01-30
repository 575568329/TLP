// 全局语言管理
import { ref } from 'vue'

const LANGUAGE_STORAGE_KEY = 'tarot_language'

// 从 localStorage 读取已保存的语言
function getSavedLanguage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY)
      if (saved && (saved === 'zh' || saved === 'en')) {
        return saved
      }
    }
  } catch (error) {
    console.warn('读取语言设置失败:', error)
  }
  return 'zh' // 默认中文
}

// 响应式语言状态（初始化时从 localStorage 读取）
const language = ref(getSavedLanguage())

/**
 * 设置语言
 */
export function setLanguage(lang) {
  language.value = lang

  // 保存到 localStorage
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, lang)
    }
  } catch (error) {
    console.warn('保存语言设置失败:', error)
  }

  // 触发全局事件，通知所有组件
  window.dispatchEvent(new CustomEvent('language-changed', { detail: lang }))
}

/**
 * 获取当前语言
 */
export function getLanguage() {
  return language.value
}

/**
 * 切换语言
 */
export function toggleLanguage() {
  const newLang = language.value === 'zh' ? 'en' : 'zh'
  setLanguage(newLang)
  return newLang
}

/**
 * 监听语言变化
 * @returns {Function} 解绑函数
 */
export function onLanguageChanged(callback) {
  const handler = (event) => callback(event.detail)
  window.addEventListener('language-changed', handler)

  // 返回解绑函数
  return () => {
    window.removeEventListener('language-changed', handler)
  }
}

/**
 * 导出响应式语言状态（供组件使用）
 */
export { language }
