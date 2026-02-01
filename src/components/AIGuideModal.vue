<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { generateAIReading, getQuestionTypes, getDepthLevels } from '../utils/ai.js'
import { aiAvailable as globalAIAvailable, aiModels as globalAIModels } from '../utils/aiState.js'
import { getAIModel, getAIDepth } from '../utils/aiSettings.js'

const props = defineProps({
  cards: {
    type: Array,
    required: true
  },
  spreadName: {
    type: String,
    default: ''
  },
  isDailyCard: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close', 'startReading', 'readingUpdate', 'readingComplete', 'readingError'])

const isHidden = ref(false)
const question = ref('')
const questionType = ref('综合')
const depth = ref('详细')
const showOptions = ref(true)
const showAdvanced = ref(false) // 是否显示高级选项
const useDefaultSettings = ref(true) // 是否使用默认设置
const showToast = ref(false)
const toastMessage = ref('')
const toastType = ref('info')

// 保存 abort 函数，用于终止 AI 解读
const abortAIReading = ref(null)
// 标记是否已中止，用于停止处理流式更新
const isAborted = ref(false)

// 默认设置
const defaultModel = ref('')
const defaultDepth = ref('')

// AI模型相关（直接使用全局状态）
const availableModels = ref(globalAIModels.value)
const selectedModel = ref(globalAIModels.value.length > 0 ? globalAIModels.value[0].id : '')
const loadingModels = ref(false)

// 问题类型列表
const questionTypes = getQuestionTypes()

// 解读深度列表
const depthLevels = getDepthLevels()

// 计算当前默认设置的模型信息
const currentDefaultModelInfo = computed(() => {
  if (!defaultModel.value) return null
  return availableModels.value.find(m => m.id === defaultModel.value)
})

// 组件挂载时，加载默认设置
onMounted(async () => {
  availableModels.value = globalAIModels.value

  // 加载默认设置
  try {
    const savedModel = await getAIModel()
    const savedDepth = await getAIDepth()

    if (savedModel) {
      defaultModel.value = savedModel
      selectedModel.value = savedModel
    } else if (availableModels.value.length > 0) {
      defaultModel.value = availableModels.value[0].id
      selectedModel.value = availableModels.value[0].id
    }

    if (savedDepth) {
      defaultDepth.value = savedDepth
      depth.value = savedDepth
    }

    // 如果是每日一抽，预设问题和问题类型
    if (props.isDailyCard) {
      question.value = '今日运势'
      questionType.value = '综合'
    }
  } catch (error) {
    console.error('加载默认设置失败:', error)
    // 使用第一个模型作为默认
    if (availableModels.value.length > 0) {
      defaultModel.value = availableModels.value[0].id
      selectedModel.value = availableModels.value[0].id
    }
  }
})

onUnmounted(() => {
  // 清理工作（如果将来需要）
})

// 显示Toast提示
function showToastMsg(message, type = 'info', duration = 3000) {
  toastMessage.value = message
  toastType.value = type
  showToast.value = true

  setTimeout(() => {
    showToast.value = false
  }, duration)
}

// 开始AI解读
async function startAIReading() {
  if (!globalAIAvailable.value) {
    showToastMsg('❌ uTools AI 服务不可用，请确保已安装并启用 uTools AI 插件', 'error', 4000)
    emit('readingError', { message: 'uTools AI 服务不可用，请确保已安装并启用 uTools AI 插件', toast: true })
    return
  }

  if (props.cards.length === 0) {
    showToastMsg('❌ 没有可解读的卡牌', 'error', 3000)
    emit('readingError', { message: '没有可解读的卡牌', toast: true })
    return
  }

  if (loadingModels.value) {
    showToastMsg('⏳ AI模型列表正在加载中，请稍候...', 'warning', 3000)
    return
  }

  if (!selectedModel.value) {
    showToastMsg('⚠️ 请先选择AI模型', 'warning', 3000)
    return
  }

  // 立即关闭弹窗并通知父组件开始解读
  isHidden.value = true
  emit('close')

  // 通知父组件开始解读
  emit('startReading', {
    question: question.value,
    questionType: questionType.value,
    depth: depth.value,
    model: selectedModel.value
  })

  try {
    // 重置中止标志
    isAborted.value = false

    // 异步执行 AI 解读
    const result = await generateAIReading({
      cards: props.cards,
      question: question.value,
      spreadName: props.spreadName,
      questionType: questionType.value,
      depth: depth.value,
      model: selectedModel.value,
      isDailyCard: props.isDailyCard,
      onStream: (data) => {
        // 如果已中止，不再处理流式更新
        if (isAborted.value) {
          return
        }
        emit('readingUpdate', {
          content: data.content,
          isStreaming: data.isStreaming,
          reasoning: data.reasoning
        })
      }
    })

    // 保存 abort 函数
    abortAIReading.value = result.abort || null

    // 通知父组件解读完成
    emit('readingComplete', {
      content: result.content
    })
  } catch (error) {
    console.error('AI解读失败:', error)
    // 如果是静默超时，不显示错误提示
    if (error.message === '__SILENT_TIMEOUT__') {
      return
    }
    emit('readingError', {
      message: error.message || 'AI解读失败，请稍后重试',
      toast: true,
      type: 'error'
    })
  }
}

// 关闭弹窗
function close() {
  isHidden.value = false
  emit('close')
}

// 使用默认设置快速开始
async function quickStart() {
  useDefaultSettings.value = true
  selectedModel.value = defaultModel.value
  depth.value = defaultDepth.value
  await startAIReading()
}

// 切换高级选项
function toggleAdvanced() {
  showAdvanced.value = !showAdvanced.value
  useDefaultSettings.value = !showAdvanced.value
}

// 终止 AI 解读
function stopReading() {
  // 先设置中止标志，停止处理流式更新
  isAborted.value = true

  // 然后调用 abort 函数中止 AI 请求
  if (abortAIReading.value && typeof abortAIReading.value === 'function') {
    abortAIReading.value()
    abortAIReading.value = null
  }
}

// 暴露方法给父组件
defineExpose({
  stopReading
})
</script>

<template>
  <div v-show="!isHidden" class="ai-modal-overlay" @click="close">
    <div class="ai-modal" @click.stop>
      <button class="close-btn" @click="close">×</button>

      <h2>🤖 AI 智能解读</h2>

      <!-- AI不可用提示 -->
      <div v-if="!globalAIAvailable" class="ai-unavailable">
        <div class="unavailable-icon">⚠️</div>
        <h3>uTools AI 服务未启用</h3>
        <p>请在 uTools 中安装并启用 AI 插件以使用此功能</p>
        <button class="btn-primary" @click="close">我知道了</button>
      </div>

      <!-- 选项表单 -->
      <div v-else-if="showOptions" class="ai-options">
        <div class="ai-options-content">
          <!-- 快速模式 -->
          <div v-if="!showAdvanced" class="quick-mode">
            <!-- 使用默认设置提示 -->
            <div class="default-settings-hint">
              <div class="hint-icon">⚙️</div>
              <div class="hint-content">
                <div class="hint-title">将使用默认设置</div>
                <div class="hint-desc">
                  模型：{{ currentDefaultModelInfo?.label || '加载中...' }} |
                  深度：{{ defaultDepth || '详细' }}
                </div>
              </div>
              <button class="btn-change-settings" @click="toggleAdvanced">
                修改
              </button>
            </div>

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
          </div>

          <!-- 高级模式 -->
          <div v-else class="advanced-mode">
            <!-- 返回快速模式 -->
            <div class="back-to-quick">
              <button class="btn-back" @click="toggleAdvanced">
                ← 返回快速模式
              </button>
            </div>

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

            <!-- AI模型选择 -->
            <div class="form-group">
              <label>🤖 AI 模型（本次使用）</label>
              <div class="setting-note">默认：{{ currentDefaultModelInfo?.label || '加载中...' }}</div>
              <div v-if="loadingModels" class="model-loading">
                <div class="model-loading-spinner"></div>
              </div>
              <select v-else-if="availableModels.length > 0" v-model="selectedModel" class="model-select">
                <option v-for="model in availableModels" :key="model.id" :value="model.id">
                  {{ model.label }} - {{ model.description }}
                </option>
              </select>
              <div v-else class="model-error">
                ⚠️ 无法加载AI模型列表
              </div>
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
              <label>📊 解读深度（本次使用）</label>
              <div class="setting-note">默认：{{ defaultDepth || '详细' }}</div>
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
          </div>
        </div>

        <div class="form-actions">
          <button class="btn-cancel" @click="close">取消</button>
          <button v-if="!showAdvanced" class="btn-primary" @click="quickStart">
            <span>⚡ 使用默认设置开始</span>
          </button>
          <button v-else class="btn-primary" @click="startAIReading">
            <span>开始解读</span>
          </button>
        </div>
      </div>

      <!-- Toast 提示消息 -->
      <Transition name="toast">
        <div v-if="showToast" :class="['toast-notification', `toast-${toastType}`]">
          {{ toastMessage }}
        </div>
      </Transition>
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
  overflow-y: hidden;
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
  max-height: 65vh;
  overflow: hidden;
}

.ai-options-content {
  flex: 1;
  overflow-y: auto;
  padding-right: 8px;
  display: flex;
  flex-direction: column;
  gap: 25px;
  margin-bottom: 20px;
}

/* 自定义滚动条 */
.ai-options-content::-webkit-scrollbar {
  width: 6px;
}

.ai-options-content::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 3px;
}

