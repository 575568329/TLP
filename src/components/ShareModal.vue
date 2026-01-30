<script setup>
import { ref } from 'vue'
import { getCardImageUrl } from '../utils/cardHelpers.js'

const props = defineProps({
  card: {
    type: Object,
    required: true
  },
  spreadName: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['close'])

const show = ref(true)

// 复制文本分享
async function shareText() {
  const hashtags = '#塔罗牌 #每日指引 #塔罗解读'
  const text = `🔮 塔罗牌指引

${props.spreadName ? '📊 牌阵：' + props.spreadName : ''}
🎴 今日塔罗牌：${props.card.name}

⬆️ 正位含义：
${props.card.meaning_up || '暂无'}

⬇️ 逆位含义：
${props.card.meaning_rev || '暂无'}

📅 ${new Date().toLocaleDateString('zh-CN')}

✨ 来自 塔罗牌抽取工具
${hashtags}

---

🔮 想要探索更多塔罗牌的奥秘吗？
来试试我们的塔罗牌抽取工具吧！

✨ 多种牌阵选择
📚 完整牌库查询
📅 每日一牌功能
🎨 个性化主题

发现塔罗牌的智慧，为你的生活提供指引。`

  try {
    await navigator.clipboard.writeText(text)
    alert('✅ 已复制到剪贴板！\n\n可以粘贴到微信、朋友圈、微博等社交平台分享')
  } catch (err) {
    // 降级：使用传统方法
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const success = document.execCommand('copy')
    document.body.removeChild(textarea)

    if (success) {
      alert('✅ 已复制到剪贴板！')
    } else {
      alert('❌ 复制失败，请手动复制')
    }
  }
}

// 生成简单分享图片（使用Canvas）
async function generateShareImage() {
  try {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const width = 800
    const height = 1000

    canvas.width = width
    canvas.height = height

    // 背景
    const gradient = ctx.createLinearGradient(0, 0, width, height)
    gradient.addColorStop(0, '#1a1a2e')
    gradient.addColorStop(1, '#16213e')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)

    // 标题
    ctx.fillStyle = '#f39c12'
    ctx.font = 'bold 36px -apple-system, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('🔮 塔罗牌指引', width / 2, 60)

    // 副标题
    if (props.spreadName) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
      ctx.font = '20px -apple-system, sans-serif'
      ctx.fillText(props.spreadName, width / 2, 110)
    }

    // 日期
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
    ctx.font = '14px -apple-system, sans-serif'
    ctx.fillText(new Date().toLocaleDateString('zh-CN'), width / 2, 145)

    // 加载并绘制卡片图片
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = getCardImageUrl(props.card.name_short)

    img.onload = () => {
      // 绘制卡片图片
      const imgX = (width - 300) / 2
      const imgY = 180
      const imgWidth = 300
      const imgHeight = 450

      // 圆角矩形背景
      ctx.fillStyle = '#0a0a1a'
      roundRect(ctx, imgX - 10, imgY - 10, imgWidth + 20, imgHeight + 20, 20)
      ctx.fill()

      ctx.drawImage(img, imgX, imgY, imgWidth, imgHeight)

      // 卡片名称
      ctx.fillStyle = '#f39c12'
      ctx.font = 'bold 28px -apple-system, sans-serif'
      ctx.fillText(props.card.name, width / 2, imgY + imgHeight + 50)

      // 卡片类型
      ctx.fillStyle = 'rgba(243, 156, 18, 0.8)'
      ctx.font = '16px -apple-system, sans-serif'
      ctx.fillText(getCardType(props.card.type), width / 2, imgY + imgHeight + 80)

      // 正位含义
      const yPos = imgY + imgHeight + 130
      ctx.fillStyle = '#f39c12'
      ctx.font = 'bold 18px -apple-system, sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText('⬆️ 正位：', 60, yPos)

      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
      ctx.font = '14px -apple-system, sans-serif'
      wrapText(ctx, props.card.meaning_up || '暂无', 60, yPos + 30, width - 120)

      // 逆位含义
      const revYPos = yPos + 100
      ctx.fillStyle = '#f39c12'
      ctx.font = 'bold 18px -apple-system, sans-serif'
      ctx.fillText('⬇️ 逆位：', 60, revYPos)

      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
      ctx.font = '14px -apple-system, sans-serif'
      wrapText(ctx, props.card.meaning_rev || '暂无', 60, revYPos + 30, width - 120)

      // 底部水印
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
      ctx.font = '12px -apple-system, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('— 塔罗牌抽取工具 —', width / 2, height - 30)

      // 转换为图片并下载
      canvas.toBlob(async (blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob)
          const link = document.createElement('a')
          link.download = `tarot-${props.card.name_short}-${Date.now()}.png`
          link.href = url
          link.click()
          URL.revokeObjectURL(url)
          alert('✅ 分享图片已生成并下载！\n\n可以分享到社交平台了')
        }
      })
    }

    img.onerror = () => {
      // 图片加载失败，直接下载
      alert('❌ 图片加载失败，请检查网络连接')
    }
  } catch (error) {
    console.error('生成分享图片失败:', error)
    shareText()
  }
}

