<script setup>
const props = defineProps({
  phase: {
    type: String,
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  },
  selectedSpread: {
    type: Object,
    default: null
  },
  isDailySpread: {
    type: Boolean,
    default: false
  },
  hasAIReading: {
    type: Boolean,
    default: false
  },
  aiLoading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['selectSpread', 'startDraw', 'restart', 'fullRestart', 'openAIModal', 'openShareModal', 'stopAIReading', 'clearDailyData'])

// 开发环境标志
const isDev = import.meta.env.DEV
</script>

<template>
  <div class="action-buttons">
    <!-- 开始页面按钮 -->
    <template v-if="phase === 'start'">
      <button
        v-if="!selectedSpread"
        class="btn-start"
        @click="emit('selectSpread')"
        :disabled="loading"
      >
        <span class="btn-text" v-if="!loading">选择牌阵</span>
        <span class="btn-text" v-else>加载中...</span>
        <div class="btn-glow"></div>
      </button>
      <button v-else class="btn-start" @click="emit('startDraw')" :disabled="loading">
        <span class="btn-text" v-if="!loading">开始抽卡</span>
        <span class="btn-text" v-else>准备中...</span>
        <div class="btn-glow"></div>
      </button>
    </template>

    <!-- 结果页面按钮 -->
    <template v-else-if="phase === 'result'">
      <!-- AI解读中：只显示终止按钮 -->
      <template v-if="aiLoading">
        <button class="btn-mystic btn-mystic-ai ai-loading" @click="emit('stopAIReading')">
          <span>⏹️ 终止解读</span>
        </button>
      </template>

      <!-- 非AI解读状态：显示正常按钮 -->
      <template v-else>
        <!-- 每日一抽的结果页面 -->
        <template v-if="isDailySpread">
          <button v-if="!hasAIReading" class="btn-mystic btn-mystic-ai" @click="emit('openAIModal')">
            <span>AI解读</span>
          </button>
          <button class="btn-mystic btn-mystic-share" @click="emit('openShareModal')">
            <span>分享</span>
          </button>
          <!-- 测试按钮：仅在开发环境显示 -->
          <button
            v-if="isDev"
            class="btn-mystic btn-mystic-test"
            @click="emit('clearDailyData')"
          >
            <span>🧪 清除数据</span>
          </button>
        </template>
        <!-- 普通牌阵的结果页面 -->
        <template v-else>
          <button class="btn-mystic btn-mystic-secondary" @click="emit('restart')">
            <span>相同牌阵</span>
          </button>
          <button class="btn-mystic btn-mystic-primary" @click="emit('fullRestart')">
            <span>重新选择牌阵</span>
          </button>
          <button class="btn-mystic btn-mystic-ai" @click="emit('openAIModal')">
            <span>AI解读</span>
          </button>
          <button class="btn-mystic btn-mystic-share" @click="emit('openShareModal')">
            <span>分享</span>
          </button>
        </template>
      </template>
    </template>
  </div>
</template>

<style scoped>
/* 按钮样式 - 确保始终可见 */
.action-buttons {
  display: flex;
  gap: 10px;
  z-index: 2;
  flex-shrink: 0;
  align-self: center;
}

/* 开始页面按钮纵向排列 */
.action-buttons {
  flex-direction: column;
  margin-top: auto;
  align-items: center;
}

/* 按钮基础样式 */
.action-buttons .btn-mystic {
  flex-shrink: 1;
  min-width: fit-content;
  white-space: nowrap;
}

.btn-start {
  position: relative;
  padding: 10px 28px;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 1px;
  border: 1px solid rgba(243, 156, 18, 0.4);
  border-radius: 22px;
  background: rgba(243, 156, 18, 0.15);
  backdrop-filter: blur(10px);
  color: rgba(255, 255, 255, 0.95);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  min-width: 160px;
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

.btn-start .btn-text {
  position: relative;
  z-index: 1;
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

/* AI解读加载状态 */
.btn-mystic-ai.ai-loading {
  background: linear-gradient(135deg, rgba(231, 76, 60, 0.2), rgba(192, 57, 43, 0.2));
  border-color: rgba(231, 76, 60, 0.5);
  animation: pulse-red 1.5s ease-in-out infinite;
}

.btn-mystic-ai.ai-loading:hover {
  background: linear-gradient(135deg, rgba(231, 76, 60, 0.3), rgba(192, 57, 43, 0.3));
  border-color: rgba(231, 76, 60, 0.7);
}

@keyframes pulse-red {
  0%, 100% {
    box-shadow: 0 0 10px rgba(231, 76, 60, 0.3);
  }
  50% {
    box-shadow: 0 0 20px rgba(231, 76, 60, 0.6);
  }
}

/* 测试按钮样式 */
.btn-mystic-test {
  background: linear-gradient(135deg, rgba(52, 152, 219, 0.15), rgba(41, 128, 185, 0.15));
  border-color: rgba(52, 152, 219, 0.4);
  color: rgba(52, 152, 219, 0.9);
  font-size: 10px;
  padding: 4px 10px;
}

.btn-mystic-test:hover {
  background: linear-gradient(135deg, rgba(52, 152, 219, 0.25), rgba(41, 128, 185, 0.25));
  border-color: rgba(52, 152, 219, 0.6);
  box-shadow: 0 0 10px rgba(52, 152, 219, 0.3);
}

/* 移动端优化 */
@media (max-width: 480px) {
  .action-buttons {
    gap: 8px;
  }

  .action-buttons .btn-mystic {
    font-size: 11px;
    padding: 5px 12px;
  }
}

/* 超小屏幕优化 */
@media (max-width: 360px) {
  .action-buttons {
    gap: 4px;
  }

  .action-buttons .btn-mystic {
    font-size: 10px;
    padding: 4px 8px;
  }
}
</style>