.ai-options-content::-webkit-scrollbar-thumb {
  background: rgba(243, 156, 18, 0.3);
  border-radius: 3px;
}

.ai-options-content::-webkit-scrollbar-thumb:hover {
  background: rgba(243, 156, 18, 0.5);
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
  padding-top: 15px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  flex-shrink: 0;
}

/* AI模型选择 */
.model-select {
  width: 100%;
  padding: 12px 15px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  color: #fff;
  font-size: 14px;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.3s;
}

.model-select:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(243, 156, 18, 0.3);
}

.model-select:focus {
  outline: none;
  border-color: rgba(243, 156, 18, 0.5);
  background: rgba(255, 255, 255, 0.1);
}

.model-select option {
  background: #1a1a2e;
  color: #fff;
  padding: 10px;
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

  .result-footer {
    flex-direction: column;
  }

  .result-footer button {
    width: 100%;
  }
}

/* Toast 提示消息 */
.toast-notification {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 24px;
  border-radius: 25px;
  font-size: 14px;
  font-weight: 500;
  z-index: 10000;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
  max-width: 90%;
  text-align: center;
}

.toast-info {
  background: rgba(52, 152, 219, 0.95);
  color: #fff;
  border: 1px solid rgba(52, 152, 219, 0.5);
}

.toast-success {
  background: rgba(46, 204, 113, 0.95);
  color: #fff;
  border: 1px solid rgba(46, 204, 113, 0.5);
}

