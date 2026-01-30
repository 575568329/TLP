// 本地数据服务
import tarotDataCN from '../utils/data_cn.js'
import tarotDataEN from '../utils/data_en.js'
import { getLanguage as getGlobalLanguage } from '../utils/language.js'

/**
 * 根据当前语言获取对应的数据
 */
function getTarotData() {
  const currentLanguage = getGlobalLanguage()
  return currentLanguage === 'zh' ? tarotDataCN : tarotDataEN
}

/**
 * Fisher-Yates 洗牌算法
 * @param {Array} array - 需要洗牌的数组
 * @returns {Array} 洗牌后的数组
 */
export function fisherYatesShuffle(array) {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

/**
 * 获取随机卡牌
 * @param {number} count - 获取数量
 * @param {Object} options - 可选配置
 * @param {boolean} options.avoidRecent - 是否避免近期重复抽到的牌（默认false）
 * @param {number} options.recentCount - 检查最近多少次记录（默认10）
 */
export async function getRandomCards(count = 3, options = {}) {
  const { avoidRecent = false, recentCount = 10 } = options
  const data = getTarotData()

  // 使用 Fisher-Yates 洗牌算法
  let shuffled = fisherYatesShuffle(data)

  // 如果启用避免近期重复
  if (avoidRecent && typeof window !== 'undefined') {
    try {
      // 动态导入 storage 模块避免循环依赖
      const storageModule = await import('../utils/storage.js')
      const history = await storageModule.getHistory()

      // 获取最近抽到的卡牌
      const recentCards = new Set()
      const recentHistory = history.slice(0, recentCount)

      recentHistory.forEach(record => {
        // 收集所有抽到的牌
        if (record.drawnCards && Array.isArray(record.drawnCards)) {
          record.drawnCards.forEach(card => {
            recentCards.add(card.name_short)
          })
        }
        // 收集选中的牌
        if (record.selectedCard && record.selectedCard.name_short) {
          recentCards.add(record.selectedCard.name_short)
        }
      })

      // 如果有近期记录，过滤掉这些牌
      if (recentCards.size > 0) {
        const availableCards = shuffled.filter(card => !recentCards.has(card.name_short))

        // 如果可用牌数量足够，使用过滤后的牌
        if (availableCards.length >= count) {
          shuffled = fisherYatesShuffle(availableCards)
        } else {
          // 如果过滤后牌不够，混合使用
          const needFromRecent = count - availableCards.length
          const recentPool = shuffled.filter(card => recentCards.has(card.name_short))
          const recentShuffled = fisherYatesShuffle(recentPool)

          shuffled = [
            ...availableCards,
            ...recentShuffled.slice(0, needFromRecent)
          ]
          // 再次洗牌混合
          shuffled = fisherYatesShuffle(shuffled)
        }
      }
    } catch (error) {
      console.warn('检查近期记录失败，使用完整牌堆:', error)
      // 失败时使用完整的洗牌结果
    }
  }

  return shuffled.slice(0, Math.min(count, data.length))
}

/**
 * 获取所有卡牌
 */
export async function getAllCards() {
  return getTarotData()
}

/**
 * 获取宫廷牌
 */
export async function getCourtCards() {
  const data = getTarotData()
  return data.filter(card =>
    card.value === '侍从' ||
    card.value === '骑士' ||
    card.value === '女王' ||
    card.value === '国王' ||
    card.value === 'Page' ||
    card.value === 'Knight' ||
    card.value === 'Queen' ||
    card.value === 'King'
  )
}

/**
 * 仅使用本地数据获取所有卡牌
 */
export function getAllCardsLocal() {
  return getTarotData()
}