// 辅助函数：绘制圆角矩形
function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
  ctx.lineTo(x + width, y + height - radius)
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  ctx.lineTo(x + radius, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

// 辅助函数：文字换行
function wrapText(ctx, text, x, y, maxWidth) {
  const words = text.split('')
  let line = ''
  const lineHeight = 22

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n]
    const metrics = ctx.measureText(testLine)
    const testWidth = metrics.width

    if (testWidth > maxWidth && n > 0) {
      ctx.fillText(line, x, y)
      line = words[n]
      y += lineHeight
    } else {
      line = testLine
    }
  }

  // 只显示前3行，避免太长
  const lines = line.match(/.{1,50}/g) || [line]
  lines.slice(0, 3).forEach((l, i) => {
    ctx.fillText(l, x, y + i * lineHeight)
  })
}

function getCardType(type) {
  const typeMap = {
    'major': '大阿卡纳',
    'minor': '小阿卡纳',
    'wands': '权杖',
    'cups': '圣杯',
    'swords': '宝剑',
    'pentacles': '星币'
  }
  return typeMap[type] || type
}

function close() {
  emit('close')
}
</script>

<template>
  <div class="share-modal-overlay" @click="close">
    <div class="share-modal" @click.stop>
      <button class="close-btn" @click="close">×</button>

      <h2>📤 分享你的塔罗牌指引</h2>

      <div class="share-options">
        <button class="share-option" @click="generateShareImage">
          <span class="share-icon">🖼️</span>
          <div class="share-info">
            <div class="share-title">生成分享图片</div>
            <div class="share-desc">保存或分享精美图片</div>
          </div>
        </button>

        <button class="share-option" @click="shareText">
          <span class="share-icon">📋</span>
          <div class="share-info">
            <div class="share-title">复制文本</div>
            <div class="share-desc">复制牌意到剪贴板</div>
          </div>
        </button>
      </div>

      <div class="share-tips">
        <p>💡 提示：生成图片后可以分享到朋友圈、微博等社交平台</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.share-modal-overlay {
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
}

.share-modal {
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  border-radius: 16px;
  padding: 24px;
  max-width: 400px;
  width: 100%;
  position: relative;
  border: 1px solid rgba(243, 156, 18, 0.3);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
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

.share-modal h2 {
  font-size: 20px;
  margin: 0 0 24px 0;
  text-align: center;
  color: #f39c12;
}

.share-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.share-option {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.share-option:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(243, 156, 18, 0.3);
  transform: translateY(-2px);
}

.share-icon {
  font-size: 32px;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(243, 156, 18, 0.1);
  border-radius: 10px;
}

.share-info {
  flex: 1;
}

.share-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
}

.share-desc {
  font-size: 12px;
  opacity: 0.7;
}

.share-tips {
  background: rgba(52, 152, 219, 0.1);
  border: 1px solid rgba(52, 152, 219, 0.3);
  border-radius: 10px;
  padding: 12px;
  text-align: center;
}

.share-tips p {
  margin: 0;
  font-size: 12px;
  opacity: 0.8;
}

/* 移动端优化 */
@media (max-width: 480px) {
  .share-modal {
    padding: 20px;
  }

  .share-modal h2 {
    font-size: 18px;
  }

  .share-option {
    padding: 12px;
  }
}
</style>
