<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { getRandomCards, fisherYatesShuffle } from '../api/tarot.js'
import { saveDrawRecord, getSpreadSelection, saveSpreadSelection, updateHistoryAIReading } from '../utils/storage.js'
import { onLanguageChanged, getLanguage } from '../utils/language.js'
import { getCardImageUrl } from '../utils/cardHelpers.js'
import { cardImageFileMap } from '../utils/cardImageFileMap.js'
import { aiAvailable as globalAIAvailable } from '../utils/aiState.js'
import { showError } from '../utils/useToast.js'
import SpreadSelector from './SpreadSelector.vue'
import MeditationGuide from './MeditationGuide.vue'
import ShareModal from './ShareModal.vue'
import AIGuideModal from './AIGuideModal.vue'
import CardDetailModal from './CardDetailModal.vue'
import DeckDisplay from './DeckDisplay.vue'
import CardRevealing from './CardRevealing.vue'
import DrawResult from './DrawResult.vue'
import ActionBar from './ActionBar.vue'

const loading = ref(false)
// phase: start -> spread-select -> meditation -> revealing -> result
const phase = ref('start')
const cards = ref([])
const selectedCards = ref([])
const currentLang = ref(getLanguage())
const selectedSpread = ref(null)
const showSpreadSelector = ref(false)
const showShareModal = ref(false)
const shareCard = ref(null)
const showAIModal = ref(false)
const showCardDetail = ref(false)
const detailCard = ref(null)
const deckCardImages = ref([])
const revealedCount = ref(0)
const aiModalKey = ref(0)
const drawResultRef = ref(null)
const currentRecordId = ref(null) // 当前记录ID，用于更新AI解读

// AI解读相关状态
const aiReading = ref({
  loading: false,
  content: '',
  streamingContent: '',
  isStreaming: false,
  reasoning: '',
  question: '',
  questionType: '',
  depth: '',
  model: '',
  error: '',
  hasError: false
})

// 生成随机牌堆图片
function generateRandomDeckImages() {
  const allCards = Object.keys(cardImageFileMap)
  const shuffled = fisherYatesShuffle(allCards)
  deckCardImages.value = shuffled.slice(0, 5).map(nameShort => ({
    nameShort,
    imageUrl: getCardImageUrl(nameShort)
  }))
}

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

  const savedSpread = await getSpreadSelection()
  if (savedSpread) {
    selectedSpread.value = savedSpread
  }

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
  await saveSpreadSelection(spread)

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
  if (!selectedSpread.value) {
    selectedSpread.value = { id: 'triple', cardCount: 3, name: '三张牌阵' }
  }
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

    await revealCards()
  } catch (error) {
    showError('获取卡牌失败，请检查网络连接')
  } finally {
    loading.value = false
  }
}

// 自动依次展开卡牌
async function revealCards() {
  const totalCards = cards.value.length

  for (let i = 0; i < totalCards; i++) {
    await new Promise(resolve => setTimeout(resolve, 800))
    selectedCards.value.push(cards.value[i])
    revealedCount.value = i + 1
  }

  await saveResult()
}

// 保存结果并显示
async function saveResult() {
  const mainCard = selectedCards.value[0] || cards.value[0]
  const record = await saveDrawRecord(cards.value, mainCard)
  currentRecordId.value = record.id // 保存记录ID
  phase.value = 'result'
}

// 重新开始
function restart() {
  phase.value = 'start'
  cards.value = []
  selectedCards.value = []
  generateRandomDeckImages()
}

// 完全重新开始（清除牌阵）
function fullRestart() {
  phase.value = 'start'
  cards.value = []
  selectedCards.value = []
  selectedSpread.value = null
  generateRandomDeckImages()
}

// 打开分享弹窗
function openShareModal() {
  if (selectedCards.value.length > 0) {
    shareCard.value = selectedCards.value[0]
    showShareModal.value = true
  }
}

// 关闭分享弹窗
function closeShareModal() {
  showShareModal.value = false
}

// 打开AI解读弹窗
function openAIModal() {
  if (selectedCards.value.length === 0) {
    return
  }

  if (!globalAIAvailable.value) {
    showError('❌ uTools AI 服务不可用，请确保已安装并启用 uTools AI 插件', 4000)
    return
  }

  aiModalKey.value++
  showAIModal.value = true
}

// 关闭AI解读弹窗
function closeAIModal() {
  showAIModal.value = false
  if (!aiReading.value.loading) {
    aiReading.value = {
      loading: false,
      content: '',
      streamingContent: '',
      isStreaming: false,
      reasoning: '',
      question: '',
      questionType: '',
      depth: '',
      model: '',
      error: '',
      hasError: false
    }
  }
}

