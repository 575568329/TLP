<script setup>
import { ref, onMounted, onUnmounted, computed, reactive } from 'vue'
import { getHistory, deleteRecord, clearHistory } from '../utils/storage.js'
import { getLanguage, onLanguageChanged } from '../utils/language.js'
import { analyzeHistory } from '../utils/statistics.js'
import { getTypeName } from '../utils/cardHelpers.js'
import { renderMarkdown } from '../utils/markdown.js'
import { showSuccess } from '../utils/useToast.js'
import StatisticsPanel from './StatisticsPanel.vue'
import CalendarView from './CalendarView.vue'
import ConfirmDialog from './ConfirmDialog.vue'
import { getAllCardsLocal } from '../api/tarot.js'

const history = ref([])
const loading = ref(true)
const currentLang = ref(getLanguage())
const showStatistics = ref(true)
const viewMode = ref('list') // 'list' 或 'calendar'
const expandedGroups = ref({}) // 跟踪每个分组的展开状态

// 确认对话框状态
const showDeleteConfirm = ref(false)
const showClearConfirm = ref(false)
const recordToDelete = ref(null)

// 为每个记录跟踪当前显示的卡片
const displayedCards = reactive({}) // { recordId: cardObject }

// 完整的卡牌数据缓存
const fullCardsCache = ref(null)

// 计算统计数据
const statistics = computed(() => {
  if (!history.value || history.value.length === 0) return null
  return analyzeHistory(history.value)
})

// 按日期分组历史记录
const groupedHistory = computed(() => {
  if (!history.value || history.value.length === 0) return {}

  const groups = {}
  history.value.forEach(record => {
    const date = record.date
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(record)
  })
  return groups
})

// 获取排序后的日期列表
const sortedDates = computed(() => {
  return Object.keys(groupedHistory.value).sort((a, b) => new Date(b) - new Date(a))
})

// 切换分组展开状态
function toggleGroup(date) {
  expandedGroups.value[date] = !expandedGroups.value[date]
}

// 检查分组是否展开
function isGroupExpanded(date) {
  return expandedGroups.value[date] || false
}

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

// 加载历史记录
onMounted(async () => {
  await loadHistory()
  // 加载完整卡牌数据用于补全旧数据
  fullCardsCache.value = getAllCardsLocal()
  loading.value = false
})

async function loadHistory() {
  history.value = await getHistory()
}

// 删除单条记录
function handleDelete(id) {
  recordToDelete.value = id
  showDeleteConfirm.value = true
}

async function confirmDelete() {
  if (recordToDelete.value) {
    await deleteRecord(recordToDelete.value)
    await loadHistory()
    showSuccess('记录已删除', 2000)
    recordToDelete.value = null
  }
}

// 清空所有记录
function handleClearAll() {
  showClearConfirm.value = true
}

async function confirmClearAll() {
  await clearHistory()
  await loadHistory()
  showSuccess('所有历史记录已清空', 2000)
}

// 获取记录当前显示的卡片（补全缺失的牌意信息）
function getDisplayedCard(record) {
  if (!displayedCards[record.id]) {
    // 默认显示选中的卡片
    displayedCards[record.id] = record.selectedCard
  }

  const card = displayedCards[record.id]

  // 如果卡牌缺少meaning_up或meaning_rev，从完整数据中补全
  if ((!card.meaning_up || !card.meaning_rev) && fullCardsCache.value) {
    const fullCard = fullCardsCache.value.find(c => c.name_short === card.name_short)
    if (fullCard) {
      return {
        ...card,
        meaning_up: card.meaning_up || fullCard.meaning_up,
        meaning_rev: card.meaning_rev || fullCard.meaning_rev,
        desc: card.desc || fullCard.desc
      }
    }
  }

  return card
}

// 点击卡片切换显示
function handleCardClick(record, card) {
  displayedCards[record.id] = card
}

// 检查卡片是否为当前显示的卡片
function isDisplayedCard(record, card) {
  const displayed = getDisplayedCard(record)
  return displayed.name_short === card.name_short
}
</script>

