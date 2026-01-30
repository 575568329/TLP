/**
 * 全局 AI 状态管理
 * 在应用初始化时统一检查 AI 可用性，避免重复检查
 */
import { ref } from 'vue'
import { isAIAvailable, getAvailableAIModels } from './ai.js'

// 全局 AI 可用性状态
export const aiAvailable = ref(false)

// AI 模型列表缓存
export const aiModels = ref([])

// 初始化状态
export const aiInitialized = ref(false)

/**
 * 初始化 AI 服务（应用启动时调用一次）
 */
export async function initializeAIService() {
  if (aiInitialized.value) {
    return
  }

  try {
    if (import.meta.env.DEV) console.log('🔮 正在初始化 AI 服务...')

    // 检查 AI 可用性
    aiAvailable.value = isAIAvailable()
    if (import.meta.env.DEV) console.log(`AI 可用性检查结果: ${aiAvailable.value}`)

    // 如果可用，预加载模型列表
    if (aiAvailable.value) {
      const models = await getAvailableAIModels()
      aiModels.value = models
      if (import.meta.env.DEV) console.log(`已加载 ${models.length} 个 AI 模型`)
    }

    aiInitialized.value = true
    if (import.meta.env.DEV) console.log('✅ AI 服务初始化完成')
  } catch (error) {
    console.error('❌ AI 服务初始化失败:', error)
    aiAvailable.value = false
    aiModels.value = []
    aiInitialized.value = true
  }
}

/**
 * 获取 AI 状态（供组件使用）
 */
export function getAIState() {
  return {
    available: aiAvailable.value,
    models: aiModels.value,
    initialized: aiInitialized.value
  }
}