.toast-warning {
  background: rgba(243, 156, 18, 0.95);
  color: #fff;
  border: 1px solid rgba(243, 156, 18, 0.5);
}

.toast-error {
  background: rgba(231, 76, 60, 0.95);
  color: #fff;
  border: 1px solid rgba(231, 76, 60, 0.5);
}

/* Toast 动画 */
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(-50%) translateY(-20px);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-20px);
}

/* 重试按钮 */
.btn-retry {
  padding: 6px 16px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.5px;
  background: rgba(46, 204, 113, 0.2);
  border: 1px solid rgba(46, 204, 113, 0.4);
  border-radius: 18px;
  color: rgba(255, 255, 255, 0.95);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  gap: 6px;
  backdrop-filter: blur(10px);
  box-shadow: 0 0 15px rgba(46, 204, 113, 0.15),
              inset 0 0 15px rgba(46, 204, 113, 0.05);
}

.btn-retry:hover {
  background: rgba(46, 204, 113, 0.3);
  border-color: rgba(46, 204, 113, 0.6);
  box-shadow: 0 0 25px rgba(46, 204, 113, 0.3),
              inset 0 0 20px rgba(46, 204, 113, 0.1);
  transform: translateY(-1px);
}

/* 错误操作按钮组 */
.error-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 20px;
}

/* AI模型加载状态 */
.model-loading {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 15px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  color: rgba(255, 255, 255, 0.8);
}

.model-loading-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(243, 156, 18, 0.2);
  border-top-color: #f39c12;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.model-error {
  padding: 12px 15px;
  background: rgba(231, 76, 60, 0.1);
  border: 1px solid rgba(231, 76, 60, 0.3);
  border-radius: 10px;
  color: #e74c3c;
  font-size: 14px;
  text-align: center;
}

/* 快速模式样式 */
.quick-mode {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.default-settings-hint {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: rgba(46, 204, 113, 0.1);
  border: 1px solid rgba(46, 204, 113, 0.3);
  border-radius: 12px;
}

.hint-icon {
  font-size: 24px;
}

.hint-content {
  flex: 1;
}

.hint-title {
  font-size: 14px;
  font-weight: 600;
  color: #2ecc71;
  margin-bottom: 4px;
}

.hint-desc {
  font-size: 12px;
  opacity: 0.8;
}

.btn-change-settings {
  padding: 6px 12px;
  font-size: 12px;
  background: rgba(46, 204, 113, 0.2);
  border: 1px solid rgba(46, 204, 113, 0.4);
  border-radius: 14px;
  color: #2ecc71;
  cursor: pointer;
  transition: all 0.3s;
  white-space: nowrap;
}

.btn-change-settings:hover {
  background: rgba(46, 204, 113, 0.3);
  border-color: rgba(46, 204, 113, 0.6);
  transform: translateY(-1px);
}

/* 高级模式样式 */
.advanced-mode {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.back-to-quick {
  display: flex;
  justify-content: flex-start;
}

.btn-back {
  padding: 6px 12px;
  font-size: 12px;
  background: rgba(52, 152, 219, 0.2);
  border: 1px solid rgba(52, 152, 219, 0.4);
  border-radius: 14px;
  color: #3498db;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-back:hover {
  background: rgba(52, 152, 219, 0.3);
  border-color: rgba(52, 152, 219, 0.6);
  transform: translateY(-1px);
}

.setting-note {
  font-size: 12px;
  opacity: 0.7;
  margin-top: -8px;
  margin-bottom: 8px;
  padding-left: 2px;
}
</style>
