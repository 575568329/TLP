/**
 * 塔罗牌历史统计工具
 * Tarot History Statistics Utility
 */

/**
 * 标准化元素类型（支持中英文）
 * 将中文type转换为统一的英文键名
 */
function normalizeElementType(card) {
  const type = card.type?.toLowerCase()
  const suit = card.suit?.toLowerCase()
  const nameShort = card.name_short?.toLowerCase()

  // 英文格式：type是"major"或"minor"
  if (type === 'major') return 'major'
  if (type === 'minor') {
    // 优先使用suit字段
    if (suit) return suit
    // 兼容旧数据：从name_short提取suit
    if (nameShort?.startsWith('wa')) return 'wands'
    if (nameShort?.startsWith('pe')) return 'pentacles'
    if (nameShort?.startsWith('sw')) return 'swords'
    if (nameShort?.startsWith('cu')) return 'cups'
  }

  // 中文格式：type直接是"大阿尔卡那"或具体元素名称
  if (type === '大阿尔卡那' || type === '大阿卡纳') return 'major'
  if (type === '权杖') return 'wands'
  if (type === '圣杯') return 'cups'
  if (type === '宝剑') return 'swords'
  if (type === '星币') return 'pentacles'

  // 兜底1：从name_short提取（ar* = major, wa* = wands等）
  if (nameShort?.startsWith('ar')) return 'major'
  if (nameShort?.startsWith('wa')) return 'wands'
  if (nameShort?.startsWith('pe')) return 'pentacles'
  if (nameShort?.startsWith('sw')) return 'swords'
  if (nameShort?.startsWith('cu')) return 'cups'

  // 兜底2：尝试从type中提取
  if (type?.includes('major') || type?.includes('大')) return 'major'
  if (type?.includes('wand') || type?.includes('杖')) return 'wands'
  if (type?.includes('cup') || type?.includes('杯')) return 'cups'
  if (type?.includes('sword') || type?.includes('剑')) return 'swords'
  if (type?.includes('pentacle') || type?.includes('币')) return 'pentacles'

  return 'major' // 默认归为大阿尔卡那
}

/**
 * 分析历史记录数据
 */
export function analyzeHistory(history) {
  if (!history || history.length === 0) {
    return null
  }

  // 统计最常抽到的牌
  const cardCounts = {}
  const typeCounts = {}
  const uprightCount = { upright: 0, reversed: 0 }

  history.forEach(record => {
    // 统计所有抽到的牌（不只是selectedCard）
    if (record.drawnCards && record.drawnCards.length > 0) {
      record.drawnCards.forEach(card => {
        const cardKey = card.name_short
        cardCounts[cardKey] = (cardCounts[cardKey] || 0) + 1

        // 统计类型出现次数（支持中文和英文type格式）
        const elementType = normalizeElementType(card)
        typeCounts[elementType] = (typeCounts[elementType] || 0) + 1
      })
    } else if (record.selectedCard) {
      // 兼容旧数据
      const cardKey = record.selectedCard.name_short
      cardCounts[cardKey] = (cardCounts[cardKey] || 0) + 1

      const elementType = normalizeElementType(record.selectedCard)
      typeCounts[elementType] = (typeCounts[elementType] || 0) + 1
    }

    uprightCount.upright += 1
  })

  // 获取最常抽到的牌（Top 5）
  const topCards = Object.entries(cardCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([nameShort, count]) => ({
      nameShort,
      name: getCardChineseName(nameShort), // 添加中文名称
      count,
      percentage: ((count / history.length) * 100).toFixed(1)
    }))

  // 计算元素分布
  const elementDistribution = {
    major: typeCounts['major'] || 0,
    wands: typeCounts['wands'] || 0,
    cups: typeCounts['cups'] || 0,
    swords: typeCounts['swords'] || 0,
    pentacles: typeCounts['pentacles'] || 0
  }

  // 计算百分比
  const totalCards = history.reduce((sum, record) => {
    return sum + (record.drawnCards?.length || 1)
  }, 0)

  // 先保存count值，再转换为对象格式
  const distributionCounts = { ...elementDistribution }

  Object.keys(elementDistribution).forEach(key => {
    elementDistribution[key] = {
      count: distributionCounts[key],
      percentage: totalCards > 0 ? ((distributionCounts[key] / totalCards) * 100).toFixed(1) : '0.0'
    }
  })

  // 获取最近7天的抽取趋势
  const last7Days = getLast7DaysTrend(history)

  return {
    totalDraws: history.length,
    topCards,
    elementDistribution,
    uprightCount: {
      ...uprightCount,
      uprightPercentage: ((uprightCount.upright / history.length) * 100).toFixed(1)
    },
    last7Days,
    firstDrawDate: history[history.length - 1]?.date,
    lastDrawDate: history[0]?.date
  }
}

/**
 * 获取卡片中文名称
 */
function getCardChineseName(nameShort) {
  // 这里简化处理，实际可以从cards数据中获取
  // nameShort 格式如 "the_fool", "the_magician"
  const names = {
    'the_fool': '愚者',
    'the_magician': '魔术师',
    'the_high_priestess': '女祭司',
    'the_empress': '皇后',
    'the_emperor': '皇帝',
    'the_hierophant': '教皇',
    'the_lovers': '恋人',
    'the_chariot': '战车',
    'strength': '力量',
    'the_hermit': '隐士',
    'wheel_of_fortune': '命运之轮',
    'justice': '正义',
    'the_hanged_man': '倒吊人',
    'death': '死神',
    'temperance': '节制',
    'the_devil': '恶魔',
    'the_tower': '高塔',
    'the_star': '星星',
    'the_moon': '月亮',
    'the_sun': '太阳',
    'judgement': '审判',
    'the_world': '世界'
  }
  return names[nameShort] || nameShort
}

/**
 * 获取最近7天的抽取趋势
 */
function getLast7DaysTrend(history) {
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const trend = {}

  // 初始化最近7天
  for (let i = 6; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const dateStr = date.toLocaleDateString('zh-CN')
    trend[dateStr] = 0
  }

  // 统计每天的抽取次数
  history.forEach(record => {
    const recordDate = new Date(record.timestamp)
    const dateStr = recordDate.toLocaleDateString('zh-CN')
    if (trend.hasOwnProperty(dateStr)) {
      trend[dateStr]++
    }
  })

  return Object.entries(trend).map(([date, count]) => ({
    date,
    count,
    dayOfWeek: days[new Date(date).getDay()]
  }))
}

/**
 * 获取元素的颜色
 */
export function getElementColor(element) {
  const colors = {
    major: '#f39c12',
    wands: '#e67e22',
    cups: '#3498db',
    swords: '#95a5a6',
    pentacles: '#27ae60'
  }
  return colors[element] || '#999999'
}

/**
 * 获取元素的图标
 */
export function getElementIcon(element) {
  const icons = {
    major: '⭐',
    wands: '🪄',
    cups: '🏆',
    swords: '⚔️',
    pentacles: '💰'
  }
  return icons[element] || '📇'
}

/**
 * 获取元素的名称
 */
export function getElementName(element) {
  const names = {
    major: '大阿卡纳',
    wands: '权杖',
    cups: '圣杯',
    swords: '宝剑',
    pentacles: '星币'
  }
  return names[element] || element
}
