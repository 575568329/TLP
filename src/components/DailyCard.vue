<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { getRandomCards } from '../api/tarot.js'
import { getDailyCard, saveDailyCard, hasDrawnToday, getDailyAIReading, saveDailyAIReading } from '../utils/storage.js'
import { generateAIReading } from '../utils/ai.js'
import { aiAvailable as globalAIAvailable } from '../utils/aiState.js'
import { getDailyAIEnabled, getAIModel, getAIDepth } from '../utils/aiSettings.js'
import { onLanguageChanged, getLanguage } from '../utils/language.js'
import { getTypeName, getCardImageUrl } from '../utils/cardHelpers.js'
import { renderMarkdown } from '../utils/markdown.js'
import { showError } from '../utils/useToast.js'
import ShareModal from './ShareModal.vue'

const loading = ref(true)
const phase = ref('check') // check, draw, result
const card = ref(null)
const currentLang = ref(getLanguage())
const showShareModal = ref(false)

// AI解读相关
const aiReading = ref('')
const aiStreamingContent = ref('') // 流式输出内容
const aiLoading = ref(false)
const aiError = ref('')
const showAISection = ref(false)
const aiReadingTime = ref('')
const isRetrying = ref(false)
const isStreaming = ref(false) // 是否正在流式输出

// 监听语言变化
let unbindLanguageChanged

onMounted(async () => {
  unbindLanguageChanged = onLanguageChanged((newLang) => {
    currentLang.value = newLang
  })

  await checkDailyStatus()
})

onUnmounted(() => {
  if (unbindLanguageChanged) {
    unbindLanguageChanged()
  }
})

async function checkDailyStatus() {
  loading.value = true
  const hasDrawn = await hasDrawnToday()

  if (hasDrawn) {
    card.value = await getDailyCard()
    phase.value = 'result'
    // 尝试加载缓存的AI解读
    await loadCachedAIReading()
  } else {
    phase.value = 'draw'
  }

  loading.value = false
}

/**
 * 加载缓存的AI解读
 */
async function loadCachedAIReading() {
  const cached = await getDailyAIReading()
  if (cached && cached.reading) {
    aiReading.value = cached.reading
    aiReadingTime.value = cached.readingTime
    showAISection.value = true
  }
}

/**
 * 开始AI解读
 */
async function startAIReading() {
  if (!globalAIAvailable.value) {
    showError('❌ uTools AI 服务不可用，请确保已安装并启用 uTools AI 插件', 4000)
    return
  }

  if (!card.value) {
    return
  }

  if (aiLoading.value) {
    return
  }

  aiLoading.value = true
  aiError.value = ''
  isRetrying.value = false
  showAISection.value = true
  isStreaming.value = true
  aiStreamingContent.value = '' // 重置流式内容

  try {
    const model = await getAIModel()
    const depth = await getAIDepth()

    // 调用每日一卡专用AI解读，支持流式输出
    await generateAIReading({
      cards: [card.value],
      question: '今日运势',
      spreadName: '每日一卡',
      questionType: '综合',
      depth: depth,
      model: model,
      isDailyCard: true,  // 标记为每日一卡模式
      onStream: (data) => {
        // 流式回调
        if (data.content) {
          aiStreamingContent.value = data.content
        }
        if (data.isStreaming === false) {
          // 流式输出完成
          isStreaming.value = false
          aiReading.value = data.content
          aiReadingTime.value = new Date().toLocaleString('zh-CN')

          // 保存AI解读缓存
          saveDailyAIReading({
            content: data.content,
            model: model
          })
        }
      }
    })

    // 流式输出会在回调中处理，这里不需要额外处理
    // generateAIReading 已经通过 onStream 回调处理了所有情况
  } catch (error) {
    console.error('AI解读失败:', error)
    aiError.value = error.message || 'AI解读失败'
    isStreaming.value = false
  } finally {
    aiLoading.value = false
  }
}

/**
 * 重新请求AI解读
 */