// AI解读开始
function handleAIReadingStart(params) {
  if (import.meta.env.DEV) console.log('🔵 AI解读开始', params)
  aiReading.value = {
    loading: true,
    content: '',
    streamingContent: '',
    isStreaming: true,
    reasoning: '',
    question: params.question,
    questionType: params.questionType,
    depth: params.depth,
    model: params.model,
    error: '',
    hasError: false
  }
}

// AI解读更新（流式）
function handleAIReadingUpdate(data) {
  if (import.meta.env.DEV) console.log('🟢 AI解读更新', data, 'loading:', aiReading.value.loading)
  aiReading.value.streamingContent = data.content
  aiReading.value.isStreaming = data.isStreaming
  if (data.reasoning) {
    aiReading.value.reasoning = data.reasoning
  }
  if (aiReading.value.loading && data.content) {
    aiReading.value.loading = false
  }

  // 通知 DrawResult 组件滚动
  if (drawResultRef.value) {
    drawResultRef.value.updateStreamingContent()
  }
}

// AI解读完成
function handleAIReadingComplete(data) {
  if (import.meta.env.DEV) console.log('✅ AI解读完成', data)
  aiReading.value.content = data.content
  aiReading.value.loading = false
  aiReading.value.isStreaming = false
  aiReading.value.streamingContent = ''

  // 更新历史记录中的AI解读
  if (currentRecordId.value) {
    updateHistoryAIReading(currentRecordId.value, {
      content: data.content,
      question: aiReading.value.question,
      questionType: aiReading.value.questionType,
      depth: aiReading.value.depth,
      model: aiReading.value.model,
      timestamp: new Date().toISOString()
    })
  }
}

// AI解读错误
function handleAIReadingError(data) {
  if (import.meta.env.DEV) console.log('❌ AI解读错误', data)
  if (data.toast) {
    aiReading.value.error = data.message
    aiReading.value.hasError = true
  }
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
      <DeckDisplay :deckCardImages="deckCardImages" />

      <!-- 操作按钮 -->
      <ActionBar
        :phase="phase"
        :loading="loading"
        :selectedSpread="selectedSpread"
        @selectSpread="showSpreadSelectorModal"
        @startDraw="startDraw"
      />
    </div>

    <!-- 自动展开页面 -->
    <CardRevealing
      v-else-if="phase === 'revealing'"
      :cards="cards"
      :revealedCount="revealedCount"
    />

    <!-- 结果页面 -->
    <div v-else-if="phase === 'result'" class="phase-result-wrapper">
      <DrawResult
        ref="drawResultRef"
        :selectedCards="selectedCards"
        :selectedSpread="selectedSpread"
        :aiReading="aiReading"
        @cardClick="openCardDetail"
      />

      <!-- 操作按钮 -->
      <div class="action-buttons-container">
        <ActionBar
          :phase="phase"
          :loading="loading"
          :selectedSpread="selectedSpread"
          @restart="restart"
          @fullRestart="fullRestart"
          @openAIModal="openAIModal"
          @openShareModal="openShareModal"
        />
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
      v-show="showAIModal"
      :key="aiModalKey"
      :cards="selectedCards"
      :spreadName="selectedSpread?.name"
      @close="closeAIModal"
      @startReading="handleAIReadingStart"
      @readingUpdate="handleAIReadingUpdate"
      @readingComplete="handleAIReadingComplete"
      @readingError="handleAIReadingError"
    />

    <!-- 卡牌详情弹窗 -->
    <CardDetailModal
      v-if="showCardDetail && detailCard"
      :card="detailCard"
      :show="showCardDetail"
      @close="closeCardDetail"
    />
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

/* 结果页面包装器 */
.phase-result-wrapper {
  position: relative;
}

.action-buttons-container {
  position: fixed;
  bottom: 35px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  z-index: 100;
  padding: 0 20px;
}

/* 确保结果页面按钮容器不换行 */
.phase-result-wrapper .action-buttons-container {
  flex-wrap: nowrap;
}

.phase-result-wrapper .action-buttons {
  flex-wrap: nowrap;
  gap: 8px;
  flex-direction: row;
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

  /* 结果页面按钮容器移动端优化 */
  .phase-result-wrapper .action-buttons-container {
    bottom: 20px;
    padding: 0 10px;
  }

  .phase-result-wrapper .action-buttons {
    gap: 6px;
  }
}

/* 超小屏幕优化 */
@media (max-width: 360px) {
  .current-spread {
    flex-direction: column;
    gap: 8px;
  }

  .phase-result-wrapper .action-buttons-container {
    padding: 0 5px;
  }

  .phase-result-wrapper .action-buttons {
    gap: 4px;
  }
}
</style>