<template>
  <div class="draw-history">
    <div class="header">
      <h1>📅 抽取历史</h1>
      <p>查看你所有的塔罗牌抽取记录</p>
    </div>

    <!-- 操作栏 -->
    <div class="actions" v-if="!loading && history.length > 0">
      <div class="actions-left">
        <span class="record-count">共 {{ history.length }} 条记录</span>
        <button class="btn-toggle-stats" @click="showStatistics = !showStatistics">
          {{ showStatistics ? '📊 隐藏统计' : '📊 显示统计' }}
        </button>
        <button class="btn-toggle-view" @click="viewMode = viewMode === 'list' ? 'calendar' : 'list'">
          {{ viewMode === 'list' ? '📅 日历视图' : '📜 列表视图' }}
        </button>
      </div>
      <button class="btn-clear" @click="handleClearAll">清空全部</button>
    </div>

    <!-- 统计面板 -->
    <StatisticsPanel v-if="!loading && history.length > 0 && showStatistics" :statistics="statistics" />

    <!-- 加载中 -->
    <div v-if="loading" class="loading">
      <p>加载中...</p>
    </div>

    <!-- 空状态 -->
    <div v-else-if="history.length === 0" class="empty-state">
      <div class="empty-icon">🔮</div>
      <h2>暂无历史记录</h2>
      <p>开始你的第一次塔罗牌抽取吧！</p>
    </div>

    <!-- 日历视图 -->
    <CalendarView
      v-else-if="viewMode === 'calendar'"
      key="calendar-view"
      :history="history"
      :currentLang="currentLang"
    />

    <!-- 历史记录列表 (仅列表模式) - 按日期分组 -->
    <div v-else key="list-view" class="history-list">
      <div
        v-for="date in sortedDates"
        :key="date"
        class="history-group"
      >
        <!-- 分组标题 -->
        <div class="group-header" @click="toggleGroup(date)">
          <div class="group-title">
            <span class="expand-icon">{{ isGroupExpanded(date) ? '▼' : '▶' }}</span>
            <span class="date-icon">📅</span>
            {{ date }}
            <span class="group-count">({{ groupedHistory[date].length }} 条记录)</span>
          </div>
        </div>

        <!-- 分组内容 -->
        <transition name="group-expand">
          <div v-show="isGroupExpanded(date)" class="group-content">
            <div
              v-for="record in groupedHistory[date]"
              :key="record.id"
              class="history-item"
            >
              <div class="record-header">
                <div class="record-date">
                  <span class="time-icon">🕐</span>
                  {{ record.time || record.date }}
                </div>
                <button class="btn-delete" @click="handleDelete(record.id)">删除</button>
              </div>

              <div class="drawn-cards">
                <div class="cards-label">抽到的牌：</div>
                <div class="mini-cards">
                  <div
                    v-for="(card, index) in record.drawnCards"
                    :key="index"
                    class="mini-card"
                    :class="{ selected: isDisplayedCard(record, card) }"
                    @click="handleCardClick(record, card)"
                  >
                    {{ card.name }}
                  </div>
                </div>
              </div>

              <div class="selected-card">
                <div class="selected-label">✨ 查看详情：</div>
                <div class="selected-info">
                  <h3>{{ getDisplayedCard(record).name }}</h3>
                  <span class="card-type">{{ getTypeName(getDisplayedCard(record).type, currentLang) }}</span>
                </div>
              </div>

              <div class="card-meanings">
                <div class="meaning-item" v-if="getDisplayedCard(record).meaning_up">
                  <span class="meaning-label">⬆️ 正位：</span>
                  <span class="meaning-text">{{ getDisplayedCard(record).meaning_up }}</span>
                </div>
                <div class="meaning-item" v-if="getDisplayedCard(record).meaning_rev">
                  <span class="meaning-label">⬇️ 逆位：</span>
                  <span class="meaning-text">{{ getDisplayedCard(record).meaning_rev }}</span>
                </div>
              </div>

              <!-- AI解读内容 -->
              <div v-if="record.aiReading && record.aiReading.content" class="ai-reading-section">
                <div class="ai-reading-header">
                  <span class="ai-icon">🤖</span>
                  <span class="ai-title">AI 解读</span>
                  <span v-if="record.aiReading.depth" class="ai-badge">{{ record.aiReading.depth }}</span>
                  <span v-if="record.aiReading.timestamp" class="ai-time">{{ record.aiReading.timestamp }}</span>
                </div>
                <div class="ai-reading-content markdown-body" v-html="renderMarkdown(record.aiReading.content)"></div>
              </div>
            </div>
          </div>
        </transition>
      </div>
    </div>

    <!-- 确认对话框 -->
    <ConfirmDialog
      v-model:show="showDeleteConfirm"
      title="确认删除"
      message="确定要删除这条记录吗？删除后无法恢复。"
      confirm-text="删除"
      cancel-text="取消"
      type="danger"
      @confirm="confirmDelete"
    />

    <ConfirmDialog
      v-model:show="showClearConfirm"
      title="确认清空"
      message="确定要清空所有历史记录吗？此操作不可恢复！"
      confirm-text="清空"
      cancel-text="取消"
      type="danger"
      @confirm="confirmClearAll"
    />
  </div>
