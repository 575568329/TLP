<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  currentRoute: {
    type: String,
    default: 'tarot'
  }
})

const emit = defineEmits(['navigate', 'openDonate'])

const activeTab = ref(props.currentRoute)
const showLabel = ref(false) // 默认不显示标签

// 监听 currentRoute 的变化，保持同步
watch(() => props.currentRoute, (newRoute) => {
  activeTab.value = newRoute
})

// 监听路由变化
let routeChangeHandler = null

onMounted(() => {
  routeChangeHandler = (event) => {
    activeTab.value = event.detail
  }
  window.addEventListener('switch-route', routeChangeHandler)
})

onUnmounted(() => {
  if (routeChangeHandler) {
    window.removeEventListener('switch-route', routeChangeHandler)
  }
})

function handleNavigate(route) {
  activeTab.value = route
  emit('navigate', route)
  // 触发路由切换事件
  window.dispatchEvent(new CustomEvent('switch-route', { detail: route }))
}

function handleDonateClick() {
  emit('openDonate')
}

// 导航项配置
const navItems = [
  {
    key: 'daily',
    icon: '📅',
    label: '每日',
    labelEn: 'Daily'
  },
  {
    key: 'tarot',
    icon: '🔮',
    label: '抽卡',
    labelEn: 'Draw'
  },
  {
    key: 'library',
    icon: '📚',
    label: '牌库',
    labelEn: 'Library'
  },
  {
    key: 'history',
    icon: '📜',
    label: '历史',
    labelEn: 'History'
  },
  {
    key: 'settings',
    icon: '⚙️',
    label: '设置',
    labelEn: 'Settings'
  }
]
</script>

<template>
  <nav class="bottom-nav">
    <div class="nav-container">
      <button
        v-for="item in navItems"
        :key="item.key"
        :class="['nav-item', { active: activeTab === item.key }]"
        @click="handleNavigate(item.key)"
        :title="item.label"
      >
        <span class="nav-icon">{{ item.icon }}</span>
        <span v-if="showLabel" class="nav-label">{{ item.label }}</span>
        <div v-if="activeTab === item.key" class="active-indicator"></div>
      </button>

      <!-- 打赏按钮 -->
      <button
        class="nav-item donate-btn"
        @click="handleDonateClick"
        title="打赏支持"
      >
        <span class="nav-icon">👍</span>
      </button>
    </div>
  </nav>
</template>

<style scoped>
.bottom-nav {
  position: fixed;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(243, 156, 18, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(243, 156, 18, 0.25);
  border-radius: 40px;
  z-index: 1000;
  padding: 6px;
  box-shadow: 0 0 20px rgba(243, 156, 18, 0.12),
              inset 0 0 20px rgba(243, 156, 18, 0.05);
}

.nav-container {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.nav-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 6px;
  background: transparent;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  width: 40px;
  height: 40px;
}

.nav-item:hover {
  background: rgba(243, 156, 18, 0.15);
  transform: scale(1.05);
  box-shadow: 0 0 15px rgba(243, 156, 18, 0.2);
}

.nav-item.active {
  background: rgba(243, 156, 18, 0.25);
  box-shadow: 0 0 20px rgba(243, 156, 18, 0.3),
              inset 0 0 15px rgba(243, 156, 18, 0.1);
}

.nav-icon {
  font-size: 18px;
  line-height: 1;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  opacity: 0.85;
}

.nav-item:hover .nav-icon {
  opacity: 1;
}

.nav-item.active .nav-icon {
  transform: scale(1.1);
  filter: drop-shadow(0 0 10px rgba(243, 156, 18, 0.6));
  opacity: 1;
}

.nav-label {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-secondary);
  white-space: nowrap;
  transition: color 0.3s ease;
}

.nav-item.active .nav-label {
  color: #f39c12;
  font-weight: 600;
}

.active-indicator {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 4px;
  background: #f39c12;
  border-radius: 50%;
  box-shadow: 0 0 8px rgba(243, 156, 18, 0.8);
  animation: pulse 2s ease-in-out infinite;
}

/* 打赏按钮 */
.donate-btn {
  background: rgba(231, 76, 60, 0.15) !important;
}

.donate-btn:hover {
  background: rgba(231, 76, 60, 0.25) !important;
  box-shadow: 0 0 15px rgba(231, 76, 60, 0.3) !important;
}

.donate-btn .nav-icon {
  opacity: 0.9;
}

.donate-btn:hover .nav-icon {
  opacity: 1;
  filter: drop-shadow(0 0 8px rgba(231, 76, 60, 0.6));
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: translateY(-50%) scale(1);
  }
  50% {
    opacity: 0.7;
    transform: translateY(-50%) scale(1.2);
  }
}

/* 移动端优化 */
@media (max-width: 480px) {
  .bottom-nav {
    right: 12px;
    padding: 5px;
    border-radius: 36px;
  }

  .nav-item {
    width: 36px;
    height: 36px;
    padding: 5px;
  }

  .nav-icon {
    font-size: 16px;
  }

  .nav-label {
    font-size: 10px;
  }
}

/* 小屏幕进一步优化 */
@media (max-width: 360px) {
  .bottom-nav {
    right: 8px;
    padding: 4px;
    border-radius: 32px;
  }

  .nav-item {
    width: 32px;
    height: 32px;
    padding: 4px;
  }

  .nav-icon {
    font-size: 14px;
  }
}
</style>
