<script setup>
import { ref, onMounted, onUnmounted, computed, nextTick } from 'vue'
import { getRandomCards } from '../api/tarot.js'
import { saveDrawRecord, getSpreadSelection, saveSpreadSelection } from '../utils/storage.js'
import { onLanguageChanged, getLanguage, toggleLanguage } from '../utils/language.js'
import { getTypeName, getCardImageUrl } from '../utils/cardHelpers.js'
import { cardImageFileMap } from '../utils/cardImageFileMap.js'
import SpreadSelector from './SpreadSelector.vue'
import MeditationGuide from './MeditationGuide.vue'
import ShareModal from './ShareModal.vue'
import AIGuideModal from './AIGuideModal.vue'
import CardDetailModal from './CardDetailModal.vue'

const loading = ref(false)
// phase: start -> spread-select -> meditation -> revealing -> result
const phase = ref('start')
const cards = ref([])
const selectedCards = ref([]) // 支持多选牌阵
const currentLang = ref(getLanguage())
const selectedSpread = ref(null)
const showSpreadSelector = ref(false)
const showShareModal = ref(false)
const shareCard = ref(null)
const showAIModal = ref(false)
const showCardDetail = ref(false)
const detailCard = ref(null)
const deckCardImages = ref([]) // 牌堆显示的随机卡牌图片
const revealedCount = ref(0) // 已展开的卡牌数量

// 生成随机牌堆图片
function generateRandomDeckImages() {
  const allCards = Object.keys(cardImageFileMap)
  const shuffled = [...allCards].sort(() => Math.random() - 0.5)
  // 取5张牌作为牌堆图片
  deckCardImages.value = shuffled.slice(0, 5).map(nameShort => ({
    nameShort,
    imageUrl: getCardImageUrl(nameShort)
  }))
}

// 冥想引导引用
const meditationGuide = ref(null)

// 监听语言变化
let unbindLanguageChanged

onMounted(async () => {
  unbindLanguageChanged = onLanguageChanged((newLang) => {
    currentLang.value = newLang
    if (selectedCards.value.length > 0) {
      reloadCards()
    }
  })

  // 加载已保存的牌阵选择
  const savedSpread = await getSpreadSelection()
  if (savedSpread) {
    selectedSpread.value = savedSpread
  }

  // 生成随机牌堆图片
  generateRandomDeckImages()
})

onUnmounted(() => {
  if (unbindLanguageChanged) {
    unbindLanguageChanged()
  }
})

// 重新加载卡牌数据
async function reloadCards() {
  if (!selectedSpread.value) return
  loading.value = true
  try {
    const result = await getRandomCards(selectedSpread.value.cardCount)
    cards.value = result
  } catch (error) {
    console.error('重新加载卡牌失败:', error)
  } finally {
    loading.value = false
  }
}

// 选择牌阵
async function handleSelectSpread(spread) {
  selectedSpread.value = spread
  showSpreadSelector.value = false

  // 保存牌阵选择到 uTools
  await saveSpreadSelection(spread)

  // 如果是每日一牌，直接开始冥想引导
  if (spread.isDaily) {
    startMeditation()
  } else {
    phase.value = 'start'
  }
}

// 显示牌阵选择器
function showSpreadSelectorModal() {
  showSpreadSelector.value = true
}

// 开始抽卡流程
async function startDraw() {
  // 如果没有选择牌阵，使用默认三张牌阵
  if (!selectedSpread.value) {
    selectedSpread.value = { id: 'triple', cardCount: 3, name: '三张牌阵' }
  }

  // 进入冥想引导
  startMeditation()
}

// 开始冥想引导
function startMeditation() {
  phase.value = 'meditation'
}

// 冥想完成
function onMeditationComplete() {
  drawCards()
}

// 跳过冥想
function onMeditationSkip() {
  drawCards()
}

