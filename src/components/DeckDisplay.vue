<script setup>
import { getCardImageUrl } from '../utils/cardHelpers.js'

const props = defineProps({
  deckCardImages: {
    type: Array,
    default: () => []
  }
})
</script>

<template>
  <div class="deck-container">
    <div
      v-for="(card, index) in deckCardImages"
      :key="card.nameShort"
      class="deck-card"
      :class="`deck-card-${index + 1}`"
    >
      <div class="card-back-pattern">
        <div class="pattern-inner">
          <div class="pattern-circle"></div>
          <div class="pattern-symbol">☾</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 牌堆容器 */
.deck-container {
  position: relative;
  width: 140px;
  height: 240px;
  margin: 12px auto;
  cursor: pointer;
  flex-shrink: 0;
  align-self: center;
}

.deck-card {
  position: absolute;
  width: 140px;
  height: 220px;
  border-radius: 15px;
  border: 2px solid rgba(243, 156, 18, 0.5);
  box-shadow:
    0 8px 25px rgba(0, 0, 0, 0.6),
    inset 0 0 20px rgba(243, 156, 18, 0.15);
  background: linear-gradient(145deg, #1a1a2e 0%, #16213e 50%, #1a1a2e 100%);
  transition: all 0.5s ease;
}

.deck-card-1 { transform: rotate(-5deg) translate(-10px, -5px); z-index: 1; }
.deck-card-2 { transform: rotate(-3deg) translate(-5px, -3px); z-index: 2; }
.deck-card-3 { transform: rotate(0deg) translate(0, 0); z-index: 3; }
.deck-card-4 { transform: rotate(3deg) translate(5px, -3px); z-index: 2; }
.deck-card-5 { transform: rotate(5deg) translate(10px, -5px); z-index: 1; }

.phase-start:hover .deck-card-1 { transform: rotate(-15deg) translate(-30px, -10px); }
.phase-start:hover .deck-card-2 { transform: rotate(-8deg) translate(-15px, -5px); }
.phase-start:hover .deck-card-4 { transform: rotate(8deg) translate(15px, -5px); }
.phase-start:hover .deck-card-5 { transform: rotate(15deg) translate(30px, -10px); }
</style>
