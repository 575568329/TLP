<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { onLanguageChanged, getLanguage } from '../utils/language.js'

const currentLang = ref(getLanguage())

// 监听语言变化
let unbindLanguageChanged

onMounted(() => {
  unbindLanguageChanged = onLanguageChanged((newLang) => {
    currentLang.value = newLang
  })
})

onUnmounted(() => {
  if (unbindLanguageChanged) {
    unbindLanguageChanged()
  }
})
</script>

<template>
  <div class="tarot-rules">
    <div class="header">
      <h1>📜 塔罗牌规则</h1>
      <p>了解塔罗牌的基本知识和使用方法</p>
    </div>

    <div class="content">
      <section class="rule-section">
        <h2>🎴 什么是塔罗牌</h2>
        <p>
          塔罗牌是一套由78张牌组成的占卜工具，起源于15世纪的欧洲。
          每张牌都承载着独特的象征意义和智慧，能够帮助我们探索内心、
          获得洞察力，并为人生决策提供参考。
        </p>
      </section>

      <section class="rule-section">
        <h2>🃏 牌组结构</h2>
        <div class="card-structure">
          <div class="structure-item">
            <h3>大阿卡纳 (Major Arcana)</h3>
            <p>共22张牌，编号0-21，代表人生的重要主题和精神旅程。</p>
            <ul>
              <li>0 愚者 - 新的开始、冒险、纯真</li>
              <li>1 魔术师 - 创造力、技能、意志力</li>
              <li>... 更多牌面探索请查看牌库</li>
            </ul>
          </div>
          <div class="structure-item">
            <h3>小阿卡纳 (Minor Arcana)</h3>
            <p>共56张牌，分为四组，每组14张牌，代表日常生活的细节。</p>
            <div class="suits">
              <div class="suit">
                <h4>🪄 权杖 (Wands)</h4>
                <p>代表火元素，象征行动、激情、能量和创造力</p>
              </div>
              <div class="suit">
                <h4>🏆 圣杯 (Cups)</h4>
                <p>代表水元素，象征情感、关系、直觉和爱情</p>
              </div>
              <div class="suit">
                <h4>⚔️ 宝剑 (Swords)</h4>
                <p>代表风元素，象征思想、冲突、智慧和挑战</p>
              </div>
              <div class="suit">
                <h4>💰 星币 (Pentacles)</h4>
                <p>代表土元素，象征物质、财富、工作和健康</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="rule-section">
        <h2>📖 牌面含义</h2>
        <p>
          每张塔罗牌都有正位和逆位两种含义。正位通常表示积极、
          顺畅的能量，而逆位则可能表示挑战、阻碍或需要关注的内在问题。
        </p>
        <div class="meaning-guide">
          <div class="guide-item">
            <h3>⬆️ 正位 (Upright)</h3>
            <p>牌面正面朝上，代表该牌的自然含义和积极能量</p>
          </div>
          <div class="guide-item">
            <h3>⬇️ 逆位 (Reversed)</h3>
            <p>牌面倒置，代表该牌能量的阻滞、延迟或内在化</p>
          </div>
        </div>
      </section>

      <section class="rule-section">
        <h2>🎯 如何使用本工具</h2>
        <div class="usage-steps">
          <div class="step">
            <div class="step-number">1</div>
            <div class="step-content">
              <h3>抽取卡牌</h3>
              <p>在主页面点击"开始抽卡"，从牌堆中随机抽取三张牌</p>
            </div>
          </div>
          <div class="step">
            <div class="step-number">2</div>
            <div class="step-content">
              <h3>凭直觉选择</h3>
              <p>浏览三张牌的背面，凭直觉选择与你最有缘的一张</p>
            </div>
          </div>
          <div class="step">
            <div class="step-number">3</div>
            <div class="step-content">
              <h3>查看解读</h3>
              <p>查看所选牌的正位、逆位含义及详细说明</p>
            </div>
          </div>
          <div class="step">
            <div class="step-number">4</div>
            <div class="step-content">
              <h3>历史记录</h3>
              <p>每次抽取都会自动保存，可在历史页面查看过往记录</p>
            </div>
          </div>
        </div>
      </section>

      <section class="rule-section">
        <h2>💡 使用建议</h2>
        <ul class="tips-list">
          <li>🌟 在安静的环境中使用，保持专注和放松</li>
          <li>🤔 抽牌前想好想要探索的问题或主题</li>
          <li>✨ 相信第一直觉，不要过度思考</li>
          <li>📚 结合牌库深入了解每张牌的含义</li>
          <li>🔄 定期查看历史记录，发现模式和趋势</li>
          <li>🧘 将塔罗牌视为自我反思和内省的工具</li>
        </ul>
      </section>

      <section class="rule-section">
        <h2>⚠️ 免责声明</h2>
        <p class="disclaimer">
          塔罗牌是一种娱乐和自我反思工具，不应被视为专业建议或预测未来的绝对方法。
          本工具提供的解读仅供参考，人生的决策仍需基于理性和实际情况。
        </p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.tarot-rules {
  min-height: 100vh;
  color: #fff;
  padding: 20px;
}

.header {
  text-align: center;
  margin-bottom: 30px;
}

.header h1 {
  font-size: 2em;
  margin-bottom: 10px;
  background: linear-gradient(45deg, #f39c12, #e74c3c);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.header p {
  opacity: 0.8;
}

.content {
  max-width: 800px;
  margin: 0 auto;
}

.rule-section {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 15px;
  padding: 25px;
  margin-bottom: 20px;
}

.rule-section h2 {
  margin-top: 0;
  margin-bottom: 15px;
  color: #f39c12;
  font-size: 1.5em;
}

.rule-section h3 {
  color: #e74c3c;
  margin-bottom: 10px;
}

.rule-section p {
  line-height: 1.8;
  opacity: 0.9;
  margin-bottom: 15px;
}

.card-structure {
  display: grid;
  gap: 20px;
}

.structure-item {
  background: rgba(0, 0, 0, 0.2);
  padding: 20px;
  border-radius: 10px;
}

.structure-item h3 {
  margin-top: 0;
}

.structure-item ul {
  margin: 10px 0;
  padding-left: 20px;
}

.structure-item li {
  margin-bottom: 5px;
  opacity: 0.9;
}

.suits {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-top: 15px;
}

.suit {
  background: rgba(255, 255, 255, 0.05);
  padding: 15px;
  border-radius: 8px;
}

.suit h4 {
  margin: 0 0 10px 0;
  color: #3498db;
}

.meaning-guide {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 15px;
}

.guide-item {
  background: rgba(255, 255, 255, 0.05);
  padding: 20px;
  border-radius: 10px;
  text-align: center;
}

.guide-item h3 {
  margin: 0 0 10px 0;
}

.usage-steps {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.step {
  display: flex;
  gap: 15px;
  align-items: flex-start;
}

.step-number {
  width: 40px;
  height: 40px;
  background: linear-gradient(45deg, #f39c12, #e74c3c);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: bold;
  flex-shrink: 0;
}

.step-content h3 {
  margin: 0 0 5px 0;
}

.step-content p {
  margin: 0;
  opacity: 0.9;
}

.tips-list {
  list-style: none;
  padding: 0;
}

.tips-list li {
  padding: 10px 15px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  margin-bottom: 10px;
  opacity: 0.9;
}

.disclaimer {
  background: rgba(231, 76, 60, 0.1);
  border-left: 4px solid #e74c3c;
  padding: 15px;
  border-radius: 5px;
  margin: 0;
}
</style>
