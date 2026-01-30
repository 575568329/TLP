<script setup>
import { onMounted, ref, onUnmounted } from 'vue';
import TarotDraw from './components/TarotDraw.vue'
import CardLibrary from './components/CardLibrary.vue'
import TarotRules from './components/TarotRules.vue'
import DrawHistory from './components/DrawHistory.vue'
import Settings from './components/Settings.vue'
import DailyCard from './components/DailyCard.vue'
import BottomNav from './components/BottomNav.vue'
import { initTheme } from './utils/theme.js'
import { initializeAIService } from './utils/aiState.js'
import './styles/design-system.css'

const route = ref('')
const enterAction = ref({})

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

  // 检查是否在 uTools 环境中
  if (window.utools) {
    // 先设置默认路由，避免空白
    route.value = 'tarot'

    // 尝试从 localStorage 恢复上次的路由（用于刷新场景）
    try {
      const savedRoute = localStorage.getItem('tarot_current_route')
      if (savedRoute) {
        route.value = savedRoute
      }
    } catch (e) {
      // ignore
    }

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
    // 开发环境默认显示抽卡页面
    route.value = 'tarot'
  }

  // 异步初始化 AI 服务（不阻塞路由）
  initializeAIService().catch(error => {
    console.error('AI 服务初始化失败:', error)
  })

  // 清理函数
  onUnmounted(() => {
    window.removeEventListener('switch-route', handleRouteChange)
  })
})

function handleNavigate(newRoute) {
  route.value = newRoute
}
</script>

<template>
  <div class="app-container">
    <template v-if="route === 'tarot'">
      <TarotDraw :enterAction="enterAction"></TarotDraw>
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
    <template v-if="route === 'daily'">
      <DailyCard :enterAction="enterAction"></DailyCard>
    </template>

    <!-- 底部导航栏 -->
    <BottomNav
      :currentRoute="route"
      @navigate="handleNavigate"
    />
  </div>
</template>

<style>
/* App 级别样式已迁移到 design-system.css */
</style>