// 抽取卡牌
async function drawCards() {
  loading.value = true
  try {
    const count = selectedSpread.value?.cardCount || 3
    const result = await getRandomCards(count)
    cards.value = result
    selectedCards.value = []
    revealedCount.value = 0
    phase.value = 'revealing'

    // 自动依次展开卡牌
    await revealCards()
  } catch (error) {
    alert('获取卡牌失败，请检查网络连接')
  } finally {
    loading.value = false
  }
}

// 自动依次展开卡牌
async function revealCards() {
  const totalCards = cards.value.length

  for (let i = 0; i < totalCards; i++) {
    await new Promise(resolve => setTimeout(resolve, 800)) // 每800ms展开一张
    selectedCards.value.push(cards.value[i])
    revealedCount.value = i + 1
  }

  // 所有牌展开完毕，进入结果页
  await saveResult()
}

// 保存结果并显示
async function saveResult() {
  // 保存记录（保存第一张或所有牌）
  const mainCard = selectedCards.value[0] || cards.value[0]
  await saveDrawRecord(cards.value, mainCard)
  phase.value = 'result'
}

// 重新开始
function restart() {
  phase.value = 'start'
  cards.value = []
  selectedCards.value = []
  // 重新生成牌堆图片
  generateRandomDeckImages()
  // 保留牌阵选择，除非用户重新选择
}

// 完全重新开始（清除牌阵）
function fullRestart() {
  phase.value = 'start'
  cards.value = []
  selectedCards.value = []
  selectedSpread.value = null
  // 重新生成牌堆图片
  generateRandomDeckImages()
}


// 打开分享弹窗
function openShareModal() {
  if (selectedCards.value.length > 0) {
    shareCard.value = selectedCards.value[0] // 分享第一张牌
    showShareModal.value = true
  }
}

// 关闭分享弹窗
function closeShareModal() {
  showShareModal.value = false
}

// 打开AI解读弹窗
function openAIModal() {
  if (selectedCards.value.length > 0) {
    showAIModal.value = true
  }
}

// 关闭AI解读弹窗
function closeAIModal() {
  showAIModal.value = false
}

// 打开卡牌详情
function openCardDetail(card) {
  detailCard.value = card
  showCardDetail.value = true
}

// 关闭卡牌详情
function closeCardDetail() {
  showCardDetail.value = false
  detailCard.value = null
}
</script>

