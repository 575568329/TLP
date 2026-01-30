<script setup>
import { getCardImageUrl, getTypeName } from '../utils/cardHelpers.js'
import { getLanguage } from '../utils/language.js'
import { ref, watch } from 'vue'

const props = defineProps({
  card: {
    type: Object,
    default: null
  },
  show: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])

const currentLang = ref(getLanguage())

// 监听语言变化
let unbindLanguageChanged
if (typeof window !== 'undefined' && window.onLanguageChanged) {
  unbindLanguageChanged = window.onLanguageChanged((newLang) => {
    currentLang.value = newLang
  })
}

function close() {
  emit('close')
}
</script>

<template>
  <div v-if="show && card" class="modal-overlay" @click="close">
    <div class="modal-content" @click.stop>
      <button class="modal-close-btn" @click="close">×</button>

      <div class="detail-header">
        <div class="detail-image">
          <img
            :src="getCardImageUrl(card.name_short)"
            :alt="card.name"
            @error="(e) => e.target.style.display='none'"
          />
        </div>
        <div class="detail-info">
          <h2>{{ card.name }}</h2>
          <span class="detail-type">{{ getTypeName(card.type, currentLang) }}</span>
        </div>
      </div>

      <div class="detail-meanings">
        <div class="meaning-block">
          <h4>⬆️ {{ currentLang === 'zh' ? '正位含义' : 'Upright Meaning' }}</h4>
          <p>{{ card.meaning_up || (currentLang === 'zh' ? '暂无' : 'N/A') }}</p>
        </div>
        <div class="meaning-block">
          <h4>⬇️ {{ currentLang === 'zh' ? '逆位含义' : 'Reversed Meaning' }}</h4>
          <p>{{ card.meaning_rev || (currentLang === 'zh' ? '暂无' : 'N/A') }}</p>
        </div>
        <div class="meaning-block" v-if="card.desc">
          <h4>📖 {{ currentLang === 'zh' ? '详细说明' : 'Description' }}</h4>
          <p>{{ card.desc }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 模态框基础样式已提取到 design-system.css */

/* 卡牌详情弹窗特殊样式 */
.modal-content {
  max-width: 600px;
  width: 90%;
  max-height: 85vh;
  overflow-y: auto;
}

.detail-header {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  align-items: center;
}

.detail-image {
  width: 150px;
  height: 240px;
  border-radius: 10px;
  overflow: hidden;
  flex-shrink: 0;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5),
              0 0 0 1px rgba(243, 156, 18, 0.3);
  background: linear-gradient(135deg, #1a1a2e, #16213e);
}

.detail-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.detail-info h2 {
  margin: 0 0 10px 0;
  font-size: 24px;
  color: #f39c12;
}

.detail-type {
  display: inline-block;
  padding: 5px 15px;
  background: rgba(243, 156, 18, 0.2);
  border: 1px solid rgba(243, 156, 18, 0.3);
  border-radius: 15px;
  font-size: 14px;
  color: #f39c12;
}

.detail-meanings {
  display: flex;
  flex-direction: column;
  gap: 15px;
  max-height: 60vh;
  /* overflow-y: auto; */
  padding-right: 8px;
}

/* 自定义滚动条样式 */
.detail-meanings::-webkit-scrollbar {
  width: 6px;
}

.detail-meanings::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 3px;
}

.detail-meanings::-webkit-scrollbar-thumb {
  background: rgba(243, 156, 18, 0.3);
  border-radius: 3px;
}

.detail-meanings::-webkit-scrollbar-thumb:hover {
  background: rgba(243, 156, 18, 0.5);
}

.meaning-block {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 15px;
  border-radius: 10px;
  backdrop-filter: blur(10px);
}

.meaning-block h4 {
  margin: 0 0 12px 0;
  color: #f39c12;
  font-size: 16px;
}

.meaning-block p {
  margin: 0;
  line-height: 1.8;
  opacity: 0.9;
  font-size: 14px;
}

/* 移动端优化 */
@media (max-width: 480px) {
  .modal-content {
    padding: 20px;
    max-height: 90vh;
  }

  .detail-meanings {
    max-height: 50vh;
  }

  .detail-header {
    flex-direction: column;
    gap: 15px;
  }

  .detail-image {
    width: 120px;
    height: 200px;
  }

  .detail-info h2 {
    font-size: 20px;
  }

  .meaning-block {
    padding: 12px;
  }

  .meaning-block h4 {
    font-size: 14px;
  }

  .meaning-block p {
    font-size: 13px;
  }
}
</style>
