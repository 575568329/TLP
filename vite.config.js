import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  base: './',
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // 第三方库分离
          'vendor-vue': ['vue'],
          'vendor-markdown': ['marked', 'dompurify', 'highlight.js'],
          // 将较大的组件分离
          'components': [
            './src/components/TarotDraw.vue',
            './src/components/DrawResult.vue',
            './src/components/DrawHistory.vue',
            './src/components/CardLibrary.vue',
            './src/components/AIGuideModal.vue'
          ]
        }
      }
    },
    // 提高 chunk 大小警告限制到 1000 kB
    chunkSizeWarningLimit: 1000
  }
})