<template>
  <div class="tarot-draw">
    <!-- 牌阵选择弹窗 -->
    <SpreadSelector
      v-if="showSpreadSelector"
      @select="handleSelectSpread"
      @close="showSpreadSelector = false"
    />

    <!-- 冥想引导 -->
    <MeditationGuide
      v-if="phase === 'meditation'"
      ref="meditationGuide"
      :duration="3000"
      @complete="onMeditationComplete"
      @skip="onMeditationSkip"
    />

    <!-- 开始页面 -->
    <div v-if="phase === 'start'" class="phase-start">
      <div class="stars-bg"></div>
      <div class="header">
        <h1 class="title-main">🔮 塔罗牌</h1>
        <p class="subtitle">聆听内心的声音，揭示命运的指引</p>
      </div>

      <!-- 当前选择的牌阵 -->
      <div v-if="selectedSpread" class="current-spread">
        <div class="spread-info">
          <span class="spread-icon">{{ selectedSpread.icon || '🎴' }}</span>
          <div class="spread-details">
            <div class="spread-name">{{ selectedSpread.name }}</div>
            <div class="spread-cards">{{ selectedSpread.cardCount }} 张牌</div>
          </div>
        </div>
        <button class="btn-change" @click="showSpreadSelectorModal">
          更换
        </button>
      </div>

      <!-- 牌堆 -->
      <div class="deck-container">
        <div
          v-for="index in 5"
          :key="index"
          class="deck-card"
          :class="`deck-card-${index}`"
        >
          <div class="card-back-pattern">
            <div class="pattern-inner">
              <div class="pattern-circle"></div>
              <div class="pattern-symbol">☾</div>
            </div>
          </div>
        </div>
      </div>

      <div class="action-buttons">
        <button v-if="!selectedSpread" class="btn-start" @click="showSpreadSelectorModal" :disabled="loading">
          <span class="btn-text" v-if="!loading">选择牌阵</span>
          <span class="btn-text" v-else>加载中...</span>
          <div class="btn-glow"></div>
        </button>
        <button v-else class="btn-start" @click="startDraw" :disabled="loading">
          <span class="btn-text" v-if="!loading">开始抽卡</span>
          <span class="btn-text" v-else>准备中...</span>
          <div class="btn-glow"></div>
        </button>
      </div>
    </div>

    <!-- 自动展开页面 -->
    <div v-else-if="phase === 'revealing'" class="phase-revealing">
      <div class="header">
        <h2>🌟 卡牌展开中</h2>
        <p>已展开 {{ revealedCount }} / {{ cards.length }} 张</p>
      </div>

      <div class="cards-container">
        <div
          v-for="(card, index) in cards"
          :key="card.name"
          class="card-mystery"
          :class="{ 'revealed': index < revealedCount }"
        >
          <div class="card-back-only">
            <div v-if="index < revealedCount" class="card-face">
              <img
                :src="getCardImageUrl(card.name_short)"
                :alt="card.name"
                @error="(e) => e.target.style.display='none'"
              >
            </div>
            <div v-else class="card-back-pattern">
              <div class="pattern-inner">
                <div class="pattern-circle"></div>
                <div class="pattern-symbol">☾</div>
              </div>
            </div>
          </div>
          <div v-if="index === revealedCount - 1" class="reveal-glow"></div>
        </div>
      </div>
    </div>

    <!-- 结果页面 -->
    <div v-else-if="phase === 'result'" class="phase-result">
      <div class="result-header">
        <h2>✨ 你的牌</h2>
        <p v-if="selectedSpread">{{ selectedSpread.name }}</p>
      </div>

      <!-- 选中的所有牌 - 缩略图 -->
      <div class="selected-cards-compact">
        <div
          v-for="(card, index) in selectedCards"
          :key="card.name"
          class="card-thumbnail"
          @click="openCardDetail(card)"
        >
          <div class="card-position" v-if="selectedSpread?.positions?.[index]?.name">
            {{ selectedSpread.positions[index].name }}
          </div>
          <div class="card-position" v-else>
            ✦
          </div>
          <div class="thumbnail-wrapper">
            <img
              :src="getCardImageUrl(card.name_short)"
              :alt="card.name"
              @error="(e) => e.target.style.display='none'"
            >
          </div>
          <div class="card-name">{{ card.name }}</div>
        </div>
      </div>

      <div class="action-buttons">
        <button class="btn-secondary" @click="restart">
          <span>相同牌阵</span>
        </button>
        <button class="btn-primary" @click="fullRestart">
          <span>重新选择牌阵</span>
        </button>
        <button class="btn-ai" @click="openAIModal">
          <span>AI解读</span>
        </button>
        <button class="btn-share" @click="openShareModal">
          <span>分享</span>
        </button>
      </div>
    </div>

    <!-- 分享弹窗 -->
    <ShareModal
      v-if="showShareModal && shareCard"
      :card="shareCard"
      :spreadName="selectedSpread?.name"
      @close="closeShareModal"
    />

    <!-- AI解读弹窗 -->
    <AIGuideModal
      v-if="showAIModal"
      :cards="selectedCards"
      :spreadName="selectedSpread?.name"
      @close="closeAIModal"
    />

    <!-- 卡牌详情弹窗 -->
    <CardDetailModal
      v-if="showCardDetail && detailCard"
      :card="detailCard"
      :show="showCardDetail"
      @close="closeCardDetail"
    />

    <!-- 快速切换牌阵按钮 -->
    <button
      class="spread-quick-btn"
      @click="showSpreadSelectorModal"
      :title="selectedSpread ? selectedSpread.name : '选择牌阵'"
    >
      <span class="btn-icon">{{ selectedSpread?.icon || '🎴' }}</span>
    </button>
  </div>
</template>

