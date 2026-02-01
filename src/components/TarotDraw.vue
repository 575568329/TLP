<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { getRandomCards, fisherYatesShuffle } from '../api/tarot.js'
import { saveDrawRecord, getSpreadSelection, saveSpreadSelection, updateHistoryAIReading, hasDrawnToday, getDailyCard, saveDailyCard, getDailyAIReading, saveDailyAIReading, clearAllDailyData, markCardsAsDrawn } from '../utils/storage.js'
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
const aiModalRef = ref(null) // AI解读弹窗引用
const currentRecordId = ref(null) // 当前记录ID，用于更新AI解读
const hasDrawnDailyCard = ref(false) // 今日是否已抽每日一牌
const isDailySpread = ref(false) // 当前是否是每日牌阵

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

// 获取每日问候语
function getDailyMessage() {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了，愿今夜的好梦伴你入眠'
  if (hour < 9) return '早安，愿今天的塔罗指引给你力量'
  if (hour < 12) return '上午好，让塔罗为你开启美好的一天'
  if (hour < 14) return '中午好，愿塔罗的智慧指引你的午后'
  if (hour < 18) return '下午好，让塔罗为你点亮前行的路'
  if (hour < 22) return '晚上好，愿塔罗的指引陪伴你的夜晚'
  return '夜深了，愿塔罗的智慧照亮你的梦境'
}

const meditationGuide = ref(null)

// 监听语言变化
let unbindLanguageChanged
let unbindRouteChanged

// 提取的公共函数：加载每日牌阵（如果需要）
async function loadDailySpreadIfNeeded() {
  const shouldSelectDaily = localStorage.getItem('tarot_select_daily_spread')
  if (shouldSelectDaily !== 'true') {
    return false
  }

  try {
    // 自动选择每日牌阵
    const dailySpread = (await import('../utils/spreads.js')).spreads.daily
    selectedSpread.value = dailySpread
    isDailySpread.value = true

    // 检查今天是否已抽过
    const hasDrawn = await hasDrawnToday()
    if (hasDrawn) {
      const dailyCard = await getDailyCard()
      if (dailyCard) {
        // 直接显示今日已抽的牌
        cards.value = [dailyCard]
        selectedCards.value = [dailyCard]
        hasDrawnDailyCard.value = true
        phase.value = 'result'

        // 尝试加载缓存的AI解读
        const cachedReading = await getDailyAIReading()
        if (cachedReading && cachedReading.reading) {
          aiReading.value = {
            loading: false,
            content: cachedReading.reading,
            streamingContent: '',
            isStreaming: false,
            reasoning: '',
            question: '今日运势',
            questionType: '综合',
            depth: '详细',
            model: cachedReading.model,
            error: '',
            hasError: false
          }
        }

        // 清除标记
        localStorage.removeItem('tarot_select_daily_spread')
        return true
      }
    } else {
      // 今天未抽，清除标记并准备开始抽卡
      localStorage.removeItem('tarot_select_daily_spread')
      return true
    }
  } catch (e) {
    console.error('加载每日牌阵失败:', e)
    return false
  }
}

// 路由切换时重置状态
async function handleRouteChange() {
  // 清空所有状态
  phase.value = 'start'
  cards.value = []
  selectedCards.value = []
  clearAIReading()
  generateRandomDeckImages()

  // 检查是否需要自动选择每日牌阵
  const dailyLoaded = await loadDailySpreadIfNeeded()
  if (dailyLoaded) return

  // 正常加载保存的牌阵
  try {
    const savedSpread = await getSpreadSelection()
    if (savedSpread && !savedSpread.isDaily) {
      selectedSpread.value = savedSpread
      isDailySpread.value = false
    } else {
      selectedSpread.value = null
      isDailySpread.value = false
    }
  } catch (e) {
    console.error('路由切换后加载牌阵失败:', e)
  }
}

