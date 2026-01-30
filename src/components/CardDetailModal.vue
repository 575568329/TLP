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
  padding: 20px;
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
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  border-radius: 15px;
  padding: 30px;
  max-width: 600px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  position: relative;
  border: 2px solid rgba(243, 156, 18, 0.3);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  animation: slideUp 0.4s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 28px;
  height: 28px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.85);
  border-radius: 50%;
  font-size: 18px;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(8px);
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.05);
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
  color: rgba(255, 255, 255, 1);
  box-shadow: 0 0 15px rgba(255, 255, 255, 0.1);
  transform: scale(1.1);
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