<style scoped>
.tarot-draw {
  min-height: 100vh;
  color: #fff;
  position: relative;
  overflow: hidden;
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
  opacity: 0.1;
  animation: twinkle 5s ease-in-out infinite;
  pointer-events: none;
  z-index: 0;
}

@keyframes twinkle {
  0%, 100% { opacity: 0.1; }
  50% { opacity: 0.2; }
}

/* 首页布局 - 优化为一屏显示 */
.phase-start {
  height: 100vh;
  max-height: calc(100vh - 60px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  padding: 15px 20px;
  overflow: hidden;
}

.header {
  text-align: center;
  margin-bottom: 20px;
  z-index: 2;
  flex-shrink: 0;
}

.title-main {
  font-size: 2.5em;
  font-weight: 700;
  margin: 0 0 6px 0;
  background: var(--primary-gradient);
  background-size: 200% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: shimmer 3s linear infinite;
  letter-spacing: 2px;
  line-height: 1.2;
}

@keyframes shimmer {
  to { background-position: 200% center; }
}

.subtitle {
  font-size: 0.85em;
  opacity: 0.7;
  font-weight: 300;
  letter-spacing: 1.5px;
  margin-top: 4px;
}

/* 当前牌阵信息 */
.current-spread {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 16px;
  background: rgba(243, 156, 18, 0.08);
  border: 1px solid rgba(243, 156, 18, 0.25);
  border-radius: 22px;
  margin-bottom: 18px;
  backdrop-filter: blur(10px);
  flex-shrink: 0;
}

.spread-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.spread-icon {
  font-size: 1.3em;
}

.spread-details {
  display: flex;
  flex-direction: column;
}

.spread-name {
  font-size: 12px;
  font-weight: 600;
  color: #f39c12;
  margin-bottom: 1px;
}

.spread-cards {
  font-size: 10px;
  opacity: 0.7;
}

.btn-change {
  padding: 5px 10px;
  background: transparent;
  border: 1px solid rgba(243, 156, 18, 0.5);
  border-radius: 12px;
  color: #f39c12;
  font-size: 11px;
  cursor: pointer;
  transition: all 0.3s;
  flex-shrink: 0;
}

.btn-change:hover {
  background: rgba(243, 156, 18, 0.2);
}

/* 牌堆 - 压缩尺寸 */
.deck-container {
  position: relative;
  width: 160px;
  height: 240px;
  margin: 0 auto 20px;
  cursor: pointer;
  flex-shrink: 0;
}

.deck-card {
  position: absolute;
  width: 140px;
  height: 220px;
  border-radius: 10px;
  background: linear-gradient(145deg, #1a1a2e 0%, #16213e 50%, #1a1a2e 100%);
  border: 2px solid rgba(243, 156, 18, 0.5);
  box-shadow:
    0 8px 30px rgba(0, 0, 0, 0.6),
    inset 0 0 20px rgba(243, 156, 18, 0.15);
  transition: all 0.5s ease;
  overflow: hidden;
}

/* 卡背花纹 */
.card-back-pattern {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  background:
    repeating-linear-gradient(
      45deg,
      transparent,
      transparent 10px,
      rgba(243, 156, 18, 0.03) 10px,
      rgba(243, 156, 18, 0.03) 20px
    ),
    repeating-linear-gradient(
      -45deg,
      transparent,
      transparent 10px,
      rgba(243, 156, 18, 0.03) 10px,
      rgba(243, 156, 18, 0.03) 20px
    );
}

.pattern-inner {
  width: 100px;
  height: 100px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pattern-circle {
  position: absolute;
  width: 100%;
  height: 100%;
  border: 2px solid rgba(243, 156, 18, 0.3);
  border-radius: 50%;
  animation: rotate 20s linear infinite;
}

.pattern-circle::before {
  content: '';
  position: absolute;
  inset: 15px;
  border: 1px solid rgba(243, 156, 18, 0.2);
  border-radius: 50%;
}

.pattern-circle::after {
  content: '';
  position: absolute;
  inset: 30px;
  border: 1px solid rgba(243, 156, 18, 0.15);
  border-radius: 50%;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.pattern-symbol {
  font-size: 48px;
  color: rgba(243, 156, 18, 0.4);
  text-shadow: 0 0 20px rgba(243, 156, 18, 0.3);
  animation: pulse 3s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 0.4;
    transform: scale(1);
  }
  50% {
    opacity: 0.6;
    transform: scale(1.05);
  }
}

.deck-card-1 { transform: rotate(-5deg) translate(-10px, -5px); z-index: 1; }
.deck-card-2 { transform: rotate(-3deg) translate(-5px, -3px); z-index: 2; }
.deck-card-3 { transform: rotate(0deg) translate(0, 0); z-index: 3; }
.deck-card-4 { transform: rotate(3deg) translate(5px, -3px); z-index: 2; }
.deck-card-5 { transform: rotate(5deg) translate(10px, -5px); z-index: 1; }

.phase-start:hover .deck-card-1 { transform: rotate(-15deg) translate(-30px, -10px); }
.phase-start:hover .deck-card-2 { transform: rotate(-8deg) translate(-15px, -5px); }
.phase-start:hover .deck-card-4 { transform: rotate(8deg) translate(15px, -5px); }
.phase-start:hover .deck-card-5 { transform: rotate(15deg) translate(30px, -10px); }

/* 按钮样式 - 确保始终可见 */
.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 10px;
  z-index: 2;
  flex-shrink: 0;
  margin-top: auto;
}

.btn-start {
  position: relative;
  padding: 10px 28px;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 1px;
  border: 1px solid rgba(243, 156, 18, 0.4);
  border-radius: 22px;
  background: rgba(243, 156, 18, 0.15);
  backdrop-filter: blur(10px);
  color: rgba(255, 255, 255, 0.95);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  min-width: 160px;
}

.btn-start::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--primary-gradient);
  opacity: 0;
  transition: opacity 0.4s;
  border-radius: 20px;
}

