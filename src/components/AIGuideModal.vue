<script setup>
import { ref, computed } from 'vue'
import { generateAIReading, isAIAvailable, getQuestionTypes, getDepthLevels, formatAIResponse } from '../utils/ai.js'

const props = defineProps({
  cards: {
    type: Array,
    required: true
  },
  spreadName: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['close'])

const show = ref(true)
const loading = ref(false)
const question = ref('')
const questionType = ref('综合')
const depth = ref('详细')
const aiResponse = ref('')
const showOptions = ref(true)
const errorMessage = ref('')

// 问题类型列表
const questionTypes = getQuestionTypes()

// 解读深度列表
const depthLevels = getDepthLevels()

// 检查AI是否可用
const aiAvailable = computed(() => isAIAvailable())

// 开始AI解读
async function startAIReading() {
  if (!aiAvailable.value) {
    errorMessage.value = 'uTools AI 服务不可用，请确保已安装并启用 uTools AI 插件'
    return
  }

  if (props.cards.length === 0) {
    errorMessage.value = '没有可解读的卡牌'
    return
  }

  showOptions.value = false
  loading.value = true
  errorMessage.value = ''
  aiResponse.value = ''

  try {
    const response = await generateAIReading({
      cards: props.cards,
      question: question.value,
      spreadName: props.spreadName,
      questionType: questionType.value,
      depth: depth.value
    })

    aiResponse.value = formatAIResponse(response)
  } catch (error) {
    console.error('AI解读失败:', error)
    errorMessage.value = error.message || 'AI解读失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

// 重新解读
function retryReading() {
  showOptions.value = true
  errorMessage.value = ''
  aiResponse.value = ''
}

// 关闭弹窗
function close() {
  emit('close')
}

// 复制解读内容
async function copyReading() {
  try {
    await navigator.clipboard.writeText(aiResponse.value)
    alert('✅ 已复制到剪贴板！')
  } catch (err) {
    alert('❌ 复制失败，请手动复制')
  }
}
</script>

<template>
  <div class="ai-modal-overlay" @click="close">
    <div class="ai-modal" @click.stop>
      <button class="close-btn" @click="close">×</button>

      <h2>🤖 AI 智能解读</h2>

      <!-- AI不可用提示 -->
      <div v-if="!aiAvailable" class="ai-unavailable">
        <div class="unavailable-icon">⚠️</div>
        <h3>uTools AI 服务未启用</h3>
        <p>请在 uTools 中安装并启用 AI 插件以使用此功能</p>
        <button class="btn-primary" @click="close">我知道了</button>
      </div>

      <!-- 选项表单 -->
      <div v-else-if="showOptions" class="ai-options">
        <div class="form-group">
          <label>📝 你的问题（可选）</label>
          <textarea
            v-model="question"
            placeholder="例如：最近工作压力大，该如何调整？"
            rows="3"
            maxlength="200"
          ></textarea>
          <div class="char-count">{{ question.length }}/200</div>
        </div>

        <div class="form-group">
          <label>🎯 问题类型</label>
          <div class="type-grid">
            <button
              v-for="type in questionTypes"
              :key="type.value"
              :class="['type-btn', { active: questionType === type.value }]"
              @click="questionType = type.value"
            >
              <span class="type-icon">{{ type.icon }}</span>
              <span class="type-label">{{ type.label }}</span>
            </button>
          </div>
        </div>

        <div class="form-group">
          <label>📊 解读深度</label>
          <div class="depth-options">
            <div
              v-for="level in depthLevels"
              :key="level.value"
              :class="['depth-option', { active: depth === level.value }]"
              @click="depth = level.value"
            >
              <div class="depth-header">
                <span class="depth-label">{{ level.label }}</span>
                <span class="depth-time">{{ level.time }}</span>
              </div>
              <div class="depth-desc">{{ level.desc }}</div>
            </div>
          </div>
        </div>

        <div class="form-actions">
          <button class="btn-cancel" @click="close">取消</button>
          <button class="btn-primary" @click="startAIReading">
            <span>开始解读</span>
          </button>
        </div>
      </div>

      <!-- 加载状态 -->
      <div v-else-if="loading" class="ai-loading">
        <div class="loading-spinner"></div>
        <h3>AI 正在解读中...</h3>
        <p>这可能需要几秒钟，请耐心等待</p>
        <div class="loading-tips">
          <p>💫 AI正在深入分析牌意...</p>
          <p>🔮 结合多维度为您解读...</p>
        </div>
      </div>

      <!-- 解读结果 -->
      <div v-else class="ai-result">
        <!-- 错误信息 -->
        <div v-if="errorMessage" class="error-message">
          <div class="error-icon">❌</div>
          <h3>解读失败</h3>
          <p>{{ errorMessage }}</p>
          <button class="btn-primary" @click="retryReading">重试</button>
        </div>

        <!-- 成功结果 -->
        <div v-else>
          <div class="result-header">
            <h3>AI 解读结果</h3>
            <div class="result-actions">
              <button class="btn-copy" @click="copyReading" title="复制解读">
                复制
              </button>
              <button class="btn-retry" @click="retryReading" title="重新解读">
                重试
              </button>
            </div>
          </div>

          <div class="result-content">
            <div v-if="question" class="result-question">
              <strong>📝 你的问题：</strong>{{ question }}
            </div>

            <div class="result-type">
              <span class="type-badge">{{ questionType }}</span>
              <span class="depth-badge">{{ depth }}</span>
            </div>

            <div class="result-text" v-html="aiResponse.replace(/\n/g, '<br>')"></div>
          </div>

          <div class="result-footer">
            <button class="btn-secondary" @click="retryReading">重新解读</button>
            <button class="btn-primary" @click="close">完成</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ai-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
  padding: 20px;
}

.ai-modal {
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  border-radius: 20px;
  padding: 30px;
  max-width: 600px;
  width: 100%;
  max-height: 85vh;
  overflow-y: auto;
  position: relative;
  border: 2px solid rgba(243, 156, 18, 0.3);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 36px;
  height: 36px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border-radius: 50%;
  font-size: 24px;
  cursor: pointer;
  transition: all 0.3s;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: rotate(90deg);
}

.ai-modal h2 {
  margin: 0 0 25px 0;
  text-align: center;
  font-size: 24px;
  color: #f39c12;
}

/* AI不可用提示 */
.ai-unavailable {
  text-align: center;
  padding: 40px 20px;
}

.unavailable-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.ai-unavailable h3 {
  color: #e74c3c;
  margin-bottom: 10px;
}

.ai-unavailable p {
  opacity: 0.8;
  margin-bottom: 25px;
}

/* 选项表单 */
.ai-options {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.form-group label {
  font-size: 16px;
  font-weight: 600;
  color: #f39c12;
}

.form-group textarea {
  width: 100%;
  padding: 15px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  color: #fff;
  font-size: 14px;
  font-family: inherit;
  resize: vertical;
  transition: all 0.3s;
}

.form-group textarea:focus {
  outline: none;
  border-color: rgba(243, 156, 18, 0.5);
  background: rgba(255, 255, 255, 0.08);
}

.form-group textarea::placeholder {
  color: rgba(255, 255, 255, 0.4);
}

.char-count {
  text-align: right;
  font-size: 12px;
  opacity: 0.6;
}

/* 问题类型网格 */
.type-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 10px;
}

.type-btn {
  padding: 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.type-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
}

.type-btn.active {
  background: rgba(243, 156, 18, 0.2);
  border-color: #f39c12;
  box-shadow: 0 0 15px rgba(243, 156, 18, 0.3);
}

.type-icon {
  font-size: 24px;
}

.type-label {
  font-size: 12px;
  font-weight: 500;
}

/* 解读深度选项 */
.depth-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.depth-option {
  padding: 15px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.depth-option:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(243, 156, 18, 0.3);
}

.depth-option.active {
  background: rgba(243, 156, 18, 0.15);
  border-color: #f39c12;
  box-shadow: 0 0 15px rgba(243, 156, 18, 0.3);
}

.depth-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.depth-label {
  font-size: 15px;
  font-weight: 600;
  color: #f39c12;
}

.depth-time {
  font-size: 12px;
  opacity: 0.7;
}

.depth-desc {
  font-size: 13px;
  opacity: 0.8;
}

/* 表单操作按钮 */
.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 10px;
}

/* 加载状态 */
.ai-loading {
  text-align: center;
  padding: 40px 20px;
}

.loading-spinner {
  width: 60px;
  height: 60px;
  border: 4px solid rgba(243, 156, 18, 0.2);
  border-top-color: #f39c12;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 25px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.ai-loading h3 {
  margin: 0 0 10px 0;
  font-size: 20px;
}

.ai-loading p {
  opacity: 0.7;
  margin-bottom: 30px;
}

.loading-tips p {
  font-size: 14px;
  opacity: 0.6;
  margin: 8px 0;
}

/* 解读结果 */
.ai-result {
  padding: 10px 0;
}

.error-message {
  text-align: center;
  padding: 30px 20px;
}

.error-icon {
  font-size: 48px;
  margin-bottom: 15px;
}

.error-message h3 {
  color: #e74c3c;
  margin: 0 0 10px 0;
}

.error-message p {
  opacity: 0.8;
  margin-bottom: 20px;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.result-header h3 {
  margin: 0;
  font-size: 20px;
  color: #f39c12;
}

.result-actions {
  display: flex;
  gap: 8px;
}

.result-content {
  background: rgba(255, 255, 255, 0.03);
  border-radius: 15px;
  padding: 20px;
  margin-bottom: 20px;
}

.result-question {
  padding: 12px;
  background: rgba(52, 152, 219, 0.1);
  border-left: 3px solid #3498db;
  border-radius: 8px;
  margin-bottom: 15px;
  font-size: 14px;
  line-height: 1.6;
}

.result-type {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.type-badge, .depth-badge {
  padding: 6px 12px;
  border-radius: 15px;
  font-size: 12px;
  font-weight: 600;
}

.type-badge {
  background: rgba(155, 89, 182, 0.2);
  color: #9b59b6;
}

.depth-badge {
  background: rgba(46, 204, 113, 0.2);
  color: #2ecc71;
}

.result-text {
  font-size: 15px;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.95);
  white-space: pre-wrap;
}

.result-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

/* 神秘风格按钮系统 */
.btn-primary {
  padding: 6px 16px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.5px;
  background: rgba(243, 156, 18, 0.2);
  border: 1px solid rgba(243, 156, 18, 0.4);
  border-radius: 18px;
  color: rgba(255, 255, 255, 0.95);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  gap: 6px;
  backdrop-filter: blur(10px);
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

.btn-secondary {
  padding: 6px 16px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.5px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 18px;
  color: rgba(255, 255, 255, 0.9);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(10px);
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.05);
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.4);
  box-shadow: 0 0 20px rgba(255, 255, 255, 0.1);
  transform: translateY(-1px);
}

.btn-cancel {
  padding: 6px 16px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.5px;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 18px;
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-cancel:hover {
  border-color: rgba(255, 255, 255, 0.4);
  color: rgba(255, 255, 255, 0.85);
  background: rgba(255, 255, 255, 0.05);
}

.btn-copy,
.btn-retry {
  padding: 4px 10px;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.3px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 14px;
  color: rgba(255, 255, 255, 0.85);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(8px);
}

.btn-copy:hover,
.btn-retry:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.35);
  transform: translateY(-1px);
}

/* 移动端优化 */
@media (max-width: 480px) {
  .ai-modal {
    padding: 20px;
  }

  .type-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .result-header {
    flex-direction: column;
    gap: 15px;
    text-align: center;
  }

  .result-actions {
    width: 100%;
    justify-content: center;
  }
}
</style>