onMounted(async () => {
  unbindLanguageChanged = onLanguageChanged((newLang) => {
    currentLang.value = newLang
    if (selectedCards.value.length > 0) {
      reloadCards()
    }
  })

  // 监听路由切换事件
  unbindRouteChanged = () => {
    handleRouteChange()
  }
  window.addEventListener('switch-route', unbindRouteChanged)

  // 检查是否需要自动选择每日牌阵
  const dailyLoaded = await loadDailySpreadIfNeeded()
  if (dailyLoaded) {
    generateRandomDeckImages()
    return
  }

  // 正常加载保存的牌阵
  try {
    const savedSpread = await getSpreadSelection()
    if (savedSpread && !savedSpread.isDaily) {
      // 只有当保存的牌阵不是每日牌阵时才加载
      selectedSpread.value = savedSpread
      isDailySpread.value = false
    } else {
      // 如果保存的是每日牌阵或没有保存牌阵，保持未选择状态
      selectedSpread.value = null
      isDailySpread.value = false
    }
  } catch (e) {
    console.error('加载牌阵失败:', e)
  }

  generateRandomDeckImages()
})

onUnmounted(() => {
  if (unbindLanguageChanged) {
    unbindLanguageChanged()
  }
  if (unbindRouteChanged) {
    window.removeEventListener('switch-route', unbindRouteChanged)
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
  isDailySpread.value = spread.isDaily || false
  showSpreadSelector.value = false
  // 只有非每日牌阵才保存到牌阵选择中
  if (!spread.isDaily) {
    await saveSpreadSelection(spread)
  }

  if (spread.isDaily) {
    // 每日牌阵，检查是否已抽过
    const hasDrawn = await hasDrawnToday()
    if (hasDrawn) {
      // 今天已抽过，直接显示结果
      const dailyCard = await getDailyCard()
      if (dailyCard) {
        cards.value = [dailyCard]
        selectedCards.value = [dailyCard]
        hasDrawnDailyCard.value = true
        phase.value = 'result'

        // 尝试加载缓存的AI解读
        const cachedReading = await getDailyAIReading()
        if (cachedReading && cachedReading.reading) {
          aiReading.value = {
            loading: false,
            content: cachedReading.reading,
            streamingContent: '',
            isStreaming: false,
            reasoning: '',
            question: '今日运势',
            questionType: '综合',
            depth: '详细',
            model: cachedReading.model,
            error: '',
            hasError: false
          }
        }
      }
    } else {
      // 今天未抽，开始抽卡
      startMeditation()
    }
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
    isDailySpread.value = false
  }

  // 如果是每日牌阵，检查是否已抽过
  if (isDailySpread.value) {
    const hasDrawn = await hasDrawnToday()
    if (hasDrawn) {
      showError('今天已经抽过每日一牌了，明天再来吧！')
      return
    }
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

// 清空AI解读状态
function clearAIReading() {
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

    // 清空上一次的AI解读内容
    clearAIReading()

    // 如果是每日牌阵，标记为已抽过（但不立即保存，等抽卡完成后再保存）
    hasDrawnDailyCard.value = isDailySpread.value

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

  // 标记抽取的卡牌为已抽取（用于牌库显示）
  const drawnNameShorts = cards.value.map(card => card.name_short)
  await markCardsAsDrawn(drawnNameShorts)

  // 如果是每日牌阵，保存到 dailyCard 存储
  if (isDailySpread.value) {
    await saveDailyCard(mainCard)
  }

  phase.value = 'result'
}

// 重新开始
function restart() {
  phase.value = 'start'
  cards.value = []
  selectedCards.value = []
  clearAIReading() // 清空AI解读状态
  generateRandomDeckImages()
}

// 完全重新开始（清除牌阵）
function fullRestart() {
  phase.value = 'start'
  cards.value = []
  selectedCards.value = []
  selectedSpread.value = null
  clearAIReading() // 清空AI解读状态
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

// 终止AI解读
function stopAIReading() {
  if (aiReading.value.loading) {
    // 调用 AIGuideModal 的终止方法来中止 AI 流式输出
    if (aiModalRef.value && typeof aiModalRef.value.stopReading === 'function') {
      aiModalRef.value.stopReading()
    }
    // 清空AI解读状态
    clearAIReading()
    // 关闭弹窗
    showAIModal.value = false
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
    question: isDailySpread.value ? '今日运势' : params.question,
    questionType: isDailySpread.value ? '综合' : params.questionType,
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
  // 保持 loading 状态为 true，直到流式输出完成
  // 移除了错误的逻辑：if (aiReading.value.loading && data.content) { aiReading.value.loading = false }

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

  // 如果是每日一抽，保存AI解读到每日缓存
  if (isDailySpread.value) {
    saveDailyAIReading({
      content: data.content,
      model: aiReading.value.model
    }).catch(err => {
      if (import.meta.env.DEV) console.error('保存每日AI解读失败:', err)
    })
  }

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

// 清除每日一抽数据（测试功能）
async function clearDailyData() {
  try {
    await clearAllDailyData()
    hasDrawnDailyCard.value = false
    clearAIReading()
    // 重置到开始页面，准备重新抽取
    phase.value = 'start'
    cards.value = []
    selectedCards.value = []
    if (import.meta.env.DEV) console.log('✅ 每日一抽数据已清除')
  } catch (error) {
    console.error('清除每日一抽数据失败:', error)
  }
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

      <!-- 每日一抽提示 -->
      <div v-if="isDailySpread" class="daily-badge">
        <span class="daily-icon">📅</span>
        <span class="daily-text">每日一抽</span>
      </div>

      <!-- 当前选择的牌阵 -->
      <div v-if="selectedSpread && !isDailySpread" class="current-spread">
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
        :isDailySpread="isDailySpread"
        :hasAIReading="!!aiReading.content"
        :aiLoading="aiReading.loading"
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
          :isDailySpread="isDailySpread"
          :hasAIReading="!!aiReading.content"
          :aiLoading="aiReading.loading"
          @restart="restart"
          @fullRestart="fullRestart"
          @openAIModal="openAIModal"
          @openShareModal="openShareModal"
          @stopAIReading="stopAIReading"
          @clearDailyData="clearDailyData"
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
      ref="aiModalRef"
      v-show="showAIModal"
      :key="aiModalKey"
      :cards="selectedCards"
      :spreadName="selectedSpread?.name"
      :isDailyCard="isDailySpread"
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
  position: relative;
  padding: 30px 20px 25px;
}

.header {
  text-align: center;
  margin-bottom: 20px;
  z-index: 2;
  flex-shrink: 0;
  align-self: center;
  width: 100%;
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

/* 每日一抽提示 */
.daily-badge {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  background: linear-gradient(135deg, rgba(243, 156, 18, 0.12), rgba(230, 126, 34, 0.12));
  border: 1.5px solid rgba(243, 156, 18, 0.35);
  border-radius: 26px;
  margin-bottom: 12px;
  backdrop-filter: blur(10px);
  animation: dailyGlow 3s ease-in-out infinite;
  flex-shrink: 0;
  align-self: center;
}

@keyframes dailyGlow {
  0%, 100% {
    box-shadow: 0 0 15px rgba(243, 156, 18, 0.2);
  }
  50% {
    box-shadow: 0 0 25px rgba(243, 156, 18, 0.35);
  }
}

.daily-icon {
  font-size: 1.4em;
  filter: drop-shadow(0 0 8px rgba(243, 156, 18, 0.5));
}

.daily-text {
  font-size: 16px;
  font-weight: 700;
  color: #f39c12;
  letter-spacing: 2px;
  text-shadow: 0 0 10px rgba(243, 156, 18, 0.4);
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
  margin-bottom: 12px;
  backdrop-filter: blur(10px);
  flex-shrink: 0;
  align-self: center;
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
    padding: 25px 15px 20px;
    max-height: calc(100vh - 50px);
  }

  .title-main {
    font-size: 2em;
  }

  .daily-badge {
    padding: 8px 16px;
    margin-bottom: 12px;
  }

  .daily-icon {
    font-size: 1.2em;
  }

  .daily-text {
    font-size: 14px;
    letter-spacing: 1.5px;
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