async function retryAIReading() {
  isRetrying.value = true
  await startAIReading()
}

async function drawCard() {
  loading.value = true
  try {
    const result = await getRandomCards(1)
    card.value = result[0]
    await saveDailyCard(card.value)
    phase.value = 'result'

    // 检查是否启用每日AI解读
    const dailyAIEnabled = await getDailyAIEnabled()
    if (dailyAIEnabled) {
      // 自动开始AI解读
      await startAIReading()
    }
  } catch (error) {
    console.error('获取卡牌失败:', error)
    showError('获取卡牌失败，请检查网络连接')
  } finally {
    loading.value = false
  }
}

// 打开分享弹窗
function openShareModal() {
  if (card.value) {
    showShareModal.value = true
  }
}

// 关闭分享弹窗
function closeShareModal() {
  showShareModal.value = false
}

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
</script>

<template>
  <div class="daily-card">
    <div v-if="!loading" class="daily-content">
      <!-- 抽卡阶段 -->
      <div v-if="phase === 'draw'" class="phase-draw">
        <div class="stars-bg"></div>
        <div class="header">
          <h1>📅 {{ currentLang === 'zh' ? '每日一牌' : 'Daily Card' }}</h1>
          <p class="daily-message">{{ getDailyMessage() }}</p>
          <p class="daily-date">{{ new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }) }}</p>
        </div>

        <!-- 牌堆 -->
        <div class="deck-container">
          <div class="deck-card deck-card-1"></div>
          <div class="deck-card deck-card-2"></div>
          <div class="deck-card deck-card-3"></div>
        </div>

        <button class="btn-start" @click="drawCard" :disabled="loading">
          <span class="btn-text">{{ currentLang === 'zh' ? '抽取今日牌' : 'Draw Today\'s Card' }}</span>
          <div class="btn-glow"></div>
        </button>

        <p class="hint">{{ currentLang === 'zh' ? '每天只能抽取一次哦' : 'Once per day' }}</p>
      </div>

      <!-- 结果阶段 -->
      <div v-else-if="phase === 'result' && card" class="phase-result">
        <div class="header">
          <h1>✨ {{ currentLang === 'zh' ? '今日指引' : 'Today\'s Guidance' }}</h1>
          <p class="daily-message">{{ getDailyMessage() }}</p>
        </div>

        <div class="result-card">
          <div class="card-reveal">
            <img
              :src="getCardImageUrl(card.name_short)"
              :alt="card.name"
              @error="(e) => e.target.style.display='none'"
            >
          </div>
          <div class="card-info">
            <h2>{{ card.name }}</h2>
            <span class="card-type">{{ getTypeName(card.type, currentLang) }}</span>
          </div>
        </div>

        <div class="card-meanings">
          <div class="meaning-section">
            <h4>⬆️ {{ currentLang === 'zh' ? '正位含义' : 'Upright' }}</h4>
            <p>{{ card.meaning_up || (currentLang === 'zh' ? '暂无' : 'N/A') }}</p>
          </div>
          <div class="meaning-section">
            <h4>⬇️ {{ currentLang === 'zh' ? '逆位含义' : 'Reversed' }}</h4>
            <p>{{ card.meaning_rev || (currentLang === 'zh' ? '暂无' : 'N/A') }}</p>
          </div>
          <div class="meaning-section" v-if="card.desc">
            <h4>📖 {{ currentLang === 'zh' ? '详细说明' : 'Description' }}</h4>
            <p>{{ card.desc }}</p>
          </div>
        </div>

        <!-- AI解读区域 -->
        <div class="ai-reading-section" v-if="phase === 'result'">
          <div class="ai-header">
            <div class="header-title">
              <h3>🤖 AI 智能解读</h3>
              <!-- loading 状态移到标题后面 -->
              <div v-if="aiLoading && !isStreaming" class="loading-inline">
                <div class="loading-spinner-inline"></div>
                <span class="loading-text">解读中...</span>
              </div>
            </div>
            <span v-if="aiReadingTime && !aiLoading" class="reading-time">
              解读时间：{{ aiReadingTime }}
            </span>
          </div>

          <!-- AI流式输出（进行中） -->
          <div v-if="isStreaming && aiStreamingContent" class="streaming-content">
            <div class="markdown-body streaming-text" v-html="renderMarkdown(aiStreamingContent)"></div>
            <div class="streaming-cursor"></div>
          </div>

          <!-- AI解读内容（完成后显示） -->
          <div v-else-if="aiReading" class="ai-content">
            <div class="markdown-body" v-html="renderMarkdown(aiReading)"></div>

            <!-- 免责声明 -->
            <div class="ai-disclaimer">
              <p>⚠️ <strong>温馨提示：</strong>AI 解读仅供娱乐和自我反思，不能替代专业建议（如医疗、法律、财务等）。请理性看待，如有重要决策请咨询相关专业人士。</p>
            </div>

            <!-- 重新解读按钮 -->
            <div class="ai-actions">
              <button class="btn-retry-ai" @click="retryAIReading">
                🔄 重新解读
              </button>
            </div>

            <!-- 错误提示 -->
            <div v-if="aiError" class="ai-warning">
              ⚠️ {{ aiError }}
            </div>
          </div>

          <!-- 启动AI解读按钮 -->
          <div v-else class="ai-start">
            <p class="ai-hint">想要更深入的AI解读吗？</p>
            <button class="btn-start-ai" @click="startAIReading" :disabled="aiLoading">
              <span>{{ aiLoading ? '⏳ 解读中...' : '🔮 开始AI解读' }}</span>
            </button>
          </div>
        </div>

        <div class="daily-affirmation">
          <p>💫 {{ currentLang === 'zh' ? '愿今日的指引为你带来力量和智慧' : 'May today\'s guidance bring you strength and wisdom' }}</p>
        </div>

        <!-- 分享按钮 -->
        <div class="share-section" v-if="card && phase === 'result'">
          <button class="btn-share" @click="openShareModal">
            <span class="share-icon">📤</span>
            <span>{{ currentLang === 'zh' ? '分享今日运势' : 'Share' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- 分享弹窗 -->
    <ShareModal
      v-if="showShareModal && card"
      :card="card"
      :spreadName="currentLang === 'zh' ? '每日一牌' : 'Daily Card'"
      @close="closeShareModal"
    />
  </div>
</template>

<style scoped>
.daily-card {
  min-height: 100vh;
  color: #fff;
  padding: 20px;
  padding-bottom: 100px;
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
    radial-gradient(1px 1px at 50px 50px, #fff, transparent);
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

.daily-content {
  position: relative;
  z-index: 1;
}

.header {
  text-align: center;
  margin-bottom: 30px;
}

.header h1 {
  font-size: 2em;
  margin-bottom: 15px;
  background: var(--primary-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.daily-message {
  font-size: 1.1em;
  opacity: 0.9;
  margin-bottom: 8px;
  font-style: italic;
}

.daily-date {
  font-size: 0.9em;
  opacity: 0.7;
}

/* 抽卡阶段 */
.phase-draw {
  min-height: calc(100vh - 100px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.deck-container {
  position: relative;
  width: 180px;
  height: 280px;
  margin: 0 auto 30px;
}

.deck-card {
  position: absolute;
  width: 160px;
  height: 260px;
  border-radius: 12px;
  background: linear-gradient(135deg, #2c3e50, #34495e, #2c3e50);
  border: 2px solid rgba(243, 156, 18, 0.3);
  box-shadow:
    0 10px 40px rgba(0, 0, 0, 0.5),
    inset 0 0 20px rgba(243, 156, 18, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.5em;
  transition: all 0.5s ease;
}

.deck-card-1 { transform: rotate(-5deg) translate(-10px, -5px); z-index: 1; }
.deck-card-2 { transform: rotate(0deg) translate(0, 0); z-index: 2; }
.deck-card-3 { transform: rotate(5deg) translate(10px, -5px); z-index: 1; }

.btn-start {
  position: relative;
  padding: 8px 20px;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.5px;
  border: 1px solid rgba(243, 156, 18, 0.4);
  border-radius: 20px;
  background: rgba(243, 156, 18, 0.15);
  backdrop-filter: blur(10px);
  color: rgba(255, 255, 255, 0.95);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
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

.hint {
  margin-top: 20px;
  font-size: 0.9em;
  opacity: 0.7;
}

/* 结果阶段 */
.phase-result {
  max-width: 700px;
  margin: 0 auto;
}

.result-card {
  text-align: center;
  margin: 30px 0;
}

.card-reveal {
  width: 220px;
  height: 330px;
  margin: 0 auto 20px;
  border-radius: 15px;
  overflow: hidden;
  box-shadow:
    0 15px 50px rgba(0, 0, 0, 0.6),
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

.card-reveal img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.card-info h2 {
  font-size: 24px;
  margin-bottom: 10px;
  color: #f39c12;
}

.card-type {
  display: inline-block;
  padding: 6px 16px;
  background: rgba(243, 156, 18, 0.2);
  border-radius: 20px;
  font-size: 14px;
  border: 1px solid rgba(243, 156, 18, 0.3);
}

.card-meanings {
  margin: 30px 0;
}

.meaning-section {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 16px;
  backdrop-filter: blur(10px);
}

.meaning-section h4 {
  margin: 0 0 12px 0;
  color: #f39c12;
  font-size: 16px;
}

.meaning-section p {
  margin: 0;
  line-height: 1.8;
  opacity: 0.9;
}

.daily-affirmation {
  text-align: center;
  margin-top: 30px;
  padding: 20px;
  background: rgba(243, 156, 18, 0.1);
  border: 1px solid rgba(243, 156, 18, 0.2);
  border-radius: 12px;
}

.daily-affirmation p {
  margin: 0;
  font-size: 1.1em;
  font-style: italic;
  opacity: 0.9;
}

/* 移动端优化 */
@media (max-width: 480px) {
  .header h1 {
    font-size: 1.6em;
  }

  .card-reveal {
    width: 180px;
    height: 270px;
  }

  .card-info h2 {
    font-size: 20px;
  }
}

/* AI解读区域 */
.ai-reading-section {
  margin: 30px 0;
  padding: 25px;
  background: rgba(243, 156, 18, 0.05);
  border: 2px solid rgba(243, 156, 18, 0.2);
  border-radius: 15px;
  backdrop-filter: blur(10px);
}

.ai-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 10px;
}

.ai-header {
  margin-bottom: 20px;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.header-title h3 {
  margin: 0;
  font-size: 1.3em;
  background: var(--primary-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.reading-time {
  font-size: 0.85em;
  opacity: 0.7;
  font-style: italic;
  margin-left: auto;
}

/* Loading 内联样式 */
.loading-inline {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  background: rgba(243, 156, 18, 0.1);
  border-radius: 12px;
  border: 1px solid rgba(243, 156, 18, 0.2);
}

.loading-spinner-inline {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(243, 156, 18, 0.3);
  border-top-color: #f39c12;
  border-radius: 50%;
  animation: spin-inline 0.8s linear infinite;
}

@keyframes spin-inline {
  to { transform: rotate(360deg); }
}

.loading-text {
  font-size: 13px;
  color: #f39c12;
  font-weight: 500;
}

/* AI内容 */
.ai-content {
  animation: fadeIn 0.5s ease-in;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Markdown样式已提取到 design-system.css 中的 .markdown-body 类 */

/* 流式输出内容 */
.streaming-content {
  background: rgba(255, 255, 255, 0.03);
  border-radius: 12px;
  padding: 20px;
  margin: 20px 0;
  text-align: left;
  border: 1px solid rgba(243, 156, 18, 0.2);
}

.streaming-text {
  font-size: 15px;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.95);
  white-space: pre-wrap;
}

.streaming-cursor {
  display: inline-block;
  width: 8px;
  height: 18px;
  background: #f39c12;
  margin-left: 4px;
  animation: blink 1s step-end infinite;
  vertical-align: middle;
}

@keyframes blink {
  0%, 50% {
    opacity: 1;
  }
  51%, 100% {
    opacity: 0;
  }
}

/* AI免责声明 */
.ai-disclaimer {
  margin-top: 20px;
  padding: 12px 16px;
  background: rgba(243, 156, 18, 0.08);
  border: 1px solid rgba(243, 156, 18, 0.25);
  border-radius: 10px;
  font-size: 13px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.85);
}

.ai-disclaimer p {
  margin: 0;
}

.ai-disclaimer strong {
  color: #f39c12;
  font-weight: 600;
}

.ai-actions {
  margin-top: 20px;
  text-align: center;
}

.btn-retry-ai {
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 500;
  background: rgba(46, 204, 113, 0.2);
  border: 1px solid rgba(46, 204, 113, 0.4);
  border-radius: 20px;
  color: rgba(255, 255, 255, 0.95);
  cursor: pointer;
  transition: all 0.3s;
  backdrop-filter: blur(10px);
}

.btn-retry-ai:hover {
  background: rgba(46, 204, 113, 0.3);
  border-color: rgba(46, 204, 113, 0.6);
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(46, 204, 113, 0.3);
}

/* 分享按钮区域 */
.share-section {
  margin-top: 30px;
  text-align: center;
}

.btn-share {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  font-size: 14px;
  font-weight: 500;
  background: rgba(52, 152, 219, 0.15);
  border: 1px solid rgba(52, 152, 219, 0.3);
  border-radius: 20px;
  color: rgba(255, 255, 255, 0.95);
  cursor: pointer;
  transition: all 0.3s;
  backdrop-filter: blur(10px);
}

.btn-share:hover {
  background: rgba(52, 152, 219, 0.25);
  border-color: rgba(52, 152, 219, 0.5);
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(52, 152, 219, 0.3);
}

.share-icon {
  font-size: 16px;
}

.ai-warning {
  margin-top: 15px;
  padding: 12px;
  background: rgba(243, 156, 18, 0.1);
  border: 1px solid rgba(243, 156, 18, 0.3);
  border-radius: 10px;
  font-size: 0.9em;
  text-align: center;
  color: #f39c12;
}

/* AI启动按钮 */
.ai-start {
  text-align: center;
  padding: 20px;
}

.ai-hint {
  margin-bottom: 20px;
  opacity: 0.8;
  font-style: italic;
}

.btn-start-ai {
  padding: 12px 32px;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 0.5px;
  background: rgba(243, 156, 18, 0.2);
  border: 1px solid rgba(243, 156, 18, 0.4);
  border-radius: 25px;
  color: rgba(255, 255, 255, 0.95);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(10px);
  box-shadow: 0 0 20px rgba(243, 156, 18, 0.2),
              inset 0 0 20px rgba(243, 156, 18, 0.1);
  position: relative;
  overflow: hidden;
}

.btn-start-ai::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--primary-gradient);
  opacity: 0;
  transition: opacity 0.4s;
}

.btn-start-ai:hover {
  border-color: rgba(243, 156, 18, 0.7);
  box-shadow: 0 0 30px rgba(243, 156, 18, 0.4),
              inset 0 0 30px rgba(243, 156, 18, 0.15);
  transform: translateY(-2px);
}

.btn-start-ai:hover::before {
  opacity: 0.2;
}

.btn-start-ai:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.btn-start-ai:disabled:hover {
  border-color: rgba(243, 156, 18, 0.4);
  box-shadow: 0 0 20px rgba(243, 156, 18, 0.2),
              inset 0 0 20px rgba(243, 156, 18, 0.1);
  transform: none;
}

.btn-start-ai:disabled:hover::before {
  opacity: 0;
}
</style>
