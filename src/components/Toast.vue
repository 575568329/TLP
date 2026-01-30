<template>
  <Teleport to="body">
    <Transition name="toast">
      <div v-if="visible" :class="['toast-notification', `toast-${type}`]">
        {{ message }}
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue'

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

const visible = ref(props.show)

let timer = null

watch(() => props.show, (newVal) => {
  visible.value = newVal
  if (newVal) {
    startTimer()
  } else {
    clearTimer()
  }
})

function startTimer() {
  clearTimer()
  if (props.duration > 0) {
    timer = setTimeout(() => {
      visible.value = false
      emit('update:show', false)
    }, props.duration)
  }
}

function clearTimer() {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
}
</script>

<style scoped>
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
</style>