</template>

<style scoped>
.draw-history {
  min-height: 100vh;
  color: #fff;
  padding: 20px;
}

.header {
  text-align: center;
  margin-bottom: 30px;
}

.header h1 {
  font-size: 2em;
  margin-bottom: 10px;
  background: linear-gradient(45deg, #f39c12, #e74c3c);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.header p {
  opacity: 0.8;
}

.actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 0 10px;
  gap: 10px;
}

.actions-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.record-count {
  opacity: 0.8;
  font-size: 14px;
}

.btn-toggle-stats,
.btn-toggle-view,
.btn-clear {
  padding: 5px 12px;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.5px;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(10px);
  position: relative;
}

.btn-toggle-stats {
  background: rgba(52, 152, 219, 0.15);
  border: 1px solid rgba(52, 152, 219, 0.35);
  color: rgba(135, 206, 250, 0.95);
  box-shadow: 0 0 12px rgba(52, 152, 219, 0.12),
              inset 0 0 12px rgba(52, 152, 219, 0.05);
}

.btn-toggle-stats:hover {
  background: rgba(52, 152, 219, 0.25);
  border-color: rgba(52, 152, 219, 0.5);
  box-shadow: 0 0 20px rgba(52, 152, 219, 0.25),
              inset 0 0 15px rgba(52, 152, 219, 0.08);
  transform: translateY(-1px);
}

.btn-toggle-view {
  background: rgba(155, 89, 182, 0.15);
  border: 1px solid rgba(155, 89, 182, 0.35);
  color: rgba(200, 162, 255, 0.95);
  box-shadow: 0 0 12px rgba(155, 89, 182, 0.12),
              inset 0 0 12px rgba(155, 89, 182, 0.05);
}

.btn-toggle-view:hover {
  background: rgba(155, 89, 182, 0.25);
  border-color: rgba(155, 89, 182, 0.5);
  box-shadow: 0 0 20px rgba(155, 89, 182, 0.25),
              inset 0 0 15px rgba(155, 89, 182, 0.08);
  transform: translateY(-1px);
}

.btn-clear {
  background: rgba(231, 76, 60, 0.15);
  border: 1px solid rgba(231, 76, 60, 0.35);
  color: rgba(255, 138, 128, 0.95);
  box-shadow: 0 0 12px rgba(231, 76, 60, 0.12),
              inset 0 0 12px rgba(231, 76, 60, 0.05);
}

.btn-clear:hover {
  background: rgba(231, 76, 60, 0.25);
  border-color: rgba(231, 76, 60, 0.5);
  box-shadow: 0 0 20px rgba(231, 76, 60, 0.25),
              inset 0 0 15px rgba(231, 76, 60, 0.08);
  transform: translateY(-1px);
}

.loading, .empty-state {
  text-align: center;
  padding: 50px 20px;
}

.empty-icon {
  font-size: 4em;
  margin-bottom: 20px;
}

.empty-state h2 {
  margin: 0 0 10px 0;
}

.empty-state p {
  opacity: 0.7;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.history-group {
  background: rgba(255, 255, 255, 0.03);
  border-radius: 15px;
  overflow: hidden;
  transition: all 0.3s;
}

.history-group:hover {
  background: rgba(255, 255, 255, 0.05);
}

.group-header {
  padding: 15px 20px;
  cursor: pointer;
  user-select: none;
  transition: all 0.3s;
  border-radius: 15px;
}

.group-header:hover {
  background: rgba(255, 255, 255, 0.05);
}

.group-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: 600;
  opacity: 0.95;
}

