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
import './styles/design-system.css'

const route = ref('')
const enterAction = ref({})

// 初始化主题
initTheme()

onMounted(() => {
  // 监听路由切换事件（uTools 和开发环境都需要）
  const handleRouteChange = (event) => {
    route.value = event.detail
  }
  window.addEventListener('switch-route', handleRouteChange)

  // 检查是否在 uTools 环境中
  if (window.utools) {
    window.utools.onPluginEnter((action) => {
      route.value = action.code
      enterAction.value = action
    })
    window.utools.onPluginOut((isKill) => {
      route.value = ''
    })
  } else {
    // 开发环境默认显示抽卡页面
    route.value = 'tarot'
  }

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
