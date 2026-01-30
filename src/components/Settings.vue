<script setup>
import { ref, onUnmounted } from 'vue'
import { onLanguageChanged, getLanguage, toggleLanguage } from '../utils/language.js'
import ThemeSelector from './ThemeSelector.vue'

const currentLang = ref(getLanguage())

// 监听语言变化
let unbindLanguageChanged = onLanguageChanged((newLang) => {
  currentLang.value = newLang
})

onUnmounted(() => {
  if (unbindLanguageChanged) {
    unbindLanguageChanged()
  }
})

function handleToggleLanguage() {
  toggleLanguage()
}

function handleThemeChanged(theme) {
  // 主题已切换，由 ThemeSelector 组件处理
}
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
