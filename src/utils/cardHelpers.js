/**
 * 卡片相关的工具函数
 */

import { cardImageFileMap } from './cardImageFileMap.js'

/**
 * 获取卡片类型名称（支持中英文）
 * @param {string} type - 卡片类型
 * @param {string} lang - 语言 ('zh' 或 'en')
 * @returns {string} 类型名称
 */
export function getTypeName(type, lang = 'zh') {
  // 英文类型映射
  const typeMapEn = {
    'major': 'Major Arcana',
    'minor': 'Minor Arcana',
    'wands': 'Wands',
    'cups': 'Cups',
    'swords': 'Swords',
    'pentacles': 'Pentacles',
    '大阿尔卡那': 'Major Arcana',
    '小阿尔卡那': 'Minor Arcana',
    '权杖': 'Wands',
    '圣杯': 'Cups',
    '宝剑': 'Swords',
    '星币': 'Pentacles'
  }

  // 中文类型映射
  const typeMapZh = {
    'major': '大阿尔卡那',
    'minor': '小阿尔卡那',
    'wands': '权杖',
    'cups': '圣杯',
    'swords': '宝剑',
    'pentacles': '星币',
    '大阿尔卡那': '大阿尔卡那',
    '小阿尔卡那': '小阿尔卡那',
    '权杖': '权杖',
    '圣杯': '圣杯',
    '宝剑': '宝剑',
    '星币': '星币'
  }

  if (lang === 'en') {
    return typeMapEn[type] || type
  }
  return typeMapZh[type] || type
}

/**
 * 获取卡片图片URL
 * 使用本地图片
 * @param {string} nameShort - 卡片短名称
 * @returns {string} 图片URL
 */
export function getCardImageUrl(nameShort) {
  // 使用本地图片
  if (cardImageFileMap[nameShort]) {
    return `/img/card/${cardImageFileMap[nameShort]}`
  }

  // 如果映射表中不存在，使用愚者牌（0号牌）作为通用占位图
  // 愚者是最具代表性的塔罗牌，适合作为占位图
  console.warn(`未找到卡牌图片映射: ${nameShort}，使用愚者牌作为占位图`)
  return '/img/card/0603205238985_00_93f05f199fe56df4354be531f1666b53.jpg'
}
