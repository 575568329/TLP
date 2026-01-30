/**
 * 塔罗牌历史统计工具
 * Tarot History Statistics Utility
 */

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
    const selectedCard = record.selectedCard

    // 统计卡片出现次数
    const cardKey = selectedCard.name_short
    cardCounts[cardKey] = (cardCounts[cardKey] || 0) + 1

    // 统计类型出现次数
    const type = selectedCard.type
    typeCounts[type] = (typeCounts[type] || 0) + 1

    // 统计正逆位（这里简单处理，实际可能需要记录是否逆位）
    uprightCount.upright += 1
  })

  // 获取最常抽到的牌（Top 5）
  const topCards = Object.entries(cardCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([nameShort, count]) => ({
      nameShort,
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
  const total = history.length
  Object.keys(elementDistribution).forEach(key => {
    elementDistribution[key] = {
      count: elementDistribution[key],
      percentage: ((elementDistribution[key] / total) * 100).toFixed(1)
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
      uprightPercentage: ((uprightCount.upright / total) * 100).toFixed(1)
    },
    last7Days,
    firstDrawDate: history[history.length - 1]?.date,
    lastDrawDate: history[0]?.date
  }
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
