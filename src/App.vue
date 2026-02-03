<script setup>
import { onMounted, ref, onUnmounted } from 'vue';
import TarotDraw from './components/TarotDraw.vue'
import CardLibrary from './components/CardLibrary.vue'
import TarotRules from './components/TarotRules.vue'
import DrawHistory from './components/DrawHistory.vue'
import Settings from './components/Settings.vue'
import BottomNav from './components/BottomNav.vue'
import { initTheme } from './utils/theme.js'
import { initializeAIService } from './utils/aiState.js'
import { hasDrawnToday } from './utils/storage.js'
import { cleanupDeprecatedSettings } from './utils/aiSettings.js'
import './styles/design-system.css'
import donateImage from '/img/zs.png'

const route = ref('')
const enterAction = ref({})

// 打赏弹窗状态
const showDonateModal = ref(false)

// 初始化主题
initTheme()

onMounted(async () => {
  // 监听路由切换事件（uTools 和开发环境都需要）
  const handleRouteChange = (event) => {
    route.value = event.detail
    // 保存路由到 localStorage，用于刷新后恢复
    try {
      localStorage.setItem('tarot_current_route', event.detail)
    } catch (e) {
      // ignore
    }
  }
  window.addEventListener('switch-route', handleRouteChange)

  // 检查今日是否已抽取每日一牌
  const hasDrawnDaily = await hasDrawnToday()

  // 检查是否在 uTools 环境中
  if (window.utools) {
    // 尝试从 localStorage 恢复上次的路由（用于刷新场景）
    let savedRoute = null
    try {
      savedRoute = localStorage.getItem('tarot_current_route')
    } catch (e) {
      // ignore
    }

    // 如果没有保存的路由，根据今日是否已抽取决定默认路由
    if (!savedRoute) {
      savedRoute = hasDrawnDaily ? 'tarot' : 'daily'
      // 如果是每日一抽，设置标记
      if (savedRoute === 'daily') {
        try {
          localStorage.setItem('tarot_select_daily_spread', 'true')
        } catch (e) {
          // ignore
        }
      }
    }

    route.value = savedRoute

    window.utools.onPluginEnter((action) => {
      route.value = action.code || 'tarot'
      enterAction.value = action
      // 保存路由
      try {
        localStorage.setItem('tarot_current_route', route.value)
      } catch (e) {
        // ignore
      }
    })
    window.utools.onPluginOut((isKill) => {
      route.value = ''
      try {
        localStorage.removeItem('tarot_current_route')
      } catch (e) {
        // ignore
      }
    })
  } else {
    // 开发环境默认显示抽卡页面，如果今日未抽取则显示每日一抽
    route.value = hasDrawnDaily ? 'tarot' : 'daily'
  }

  // 异步初始化 AI 服务（不阻塞路由）
  initializeAIService().catch(error => {
    console.error('AI 服务初始化失败:', error)
  })

  // 清理废弃的设置数据（不阻塞应用启动）
  cleanupDeprecatedSettings().catch(error => {
    if (import.meta.env.DEV) console.error('清理废弃设置失败:', error)
  })

  // 清理函数
  onUnmounted(() => {
    window.removeEventListener('switch-route', handleRouteChange)
  })
})

function handleNavigate(newRoute) {
  // 如果是每日一抽路由，设置标记并保持为 daily 路由
  if (newRoute === 'daily') {
    try {
      localStorage.setItem('tarot_select_daily_spread', 'true')
    } catch (e) {
      // ignore
    }
    route.value = 'daily'
  } else if (newRoute === 'tarot') {
    // 如果是普通抽卡，清除每日牌阵标记
    try {
      localStorage.removeItem('tarot_select_daily_spread')
    } catch (e) {
      // ignore
    }
    route.value = 'tarot'
  } else {
    route.value = newRoute
  }
}

// 打赏弹窗控制
function openDonateModal() {
  showDonateModal.value = true
}

function closeDonateModal() {
  showDonateModal.value = false
}

// 处理打赏图片加载失败
function handleDonateImageError(event) {
  event.target.style.display = 'none'
  if (import.meta.env.DEV) console.error('打赏图片加载失败')
}
</script>

<template>
  <div class="app-container">
    <template v-if="route === 'tarot' || route === 'daily'">
      <TarotDraw :key="route" :enterAction="enterAction"></TarotDraw>
    </template>
    <template v-if="route === 'library'">
      <CardLibrary :enterAction="enterAction"></CardLibrary>
    </template>
    <template v-if="route === 'rules'">
      <TarotRules :enterAction="enterAction"></TarotRules>
    </template>
    <template v-if="route === 'history'">
      <DrawHistory :enterAction="enterAction"></DrawHistory>
    </template>
    <template v-if="route === 'settings'">
      <Settings :enterAction="enterAction"></Settings>
    </template>

    <!-- 底部导航栏 -->
    <BottomNav
      :currentRoute="route"
      @navigate="handleNavigate"
      @openDonate="openDonateModal"
    />

    <!-- 打赏弹窗 -->
    <div v-if="showDonateModal" class="modal-overlay" @click="closeDonateModal">
      <div class="modal-content donate-modal" @click.stop>
        <button class="modal-close-btn" @click="closeDonateModal">×</button>

        <h2>💖 感谢支持</h2>
        <p class="donate-subtitle">您的支持是我持续开发的动力</p>

        <div class="donate-image-container">
          <img :src="donateImage" alt="打赏二维码" class="donate-qr-code" @error="handleDonateImageError">
        </div>

        <div class="donate-tips">
          <p>🙏 微信扫码打赏</p>
          <p class="donate-note">任意金额，感谢支持！</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
/* App 级别样式已迁移到 design-system.css */

/* 打赏弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  backdrop-filter: blur(5px);
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.modal-content {
  background: linear-gradient(135deg, #2c3e50 0%, #1a1a2e 100%);
  border-radius: 20px;
  padding: 30px;
  max-width: 400px;
  width: 90%;
  position: relative;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5),
              0 0 40px rgba(243, 156, 18, 0.2);
  border: 1px solid rgba(243, 156, 18, 0.3);
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    transform: translateY(-30px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal-close-btn {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: rgba(231, 76, 60, 0.2);
  color: rgba(231, 76, 60, 0.9);
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.modal-close-btn:hover {
  background: rgba(231, 76, 60, 0.3);
  transform: rotate(90deg);
}

.donate-modal h2 {
  margin: 0 0 10px 0;
  text-align: center;
  font-size: 28px;
  color: #f39c12;
}

.donate-subtitle {
  text-align: center;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 25px;
  font-size: 14px;
}

.donate-image-container {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
  background: rgba(255, 255, 255, 0.05);
  padding: 20px;
  border-radius: 15px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.donate-qr-code {
  width: 200px;
  height: 200px;
  object-fit: contain;
  border-radius: 10px;
}

.donate-tips {
  text-align: center;
}

.donate-tips p {
  margin: 8px 0;
  color: rgba(255, 255, 255, 0.9);
}

.donate-tips p:first-child {
  font-size: 16px;
  font-weight: 600;
  color: #f39c12;
}

.donate-note {
  font-size: 13px !important;
  opacity: 0.7;
}

/* 移动端优化 */
@media (max-width: 480px) {
  .donate-qr-code {
    width: 180px;
    height: 180px;
  }
}
</style>
