<template>
  <Teleport to="body">
    <Transition name="toast">
      <div v-if="visible" :class="['toast-notification', `toast-${type}`]" :style="{ animationDuration: duration + 'ms' }" @click="handleClick">
        {{ message }}
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    default: 'info',
    validator: (value) => ['info', 'success', 'warning', 'error'].includes(value)
  },
  duration: {
    type: Number,
    default: 3000
  },
  show: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:show'])

const visible = ref(false)

let timerId = null
let checkIntervalId = null

watch(() => props.show, (newVal) => {
  console.log(`watch: props.show 从 ${props.show} 变为 ${newVal}`) // 调试
  if (newVal) {
    visible.value = true
    startTimer()
  } else {
    clearTimer()
    visible.value = false
  }
})

// 组件挂载时如果 show 为 true，启动定时器
onMounted(() => {
  if (props.show) {
    console.log('onMounted: show 为 true，启动定时器') // 调试
    visible.value = true
    startTimer()
  }
})

onUnmounted(() => {
  clearTimer()
})

function startTimer() {
  clearTimer()
  if (props.duration > 0) {
    const targetTime = Date.now() + props.duration
    console.log(`启动 Toast 定时器: ${props.duration}ms (目标: ${new Date(targetTime).toLocaleTimeString()})`) // 调试

    timerId = setTimeout(() => {
      console.log('Toast 定时器触发，关闭 Toast') // 调试
      clearTimer()
      visible.value = false
      emit('update:show', false)
    }, props.duration)

    // 每 100ms 检查一次，确保即使 setTimeout 失败也能关闭
    checkIntervalId = setInterval(() => {
      const now = Date.now()
      if (now >= targetTime) {
        console.log('备用检查: 时间到，关闭 Toast') // 调试
        clearTimer()
        if (visible.value) {
          visible.value = false
          emit('update:show', false)
        }
      }
    }, 100)
  }
}

function clearTimer() {
  if (timerId) {
    console.log('清除 Toast 定时器') // 调试
    clearTimeout(timerId)
    timerId = null
  }
  if (checkIntervalId) {
    clearInterval(checkIntervalId)
    checkIntervalId = null
  }
}

// 点击立即关闭
function handleClick() {
  console.log('Toast 被点击关闭') // 调试
  clearTimer()
  visible.value = false
  emit('update:show', false)
}
</script>

<style>
/* 移除 scoped，确保 Teleport 后样式能正确应用 */
.toast-notification {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 24px;
  border-radius: 25px;
  font-size: 14px;
  font-weight: 500;
  z-index: 99999;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
  max-width: 90%;
  text-align: center;
  cursor: pointer;
  user-select: none;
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
</style>
