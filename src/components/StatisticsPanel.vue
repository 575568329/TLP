<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { getElementColor, getElementIcon, getElementName } from '../utils/statistics.js'
import CardDetailModal from './CardDetailModal.vue'
import { getAllCardsLocal } from '../api/tarot.js'
import { getLanguage, onLanguageChanged } from '../utils/language.js'

const props = defineProps({
  statistics: {
    type: Object,
    required: true
  }
})

// 卡牌详情弹窗
const showCardDetail = ref(false)
const selectedCard = ref(null)

// 当前语言
const currentLang = ref(getLanguage())

// 监听语言变化
let unbindLanguageChanged
onMounted(() => {
  unbindLanguageChanged = onLanguageChanged((newLang) => {
    currentLang.value = newLang
  })
})

onUnmounted(() => {
  if (unbindLanguageChanged) {
    unbindLanguageChanged()
  }
})

// 跟踪每个部分的展开状态（默认全部收起）
const expandedSections = ref({
  topCards: false,
  elements: false,
  trend: false
})

// 切换部分展开状态
function toggleSection(section) {
  expandedSections.value[section] = !expandedSections.value[section]
}

// 检查部分是否展开
function isSectionExpanded(section) {
  return expandedSections.value[section]
}

// 获取完整卡牌数据
async function getFullCardData(nameShort) {
  const allCards = getAllCardsLocal()
  return allCards.find(card => card.name_short === nameShort)
}

// 获取当前语言的卡牌名称
function getCardName(nameShort) {
  const allCards = getAllCardsLocal()
  const card = allCards.find(c => c.name_short === nameShort)
  return card?.name || nameShort
}

// 点击卡牌显示详情
async function handleCardClick(nameShort) {
  const card = await getFullCardData(nameShort)
  if (card) {
    selectedCard.value = card
    showCardDetail.value = true
  }
}

// 计算最大值用于进度条
const maxElementCount = computed(() => {
  if (!props.statistics?.elementDistribution) return 1
  return Math.max(
    ...Object.values(props.statistics.elementDistribution).map(e => e.count)
  )
})

// 计算趋势图的最大值（用于动态缩放）
const maxTrendCount = computed(() => {
  if (!props.statistics?.last7Days) return 1
  return Math.max(...props.statistics.last7Days.map(d => d.count), 1)
})

// 计算柱状图高度百分比
const getTrendHeight = (count) => {
  const percentage = (count / maxTrendCount.value) * 100
  return Math.max(percentage, 5) // 最小5%高度
}
</script>

<template>
  <div v-if="statistics" class="statistics-panel">
    <!-- 总览卡片 -->
    <div class="stats-overview">
      <div class="stat-card">
        <div class="stat-value">{{ statistics.totalDraws }}</div>
        <div class="stat-label">总抽取次数</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ statistics.topCards[0]?.percentage || 0 }}%</div>
        <div class="stat-label">最高出现率</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ statistics.last7Days.filter(d => d.count > 0).length }}</div>
        <div class="stat-label">活跃天数(7天)</div>
      </div>
    </div>

    <!-- 最常抽到的牌 -->
    <section class="stats-section" v-if="statistics.topCards.length > 0">
      <div class="section-header" @click="toggleSection('topCards')">
        <span class="expand-icon">{{ isSectionExpanded('topCards') ? '▼' : '▶' }}</span>
        <h3>🎴 最常抽到的牌</h3>
      </div>
      <transition name="section-expand">
        <div v-show="isSectionExpanded('topCards')" class="section-content">
          <div class="top-cards-list">
            <div
              v-for="(card, index) in statistics.topCards"
              :key="card.nameShort"
              class="top-card-item"
              @click="handleCardClick(card.nameShort)"
            >
              <div class="card-rank">{{ index + 1 }}</div>
              <div class="card-info">
                <div class="card-name">{{ getCardName(card.nameShort) }}</div>
                <div class="card-stats">抽中 {{ card.count }} 次</div>
              </div>
              <div class="card-percentage">{{ card.percentage }}%</div>
            </div>
          </div>
        </div>
      </transition>
    </section>

    <!-- 元素分布 -->
    <section class="stats-section" v-if="statistics.elementDistribution">
      <div class="section-header" @click="toggleSection('elements')">
        <span class="expand-icon">{{ isSectionExpanded('elements') ? '▼' : '▶' }}</span>
        <h3>✨ 元素分布</h3>
      </div>
      <transition name="section-expand">
        <div v-show="isSectionExpanded('elements')" class="section-content">
          <div class="element-bars">
            <div
              v-for="(data, element) in statistics.elementDistribution"
              :key="element"
              class="element-bar-item"
            >
              <div class="bar-header">
                <span class="element-icon">{{ getElementIcon(element) }}</span>
                <span class="element-name">{{ getElementName(element) }}</span>
                <span class="element-count">{{ data.count }}次 ({{ data.percentage }}%)</span>
              </div>
              <div class="bar-track">
                <div
                  class="bar-fill"
                  :style="{
                    width: (data.count / maxElementCount * 100) + '%',
                    background: getElementColor(element)
                  }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </section>

    <!-- 最近7天趋势 -->
    <section class="stats-section" v-if="statistics.last7Days">
      <div class="section-header" @click="toggleSection('trend')">
        <span class="expand-icon">{{ isSectionExpanded('trend') ? '▼' : '▶' }}</span>
        <h3>📅 最近7天趋势</h3>
      </div>
      <transition name="section-expand">
        <div v-show="isSectionExpanded('trend')" class="section-content">
          <div class="trend-chart">
            <div
              v-for="(day, index) in statistics.last7Days"
              :key="day.date"
              class="trend-bar"
            >
              <div class="trend-day">
                {{ day.dayOfWeek }}
                <span v-if="day.count > 0" class="trend-count-inline">{{ day.count }}</span>
              </div>
              <div class="trend-track">
                <div
                  class="trend-fill"
                  :style="{ height: getTrendHeight(day.count) + '%' }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </section>

    <!-- 卡牌详情弹窗 -->
    <CardDetailModal
      :show="showCardDetail"
      :card="selectedCard"
      @close="showCardDetail = false"
    />
  </div>