.btn-start:hover:not(:disabled) {
  border-color: rgba(243, 156, 18, 0.7);
  box-shadow: 0 0 20px rgba(243, 156, 18, 0.3),
              inset 0 0 20px rgba(243, 156, 18, 0.1);
  transform: translateY(-1px);
}

.btn-start:hover:not(:disabled)::before {
  opacity: 0.2;
}

.btn-start:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-start .btn-text {
  position: relative;
  z-index: 1;
}

.btn-glow {
  position: absolute;
  inset: -3px;
  background: var(--primary-gradient);
  border-radius: 23px;
  filter: blur(12px);
  opacity: 0.15;
  z-index: -1;
  animation: subtleGlow 3s ease-in-out infinite;
}

@keyframes subtleGlow {
  0%, 100% { opacity: 0.1; }
  50% { opacity: 0.25; }
}

/* 选择页面 */
.phase-selecting {
  min-height: calc(100vh - 80px);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  padding-bottom: 80px;
  position: relative;
}

.phase-selecting .header {
  flex-shrink: 0;
  margin-bottom: 20px;
}

.phase-selecting .cards-container {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  gap: 20px;
  margin: 0;
  max-width: 600px;
  padding: 0 20px;
  overflow-y: auto;
}

.phase-selecting .btn-secondary {
  position: fixed;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 100;
}

/* 自动展开页面 */
.phase-revealing {
  min-height: calc(100vh - 80px);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  padding-bottom: 80px;
  position: relative;
}

.phase-revealing .header {
  flex-shrink: 0;
  margin-bottom: 20px;
}

.phase-revealing .cards-container {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  gap: 20px;
  margin: 0;
  max-width: 600px;
  padding: 0 20px;
  overflow-y: auto;
}

.cards-container {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin: 30px 0;
  flex-wrap: wrap;
  max-width: 600px;
  padding: 0 20px;
}

.card-mystery {
  width: 160px;
  height: 250px;
  position: relative;
  cursor: pointer;
  transition: all 0.3s ease;
}

