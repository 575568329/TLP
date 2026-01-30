<script setup>
import { ref, computed, onMounted } from 'vue'
import { getHistory } from '../utils/storage.js'

const props = defineProps({
  history: {
    type: Array,
    required: true
  },
  currentLang: {
    type: String,
    default: 'zh'
  }
})

const emit = defineEmits(['selectDate', 'close'])

const currentDate = ref(new Date())
const selectedDateRecords = ref(null)

// 月份名称
const monthNames = {
  zh: ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
}

// 星期名称
const weekNames = {
  zh: ['日', '一', '二', '三', '四', '五', '六'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
}

// 当前显示的年月
const currentYear = computed(() => currentDate.value.getFullYear())
const currentMonth = computed(() => currentDate.value.getMonth())

// 获取当月天数
const daysInMonth = computed(() => {
  return new Date(currentYear.value, currentMonth.value + 1, 0).getDate()
})

// 获取当月第一天是星期几
const firstDayOfMonth = computed(() => {
  return new Date(currentYear.value, currentMonth.value, 1).getDay()
})

// 生成日历数据
const calendarDays = computed(() => {
  const days = []
  const daysCount = daysInMonth.value
  const firstDay = firstDayOfMonth.value

  // 填充空白
  for (let i = 0; i < firstDay; i++) {
    days.push(null)
  }

  // 填充日期
  for (let i = 1; i <= daysCount; i++) {
    days.push(i)
  }

  return days
})

// 按日期组织历史记录
const historyByDate = computed(() => {
  const map = new Map()

  if (!props.history || !Array.isArray(props.history)) {
    return map
  }

  props.history.forEach(record => {
    try {
      const recordDate = new Date(record.date)
      const dateKey = `${recordDate.getFullYear()}-${String(recordDate.getMonth() + 1).padStart(2, '0')}-${String(recordDate.getDate()).padStart(2, '0')}`

      if (!map.has(dateKey)) {
        map.set(dateKey, [])
      }
      map.get(dateKey).push(record)
    } catch (error) {
      console.error('解析日期失败:', error)
    }
  })

  return map
})

// 获取某一天的记录数
function getRecordCount(day) {
  if (!day || !historyByDate.value) return 0
  const dateKey = `${currentYear.value}-${String(currentMonth.value + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  const records = historyByDate.value.get(dateKey)
  return records ? records.length : 0
}

// 检查某天是否有记录
function hasRecords(day) {
  return getRecordCount(day) > 0
}

// 检查是否是今天
function isToday(day) {
  if (!day) return false
  const today = new Date()
  return day === today.getDate() &&
    currentMonth.value === today.getMonth() &&
    currentYear.value === today.getFullYear()
}

// 上一个月
function prevMonth() {
  currentDate.value = new Date(currentYear.value, currentMonth.value - 1, 1)
}

// 下一个月
function nextMonth() {
  currentDate.value = new Date(currentYear.value, currentMonth.value + 1, 1)
}

// 回到今天
function goToToday() {
  currentDate.value = new Date()
}

// 点击日期
function handleDayClick(day) {
  if (!day || !hasRecords(day)) return

  const dateKey = `${currentYear.value}-${String(currentMonth.value + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  const records = historyByDate.value.get(dateKey)
  selectedDateRecords.value = {
    date: dateKey,
    records: records
  }
}

// 关闭详情
function closeDetail() {
  selectedDateRecords.value = null
}

// 计算连续打卡天数
const streakDays = computed(() => {
  if (!historyByDate.value || typeof historyByDate.value.keys !== 'function') {
    return 0
  }

  const sortedDates = Array.from(historyByDate.value.keys()).sort().reverse()
  if (sortedDates.length === 0) return 0

  let streak = 0
  let checkDate = new Date()

  for (let i = 0; i < 365; i++) {
    const dateKey = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(checkDate.getDate()).padStart(2, '0')}`

    if (historyByDate.value.has(dateKey)) {
      streak++
      checkDate.setDate(checkDate.getDate() - 1)
    } else {
      break
    }
  }

  return streak
})

// 总打卡天数
const totalDays = computed(() => {
  if (!historyByDate.value || typeof historyByDate.value.size !== 'number') {
    return 0
  }
  return historyByDate.value.size
})
</script>

<template>
  <div class="calendar-view">
    <!-- 头部统计 -->
    <div class="calendar-header">
      <div class="streak-stats">
        <div class="stat-item">
          <span class="stat-icon">🔥</span>
          <div class="stat-info">
            <div class="stat-label">{{ currentLang === 'zh' ? '连续打卡' : 'Streak' }}</div>
            <div class="stat-value">{{ streakDays }} {{ currentLang === 'zh' ? '天' : 'days' }}</div>
          </div>
        </div>
        <div class="stat-item">
          <span class="stat-icon">📅</span>
          <div class="stat-info">
            <div class="stat-label">{{ currentLang === 'zh' ? '总打卡' : 'Total' }}</div>
            <div class="stat-value">{{ totalDays }} {{ currentLang === 'zh' ? '天' : 'days' }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 月份导航 -->
    <div class="month-nav">
      <button class="nav-btn" @click="prevMonth">
        <span>◀</span>
      </button>
      <div class="month-title">
        <h3>{{ currentYear }} {{ monthNames[currentLang][currentMonth] }}</h3>
        <button class="today-btn" @click="goToToday">
          {{ currentLang === 'zh' ? '今天' : 'Today' }}
        </button>
      </div>
      <button class="nav-btn" @click="nextMonth">
        <span>▶</span>
      </button>
    </div>

    <!-- 星期标题 -->
    <div class="weekdays">
      <div
        v-for="(day, index) in weekNames[currentLang]"
        :key="index"
        class="weekday"
        :class="{ weekend: index === 0 || index === 6 }"
      >
        {{ day }}
      </div>
    </div>

    <!-- 日历网格 -->
    <div class="calendar-grid">
      <div
        v-for="(day, index) in calendarDays"
        :key="index"
        class="calendar-day"
        :class="{
          'empty': !day,
          'today': isToday(day),
          'has-records': hasRecords(day),
          'selected': selectedDateRecords && selectedDateRecords.date === `${currentYear}-${String(currentMonth.value + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
        }"
        @click="handleDayClick(day)"
      >
        <template v-if="day">
          <span class="day-number">{{ day }}</span>
          <span v-if="hasRecords(day)" class="record-dot"></span>
          <span v-if="hasRecords(day)" class="record-count">{{ getRecordCount(day) }}</span>
        </template>
      </div>
    </div>

    <!-- 详情弹窗 -->
    <div v-if="selectedDateRecords" class="detail-modal" @click="closeDetail">
      <div class="detail-content" @click.stop>
        <button class="close-btn" @click="closeDetail">×</button>
        <h3>{{ selectedDateRecords.date }}</h3>
        <div class="records-list">
          <div
            v-for="(record, index) in selectedDateRecords.records"
            :key="index"
            class="record-item"
          >
            <div class="record-time">{{ record.date.split(' ')[1] || '' }}</div>
            <div class="record-card">
              <span class="card-name">{{ record.selectedCard.name }}</span>
              <span class="card-type">{{ record.selectedCard.type }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 图例 -->
    <div class="legend">
      <div class="legend-item">
        <span class="legend-dot today"></span>
        <span>{{ currentLang === 'zh' ? '今天' : 'Today' }}</span>
      </div>
      <div class="legend-item">
        <span class="legend-dot has-records"></span>
        <span>{{ currentLang === 'zh' ? '有记录' : 'Has Records' }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.calendar-view {
  background: rgba(255, 255, 255, 0.03);
  border-radius: 20px;
  padding: 24px;
  margin-bottom: 20px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

/* 头部统计 */
.calendar-header {
  margin-bottom: 20px;
}

.streak-stats {
  display: flex;
  gap: 20px;
  justify-content: center;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 24px;
  background: linear-gradient(135deg, rgba(243, 156, 18, 0.2), rgba(231, 76, 60, 0.2));
  border-radius: 15px;
  border: 1px solid rgba(243, 156, 18, 0.3);
}

.stat-icon {
  font-size: 32px;
  line-height: 1;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 12px;
  opacity: 0.8;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #f39c12;
}

/* 月份导航 */
.month-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  padding: 0 10px;
}

.nav-btn {
  width: 36px;
  height: 36px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.08);
  border-radius: 50%;
  color: rgba(255, 255, 255, 0.85);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  backdrop-filter: blur(8px);
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.05);
}

.nav-btn:hover {
  background: rgba(243, 156, 18, 0.2);
  border-color: rgba(243, 156, 18, 0.35);
  color: rgba(255, 255, 255, 0.95);
  box-shadow: 0 0 20px rgba(243, 156, 18, 0.2);
  transform: scale(1.05);
}

.month-title {
  text-align: center;
}

.month-title h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
  color: #f39c12;
}

.today-btn {
  padding: 4px 12px;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.3px;
  background: rgba(52, 152, 219, 0.15);
  border: 1px solid rgba(52, 152, 219, 0.35);
  border-radius: 14px;
  color: rgba(135, 206, 250, 0.95);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(8px);
  box-shadow: 0 0 12px rgba(52, 152, 219, 0.12);
}

.today-btn:hover {
  background: rgba(52, 152, 219, 0.25);
  border-color: rgba(52, 152, 219, 0.5);
  box-shadow: 0 0 20px rgba(52, 152, 219, 0.25);
  transform: translateY(-1px);
}

/* 星期标题 */
.weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
  margin-bottom: 10px;
  text-align: center;
}

.weekday {
  padding: 10px;
  font-size: 14px;
  font-weight: bold;
  opacity: 0.7;
}

.weekday.weekend {
  color: #e74c3c;
}

/* 日历网格 */
.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
}

.calendar-day {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 14px;
}

.calendar-day.empty {
  background: transparent;
  cursor: default;
}

.calendar-day:hover:not(.empty) {
  background: rgba(255, 255, 255, 0.1);
  transform: scale(1.05);
}

.calendar-day.today {
  border: 2px solid #3498db;
  box-shadow: 0 0 15px rgba(52, 152, 219, 0.5);
}

.calendar-day.has-records {
  background: rgba(243, 156, 18, 0.15);
  border: 1px solid rgba(243, 156, 18, 0.3);
}

.calendar-day.has-records:hover {
  background: rgba(243, 156, 18, 0.25);
}

.calendar-day.selected {
  background: rgba(52, 152, 219, 0.3) !important;
  border-color: #3498db !important;
}

.day-number {
  font-weight: bold;
}

.record-dot {
  position: absolute;
  bottom: 6px;
  width: 6px;
  height: 6px;
  background: #f39c12;
  border-radius: 50%;
  box-shadow: 0 0 8px rgba(243, 156, 18, 0.8);
}

.record-count {
  position: absolute;
  top: 6px;
  right: 6px;
  font-size: 10px;
  background: #f39c12;
  color: #1a1a2e;
  padding: 2px 6px;
  border-radius: 8px;
  font-weight: bold;
}

/* 详情弹窗 */
.detail-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.detail-content {
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  border-radius: 20px;
  padding: 30px;
  max-width: 500px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  position: relative;
  border: 1px solid rgba(243, 156, 18, 0.3);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 32px;
  height: 32px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border-radius: 50%;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.detail-content h3 {
  margin: 0 0 20px 0;
  text-align: center;
  color: #f39c12;
  font-size: 20px;
}

.records-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.record-item {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.record-time {
  font-size: 12px;
  opacity: 0.6;
  margin-bottom: 8px;
}

.record-card {
  display: flex;
  align-items: center;
  gap: 10px;
}

.card-name {
  font-size: 16px;
  font-weight: bold;
  color: #f39c12;
}

.card-type {
  font-size: 12px;
  padding: 4px 10px;
  background: rgba(243, 156, 18, 0.2);
  border-radius: 8px;
  opacity: 0.8;
}

/* 图例 */
.legend {
  display: flex;
  gap: 20px;
  justify-content: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  opacity: 0.8;
}

.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.legend-dot.today {
  background: #3498db;
  box-shadow: 0 0 8px rgba(52, 152, 219, 0.8);
}

.legend-dot.has-records {
  background: #f39c12;
  box-shadow: 0 0 8px rgba(243, 156, 18, 0.8);
}

/* 移动端优化 */
@media (max-width: 480px) {
  .calendar-view {
    padding: 16px;
  }

  .streak-stats {
    flex-direction: column;
    gap: 12px;
  }

  .stat-item {
    padding: 12px 20px;
  }

  .stat-value {
    font-size: 20px;
  }

  .calendar-grid {
    gap: 4px;
  }

  .calendar-day {
    font-size: 12px;
  }
}
</style>
