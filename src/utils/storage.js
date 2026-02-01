// 本地存储工具 - 使用uTools存储API
const STORAGE_KEY = 'tarot_history'

/**
 * 获取uTools存储对象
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

/**
 * 保存抽取记录
 */
export async function saveDrawRecord(cards, selectedCard, aiReading = null) {
  const history = await getHistory()
  const record = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    date: new Date().toLocaleString('zh-CN'),
    drawnCards: cards.map(card => ({
      name: card.name,
      name_short: card.name_short,
      type: card.type,
      suit: card.suit,  // 保存suit字段，用于英文数据的小阿尔卡那识别
      meaning_up: card.meaning_up,
      meaning_rev: card.meaning_rev,
      desc: card.desc
    })),
    selectedCard: {
      name: selectedCard.name,
      name_short: selectedCard.name_short,
      type: selectedCard.type,
      suit: selectedCard.suit,  // 保存suit字段
      meaning_up: selectedCard.meaning_up,
      meaning_rev: selectedCard.meaning_rev,
      desc: selectedCard.desc
    },
    aiReading: aiReading // 添加AI解读内容
  }
  history.unshift(record)
  // 最多保存100条记录
  if (history.length > 100) {
    history.pop()
  }

  const storage = getStorage()
  await storage.setItem(STORAGE_KEY, JSON.stringify(history))
  return record
}

/**
 * 更新历史记录的AI解读
 */
export async function updateHistoryAIReading(recordId, aiReading) {
  const history = await getHistory()
  const record = history.find(r => r.id === recordId)
  if (record) {
    record.aiReading = aiReading
    const storage = getStorage()
    await storage.setItem(STORAGE_KEY, JSON.stringify(history))
    return record
  }
  return null
}

/**
 * 获取历史记录
 */
export async function getHistory() {
  try {
    const storage = getStorage()
    const data = await storage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('读取历史记录失败:', error)
    return []
  }
}

/**
 * 清空历史记录
 */
export async function clearHistory() {
  const storage = getStorage()
  await storage.removeItem(STORAGE_KEY)
}

/**
 * 删除单条记录
 */
export async function deleteRecord(id) {
  const history = await getHistory()
  const filtered = history.filter(record => record.id !== id)
  const storage = getStorage()
  await storage.setItem(STORAGE_KEY, JSON.stringify(filtered))
}

// ==================== 收藏功能 ====================

const FAVORITES_KEY = 'tarot_favorites'

/**
 * 获取收藏列表
 */
export async function getFavorites() {
  const storage = getStorage()
  const data = await storage.getItem(FAVORITES_KEY)
  return data ? JSON.parse(data) : []
}

/**
 * 添加收藏
 */
export async function addFavorite(card) {
  const favorites = await getFavorites()
  const favorite = {
    name_short: card.name_short,
    name: card.name,
    type: card.type,
    addedAt: new Date().toISOString()
  }

  // 检查是否已收藏
  const exists = favorites.some(f => f.name_short === card.name_short)
  if (!exists) {
    favorites.unshift(favorite)
    const storage = getStorage()
    await storage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
  }
  return favorite
}

/**
 * 移除收藏
 */
export async function removeFavorite(nameShort) {
  const favorites = await getFavorites()
  const filtered = favorites.filter(f => f.name_short !== nameShort)
  const storage = getStorage()
  await storage.setItem(FAVORITES_KEY, JSON.stringify(filtered))
}

/**
 * 检查是否已收藏
 */
export async function isFavorite(nameShort) {
  const favorites = await getFavorites()
  return favorites.some(f => f.name_short === nameShort)
}

/**
 * 切换收藏状态
 */
export async function toggleFavorite(card) {
  const favorited = await isFavorite(card.name_short)
  if (favorited) {
    await removeFavorite(card.name_short)
    return false
  } else {
    await addFavorite(card)
    return true
  }
}

// ==================== 每日一牌功能 ====================

const DAILY_CARD_KEY = 'tarot_daily_card'

/**
 * 获取今天的日期字符串
 */
function getTodayKey() {
  return new Date().toLocaleDateString('zh-CN')
}

/**
 * 获取今日的牌
 */
export async function getDailyCard() {
  const storage = getStorage()
  const data = await storage.getItem(DAILY_CARD_KEY)
  if (data) {
    const parsed = JSON.parse(data)
    // 检查是否是今天的
    if (parsed.dateKey === getTodayKey()) {
      return parsed.card
    }
  }
  return null
}

/**
 * 保存今日的牌
 */
export async function saveDailyCard(card) {
  const data = {
    dateKey: getTodayKey(),
    card: {
      name: card.name,
      name_short: card.name_short,
      type: card.type,
      meaning_up: card.meaning_up,
      meaning_rev: card.meaning_rev,
      desc: card.desc
    },
    savedAt: new Date().toISOString()
  }
  const storage = getStorage()
  await storage.setItem(DAILY_CARD_KEY, JSON.stringify(data))
  return data
}

/**
 * 检查今日是否已抽牌
 */
export async function hasDrawnToday() {
  const card = await getDailyCard()
  return card !== null
}

// ==================== 牌阵选择功能 ====================

const SPREAD_SELECTION_KEY = 'tarot_spread_selection'

/**
 * 获取保存的牌阵选择
 */