.card-back-only {
  width: 100%;
  height: 100%;
  background: linear-gradient(145deg, #1a1a2e 0%, #16213e 50%, #1a1a2e 100%);
  border-radius: 15px;
  border: 2px solid rgba(243, 156, 18, 0.5);
  box-shadow:
    0 8px 25px rgba(0, 0, 0, 0.6),
    inset 0 0 20px rgba(243, 156, 18, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

/* 卡背花纹 - 与首页一致 */
.card-back-pattern {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  background:
    repeating-linear-gradient(
      45deg,
      transparent,
      transparent 10px,
      rgba(243, 156, 18, 0.03) 10px,
      rgba(243, 156, 18, 0.03) 20px
    ),
    repeating-linear-gradient(
      -45deg,
      transparent,
      transparent 10px,
      rgba(243, 156, 18, 0.03) 10px,
      rgba(243, 156, 18, 0.03) 20px
    );
}

.pattern-inner {
  width: 80px;
  height: 80px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pattern-circle {
  position: absolute;
  width: 100%;
  height: 100%;
  border: 2px solid rgba(243, 156, 18, 0.3);
  border-radius: 50%;
  animation: rotate 20s linear infinite;
}

.pattern-circle::before {
  content: '';
  position: absolute;
  inset: 12px;
  border: 1px solid rgba(243, 156, 18, 0.2);
  border-radius: 50%;
}

.pattern-circle::after {
  content: '';
  position: absolute;
  inset: 24px;
  border: 1px solid rgba(243, 156, 18, 0.15);
  border-radius: 50%;
}

.pattern-symbol {
  font-size: 38px;
  color: rgba(243, 156, 18, 0.4);
  text-shadow: 0 0 20px rgba(243, 156, 18, 0.3);
  animation: pulse 3s ease-in-out infinite;
}

/* 卡牌正面 */
.card-face {
  width: 100%;
  height: 100%;
  border-radius: 15px;
  overflow: hidden;
  animation: cardFlip 0.6s ease-out;
}

@keyframes cardFlip {
  from {
    transform: rotateY(90deg);
    opacity: 0;
  }
  to {
    transform: rotateY(0);
    opacity: 1;
  }
}

.card-face img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: linear-gradient(135deg, #1a1a2e, #16213e);
}

/* 展开光效 */
.reveal-glow {
  position: absolute;
  inset: -5px;
  background: radial-gradient(circle at center, rgba(243, 156, 18, 0.4), transparent 70%);
  border-radius: 20px;
  animation: revealPulse 1s ease-in-out infinite;
  z-index: -1;
}

@keyframes revealPulse {
  0%, 100% { opacity: 0.5; transform: scale(1); }
  50% { opacity: 0.8; transform: scale(1.05); }
}

/* 已展开的卡牌样式 */
.card-mystery.revealed .card-back-only {
  border-color: #f39c12;
  box-shadow:
    0 0 30px rgba(243, 156, 18, 0.5),
    inset 0 0 30px rgba(243, 156, 18, 0.2);
}

.selected-mark {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 30px;
  height: 30px;
  background: linear-gradient(45deg, #f39c12, #e74c3c);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: bold;
  box-shadow: 0 2px 10px rgba(243, 156, 18, 0.5);
}

.hover-glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at center, rgba(243, 156, 18, 0.2), transparent 70%);
  border-radius: 15px;
  animation: glowPulse 1.5s ease-in-out infinite;
}

@keyframes glowPulse {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 0.7; }
}

.card-mystery.hovered .card-back-only {
  transform: translateY(-10px);
  box-shadow:
    0 15px 35px rgba(243, 156, 18, 0.3),
    inset 0 0 40px rgba(243, 156, 18, 0.1);
  border-color: rgba(243, 156, 18, 0.5);
}

.card-mystery.selected .card-back-only {
  border-color: #f39c12;
  box-shadow:
    0 0 30px rgba(243, 156, 18, 0.6),
    inset 0 0 50px rgba(243, 156, 18, 0.2);
}

/* 神秘风格按钮系统 */
.btn-primary,
.btn-secondary,
.btn-ai,
.btn-share {
  padding: 6px 16px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.5px;
  border-radius: 18px;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(10px);
  position: relative;
  overflow: hidden;
}

/* 主按钮 - 橙色神秘风格 */
.btn-primary {
  background: rgba(243, 156, 18, 0.2);
  border: 1px solid rgba(243, 156, 18, 0.4);
  color: rgba(255, 255, 255, 0.95);
  box-shadow: 0 0 15px rgba(243, 156, 18, 0.15),
              inset 0 0 15px rgba(243, 156, 18, 0.05);
}

.btn-primary:hover {
  background: rgba(243, 156, 18, 0.3);
  border-color: rgba(243, 156, 18, 0.6);
  box-shadow: 0 0 25px rgba(243, 156, 18, 0.3),
              inset 0 0 20px rgba(243, 156, 18, 0.1);
  transform: translateY(-1px);
}

.btn-primary::before {
  content: '✦';
  margin-right: 4px;
  opacity: 0.7;
}

/* 次要按钮 - 透明神秘风格 */
.btn-secondary {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.85);
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.05);
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.35);
  box-shadow: 0 0 20px rgba(255, 255, 255, 0.1);
  transform: translateY(-1px);
}