.expand-icon {
  transition: transform 0.3s ease;
  font-size: 12px;
  opacity: 0.7;
}

.group-count {
  font-size: 14px;
  font-weight: normal;
  opacity: 0.6;
  margin-left: 5px;
}

.time-icon {
  font-size: 14px;
}

.group-content {
  padding: 0 15px 15px 15px;
}

/* 分组展开动画 */
.group-expand-enter-active,
.group-expand-leave-active {
  transition: all 0.3s ease;
  max-height: 2000px;
  overflow: hidden;
}

.group-expand-enter-from,
.group-expand-leave-to {
  max-height: 0;
  opacity: 0;
}

.history-item {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 15px;
  padding: 20px;
  transition: all 0.3s;
  margin-top: 15px;
}

.history-item:first-child {
  margin-top: 0;
}

.history-item:hover {
  background: rgba(255, 255, 255, 0.08);
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.record-date {
  display: flex;
  align-items: center;
  gap: 8px;
  opacity: 0.9;
  font-size: 14px;
}

.date-icon {
  font-size: 16px;
}

.btn-delete {
  padding: 4px 10px;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.3px;
  background: rgba(231, 76, 60, 0.1);
  border: 1px solid rgba(231, 76, 60, 0.3);
  color: rgba(255, 138, 128, 0.9);
  border-radius: 14px;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(8px);
  box-shadow: 0 0 8px rgba(231, 76, 60, 0.1);
}

.btn-delete:hover {
  background: rgba(231, 76, 60, 0.2);
  border-color: rgba(231, 76, 60, 0.45);
  box-shadow: 0 0 15px rgba(231, 76, 60, 0.2);
  transform: translateY(-1px);
}

.drawn-cards {
  margin-bottom: 15px;
}

.cards-label {
  font-size: 14px;
  opacity: 0.7;
  margin-bottom: 10px;
}

.mini-cards {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.mini-card {
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  font-size: 13px;
  opacity: 0.8;
  cursor: pointer;
  transition: all 0.3s;
}

.mini-card:hover {
  background: rgba(243, 156, 18, 0.15);
  opacity: 1;
}

.mini-card.selected {
  background: rgba(243, 156, 18, 0.2);
  border: 1px solid #f39c12;
  opacity: 1;
  font-weight: bold;
}

.selected-card {
  background: rgba(243, 156, 18, 0.1);
  border-radius: 10px;
  padding: 15px;
  margin-bottom: 15px;
}

.selected-label {
  font-size: 14px;
  opacity: 0.8;
  margin-bottom: 10px;
}

.selected-info h3 {
  margin: 0 0 5px 0;
  font-size: 18px;
  color: #f39c12;
}

.card-type {
  display: inline-block;
  padding: 4px 10px;
  background: rgba(243, 156, 18, 0.2);
  border-radius: 10px;
  font-size: 12px;
}

.card-meanings {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.meaning-item {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  font-size: 13px;
  line-height: 1.6;
}

.meaning-label {
  flex-shrink: 0;
  opacity: 0.8;
}

.meaning-text {
  opacity: 0.9;
  flex: 1;
}

/* AI解读样式 */
.ai-reading-section {
  margin-top: 15px;
  padding: 15px;
  background: rgba(243, 156, 18, 0.08);
  border: 1px solid rgba(243, 156, 18, 0.2);
  border-radius: 12px;
}

.ai-reading-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.ai-icon {
  font-size: 18px;
}

.ai-title {
  font-size: 16px;
  font-weight: 600;
  color: #f39c12;
}

.ai-badge {
  margin-left: auto;
  padding: 4px 10px;
  background: rgba(155, 89, 182, 0.2);
  border: 1px solid rgba(155, 89, 182, 0.3);
  border-radius: 10px;
  font-size: 11px;
  color: #9b59b6;
}

.ai-time {
  margin-left: 10px;
  padding: 4px 10px;
  background: rgba(52, 152, 219, 0.15);
  border: 1px solid rgba(52, 152, 219, 0.25);
  border-radius: 10px;
  font-size: 10px;
  color: rgba(135, 206, 250, 0.85);
}

.ai-reading-content {
  font-size: 14px;
  line-height: 1.8;
  opacity: 0.9;
  word-break: break-word;
}
</style>
