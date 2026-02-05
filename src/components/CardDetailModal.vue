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
      <button class="close-btn" @click="close">×</button>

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
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  border-radius: 15px;
  padding: 30px;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
  position: relative;
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 30px;
  height: 30px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border-radius: 50%;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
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
  position: relative;
}

.detail-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.detail-info h2 {
  margin: 0 0 10px 0;
  font-size: 24px;
}

.detail-type {
  display: inline-block;
  padding: 5px 15px;
  background: rgba(243, 156, 18, 0.2);
  border-radius: 15px;
  font-size: 14px;
}

.detail-meanings {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.meaning-block {
  background: rgba(255, 255, 255, 0.05);
  padding: 15px;
  border-radius: 10px;
}

.meaning-block h4 {
  margin: 0 0 10px 0;
  color: #f39c12;
}

.meaning-block p {
  margin: 0;
  line-height: 1.6;
  opacity: 0.9;
}

/* 移动端优化 */
@media (max-width: 480px) {
  .modal-content {
    padding: 20px;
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
}
</style>
