/**
 * 主题管理工具
 * Theme Management Utility
 */

const THEME_STORAGE_KEY = 'tarot_theme'
const DEFAULT_THEME = 'mystic'

/**
 * 所有可用主题
 */
export const themes = {
  mystic: {
    name: '神秘',
    nameEn: 'Mystic',
    icon: '🔮',
    bgGradient: 'linear-gradient(135deg, #0a0a1a 0%, #1a1a3e 25%, #16213e 50%, #0f3460 75%, #1a1a2e 100%)',
    accentColor: '#f39c12'
  },
  forest: {
    name: '森林',
    nameEn: 'Forest',
    icon: '🌲',
    bgGradient: 'linear-gradient(135deg, #1a2f1a, #2d4a2d, #1a3a1a)',
    accentColor: '#27ae60'
  },
  ocean: {
    name: '海洋',
    nameEn: 'Ocean',
    icon: '🌊',
    bgGradient: 'linear-gradient(135deg, #0a1a2a, #1a3a4a, #0f2a3a)',
    accentColor: '#3498db'
  },
  sunset: {
    name: '日落',
    nameEn: 'Sunset',
    icon: '🌅',
    bgGradient: 'linear-gradient(135deg, #2a1a0a, #4a2a1a, #3a1a0a)',
    accentColor: '#e74c3c'
  },
  dark: {
    name: '暗黑',
    nameEn: 'Dark',
    icon: '🌑',
    bgGradient: 'linear-gradient(135deg, #000000, #1a1a1a, #0a0a0a)',
    accentColor: '#f39c12'
  }
}

/**
 * 获取当前主题
 */
export function getTheme() {
  try {
    // 优先从 localStorage 读取
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY)
    if (savedTheme && themes[savedTheme]) {
      return savedTheme
    }
  } catch (error) {
    console.error('读取主题失败:', error)
  }
  return DEFAULT_THEME
}

/**
 * 设置主题
 */
export function setTheme(themeName) {
  if (!themes[themeName]) {
    console.warn(`主题 ${themeName} 不存在`)
    return
  }

  // 设置 data-theme 属性
  document.documentElement.setAttribute('data-theme', themeName)

  // 保存到 localStorage
  try {
    localStorage.setItem(THEME_STORAGE_KEY, themeName)
  } catch (error) {
    console.error('保存主题失败:', error)
  }

  // 触发主题变化事件
  window.dispatchEvent(new CustomEvent('theme-changed', {
    detail: { theme: themeName }
  }))
}

/**
 * 初始化主题
 */
export function initTheme() {
  const theme = getTheme()
  setTheme(theme)
}

/**
 * 获取所有主题列表
 */
export function getThemeList() {
  return Object.entries(themes).map(([key, value]) => ({
    key,
    ...value
  }))
}

/**
 * 监听主题变化
 */
export function onThemeChanged(callback) {
  const handler = (event) => {
    callback(event.detail.theme)
  }
  window.addEventListener('theme-changed', handler)
  return () => window.removeEventListener('theme-changed', handler)
}

/**
 * 获取当前主题配置
 */
export function getCurrentThemeConfig() {
  const themeName = getTheme()
  return themes[themeName] || themes[DEFAULT_THEME]
}