.btn-secondary::before {
  content: '◇';
  margin-right: 4px;
  opacity: 0.6;
}

/* AI按钮 - 紫色神秘风格 */
.btn-ai {
  background: rgba(155, 89, 182, 0.2);
  border: 1px solid rgba(155, 89, 182, 0.4);
  color: rgba(255, 255, 255, 0.95);
  box-shadow: 0 0 15px rgba(155, 89, 182, 0.15),
              inset 0 0 15px rgba(155, 89, 182, 0.05);
}

.btn-ai:hover {
  background: rgba(155, 89, 182, 0.3);
  border-color: rgba(155, 89, 182, 0.6);
  box-shadow: 0 0 25px rgba(155, 89, 182, 0.3),
              inset 0 0 20px rgba(155, 89, 182, 0.1);
  transform: translateY(-1px);
}

.btn-ai::before {
  content: '☽';
  margin-right: 4px;
  opacity: 0.7;
}

/* 分享按钮 - 蓝色神秘风格 */
.btn-share {
  background: rgba(52, 152, 219, 0.2);
  border: 1px solid rgba(52, 152, 219, 0.4);
  color: rgba(255, 255, 255, 0.95);
  box-shadow: 0 0 15px rgba(52, 152, 219, 0.15),
              inset 0 0 15px rgba(52, 152, 219, 0.05);
}

.btn-share:hover {
  background: rgba(52, 152, 219, 0.3);
  border-color: rgba(52, 152, 219, 0.6);
  box-shadow: 0 0 25px rgba(52, 152, 219, 0.3),
              inset 0 0 20px rgba(52, 152, 219, 0.1);
  transform: translateY(-1px);
}

.btn-share::before {
  content: '⋆';
  margin-right: 4px;
  opacity: 0.7;
}

/* 结果页面 */
.phase-result {
  min-height: calc(100vh - 80px);
  padding: 20px;
  padding-bottom: 120px;
  max-width: 800px;
  margin: 0 auto;
  position: relative;
}

.phase-result .action-buttons {
  position: fixed;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: row;
  gap: 8px;
  z-index: 100;
  flex-wrap: wrap;
  justify-content: center;
  max-width: calc(100vw - 120px);
}

.result-header {
  text-align: center;
  margin-bottom: 30px;
}

