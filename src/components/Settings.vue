<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { onLanguageChanged, getLanguage, toggleLanguage } from '../utils/language.js'
import ThemeSelector from './ThemeSelector.vue'
import { aiAvailable as globalAIAvailable, aiModels as globalAIModels } from '../utils/aiState.js'
import { getAIModel, setAIModel, getDailyAIEnabled, setDailyAIEnabled, getAIDepth, setAIDepth } from '../utils/aiSettings.js'

const currentLang = ref(getLanguage())

// AI配置相关（直接使用全局状态）
const aiAvailable = globalAIAvailable
const availableModels = ref(globalAIModels.value)
// 默认选中第一个模型（如果有）
const selectedModel = ref(globalAIModels.value.length > 0 ? globalAIModels.value[0].id : '')
const loadingModels = ref(false)
const dailyAIEnabled = ref(true)
const selectedDepth = ref('详细')

// 监听模型列表变化，确保始终选中第一个模型（如果没有选中任何模型）
watch(availableModels, (newModels) => {
  if (newModels.length > 0 && !selectedModel.value) {
    selectedModel.value = newModels[0].id
    setAIModel(newModels[0].id)
  }
}, { immediate: true })

// 深度选项
const depthOptions = [
  { value: '简洁', label: '简洁（快速）' },
  { value: '详细', label: '详细（推荐）' },
  { value: '专家', label: '专家（深入）' }
]

// 监听语言变化
let unbindLanguageChanged = onLanguageChanged((newLang) => {
  currentLang.value = newLang
})

onMounted(() => {
  // 加载AI配置（异步但不阻塞）
  loadAIConfiguration()
})

onUnmounted(() => {
  if (unbindLanguageChanged) {
    unbindLanguageChanged()
  }
})

async function loadAIConfiguration() {
  // 使用全局AI状态（已在应用启动时初始化）
  availableModels.value = globalAIModels.value

  if (aiAvailable.value && availableModels.value.length > 0) {
    // 获取保存的模型设置
    const savedModel = await getAIModel()

    if (savedModel && availableModels.value.find(m => m.id === savedModel)) {
      // 如果保存的模型在列表中存在，使用保存的模型
      selectedModel.value = savedModel
    } else {
      // 如果没有保存的模型或保存的模型不在列表中，使用第一个模型并保存
      const firstModel = availableModels.value[0].id
      selectedModel.value = firstModel
      await setAIModel(firstModel)
    }
  }

  // 加载每日AI开关状态
  dailyAIEnabled.value = await getDailyAIEnabled()

  // 加载深度设置
  selectedDepth.value = await getAIDepth()
}

// 切换语言
function handleToggleLanguage() {
  toggleLanguage()
}

// 主题变化
function handleThemeChanged(theme) {
  // 主题已切换，由 ThemeSelector 组件处理
}

// 切换每日AI开关
async function handleToggleDailyAI() {
  dailyAIEnabled.value = !dailyAIEnabled.value
  await setDailyAIEnabled(dailyAIEnabled.value)
}

// 修改AI模型
function handleModelChange(event) {
  const newModel = event.target.value
  selectedModel.value = newModel
  setAIModel(newModel)
}

// 修改深度设置
function handleDepthChange(depth) {
  selectedDepth.value = depth
  setAIDepth(depth)
}

// 计算属性：当前选中的模型信息
const currentModelInfo = computed(() => {
  return availableModels.value.find(m => m.id === selectedModel.value)
})
</script>

<template>
  <div class="settings-page">
    <div class="header">
      <h1>⚙️ 设置</h1>
      <p>个性化你的塔罗体验</p>
    </div>

    <div class="settings-content">
      <!-- 主题选择 -->
      <section class="setting-section">
        <ThemeSelector @themeChanged="handleThemeChanged" />
      </section>

      <!-- 语言设置 -->
      <section class="setting-section">
        <div class="setting-header">
          <h3>🌍 语言</h3>
        </div>
        <div class="setting-card">
          <div class="language-info">
            <span class="current-lang">{{ currentLang === 'zh' ? '中文' : 'English' }}</span>
            <span class="lang-status">当前语言</span>
          </div>
          <button class="btn-toggle" @click="handleToggleLanguage">
            <span>切换语言</span>
          </button>
        </div>
      </section>

      <!-- AI设置 -->
      <section class="setting-section" v-if="aiAvailable">
        <div class="setting-header">
          <h3>🤖 AI 设置</h3>
        </div>

        <!-- AI模型选择 -->
        <div class="setting-card vertical">
          <div class="ai-model-info">
            <div class="info-header">
              <span class="label">AI 模型</span>
              <span v-if="currentModelInfo" class="model-cost">
                {{ currentModelInfo.cost > 0 ? `消耗: ${currentModelInfo.cost}` : '免费' }}
              </span>
            </div>
            <select v-model="selectedModel" @change="handleModelChange" class="model-select" :disabled="loadingModels">
              <option v-for="model in availableModels" :key="model.id" :value="model.id">
                {{ model.label }} - {{ model.description }}
              </option>
            </select>
          </div>
        </div>

        <!-- 每日一卡AI开关 -->
        <div class="setting-card">
          <div class="toggle-info">
            <div>
              <div class="toggle-title">每日一卡 AI 解读</div>
              <div class="toggle-desc">自动为每日一卡提供AI解读</div>
            </div>
          </div>
          <button class="btn-toggle" :class="{ active: dailyAIEnabled }" @click="handleToggleDailyAI">
            <span>{{ dailyAIEnabled ? '已开启' : '已关闭' }}</span>
          </button>
        </div>

        <!-- 解读深度 -->
        <div class="setting-card vertical">
          <div class="depth-options">
            <div class="label">解读深度</div>
            <div class="depth-buttons">
              <button
                v-for="option in depthOptions"
                :key="option.value"
                :class="['depth-btn', { active: selectedDepth === option.value }]"
                @click="handleDepthChange(option.value)"
              >
                {{ option.label }}
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- AI不可用提示 -->
      <section class="setting-section" v-else>
        <div class="setting-card ai-unavailable">
          <div class="unavailable-icon">⚠️</div>
          <div class="unavailable-content">
            <div class="unavailable-title">AI 服务不可用</div>
            <div class="unavailable-desc">请确保已安装并启用 uTools AI 插件</div>
          </div>
        </div>
      </section>

      <!-- 关于 -->
      <section class="setting-section">
        <div class="setting-header">
          <h3>ℹ️ 关于</h3>
        </div>
        <div class="setting-card about-card">
          <div class="about-content">
            <div class="app-name">塔罗牌抽取</div>
            <div class="app-version">版本 2.0</div>
            <div class="app-description">
              一款现代化的塔罗牌占卜工具，提供多种牌阵选择、冥想引导和个性化主题。
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.settings-page {
  min-height: 100vh;
  padding: 20px;
}

