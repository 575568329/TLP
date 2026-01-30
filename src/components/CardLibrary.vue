<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { getAllCards } from '../api/tarot.js'
import { onLanguageChanged, getLanguage, toggleLanguage } from '../utils/language.js'
import { isFavorite, toggleFavorite, getFavorites } from '../utils/storage.js'
import { getTypeName, getCardImageUrl } from '../utils/cardHelpers.js'

const loading = ref(true)
const cards = ref([])
const searchQuery = ref('')
const selectedCard = ref(null)
const filterType = ref('all')
const showFavoritesOnly = ref(false)
const favorites = ref(new Set())
const currentLang = ref(getLanguage())

// 监听语言变化
let unbindLanguageChanged

onMounted(() => {
  // 初始加载数据
  loadCards()
  loadFavorites()

  // 监听语言变化
  unbindLanguageChanged = onLanguageChanged((newLang) => {
    currentLang.value = newLang
    loadCards()
  })
})

onUnmounted(() => {
  if (unbindLanguageChanged) {
    unbindLanguageChanged()
  }
})

// 加载收藏列表
async function loadFavorites() {
  const favs = await getFavorites()
  favorites.value = new Set(favs.map(f => f.name_short))
}

// 加载卡牌数据
async function loadCards() {
  loading.value = true
  try {
    // 直接使用本地数据（自动根据语言选择）
    const result = await getAllCards()
    cards.value = Array.isArray(result) ? result : []
  } catch (error) {
    console.error('获取牌库失败:', error)
    cards.value = []
  } finally {
    loading.value = false
  }
}

// 过滤后的卡片
const filteredCards = computed(() => {
  let result = cards.value

  // 只显示收藏
  if (showFavoritesOnly.value) {
    result = result.filter(card => favorites.value.has(card.name_short))
  }

  // 按类型过滤
  if (filterType.value !== 'all') {
    result = result.filter(card => {
      // 支持中英文类型字段
      return card.type === filterType.value ||
             card.suit === filterType.value
    })
  }

  // 按搜索词过滤
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(card => {
      // 中文名称搜索
      if (currentLang.value === 'zh') {
        return card.name.includes(searchQuery.value) ||
               card.name_short.toLowerCase().includes(query)
      }
      // 英文名称搜索
      return card.name.toLowerCase().includes(query) ||
             card.name_short.toLowerCase().includes(query)
    })
  }

  return result
})

// 获取所有类型
const cardTypes = computed(() => {
  const types = new Set()

  cards.value.forEach(card => {
    // 添加 type 字段
    if (card.type) {
      types.add(card.type)
    }
    // 添加 suit 字段（小阿卡纳的花色）
    if (card.suit) {
      types.add(card.suit)
    }
  })

  // 转换为数组并排序
  return Array.from(types).sort()
})

// 查看卡片详情
const viewCard = (card) => {
  selectedCard.value = card
}

// 关闭详情
const closeDetail = () => {
  selectedCard.value = null
}

// 检查卡片是否被收藏
function checkIsFavorite(nameShort) {
  return favorites.value.has(nameShort)
}

// 切换收藏状态
async function handleToggleFavorite(card, event) {
  event.stopPropagation() // 阻止触发查看详情

  const isFav = await toggleFavorite(card)

  if (isFav) {
    favorites.value.add(card.name_short)
  } else {
    favorites.value.delete(card.name_short)
  }
}
</script>

