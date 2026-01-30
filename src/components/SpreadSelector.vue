<script setup>
import { ref, computed } from 'vue'
import { getSpreadList, getQuickSpreads, getAdvancedSpreads } from '../utils/spreads.js'
import { getLanguage } from '../utils/language.js'
import { getCurrentThemeConfig } from '../utils/theme.js'

const props = defineProps({
  modelValue: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'select', 'close'])

const currentLang = ref(getLanguage())
const selectedCategory = ref('all')
const currentTheme = ref(getCurrentThemeConfig())

const categories = [
  { id: 'all', name: '全部', nameEn: 'All' },
  { id: 'quick', name: '快速', nameEn: 'Quick' },
  { id: 'advanced', name: '高级', nameEn: 'Advanced' },
  { id: 'daily', name: '每日', nameEn: 'Daily' }
]

const filteredSpreads = computed(() => {
  const allSpreads = getSpreadList()

  switch (selectedCategory.value) {
    case 'quick':
      return getQuickSpreads()
    case 'advanced':
      return getAdvancedSpreads()
    case 'daily':
      return allSpreads.filter(s => s.isDaily)
    default:
      return allSpreads
  }
})

function handleSelectSpread(spread) {
  emit('select', spread)
}

function getCategoryName(cat) {
  return currentLang.value === 'zh' ? cat.name : cat.nameEn
}

function getSpreadName(spread) {
  return currentLang.value === 'zh' ? spread.name : spread.nameEn
}

function getSpreadDescription(spread) {
  return currentLang.value === 'zh' ? spread.description : spread.descriptionEn
}
</script>

<template>
  <div class="spread-selector-overlay" @click.self="$emit('close')">
    <div class="stars-bg"></div>
    <div class="spread-selector">
      <button class="close-btn" @click="$emit('close')">×</button>
      <div class="selector-header">
      <h2>🔮 选择牌阵</h2>
      <p>选择适合你的牌阵类型</p>
    </div>

    <!-- 分类标签 -->
    <div class="category-tabs">
      <button
        v-for="cat in categories"
        :key="cat.id"
        :class="['category-tab', { active: selectedCategory === cat.id }]"
        @click="selectedCategory = cat.id"
      >
        {{ getCategoryName(cat) }}
      </button>
    </div>

    <!-- 牌阵列表 -->
    <div class="spread-list">
      <div
        v-for="spread in filteredSpreads"
        :key="spread.id"
        class="spread-item"
        @click="handleSelectSpread(spread)"
      >
        <div class="spread-icon">{{ spread.icon }}</div>
        <div class="spread-info">
          <h3>{{ getSpreadName(spread) }}</h3>
          <p>{{ getSpreadDescription(spread) }}</p>
          <div class="spread-meta">
            <span class="card-count">{{ spread.cardCount }} 张牌</span>
            <span v-if="spread.isDaily" class="daily-badge">每日</span>
          </div>
        </div>
        <div class="spread-arrow">→</div>
      </div>
    </div>
    </div>
  </div>
</template>

<style scoped>
.spread-selector-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, #0a0a1a 0%, #1a1a3e 25%, #16213e 50%, #0f3460 75%, #1a1a2e 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
  overflow-y: auto;
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* 星空背景 */
.stars-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image:
    radial-gradient(2px 2px at 20px 30px, #fff, transparent),
    radial-gradient(2px 2px at 60px 70px, #fff, transparent),
    radial-gradient(1px 1px at 50px 50px, #fff, transparent),
    radial-gradient(1px 1px at 130px 80px, #fff, transparent),
    radial-gradient(2px 2px at 90px 10px, #fff, transparent);
  background-size: 200px 200px;
  opacity: 0.15;
  animation: twinkle 5s ease-in-out infinite;
  pointer-events: none;
  z-index: 0;
}

@keyframes twinkle {
  0%, 100% { opacity: 0.1; }
  50% { opacity: 0.2; }
}

.spread-selector {
  background: linear-gradient(135deg, rgba(26, 26, 46, 0.95), rgba(22, 33, 62, 0.95));
  backdrop-filter: blur(20px);
  border-radius: 20px;
  padding: 30px;
  max-width: 600px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
  border: 1px solid rgba(243, 156, 18, 0.3);
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.5),
    0 0 100px rgba(243, 156, 18, 0.1);
  animation: slideUp 0.4s ease-out;
  z-index: 1;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.close-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 32px;
  height: 32px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.85);
  border-radius: 50%;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  backdrop-filter: blur(8px);
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.05);
  line-height: 1;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
  color: rgba(255, 255, 255, 1);
  box-shadow: 0 0 20px rgba(255, 255, 255, 0.1);
  transform: rotate(90deg);
}

/* 自定义滚动条 */
.spread-selector::-webkit-scrollbar {
  width: 8px;
}

.spread-selector::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
}

