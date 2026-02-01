/**
 * 塔罗牌阵配置
 * Tarot Spread Configurations
 */

export const spreads = {
  single: {
    id: 'single',
    name: '单张占卜',
    nameEn: 'Single Card',
    icon: '🎴',
    description: '简单直接，适合日常问题和快速指引',
    descriptionEn: 'Simple and direct, suitable for daily questions and quick guidance',
    cardCount: 1,
    positions: [
      { name: '现状', nameEn: 'Present', description: '当前的情况' }
    ]
  },

  triple: {
    id: 'triple',
    name: '三张牌阵',
    nameEn: 'Three Card',
    icon: '🃏',
    description: '过去、现在、未来的时间线解读',
    descriptionEn: 'Past, Present, Future timeline reading',
    cardCount: 3,
    positions: [
      { name: '过去', nameEn: 'Past', description: '已经发生的影响' },
      { name: '现在', nameEn: 'Present', description: '当前的情况' },
      { name: '未来', nameEn: 'Future', description: '可能的发展趋势' }
    ]
  },

  celtic: {
    id: 'celtic',
    name: '凯尔特十字',
    nameEn: 'Celtic Cross',
    icon: '✝️',
    description: '经典牌阵，全面深入的解读',
    descriptionEn: 'Classic spread, comprehensive and in-depth reading',
    cardCount: 10,
    positions: [
      { name: '现状', nameEn: 'Present', description: '当前的情况' },
      { name: '挑战', nameEn: 'Challenge', description: '面临的障碍或挑战' },
      { name: '目标', nameEn: 'Goal', description: '期望达成的目标' },
      { name: '过去', nameEn: 'Past', description: '过去的影响' },
      { name: '未来', nameEn: 'Future', description: '近期的可能发展' },
      { name: '态度', nameEn: 'Attitude', description: '你的态度和想法' },
      { name: '环境', nameEn: 'Environment', description: '周围环境和他人' },
      { name: '建议', nameEn: 'Advice', description: '应该采取的行动' },
      { name: '恐惧', nameEn: 'Fears', description: '内心的担忧' },
      { name: '结果', nameEn: 'Outcome', description: '最终的可能结果' }
    ]
  },

  cross: {
    id: 'cross',
    name: '十字交叉',
    nameEn: 'Cross',
    icon: '➕',
    description: '简洁的四维解读',
    descriptionEn: 'Simple four-dimensional reading',
    cardCount: 4,
    positions: [
      { name: '核心', nameEn: 'Core', description: '问题的核心' },
      { name: '阻碍', nameEn: 'Obstacle', description: '主要的阻碍' },
      { name: ' conscious', nameEn: 'Conscious', description: '显意识的想法' },
      { name: '潜意识', nameEn: 'Subconscious', description: '潜意识的影响' }
    ]
  },

  daily: {
    id: 'daily',
    name: '每日一牌',
    nameEn: 'Daily Card',
    icon: '📅',
    description: '获取今日的指引和启示',
    descriptionEn: 'Get today\'s guidance and inspiration',
    cardCount: 1,
    positions: [
      { name: '今日指引', nameEn: 'Today\'s Guidance', description: '今日的主题和建议' }
    ],
    isDaily: true
  },

  love: {
    id: 'love',
    name: '爱情牌阵',
    nameEn: 'Love Spread',
    icon: '❤️',
    description: '探索感情关系的现状和走向',
    descriptionEn: 'Explore the current state and direction of relationships',
    cardCount: 3,
    positions: [
      { name: '你的感受', nameEn: 'Your Feelings', description: '你在这段关系中的感受' },
      { name: '对方的感受', nameEn: 'Their Feelings', description: '对方的真实想法' },
      { name: '关系走向', nameEn: 'Relationship Direction', description: '关系可能的发展方向' }
    ]
  },

  career: {
    id: 'career',
    name: '事业牌阵',
    nameEn: 'Career Spread',
    icon: '💼',
    description: '指导职业发展决策',
    descriptionEn: 'Guide career development decisions',
    cardCount: 4,
    positions: [
      { name: '当前状态', nameEn: 'Current State', description: '目前的工作状况' },
      { name: '优势', nameEn: 'Strengths', description: '你的优势和资源' },
      { name: '挑战', nameEn: 'Challenges', description: '面临的困难' },
      { name: '建议', nameEn: 'Advice', description: '发展的建议方向' }
    ]
  }
}

/**
 * 获取牌阵列表（不包含每日牌阵）
 */
export function getSpreadList() {
  return Object.values(spreads).filter(spread => !spread.isDaily)
}

/**
 * 根据ID获取牌阵
 */
export function getSpreadById(id) {
  return spreads[id] || spreads.triple
}

/**
 * 获取适合快速查看的牌阵（卡牌数<=3）
 */
export function getQuickSpreads() {
  return Object.values(spreads).filter(spread => spread.cardCount <= 3)
}

/**
 * 获取高级牌阵（卡牌数>3）
 */
export function getAdvancedSpreads() {
  return Object.values(spreads).filter(spread => spread.cardCount > 3)
}