.result-header h2 {
  font-size: 2em;
  background: var(--primary-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.result-header p {
  opacity: 0.8;
  margin-top: 8px;
}

/* 结果页面卡牌缩略图 */
.selected-cards-compact {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.card-thumbnail {
  text-align: center;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  padding: 10px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.card-thumbnail:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(243, 156, 18, 0.3);
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(243, 156, 18, 0.2);
}

.card-position {
  font-size: 11px;
  color: #f39c12;
  margin-bottom: 8px;
  opacity: 0.9;
}

.thumbnail-wrapper {
  position: relative;
  width: 120px;
  height: 180px;
  margin: 0 auto 12px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow:
    0 10px 30px rgba(0, 0, 0, 0.5),
    0 0 0 1px rgba(243, 156, 18, 0.3);
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: cardReveal 0.8s ease-out;
}

@keyframes cardReveal {
  from {
    opacity: 0;
    transform: scale(0.8) rotateY(90deg);
  }
  to {
    opacity: 1;
    transform: scale(1) rotateY(0);
  }
}

.thumbnail-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform 0.4s ease;
}

.card-thumbnail:hover .thumbnail-wrapper img {
  transform: scale(1.05);
}

.card-name {
  font-size: 13px;
  color: #f39c12;
  font-weight: 500;
}

/* 标题样式 */
.header h2 {
  font-size: 2em;
  margin: 0 0 15px 0;
  background: var(--primary-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.header p {
  opacity: 0.8;
  font-size: 1.1em;
}

/* 快速切换牌阵按钮 - 优化样式 */
.spread-quick-btn {
  position: fixed;
  left: 20px;
  bottom: 100px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  border: 1.5px solid rgba(255, 255, 255, 0.15);
  border-radius: 50%;
  color: #f39c12;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 998;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.spread-quick-btn:hover {
  background: rgba(243, 156, 18, 0.15);
  border-color: rgba(243, 156, 18, 0.4);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(243, 156, 18, 0.25);
}

.spread-quick-btn:active {
  transform: translateY(0) scale(0.95);
}

.btn-icon {
  font-size: 22px;
  line-height: 1;
}

/* 移动端优化 */
@media (max-width: 480px) {
  .phase-start {
    padding: 12px 15px;
    max-height: calc(100vh - 50px);
  }

  .title-main {
    font-size: 2em;
  }

  .phase-selecting {
    padding: 15px;
    padding-bottom: 70px;
  }

  .phase-selecting .cards-container {
    gap: 10px;
    max-width: 100%;
    padding: 0 10px;
  }

  .phase-selecting .btn-secondary {
    bottom: 90px;
  }

  .phase-result {
    padding: 15px;
    padding-bottom: 100px;
  }

  .phase-result .action-buttons {
    bottom: 80px;
    flex-direction: column;
    gap: 6px;
    max-width: calc(100vw - 80px);
  }

  .cards-container {
    gap: 10px;
    max-width: 100%;
    padding: 0 10px;
  }

  .card-mystery {
    width: 100px;
    height: 160px;
  }

  .pattern-center {
    font-size: 3em;
  }

  .selected-cards-compact {
    grid-template-columns: repeat(auto-fit, minmax(90px, 1fr));
    gap: 12px;
  }

  .thumbnail-wrapper {
    width: 90px;
    height: 140px;
  }

  .card-name {
    font-size: 12px;
  }
}

/* 超小屏幕优化 */
@media (max-width: 360px) {
  .cards-container {
    gap: 8px;
  }

  .card-mystery {
    width: 90px;
    height: 140px;
  }

  .pattern-center {
    font-size: 2.5em;
  }

  .phase-selecting .btn-secondary {
    bottom: 85px;
  }

  .selected-cards-compact {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .thumbnail-wrapper {
    width: 80px;
    height: 120px;
  }

  .phase-result .action-buttons {
    bottom: 75px;
    max-width: calc(100vw - 70px);
  }

  .spread-quick-btn {
    left: 10px;
    bottom: 80px;
    width: 45px;
    height: 45px;
  }

  .btn-icon {
    font-size: 20px;
  }
}

/* 超小屏幕优化 */
@media (max-width: 360px) {
  .cards-container {
    gap: 8px;
  }

  .card-mystery {
    width: 90px;
    height: 140px;
  }

  .pattern-center {
    font-size: 2.5em;
  }

  .spread-quick-btn {
    width: 40px;
    height: 40px;
  }

  .btn-icon {
    font-size: 18px;
  }
}
</style>