</template>

<style scoped>
.statistics-panel {
  margin-bottom: 20px;
}

/* 总览卡片 */
.stats-overview {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 24px;
}

.stat-card {
  background: rgba(243, 156, 18, 0.1);
  border: 1px solid rgba(243, 156, 18, 0.2);
  border-radius: 12px;
  padding: 16px;
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #f39c12;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  opacity: 0.8;
}

/* 统计区块 */
.stats-section {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  margin-bottom: 16px;
  overflow: hidden;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px;
  cursor: pointer;
  user-select: none;
  transition: background 0.3s;
}

.section-header:hover {
  background: rgba(255, 255, 255, 0.05);
}

.expand-icon {
  font-size: 12px;
  opacity: 0.7;
  transition: transform 0.3s ease;
  flex-shrink: 0;
}

.stats-section h3 {
  font-size: 16px;
  margin: 0;
  color: #f39c12;
}

.section-content {
  padding: 0 16px 16px 16px;
}

/* 分组展开动画 */
.section-expand-enter-active,
.section-expand-leave-active {
  transition: all 0.3s ease;
  max-height: 1000px;
  overflow: hidden;
}

.section-expand-enter-from,
.section-expand-leave-to {
  max-height: 0;
  opacity: 0;
}

/* Top 卡片列表 */
.top-cards-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.top-card-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.top-card-item:hover {
  background: rgba(243, 156, 18, 0.15);
  transform: translateX(5px);
}

.card-rank {
  width: 28px;
  height: 28px;
  background: linear-gradient(45deg, #f39c12, #e74c3c);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  flex-shrink: 0;
}

.card-info {
  flex: 1;
  min-width: 0;
}

.card-name {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 2px;
}

.card-stats {
  font-size: 11px;
  opacity: 0.7;
}

.card-percentage {
  font-size: 16px;
  font-weight: bold;
  color: #f39c12;
}

/* 元素分布条 */
.element-bars {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.element-bar-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.bar-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.element-icon {
  font-size: 16px;
}

.element-name {
  flex: 1;
  font-weight: 500;
}

.element-count {
  opacity: 0.8;
}

.bar-track {
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.5s ease;
}

/* 7天趋势图 */
.trend-chart {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 8px;
  height: 130px;
  padding: 20px 5px 0;
}

.trend-bar {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  height: 100%;
  justify-content: flex-end;
}

.trend-day {
  font-size: 10px;
  opacity: 0.7;
  order: 1;
  margin-top: 4px;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 2px;
}

.trend-count-inline {
  font-size: 10px;
  font-weight: bold;
  color: #f39c12;
  opacity: 1;
}

.trend-track {
  flex: 1;
  width: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  min-height: 80px;
  order: 2;
}

.trend-fill {
  width: 24px;
  background: linear-gradient(to top, #f39c12, #e74c3c);
  border-radius: 4px 4px 0 0;
  transition: height 0.3s ease;
}

/* 移动端优化 */
@media (max-width: 480px) {
  .stats-overview {
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }

  .stat-value {
    font-size: 18px;
  }

  .stat-label {
    font-size: 10px;
  }

  .trend-day {
    font-size: 9px;
  }

  .trend-fill {
    width: 20px;
  }
}
</style>