.spread-selector::-webkit-scrollbar-thumb {
  background: rgba(243, 156, 18, 0.3);
  border-radius: 4px;
}

.spread-selector::-webkit-scrollbar-thumb:hover {
  background: rgba(243, 156, 18, 0.5);
}

.selector-header {
  text-align: center;
  margin-bottom: 30px;
}

.selector-header h2 {
  font-size: 2em;
  margin-bottom: 10px;
  background: var(--primary-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.selector-header p {
  opacity: 0.8;
  font-size: 1.1em;
}

.category-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 24px;
  overflow-x: auto;
  padding-bottom: 8px;
  scrollbar-width: none;
}

.category-tabs::-webkit-scrollbar {
  display: none;
}

.category-tab {
  padding: 5px 14px;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.3px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.85);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  white-space: nowrap;
  backdrop-filter: blur(8px);
}

.category-tab:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.25);
  transform: translateY(-1px);
  box-shadow: 0 0 15px rgba(255, 255, 255, 0.1);
}

.category-tab.active {
  background: rgba(243, 156, 18, 0.25);
  border-color: rgba(243, 156, 18, 0.4);
  font-weight: 600;
  box-shadow: 0 0 20px rgba(243, 156, 18, 0.25),
              inset 0 0 15px rgba(243, 156, 18, 0.1);
  color: rgba(255, 255, 255, 0.95);
}

.spread-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.spread-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.3s ease;
}

.spread-item:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(243, 156, 18, 0.3);
  transform: translateX(4px);
  box-shadow: var(--shadow-md);
}

.spread-icon {
  font-size: 2.5em;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(243, 156, 18, 0.1);
  border-radius: var(--radius-md);
  flex-shrink: 0;
}

.spread-info {
  flex: 1;
  min-width: 0;
}

.spread-info h3 {
  font-size: 18px;
  margin-bottom: 6px;
  color: var(--text-primary);
}

.spread-info p {
  font-size: 13px;
  opacity: 0.8;
  line-height: 1.5;
  margin-bottom: 8px;
}

.spread-meta {
  display: flex;
  align-items: center;
  gap: 10px;
}

.card-count {
  font-size: 12px;
  padding: 4px 10px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  opacity: 0.9;
}

.daily-badge {
  font-size: 11px;
  padding: 4px 10px;
  background: linear-gradient(45deg, #3498db, #2980b9);
  border-radius: 10px;
  font-weight: 600;
}

.spread-arrow {
  font-size: 20px;
  opacity: 0.5;
  transition: all 0.3s ease;
}

.spread-item:hover .spread-arrow {
  opacity: 1;
  transform: translateX(4px);
  color: #f39c12;
}

/* 移动端优化 */
@media (max-width: 480px) {
  .spread-selector-overlay {
    padding: 10px;
    align-items: flex-start;
    padding-top: 40px;
  }

  .spread-selector {
    padding: 20px;
    max-height: calc(100vh - 60px);
  }

  .close-btn {
    top: 15px;
    right: 15px;
    width: 32px;
    height: 32px;
    font-size: 20px;
  }

  .selector-header h2 {
    font-size: 1.6em;
  }

  .spread-item {
    padding: 12px;
    gap: 12px;
  }

  .spread-icon {
    font-size: 2em;
    width: 50px;
    height: 50px;
  }

  .spread-info h3 {
    font-size: 16px;
  }

  .spread-info p {
    font-size: 12px;
  }
}
</style>
