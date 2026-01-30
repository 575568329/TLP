/**
 * AI 设置管理模块
 * 负责保存和读取用户的AI配置
 * 统一使用 uTools Storage API（与 storage.js 保持一致）
 */

/**
 * 获取uTools存储对象（与 storage.js 中的实现保持一致）
 */
function getStorage() {
  // 优先使用uTools的dbStorage，如果不存在则降级到localStorage
  if (window.utools && window.utools.dbStorage) {
    return window.utools.dbStorage
  }
  // 降级方案：使用localStorage
  return {
    getItem: (key) => Promise.resolve(localStorage.getItem(key)),
    setItem: (key, value) => Promise.resolve(localStorage.setItem(key, value)),
    removeItem: (key) => Promise.resolve(localStorage.removeItem(key))
  }
}

const STORAGE_KEYS = {
  AI_MODEL: 'tarot_ai_model',
  DAILY_AI_ENABLED: 'tarot_daily_ai_enabled',
  AI_DEPTH: 'tarot_ai_depth'
}

/**
 * 默认配置
 */
const DEFAULT_SETTINGS = {
  model: 'deepseek-v3',          // 默认AI模型
  dailyAIEnabled: true,          // 每日一卡是否启用AI解读
  depth: '详细'                   // 默认解读深度
}

/**
 * 获取AI模型设置
 * @returns {Promise<string>} AI模型ID
 */
export async function getAIModel() {
  try {
    const storage = getStorage()
    const value = await storage.getItem(STORAGE_KEYS.AI_MODEL)
    return value || DEFAULT_SETTINGS.model
  } catch (error) {
    console.error('获取AI模型失败:', error)
    return DEFAULT_SETTINGS.model
  }
}

/**
 * 保存AI模型设置
 * @param {string} modelId - AI模型ID
 * @returns {Promise<boolean>} 是否保存成功
 */
export async function setAIModel(modelId) {
  try {
    const storage = getStorage()
    await storage.setItem(STORAGE_KEYS.AI_MODEL, modelId)
    return true
  } catch (error) {
    console.error('保存AI模型失败:', error)
    return false
  }
}

/**
 * 获取每日一卡AI解读开关状态
 * @returns {Promise<boolean>} 是否启用
 */
export async function getDailyAIEnabled() {
  try {
    const storage = getStorage()
    const value = await storage.getItem(STORAGE_KEYS.DAILY_AI_ENABLED)
    return value !== null ? value === 'true' : DEFAULT_SETTINGS.dailyAIEnabled
  } catch (error) {
    console.error('获取每日AI开关失败:', error)
    return DEFAULT_SETTINGS.dailyAIEnabled
  }
}

/**
 * 设置每日一卡AI解读开关
 * @param {boolean} enabled - 是否启用
 * @returns {Promise<boolean>} 是否设置成功
 */
export async function setDailyAIEnabled(enabled) {
  try {
    const storage = getStorage()
    await storage.setItem(STORAGE_KEYS.DAILY_AI_ENABLED, String(enabled))
    return true
  } catch (error) {
    console.error('保存每日AI开关失败:', error)
    return false
  }
}

/**
 * 获取AI解读深度
 * @returns {Promise<string>} 深度设置
 */
export async function getAIDepth() {
  try {
    const storage = getStorage()
    const value = await storage.getItem(STORAGE_KEYS.AI_DEPTH)
    return value || DEFAULT_SETTINGS.depth
  } catch (error) {
    console.error('获取AI深度失败:', error)
    return DEFAULT_SETTINGS.depth
  }
}

/**
 * 设置AI解读深度
 * @param {string} depth - 深度设置
 * @returns {Promise<boolean>} 是否设置成功
 */
export async function setAIDepth(depth) {
  try {
    const storage = getStorage()
    await storage.setItem(STORAGE_KEYS.AI_DEPTH, depth)
    return true
  } catch (error) {
    console.error('保存AI深度失败:', error)
    return false
  }
}

/**
 * 重置所有AI设置为默认值
 * @returns {Promise<boolean>} 是否重置成功
 */
export async function resetAISettings() {
  try {
    const storage = getStorage()
    await storage.removeItem(STORAGE_KEYS.AI_MODEL)
    await storage.removeItem(STORAGE_KEYS.DAILY_AI_ENABLED)
    await storage.removeItem(STORAGE_KEYS.AI_DEPTH)
    return true
  } catch (error) {
    console.error('重置AI设置失败:', error)
    return false
  }
}

/**
 * 获取所有AI设置
 * @returns {Promise<Object>} AI设置对象
 */
export async function getAllAISettings() {
  return {
    model: await getAIModel(),
    dailyAIEnabled: await getDailyAIEnabled(),
    depth: await getAIDepth()
  }
}

/**
 * 批量设置AI配置
 * @param {Object} settings - 配置对象
 * @returns {Promise<boolean>} 是否设置成功
 */
export async function setAllAISettings(settings) {
  try {
    if (settings.model !== undefined) {
      await setAIModel(settings.model)
    }
    if (settings.dailyAIEnabled !== undefined) {
      await setDailyAIEnabled(settings.dailyAIEnabled)
    }
    if (settings.depth !== undefined) {
      await setAIDepth(settings.depth)
    }
    return true
  } catch (error) {
    console.error('批量保存AI设置失败:', error)
    return false
  }
}