export async function getSpreadSelection() {
  const storage = getStorage()
  const data = await storage.getItem(SPREAD_SELECTION_KEY)
  return data ? JSON.parse(data) : null
}

/**
 * 保存牌阵选择
 */
export async function saveSpreadSelection(spread) {
  const data = {
    id: spread.id,
    name: spread.name,
    nameEn: spread.nameEn,
    icon: spread.icon,
    cardCount: spread.cardCount,
    isDaily: spread.isDaily || false
  }
  const storage = getStorage()
  await storage.setItem(SPREAD_SELECTION_KEY, JSON.stringify(data))
  return data
}

// ==================== 每日AI解读缓存功能 ====================

const DAILY_AI_READING_KEY = 'tarot_daily_ai_reading'

/**
 * 获取每日AI解读缓存
 * @returns {Object|null} 缓存的AI解读数据
 */
export async function getDailyAIReading() {
  const storage = getStorage()
  const data = await storage.getItem(DAILY_AI_READING_KEY)
  if (data) {
    const parsed = JSON.parse(data)
    // 检查是否是今天的
    if (parsed.dateKey === getTodayKey()) {
      return parsed
    }
  }
  return null
}

/**
 * 保存每日AI解读
 * @param {Object} readingData - AI解读数据
 * @param {string} readingData.content - 解读内容
 * @param {string} readingData.model - 使用的AI模型
 * @param {boolean} readingData.isPartial - 是否是降级方案
 */
export async function saveDailyAIReading(readingData) {
  const data = {
    dateKey: getTodayKey(),
    reading: readingData.content,
    model: readingData.model,
    isPartial: readingData.isPartial || false,
    savedAt: new Date().toISOString(),
    readingTime: new Date().toLocaleString('zh-CN')
  }
  const storage = getStorage()
  await storage.setItem(DAILY_AI_READING_KEY, JSON.stringify(data))
  return data
}

/**
 * 检查今日是否有AI解读缓存
 * @returns {Promise<boolean>} 是否有缓存
 */
export async function hasDailyAIReading() {
  const cached = await getDailyAIReading()
  return cached !== null
}

/**
 * 清除每日AI解读缓存
 */
export async function clearDailyAIReading() {
  const storage = getStorage()
  await storage.removeItem(DAILY_AI_READING_KEY)
}

/**
 * 清除每日一抽数据（测试用）
 */
export async function clearDailyCard() {
  const storage = getStorage()
  await storage.removeItem(DAILY_CARD_KEY)
}

/**
 * 清除所有每日一抽相关数据（包括每日卡牌和AI解读）
 */
export async function clearAllDailyData() {
  await clearDailyCard()
  await clearDailyAIReading()
}

// ==================== 牌库抽取状态功能 ====================

const DRAWN_CARDS_KEY = 'tarot_drawn_cards_collection'

/**
 * 获取已抽取的卡牌集合
 * 如果集合为空，尝试从历史记录中导入一次
 */
export async function getDrawnCardsCollection() {
  const storage = getStorage()
  const data = await storage.getItem(DRAWN_CARDS_KEY)

  if (data) {
    // 已有抽取状态集合，直接返回
    return new Set(JSON.parse(data))
  } else {
    // 首次使用，从历史记录中导入已抽取的卡牌
    const history = await getHistory()
    const drawnSet = new Set()

    // 遍历历史记录，收集所有抽取过的卡牌
    for (const record of history) {
      if (record.drawnCards && Array.isArray(record.drawnCards)) {
        record.drawnCards.forEach(card => {
          if (card.name_short) {
            drawnSet.add(card.name_short)
          }
        })
      }
    }

    // 保存到独立的抽取状态集合中
    if (drawnSet.size > 0) {
      await saveDrawnCardsCollection(drawnSet)
    }

    return drawnSet
  }
}

/**
 * 保存已抽取的卡牌集合
 */
async function saveDrawnCardsCollection(collection) {
  const storage = getStorage()
  await storage.setItem(DRAWN_CARDS_KEY, JSON.stringify(Array.from(collection)))
}

/**
 * 标记卡牌为已抽取
 */
export async function markCardAsDrawn(nameShort) {
  const collection = await getDrawnCardsCollection()
  if (!collection.has(nameShort)) {
    collection.add(nameShort)
    await saveDrawnCardsCollection(collection)
  }
}

/**
 * 批量标记卡牌为已抽取
 */
export async function markCardsAsDrawn(nameShorts) {
  const collection = await getDrawnCardsCollection()
  let hasNew = false
  nameShorts.forEach(nameShort => {
    if (!collection.has(nameShort)) {
      collection.add(nameShort)
      hasNew = true
    }
  })
  if (hasNew) {
    await saveDrawnCardsCollection(collection)
  }
}

/**
 * 检查卡牌是否已被抽取
 */
export async function isCardDrawn(nameShort) {
  const collection = await getDrawnCardsCollection()
  return collection.has(nameShort)
}

/**
 * 获取已抽取卡牌的数量
 */
export async function getDrawnCardsCount() {
  const collection = await getDrawnCardsCollection()
  return collection.size
}

/**
 * 清空已抽取的卡牌集合
 */
export async function clearDrawnCardsCollection() {
  const storage = getStorage()
  await storage.removeItem(DRAWN_CARDS_KEY)
}


