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
export async function saveDrawRecord(cards, selectedCard) {
  const history = await getHistory()
  const record = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    date: new Date().toLocaleString('zh-CN'),
    drawnCards: cards.map(card => ({
      name: card.name,
      name_short: card.name_short,
      type: card.type
    })),
    selectedCard: {
      name: selectedCard.name,
      name_short: selectedCard.name_short,
      type: selectedCard.type,
      meaning_up: selectedCard.meaning_up,
      meaning_rev: selectedCard.meaning_rev,
      desc: selectedCard.desc
    }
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
 * 获取历史记录
 */
export async function getHistory() {
  const storage = getStorage()
  const data = await storage.getItem(STORAGE_KEY)
  return data ? JSON.parse(data) : []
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
