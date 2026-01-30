<script setup>
import { ref, onMounted } from 'vue'
import { getThemeList, setTheme, getTheme, onThemeChanged } from '../utils/theme.js'

const props = defineProps({
  showLabel: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['themeChanged'])

const currentTheme = ref(getTheme())
const themes = ref(getThemeList())

// 监听主题变化
let unbindThemeChanged

onMounted(() => {
  unbindThemeChanged = onThemeChanged((newTheme) => {
    currentTheme.value = newTheme
    emit('themeChanged', newTheme)
  })
})

function handleThemeChange(themeName) {
  currentTheme.value = themeName
  setTheme(themeName)
  emit('themeChanged', themeName)
}

function getThemeDescription(theme) {
  return theme.nameEn || theme.name
}
</script>

<template>
  <div class="theme-selector">
    <div v-if="showLabel" class="selector-label">
      <h3>🎨 主题</h3>
      <p>选择你喜欢的界面风格</p>
    </div>

    <div class="theme-grid">
      <div
        v-for="theme in themes"
        :key="theme.key"
        :class="['theme-item', { active: currentTheme === theme.key }]"
        @click="handleThemeChange(theme.key)"
      >
        <div class="theme-preview" :style="{ background: theme.bgGradient }">
          <span class="theme-icon">{{ theme.icon }}</span>
          <div v-if="currentTheme === theme.key" class="theme-check">✓</div>
        </div>
        <div class="theme-info">
          <div class="theme-name">{{ theme.name }}</div>
          <div class="theme-name-en">{{ getThemeDescription(theme) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.theme-selector {
  padding: 20px;
}

.selector-label {
  margin-bottom: 20px;
}

.selector-label h3 {
  font-size: 1.2em;
  margin-bottom: 8px;
  color: #f39c12;
}

.selector-label p {
  font-size: 0.9em;
  opacity: 0.8;
}

.theme-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
}

.theme-item {
  cursor: pointer;
  transition: all 0.3s ease;
}

.theme-preview {
  position: relative;
  width: 100%;
  aspect-ratio: 16/10;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid transparent;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
}

.theme-item:hover .theme-preview {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
}

.theme-item.active .theme-preview {
  border-color: #f39c12;
  box-shadow: 0 0 20px rgba(243, 156, 18, 0.5);
}

.theme-icon {
  font-size: 2.5em;
  opacity: 0.9;
}

.theme-check {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 24px;
  height: 24px;
  background: linear-gradient(45deg, #f39c12, #e74c3c);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 14px;
  font-weight: bold;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.theme-info {
  margin-top: 8px;
  text-align: center;
}

.theme-name {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 2px;
}

.theme-name-en {
  font-size: 11px;
  opacity: 0.7;
}

/* 移动端优化 */
@media (max-width: 480px) {
  .theme-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .theme-icon {
    font-size: 2em;
  }

  .theme-name {
    font-size: 13px;
  }

  .theme-name-en {
    font-size: 10px;
  }
}
</style>
