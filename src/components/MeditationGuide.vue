<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  duration: {
    type: Number,
    default: 3000 // 3秒
  },
  autoStart: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['complete', 'skip'])

const isActive = ref(false)
const progress = ref(0)
const currentPhase = ref(0)
const animationFrame = ref(null)

const phases = [
  { text: '深呼吸...', textEn: 'Breathe deep...', duration: 0.3 },
  { text: '放松身心...', textEn: 'Relax...', duration: 0.6 },
  { text: '专注内心...', textEn: 'Focus within...', duration: 1.0 }
]

let startTime = null

function startGuide() {
  isActive.value = true
  startTime = Date.now()
  updateProgress()
}

function updateProgress() {
  if (!isActive.value) return

  const elapsed = Date.now() - startTime
  progress.value = Math.min(elapsed / props.duration, 1)

  // 更新阶段
  const phaseIndex = Math.floor(progress.value * phases.length)
  currentPhase.value = Math.min(phaseIndex, phases.length - 1)

  if (progress.value < 1) {
    animationFrame.value = requestAnimationFrame(updateProgress)
  } else {
    completeGuide()
  }
}

function completeGuide() {
  isActive.value = false
  emit('complete')
}

function skip() {
  if (animationFrame.value) {
    cancelAnimationFrame(animationFrame.value)
  }
  isActive.value = false
  emit('skip')
}

function getPhaseText() {
  const phase = phases[currentPhase.value]
  return phase.text
}

onMounted(() => {
  if (props.autoStart) {
    startGuide()
  }
})

onUnmounted(() => {
  if (animationFrame.value) {
    cancelAnimationFrame(animationFrame.value)
  }
})

// 暴露方法供父组件调用
defineExpose({
  startGuide,
  skip
})
</script>

<template>
  <div v-if="isActive" class="meditation-guide">
    <div class="guide-overlay">
      <div class="guide-content">
        <!-- 呼吸动画 -->
        <div class="breathing-circle">
          <div class="circle-inner" :style="{ transform: `scale(${1 + progress * 0.5})`, opacity: 1 - progress * 0.3 }"></div>
          <div class="circle-outer" :style="{ transform: `scale(${1 + progress * 0.8})`, opacity: 1 - progress * 0.5 }"></div>
          <div class="circle-core">🔮</div>
        </div>

        <!-- 文字提示 -->
        <div class="guide-text">
          <p class="phase-text">{{ getPhaseText() }}</p>
        </div>

        <!-- 进度指示 -->
        <div class="progress-dots">
          <div
            v-for="(phase, index) in phases"
            :key="index"
            :class="['dot', { active: index <= currentPhase }]"
          ></div>
        </div>

        <!-- 跳过按钮 -->
        <button class="skip-btn" @click="skip">
          跳过
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.meditation-guide {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: var(--z-modal);
}

.guide-overlay {
  width: 100%;
  height: 100%;
  background: rgba(10, 10, 26, 0.95);
  backdrop-filter: blur(20px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.guide-content {
  text-align: center;
  padding: 40px;
}

/* 呼吸动画 */
.breathing-circle {
  position: relative;
  width: 200px;
  height: 200px;
  margin: 0 auto 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.breathing-circle > div {
  position: absolute;
  border-radius: 50%;
}

.circle-inner {
  inset: 20px;
  background: radial-gradient(circle, rgba(243, 156, 18, 0.3), transparent);
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.circle-outer {
  inset: 0;
  background: radial-gradient(circle, rgba(231, 76, 60, 0.2), transparent);
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.circle-core {
  width: 80px;
  height: 80px;
  font-size: 3em;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
  animation: breathe 3s ease-in-out infinite;
}

@keyframes breathe {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

/* 文字提示 */
.guide-text {
  margin-bottom: 30px;
}

.phase-text {
  font-size: 1.5em;
  font-weight: 500;
  background: var(--primary-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: textPulse 2s ease-in-out infinite;
}

@keyframes textPulse {
  0%, 100% {
    opacity: 0.8;
  }
  50% {
    opacity: 1;
  }
}

/* 进度点 */
.progress-dots {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-bottom: 30px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
}

.dot.active {
  background: #f39c12;
  box-shadow: 0 0 10px rgba(243, 156, 18, 0.6);
  transform: scale(1.3);
}

/* 跳过按钮 */
.skip-btn {
  padding: 12px 30px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-radius: 30px;
  background: transparent;
  color: var(--text-secondary);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.skip-btn:hover {
  border-color: rgba(243, 156, 18, 0.5);
  color: #f39c12;
  background: rgba(243, 156, 18, 0.1);
}

/* 移动端优化 */
@media (max-width: 480px) {
  .guide-content {
    padding: 30px 20px;
  }

  .breathing-circle {
    width: 160px;
    height: 160px;
    margin-bottom: 30px;
  }

  .circle-core {
    width: 60px;
    height: 60px;
    font-size: 2.5em;
  }

  .phase-text {
    font-size: 1.2em;
  }
}
</style>