<template>
  <div class="card-library">
    <div class="header">
      <h1>📚 {{ currentLang === 'zh' ? '塔罗牌库' : 'Tarot Library' }}</h1>
      <p>{{ currentLang === 'zh' ? '探索所有塔罗牌的含义' : 'Explore all tarot cards' }}</p>
    </div>

    <!-- 搜索和过滤 -->
    <div class="filters">
      <input
        v-model="searchQuery"
        type="text"
        :placeholder="currentLang === 'zh' ? '搜索卡片名称...' : 'Search cards...'"
        class="search-input"
      />
      <select v-model="filterType" class="filter-select">
        <option value="all">{{ currentLang === 'zh' ? '全部类型' : 'All Types' }}</option>
        <option v-for="type in cardTypes" :key="type" :value="type">
          {{ getTypeName(type, currentLang) }}
        </option>
      </select>
      <button
        @click="showFavoritesOnly = !showFavoritesOnly"
        :class="['btn-favorite-filter', { active: showFavoritesOnly }]"
        :title="currentLang === 'zh' ? '只显示收藏' : 'Show favorites only'"
      >
        <span class="favorite-icon">{{ showFavoritesOnly ? '❤️' : '🤍' }}</span>
        <span class="favorite-count">({{ favorites.size }})</span>
      </button>
    </div>

    <!-- 卡片列表 -->
    <div v-if="loading" class="loading">
      <p>{{ currentLang === 'zh' ? '加载中...' : 'Loading...' }}</p>
    </div>
    <div v-else class="cards-grid">
      <div
        v-for="card in filteredCards"
        :key="card.name"
        class="card-item"
        @click="viewCard(card)"
      >
        <button
          class="btn-card-favorite"
          :class="{ favorited: checkIsFavorite(card.name_short) }"
          @click="handleToggleFavorite(card, $event)"
          :title="checkIsFavorite(card.name_short) ? (currentLang === 'zh' ? '取消收藏' : 'Remove from favorites') : (currentLang === 'zh' ? '添加收藏' : 'Add to favorites')"
        >
          {{ checkIsFavorite(card.name_short) ? '❤️' : '🤍' }}
        </button>
        <div class="card-image">
          <img
            :src="getCardImageUrl(card.name_short)"
            :alt="card.name"
            @error="(e) => { e.target.style.display='none'; e.target.nextElementSibling.style.display='flex' }"
          />
          <div class="card-placeholder" style="display: none;">
            <span>{{ card.name.charAt(0) }}</span>
          </div>
        </div>
        <div class="card-info">
          <div class="card-name">{{ card.name }}</div>
          <div class="card-type">{{ getTypeName(card.type, currentLang) }}</div>
        </div>
      </div>
    </div>

    <!-- 卡片详情弹窗 -->
    <div v-if="selectedCard" class="modal-overlay" @click="closeDetail">
      <div class="modal-content" @click.stop>
        <button class="close-btn" @click="closeDetail">×</button>
        <div class="detail-header">
          <div class="detail-image">
            <img
              :src="getCardImageUrl(selectedCard.name_short)"
              :alt="selectedCard.name"
              @error="(e) => e.target.style.display='none'"
            />
          </div>
          <div class="detail-info">
            <h2>{{ selectedCard.name }}</h2>
            <span class="detail-type">{{ getTypeName(selectedCard.type, currentLang) }}</span>
          </div>
        </div>
        <div class="detail-meanings">
          <div class="meaning-block">
            <h4>⬆️ {{ currentLang === 'zh' ? '正位含义' : 'Upright Meaning' }}</h4>
            <p>{{ selectedCard.meaning_up || (currentLang === 'zh' ? '暂无' : 'N/A') }}</p>
          </div>
          <div class="meaning-block">
            <h4>⬇️ {{ currentLang === 'zh' ? '逆位含义' : 'Reversed Meaning' }}</h4>
            <p>{{ selectedCard.meaning_rev || (currentLang === 'zh' ? '暂无' : 'N/A') }}</p>
          </div>
          <div class="meaning-block" v-if="selectedCard.desc">
            <h4>📖 {{ currentLang === 'zh' ? '详细说明' : 'Description' }}</h4>
            <p>{{ selectedCard.desc }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.card-library {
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
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.header p {
  opacity: 0.8;
}

.filters {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.search-input {
  flex: 1;
  min-width: 200px;
  padding: 12px 20px;
  border: none;
  border-radius: 25px;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  font-size: 14px;
}

.search-input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.search-input:focus {
  outline: none;
  background: rgba(255, 255, 255, 0.15);
}

.filter-select {
  padding: 12px 20px;
  border: none;
  border-radius: 25px;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  font-size: 14px;
  cursor: pointer;
}

.filter-select option {
  background: #1a1a2e;
}

.btn-favorite-filter {
  padding: 5px 12px;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.3px;
  border: 1px solid rgba(231, 76, 60, 0.3);
  border-radius: 16px;
  background: rgba(231, 76, 60, 0.12);
  color: rgba(255, 138, 128, 0.95);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  gap: 4px;
  backdrop-filter: blur(8px);
  box-shadow: 0 0 12px rgba(231, 76, 60, 0.1);
}

.btn-favorite-filter:hover {
  background: rgba(231, 76, 60, 0.2);
  border-color: rgba(231, 76, 60, 0.45);
  box-shadow: 0 0 20px rgba(231, 76, 60, 0.2);
  transform: translateY(-1px);
}

.btn-favorite-filter.active {
  background: rgba(231, 76, 60, 0.25);
  border-color: rgba(231, 76, 60, 0.5);
  box-shadow: 0 0 20px rgba(231, 76, 60, 0.25),
              inset 0 0 15px rgba(231, 76, 60, 0.1);
}

.favorite-count {
  font-size: 12px;
  opacity: 0.8;
}

.loading {
  text-align: center;
  padding: 50px;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 20px;
}

.card-item {
  position: relative;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  padding: 15px;
  cursor: pointer;
  transition: all 0.3s;
}

.card-item:hover {
  transform: translateY(-5px);
  background: rgba(255, 255, 255, 0.1);
}

.btn-card-favorite {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 28px;
  height: 28px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(8px);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.3);
}

.btn-card-favorite:hover {
  transform: scale(1.1);
  background: rgba(0, 0, 0, 0.6);
  border-color: rgba(255, 255, 255, 0.25);
  box-shadow: 0 0 15px rgba(0, 0, 0, 0.5);
}

.btn-card-favorite.favorited {
  background: rgba(231, 76, 60, 0.25);
  border-color: rgba(231, 76, 60, 0.4);
  box-shadow: 0 0 15px rgba(231, 76, 60, 0.3);
}

.card-image {
  width: 100%;
  aspect-ratio: 2/3;
  border-radius: 8px;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.3);
  margin-bottom: 10px;
  position: relative;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.card-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2em;
  background: linear-gradient(135deg, #2c3e50, #34495e);
}

.card-name {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 5px;
  text-align: center;
}

.card-type {
  font-size: 12px;
  text-align: center;
  opacity: 0.7;
}

.modal-overlay {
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

.modal-content {
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  border-radius: 15px;
  padding: 30px;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
  position: relative;
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 30px;
  height: 30px;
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

.detail-header {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  align-items: center;
}

.detail-image {
  width: 150px;
  height: 240px;
  border-radius: 10px;
  overflow: hidden;
  flex-shrink: 0;
}

.detail-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.detail-info h2 {
  margin: 0 0 10px 0;
  font-size: 24px;
}

.detail-type {
  display: inline-block;
  padding: 5px 15px;
  background: rgba(243, 156, 18, 0.2);
  border-radius: 15px;
  font-size: 14px;
}

.detail-meanings {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.meaning-block {
  background: rgba(255, 255, 255, 0.05);
  padding: 15px;
  border-radius: 10px;
}

.meaning-block h4 {
  margin: 0 0 10px 0;
  color: #f39c12;
}

.meaning-block p {
  margin: 0;
  line-height: 1.6;
  opacity: 0.9;
}
</style>
