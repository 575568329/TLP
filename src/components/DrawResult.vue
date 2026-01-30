<script setup>
import { ref } from 'vue'
import { getCardImageUrl } from '../utils/cardHelpers.js'
import { renderMarkdown } from '../utils/markdown.js'

const props = defineProps({
  selectedCards: {
    type: Array,
    required: true
  },
  selectedSpread: {
    type: Object,
    default: null
  },
  aiReading: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['cardClick'])

const streamingContentRef = ref(null)

// 监听流式内容变化（不再自动滚动）
const updateStreamingContent = () => {
  // 不再自动滚动
}

defineExpose({
  updateStreamingContent
})
</script>

<template>
  <div class="phase-result">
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
        @click="emit('cardClick', card)"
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

    <!-- AI解读结果区域 -->
    <div v-if="aiReading.loading || aiReading.content || aiReading.streamingContent" class="ai-reading-result">
      <div class="ai-result-header">
        <div class="header-title">
          <h3>🤖 AI 智能解读</h3>
          <!-- loading 状态移到标题后面 -->
          <div v-if="aiReading.loading" class="loading-inline">
            <div class="loading-spinner-inline"></div>
            <span class="loading-text">解读中...</span>
          </div>
        </div>
        <div v-if="aiReading.question" class="result-question">
          <strong>📝 问题：</strong>{{ aiReading.question }}
        </div>
        <div class="result-meta">
          <span class="meta-badge">{{ aiReading.questionType }}</span>
          <span class="meta-badge">{{ aiReading.depth }}</span>
        </div>
      </div>

      <!-- AI流式输出（进行中） -->
      <div v-if="aiReading.isStreaming && aiReading.streamingContent" class="streaming-content" ref="streamingContentRef">
        <div class="streaming-text markdown-body" v-html="renderMarkdown(aiReading.streamingContent)"></div>
        <div class="streaming-cursor"></div>
      </div>

      <!-- 推理过程（如果有） -->
      <div v-if="aiReading.reasoning" class="reasoning-content">
        <details>
          <summary>🧠 AI 思考过程（推理模型）</summary>
          <div class="reasoning-text" v-html="aiReading.reasoning.replace(/\n/g, '<br>')"></div>
        </details>
      </div>

      <!-- AI解读内容（完成后显示） -->
      <div v-if="!aiReading.isStreaming && (aiReading.content || aiReading.streamingContent)" class="ai-content-result">
        <div class="ai-text-result markdown-body" v-html="renderMarkdown(aiReading.content || aiReading.streamingContent)"></div>

        <!-- 免责声明 -->
        <div class="ai-result-disclaimer">
          <p>⚠️ <strong>温馨提示：</strong>AI 解读仅供娱乐和自我反思，不能替代专业建议（如医疗、法律、财务等）。请理性看待，如有重要决策请咨询相关专业人士。</p>
        </div>

        <!-- 错误提示（如果存在，但不影响内容显示） -->
        <div v-if="aiReading.hasError && aiReading.error" class="ai-result-warning">
          ⚠️ {{ aiReading.error }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.phase-result {
  min-height: calc(100vh - 80px);
  padding: 20px;
  padding-bottom: 120px;
  max-width: 800px;
  margin: 0 auto;
  position: relative;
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
  animation: cardReveal 0.8s ease-out;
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

/* AI解读结果区域 */
.ai-reading-result {
  margin: 30px 20px;
  padding: 25px;
  background: rgba(243, 156, 18, 0.05);
  border: 2px solid rgba(243, 156, 18, 0.2);
  border-radius: 15px;
  backdrop-filter: blur(10px);
}

.ai-result-header {
  margin-bottom: 20px;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
}

.header-title h3 {
  margin: 0;
  font-size: 1.3em;
  background: var(--primary-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.result-question {
  padding: 12px;
  background: rgba(52, 152, 219, 0.1);
  border-left: 3px solid #3498db;
  border-radius: 8px;
  margin-bottom: 12px;
  font-size: 14px;
  line-height: 1.6;
}

.result-meta {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.meta-badge {
  padding: 6px 12px;
  border-radius: 15px;
  font-size: 12px;
  font-weight: 600;
  background: rgba(155, 89, 182, 0.2);
  color: #9b59b6;
}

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

/* 推理过程 */
.reasoning-content {
  margin: 20px 0;
  text-align: left;
}

.reasoning-content details {
  background: rgba(155, 89, 182, 0.1);
  border: 1px solid rgba(155, 89, 182, 0.3);
  border-radius: 10px;
  padding: 12px;
}

.reasoning-content summary {
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  color: #9b59b6;
  user-select: none;
}

.reasoning-content summary:hover {
  color: #a66dde;
}

.reasoning-text {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid rgba(155, 89, 182, 0.2);
  font-size: 13px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.8);
  white-space: pre-wrap;
}

/* AI内容结果 */
.ai-content-result {
  animation: fadeIn 0.5s ease-in;
}

.ai-text-result {
  line-height: 1.9;
  opacity: 0.95;
  font-size: 1.05em;
  white-space: normal;
}

/* AI免责声明 */
.ai-result-disclaimer {
  margin-top: 20px;
  padding: 12px 16px;
  background: rgba(243, 156, 18, 0.08);
  border: 1px solid rgba(243, 156, 18, 0.25);
  border-radius: 10px;
  font-size: 13px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.85);
}

.ai-result-disclaimer p {
  margin: 0;
}

.ai-result-disclaimer strong {
  color: #f39c12;
  font-weight: 600;
}

/* AI结果警告提示 */
.ai-result-warning {
  margin-top: 15px;
  padding: 12px;
  background: rgba(243, 156, 18, 0.1);
  border: 1px solid rgba(243, 156, 18, 0.3);
  border-radius: 10px;
  font-size: 0.9em;
  text-align: center;
  color: #f39c12;
}
</style>
