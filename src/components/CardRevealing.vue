<script setup>
import { getCardImageUrl } from '../utils/cardHelpers.js'

const props = defineProps({
  cards: {
    type: Array,
    required: true
  },
  revealedCount: {
    type: Number,
    default: 0
  }
})
</script>

<template>
  <div class="phase-revealing">
    <div class="header">
      <h2>🌟 卡牌展开中</h2>
      <p>已展开 {{ revealedCount }} / {{ cards.length }} 张</p>
    </div>

    <div class="cards-container">
      <div
        v-for="(card, index) in cards"
        :key="card.name"
        class="card-mystery"
        :class="{ 'revealed': index < revealedCount }"
      >
        <div class="card-back-only">
          <div v-if="index < revealedCount" class="card-face">
            <img
              :src="getCardImageUrl(card.name_short)"
              :alt="card.name"
              @error="(e) => e.target.style.display='none'"
            >
          </div>
          <div v-else class="card-back-pattern">
            <div class="pattern-inner">
              <div class="pattern-circle"></div>
              <div class="pattern-symbol">☾</div>
            </div>
          </div>
        </div>
        <div v-if="index === revealedCount - 1" class="reveal-glow"></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.phase-revealing {
  min-height: calc(100vh - 80px);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  padding-bottom: 80px;
  position: relative;
}

.phase-revealing .header {
  flex-shrink: 0;
  margin-bottom: 20px;
}

.phase-revealing .cards-container {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  gap: 20px;
  margin: 0;
  max-width: 600px;
  padding: 0 20px;
  overflow-y: auto;
}

.card-mystery {
  width: 160px;
  height: 250px;
  position: relative;
  cursor: pointer;
  transition: all 0.3s ease;
}

.card-back-only {
  width: 100%;
  height: 100%;
  border-radius: 15px;
  border: 2px solid rgba(243, 156, 18, 0.5);
  box-shadow:
    0 8px 25px rgba(0, 0, 0, 0.6),
    inset 0 0 20px rgba(243, 156, 18, 0.15);
  background: linear-gradient(145deg, #1a1a2e 0%, #16213e 50%, #1a1a2e 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.card-face {
  width: 100%;
  height: 100%;
  border-radius: 15px;
  overflow: hidden;
  animation: cardFlip 0.6s ease-out;
}

.card-face img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: linear-gradient(135deg, #1a1a2e, #16213e);
}

.reveal-glow {
  position: absolute;
  inset: -5px;
  background: radial-gradient(circle at center, rgba(243, 156, 18, 0.4), transparent 70%);
  border-radius: 20px;
  animation: revealPulse 1s ease-in-out infinite;
  z-index: -1;
}

.card-mystery.revealed .card-back-only {
  border-color: #f39c12;
  box-shadow:
    0 0 30px rgba(243, 156, 18, 0.5),
    inset 0 0 30px rgba(243, 156, 18, 0.2);
}
</style>