.header {
  text-align: center;
  margin-bottom: 30px;
}

.header h1 {
  font-size: 2em;
  margin-bottom: 10px;
  background: var(--primary-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.header p {
  opacity: 0.8;
  font-size: 1.1em;
}

.settings-content {
  max-width: 600px;
  margin: 0 auto;
}

.setting-section {
  margin-bottom: 30px;
}

.setting-header {
  margin-bottom: 16px;
}

.setting-header h3 {
  font-size: 1.2em;
  color: #f39c12;
  margin: 0;
}

.setting-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.language-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.current-lang {
  font-size: 16px;
  font-weight: 600;
}

.lang-status {
  font-size: 12px;
  opacity: 0.7;
}

.btn-toggle {
  padding: 6px 16px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.5px;
  background: rgba(243, 156, 18, 0.15);
  border: 1px solid rgba(243, 156, 18, 0.35);
  border-radius: 18px;
  color: rgba(243, 156, 18, 0.95);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(10px);
  box-shadow: 0 0 15px rgba(243, 156, 18, 0.12),
              inset 0 0 15px rgba(243, 156, 18, 0.05);
}

.btn-toggle:hover {
  background: rgba(243, 156, 18, 0.25);
  border-color: rgba(243, 156, 18, 0.5);
  box-shadow: 0 0 25px rgba(243, 156, 18, 0.25),
              inset 0 0 20px rgba(243, 156, 18, 0.08);
  transform: translateY(-1px);
}

.about-card {
  display: block;
}

.about-content {
  text-align: center;
}

.app-name {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 8px;
  color: #f39c12;
}

.app-version {
  font-size: 14px;
  opacity: 0.8;
  margin-bottom: 12px;
}

.app-description {
  font-size: 14px;
  line-height: 1.6;
  opacity: 0.9;
}

/* AI设置样式 */
.setting-card.vertical {
  flex-direction: column;
  align-items: stretch;
}

.ai-model-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

.info-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-header .label {
  font-size: 15px;
  font-weight: 600;
  color: #f39c12;
}

.model-cost {
  font-size: 12px;
  padding: 4px 10px;
  background: rgba(46, 204, 113, 0.2);
  border: 1px solid rgba(46, 204, 113, 0.3);
  border-radius: 12px;
  color: #2ecc71;
}

.model-select {
  width: 100%;
  padding: 12px 16px;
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

.model-select:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.toggle-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.toggle-title {
  font-size: 15px;
  font-weight: 600;
}

.toggle-desc {
  font-size: 13px;
  opacity: 0.7;
}

.btn-toggle.active {
  background: rgba(46, 204, 113, 0.25);
  border-color: rgba(46, 204, 113, 0.5);
  color: rgba(46, 204, 113, 0.95);
  box-shadow: 0 0 20px rgba(46, 204, 113, 0.2);
}

.depth-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

.depth-buttons {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.depth-btn {
  flex: 1;
  min-width: 100px;
  padding: 10px 16px;
  font-size: 13px;
  font-weight: 500;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  color: rgba(255, 255, 255, 0.85);
  cursor: pointer;
  transition: all 0.3s;
  text-align: center;
}

.depth-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(243, 156, 18, 0.3);
  transform: translateY(-1px);
}

.depth-btn.active {
  background: rgba(243, 156, 18, 0.2);
  border-color: rgba(243, 156, 18, 0.5);
  color: #f39c12;
  box-shadow: 0 0 15px rgba(243, 156, 18, 0.2);
}

/* AI不可用提示 */
.ai-unavailable {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
}

.unavailable-icon {
  font-size: 36px;
}

.unavailable-content {
  flex: 1;
}

.unavailable-title {
  font-size: 16px;
  font-weight: 600;
  color: #e74c3c;
  margin-bottom: 6px;
}

.unavailable-desc {
  font-size: 14px;
  opacity: 0.8;
}

/* 移动端优化 */
@media (max-width: 480px) {
  .settings-page {
    padding: 16px;
  }

  .header h1 {
    font-size: 1.6em;
  }
}
</style>
