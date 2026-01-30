<script setup>
import { ref, onMounted } from 'vue'
import { getRandomCards } from '../api/tarot.js'
import { getDailyCard, saveDailyCard, hasDrawnToday } from '../utils/storage.js'
import { onLanguageChanged, getLanguage } from '../utils/language.js'
import { getTypeName, getCardImageUrl } from '../utils/cardHelpers.js'

const loading = ref(true)
const phase = ref('check') // check, draw, result
const card = ref(null)
const currentLang = ref(getLanguage())

// 监听语言变化
let unbindLanguageChanged

onMounted(async () => {
  unbindLanguageChanged = onLanguageChanged((newLang) => {
    currentLang.value = newLang
  })

  await checkDailyStatus()
})

async function checkDailyStatus() {
  loading.value = true
  const hasDrawn = await hasDrawnToday()

  if (hasDrawn) {
    card.value = await getDailyCard()
    phase.value = 'result'
  } else {
    phase.value = 'draw'
  }

  loading.value = false
}

async function drawCard() {
  loading.value = true
  try {
    const result = await getRandomCards(1)
    card.value = result[0]
    await saveDailyCard(card.value)
    phase.value = 'result'
  } catch (error) {
    alert('获取卡牌失败，请检查网络连接')
  } finally {
    loading.value = false
  }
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

        <div class="daily-affirmation">
          <p>💫 {{ currentLang === 'zh' ? '愿今日的指引为你带来力量和智慧' : 'May today\'s guidance bring you strength and wisdom' }}</p>
        </div>
      </div>
    </div>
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
</style>
