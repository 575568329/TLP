/**
 * AI 辅助解读服务
 * 使用 uTools AI API 提供个性化的塔罗牌解读
 */

// 测试模式开关
const MOCK_AI_ENABLED = false // 设置为 true 启用 Mock AI 模式
const MOCK_AI_DELAY = 2000 // Mock 响应延迟（毫秒）

/**
 * 检查是否在测试环境
 */
function isTestEnvironment() {
  // 检查是否是 localhost 或开发环境
  if (typeof window === 'undefined') return false

  const hostname = window.location?.hostname || ''
  const isLocal = hostname === 'localhost' ||
                  hostname === '127.0.0.1' ||
                  hostname === ''

  // 检查 URL 参数
  const urlParams = new URLSearchParams(window.location?.search || '')
  const forceMock = urlParams.has('mock-ai') || urlParams.get('mock-ai') === 'true'

  // 检查 localStorage
  try {
    const localMock = localStorage.getItem('tarot_mock_ai')
    if (localMock === 'true') return true
  } catch (e) {
    // ignore
  }

  return isLocal || forceMock || MOCK_AI_ENABLED
}

/**
 * Mock AI 响应（用于测试）
 */
async function mockAIChat(options) {
  // 模拟网络延迟
  await new Promise(resolve => setTimeout(resolve, MOCK_AI_DELAY))

  // 从用户消息中提取卡牌信息
  const userMessage = options.messages?.find(m => m.role === 'user')
  const content = userMessage?.content || ''

  // 根据内容返回不同的 Mock 响应
  if (content.includes('测试') || content.includes('test')) {
    return `## 🔮 测试模式 - AI 解读结果

这是一个模拟的 AI 解读响应，用于测试功能。

### ✨ 系统状态
- ✅ Mock AI 模式已启用
- ✅ API 调用正常
- ✅ 响应延迟: ${MOCK_AI_DELAY}ms

### 💡 提示
在浏览器中使用 \`?mock-ai=true\` 参数启动 Mock 模式。
在控制台运行 \`localStorage.setItem('tarot_mock_ai', 'true')\` 也可以启用。

---
*这是 Mock AI 生成的测试响应，实际使用时将替换为真实的 uTools AI 解读*`
  }

  // 默认返回详细解读
  return generateTemplateReadingFromContent(content)
}

/**
 * 从消息内容生成模板解读
 */
function generateTemplateReadingFromContent(content) {
  return `## 🔮 AI 智能解读（Mock 模式）

### 📋 分析要点

根据您抽取的塔罗牌，我为您提供了以下解读：

### ✨ 核心信息

**整体能量：** 这组牌面展现了积极向上的能量，暗示着当前的状况正在向好的方向发展。

**关键主题：** 变化、成长、机遇

### 💡 深层解读

从牌面的组合来看，您正处于一个重要的转折点。过去的经历为您积累了宝贵的经验，现在的选择将决定未来的走向。

建议您：
1. **保持开放心态** - 接纳新的可能性
2. **相信直觉** - 内心的声音会指引方向
3. **行动果断** - 把握当下的机会

### 🌟 行动建议

• 🎯 制定清晰的短期目标
• 💪 培养坚定的意志力
• 🤝 主动寻求他人的支持
• ⏰ 耐心等待合适的时机

---

*📝 这是 Mock AI 生成的示例解读。在实际使用中，uTools AI 会根据您的具体问题和抽到的卡牌提供更精准、个性化的解读。*

---
**测试模式提示：** 当前使用的是 Mock AI 响应，实际部署后将调用真实的 uTools AI 服务。`
}

/**
 * 检查 uTools AI 是否可用
 */
export function isAIAvailable() {
  // 测试环境下，Mock AI 总是可用
  if (isTestEnvironment()) {
    return true
  }

  return typeof window !== 'undefined' &&
         window.utools &&
         window.utools.ai &&
         typeof window.utools.ai.chat === 'function'
}

/**
 * 生成AI解读
 * @param {Object} options - 解读选项
 * @param {Array} options.cards - 抽到的卡牌数组
 * @param {String} options.question - 用户的问题（可选）
 * @param {String} options.spreadName - 牌阵名称（可选）
 * @param {String} options.questionType - 问题类型（事业/感情/健康/财富等）
 * @param {String} options.depth - 解读深度（简洁/详细/专家）
 * @param {number} options.timeout - 超时时间（毫秒，默认30000）
 * @returns {Promise<String>} AI解读结果
 */
export async function generateAIReading(options) {
  const {
    cards = [],
    question = '',
    spreadName = '',
    questionType = '综合',
    depth = '详细',
    timeout = 30000
  } = options

  // 检查AI是否可用
  if (!isAIAvailable()) {
    console.warn('uTools AI 服务不可用，使用降级方案')
    return generateTemplateReading(options)
  }

  if (cards.length === 0) {
    throw new Error('没有可解读的卡牌')
  }

  // 构建提示词
  const prompt = buildPrompt(cards, question, spreadName, questionType, depth)

  try {
    // 测试环境：使用 Mock AI
    if (isTestEnvironment()) {
      console.log('🧪 使用 Mock AI 模式（测试环境）')
      return await mockAIChat({
        messages: [
          {
            role: 'system',
            content: '你是一位经验丰富、富有洞察力的塔罗牌解读大师。你擅长结合塔罗牌的象征意义、元素属性、数字命理学等多维度，为人们提供深入而温暖的指引。你的解读应该：\n\n1. 充满同理心和智慧\n2. 结合牌面的直观含义和深层象征\n3. 提供实用的行动建议\n4. 语言温暖而富有诗意\n5. 尊重来访者的自由意志\n\n请用中文回复，语言风格要温暖、专业且富有启发性的。'
          },
          {
            role: 'user',
            content: prompt
          }
        ]
      })
    }

    // 生产环境：调用真实的 uTools AI
    // 创建超时Promise
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('AI响应超时')), timeout)
    )

    // 调用 uTools AI API，设置超时
    const response = await Promise.race([
      window.utools.ai.chat({
        messages: [
          {
            role: 'system',
            content: '你是一位经验丰富、富有洞察力的塔罗牌解读大师。你擅长结合塔罗牌的象征意义、元素属性、数字命理学等多维度，为人们提供深入而温暖的指引。你的解读应该：\n\n1. 充满同理心和智慧\n2. 结合牌面的直观含义和深层象征\n3. 提供实用的行动建议\n4. 语言温暖而富有诗意\n5. 尊重来访者的自由意志\n\n请用中文回复，语言风格要温暖、专业且富有启发性的。'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      }),
      timeoutPromise
    ])

    return response
  } catch (error) {
    console.error('AI解读失败:', error)

    // 根据错误类型提供不同的降级方案
    if (error.message.includes('超时')) {
      console.warn('AI响应超时，使用模板解读')
      return generateTemplateReading(options)
    } else if (error.message.includes('不可用') || error.message.includes('not available')) {
      console.warn('AI服务不可用，使用模板解读')
      return generateTemplateReading(options)
    } else {
      // 其他错误也尝试使用降级方案
      console.warn('AI解读遇到错误，切换到模板解读:', error.message)
      return generateTemplateReading(options)
    }
  }
}

/**
 * 构建AI提示词
 */
function buildPrompt(cards, question, spreadName, questionType, depth) {
  let prompt = `请为以下塔罗牌抽取结果提供${depth}的解读：\n\n`

  // 添加问题信息
  if (question) {
    prompt += `【问题】${question}\n`
    prompt += `【问题类型】${questionType}\n`
  }

  // 添加牌阵信息
  if (spreadName) {
    prompt += `【牌阵】${spreadName}\n`
  }

  // 添加卡牌信息
  prompt += `\n【抽到的牌】\n`
  cards.forEach((card, index) => {
    const isReversed = card.isReversed ? '（逆位）' : '（正位）'
    prompt += `${index + 1}. ${card.name}${isReversed}\n`

    if (card.meaning_up) {
      prompt += `   正位含义：${card.meaning_up}\n`
    }
    if (card.meaning_rev) {
      prompt += `   逆位含义：${card.meaning_rev}\n`
    }
  })

  // 添加解读要求
  prompt += `\n【解读要求】\n`
  prompt += `1. 请从整体能量和每张牌的象征意义进行解读\n`
  prompt += `2. 分析这些牌之间的关联和互补关系\n`
  prompt += `3. 提供2-3条实用的行动建议\n`
  prompt += `4. 用温暖、鼓励的语言，给予来访者力量和希望\n`

  if (depth === '简洁') {
    prompt += `5. 请用简洁的语言，重点突出核心信息（300字以内）\n`
  } else if (depth === '详细') {
    prompt += `5. 请提供详细的解读（500-800字）\n`
  } else if (depth === '专家') {
    prompt += `5. 请提供专家级深度解读，包含：\n`
    prompt += `   - 深层心理学分析\n`
    prompt += `   - 元素和数字命理学解读\n`
    prompt += `   - 牌阵的时空结构分析\n`
    prompt += `   - 多维度的行动建议（1000字以上）\n`
  }

  return prompt
}

/**
 * 获取问题类型列表
 */
export function getQuestionTypes() {
  return [
    { value: '综合', label: '综合运势', icon: '✨' },
    { value: '事业', label: '事业发展', icon: '💼' },
    { value: '感情', label: '感情婚姻', icon: '❤️' },
    { value: '健康', label: '身心健康', icon: '🏥' },
    { value: '财富', label: '财富运势', icon: '💰' },
    { value: '学业', label: '学业考试', icon: '📚' },
    { value: '人际', label: '人际关系', icon: '👥' },
    { value: '其他', label: '其他问题', icon: '🔮' }
  ]
}

/**
 * 获取解读深度列表
 */
export function getDepthLevels() {
  return [
    { value: '简洁', label: '简洁解读', desc: '快速抓住重点', time: '约30秒' },
    { value: '详细', label: '详细解读', desc: '深入分析牌意', time: '约1分钟' },
    { value: '专家', label: '专家解读', desc: '多维度深度分析', time: '约2分钟' }
  ]
}

/**
 * 格式化AI响应文本
 */
export function formatAIResponse(text) {
  if (!text) return ''

  // 移除多余的空行
  let formatted = text.replace(/\n{3,}/g, '\n\n')

  // 加粗关键点
  formatted = formatted.replace(/【([^】]+)】/g, '\n\n**$1**\n')

  // 优化列表显示
  formatted = formatted.replace(/^\d+\.\s/gm, '\n$&')

  return formatted.trim()
}

/**
 * 生成模板解读（降级方案）
 * 当AI不可用或超时时使用预设模板生成解读
 * @param {Object} options - 解读选项
 * @returns {String} 模板解读结果
 */
function generateTemplateReading(options) {
  const {
    cards = [],
    question = '',
    spreadName = '',
    questionType = '综合',
    depth = '详细'
  } = options

  if (cards.length === 0) {
    return '❌ 没有可解读的卡牌信息'
  }

  let reading = ''

  // 开场白
  reading += '## 🔮 塔罗牌解读结果\n\n'

  // 添加问题信息
  if (question) {
    reading += `**📝 你的问题：** ${question}\n\n`
    reading += `**🎯 问题类型：** ${questionType}\n\n`
  }

  // 添加牌阵信息
  if (spreadName) {
    reading += `**🃏 牌阵：** ${spreadName}\n\n`
  }

  // 卡牌解读
  reading += '### ✨ 抽到的牌\n\n'

  cards.forEach((card, index) => {
    const position = spreadName && getSpreadPosition(spreadName, index)
    reading += `#### ${index + 1}. ${card.name}${position ? ` - ${position}` : ''}\n\n`

    // 简洁模式：只显示核心含义
    if (depth === '简洁') {
      reading += `**核心含义：** ${card.meaning_up || '暂无说明'}\n\n`
    }
    // 详细模式：显示正逆位含义
    else if (depth === '详细') {
      reading += `**正位含义：** ${card.meaning_up || '暂无说明'}\n\n`
      if (card.meaning_rev) {
        reading += `**逆位含义：** ${card.meaning_rev}\n\n`
      }
    }
    // 专家模式：显示完整解读
    else if (depth === '专家') {
      reading += `**正位含义：** ${card.meaning_up || '暂无说明'}\n\n`
      if (card.meaning_rev) {
        reading += `**逆位含义：** ${card.meaning_rev}\n\n`
      }
      if (card.desc) {
        reading += `**详细说明：** ${card.desc.substring(0, 200)}...\n\n`
      }
    }
  })

  // 综合解读
  reading += '### 💡 综合指引\n\n'

  if (cards.length === 1) {
    reading += generateSingleCardGuidance(cards[0], questionType)
  } else if (cards.length === 3) {
    reading += generateTripleCardGuidance(cards, questionType)
  } else {
    reading += generateMultiCardGuidance(cards, questionType)
  }

  // 行动建议
  reading += '\n### 🌟 行动建议\n\n'
  reading += generateActionSuggestions(cards, questionType)

  // 温馨提示
  reading += '\n---\n\n'
  reading += '💫 *解读仅供参考，请相信自己的直觉和判断。塔罗牌是心灵的镜子，最终的答案在你心中。*\n'

  return reading
}

/**
 * 获取牌阵位置名称
 */
function getSpreadPosition(spreadName, index) {
  const positions = {
    '三张牌阵': ['过去', '现在', '未来'],
    '凯尔特十字': ['现状', '挑战', '目标', '基础', '过去', '未来', '自己', '环境', '希望', '结果'],
    '十字交叉': ['现状', '阻碍', '目标', '基础']
  }

  if (positions[spreadName] && positions[spreadName][index]) {
    return positions[spreadName][index]
  }
  return ''
}

/**
 * 生成单张牌的指引
 */
function generateSingleCardGuidance(card, questionType) {
  const guidance = {
    '综合': `这张牌揭示了你当前的生活状态。${card.name}的出现，暗示着${card.meaning_up?.substring(0, 50)}或更多的可能性。`,
    '事业': `在事业发展上，${card.name}提醒你关注${card.meaning_up?.substring(0, 30)}。保持专注和耐心，机会自然会显现。`,
    '感情': `感情方面，${card.name}表明${card.meaning_up?.substring(0, 40)}。用心感受，真诚沟通。`,
    '健康': `健康层面，${card.name}建议你${card.meaning_up?.substring(0, 30)}。平衡身心，规律作息。`,
    '财富': `财富运势上，${card.name}显示${card.meaning_up?.substring(0, 30)}。理性投资，稳扎稳打。`
  }

  return guidance[questionType] || guidance['综合']
}

/**
 * 生成三张牌的指引
 */
function generateTripleCardGuidance(cards, questionType) {
  const [past, present, future] = cards

  return `**过去的影响：** ${past.name} 代表着你经历过的${past.meaning_up?.substring(0, 30)}，这些经历塑造了现在的你。\n\n` +
         `**现在的状态：** ${present.name} 显示当前${present.meaning_up?.substring(0, 30)}，是你人生的转折点。\n\n` +
         `**未来的趋势：** ${future.name} 暗示未来可能${future.meaning_up?.substring(0, 30)}，保持积极心态。`
}

/**
 * 生成多张牌的指引
 */
function generateMultiCardGuidance(cards, questionType) {
  const mainThemes = cards.slice(0, 3).map(card => card.name).join('、')
  return `这${cards.length}张牌展现了丰富的信息。主要主题围绕${mainThemes}展开，` +
         `揭示了当前的状况和可能的发展方向。请仔细阅读每张牌的含义，结合你的实际情况进行解读。`
}

/**
 * 生成行动建议
 */
function generateActionSuggestions(cards, questionType) {
  const suggestions = [
    '🎯 保持开放的心态，接纳新的可能性',
    '💪 相信自己的能力，勇敢面对挑战',
    '🌱 在行动前仔细思考，制定清晰的计划',
    '🤝 主动寻求他人的支持和建议',
    '⏰ 把握时机，但不要急于求成'
  ]

  // 根据卡牌类型给出特定建议
  const hasMajorArcana = cards.some(c => c.type === '大阿尔卡那')
  if (hasMajorArcana) {
    suggestions.unshift('🔮 注意生活中的深层变化和内在成长')
  }

  const suggestionsToShow = suggestions.slice(0, depth === '简洁' ? 2 : depth === '详细' ? 3 : 5)

  return suggestionsToShow.map((s, i) => `${i + 1}. ${s}`).join('\n')
}

/**
 * ========== 测试工具函数 ==========
 * 这些函数用于开发和测试环境
 */

/**
 * 启用 Mock AI 模式
 * 使用方法: 在浏览器控制台运行 enableMockAI()
 */
export function enableMockAI() {
  try {
    localStorage.setItem('tarot_mock_ai', 'true')
    console.log('✅ Mock AI 模式已启用')
    console.log('📝 测试提示:')
    console.log('  - AI 解读将使用模拟响应')
    console.log('  - 响应延迟: ' + MOCK_AI_DELAY + 'ms')
    console.log('  - 运行 disableMockAI() 可关闭此模式')
  } catch (e) {
    console.error('启用 Mock AI 失败:', e)
  }
}

/**
 * 禁用 Mock AI 模式
 */
export function disableMockAI() {
  try {
    localStorage.removeItem('tarot_mock_ai')
    console.log('❌ Mock AI 模式已禁用')
    console.log('💡 提示: 如果在浏览器环境，将使用降级方案（模板解读）')
  } catch (e) {
    console.error('禁用 Mock AI 失败:', e)
  }
}

/**
 * 检查 Mock AI 状态
 */
export function getMockAIStatus() {
  try {
    const isEnabled = localStorage.getItem('tarot_mock_ai') === 'true'
    const isTestEnv = isTestEnvironment()

    return {
      mockAI: isEnabled,
      testEnvironment: isTestEnv,
      uToolsAIAvailable: isAIAvailable(),
      mode: isEnabled ? 'Mock AI' : (isAIAvailable() ? 'uTools AI' : '降级方案')
    }
  } catch (e) {
    return { error: e.message }
  }
}

/**
 * 设置 Mock 响应延迟（用于测试不同场景）
 * @param {number} delay - 延迟毫秒数
 */
export function setMockAIDelay(delay) {
  try {
    localStorage.setItem('tarot_mock_ai_delay', String(delay))
    console.log(`⏱️ Mock AI 延迟已设置为 ${delay}ms`)
    console.log('💡 提示: 需要刷新页面才能生效')
  } catch (e) {
    console.error('设置延迟失败:', e)
  }
}

/**
 * 测试 AI 解读功能
 * 使用方法: testAIReading()
 */
export async function testAIReading() {
  console.log('🧪 开始测试 AI 解读功能...\n')

  const status = getMockAIStatus()
  console.log('📊 当前状态:', status)
  console.log('')

  // 创建测试卡牌数据
  const testCards = [
    {
      name: '魔术师',
      name_short: 'ar01',
      type: '大阿尔卡那',
      meaning_up: '技能、外交手腕、机敏、巧妙；疾病、痛苦、损失',
      meaning_rev: '医师、魔法师、精神疾病、耻辱、不安',
      desc: '一位身着魔术师长袍的年轻男子，面容如同神圣的阿波罗...'
    },
    {
      name: '女皇',
      name_short: 'ar03',
      type: '大阿尔卡那',
      meaning_up: '多产、行动、主动性、长寿；未知、隐秘',
      meaning_rev: '光明、真理、解开复杂事务、公开欢庆',
      desc: '一位仪态庄重的女性端坐其上，身着华贵衣袍，尽显王室风范...'
    },
    {
      name: '皇帝',
      name_short: 'ar04',
      type: '大阿尔卡那',
      meaning_up: '稳定、权力、保护、实现；重要人物',
      meaning_rev: '仁慈、同情、信誉；也指令敌人混乱、阻碍',
      desc: '他手持安卡十字架形状的权杖，作为加冕的君主，他神态威严...'
    }
  ]

  const testOptions = {
    cards: testCards,
    question: '测试：近期事业发展如何？',
    spreadName: '三张牌阵',
    questionType: '事业',
    depth: '详细'
  }

  try {
    console.log('🎴 测试卡牌:', testCards.map(c => c.name).join('、'))
    console.log('📝 测试问题:', testOptions.question)
    console.log('⏳ 开始 AI 解读...\n')

    const startTime = Date.now()
    const result = await generateAIReading(testOptions)
    const duration = Date.now() - startTime

    console.log('✅ 测试成功！')
    console.log(`⏱️ 耗时: ${duration}ms`)
    console.log('📄 解读结果:')
    console.log('---' + '\n')
    console.log(result)
    console.log('\n' + '---')

  } catch (error) {
    console.error('❌ 测试失败:', error)
  }
}

// 在开发环境下自动输出测试提示
if (typeof window !== 'undefined' && isTestEnvironment()) {
  console.log('%c🔮 塔罗牌 AI 功能 - 测试模式', 'color: #f39c12; font-size: 16px; font-weight: bold')
  console.log('%c当前处于测试环境，Mock AI 已自动启用', 'color: #3498db')
  console.log('\n📚 可用命令:')
  console.log('  - enableMockAI()       启用 Mock AI')
  console.log('  - disableMockAI()      禁用 Mock AI')
  console.log('  - getMockAIStatus()    查看 AI 状态')
  console.log('  - testAIReading()      测试 AI 解读')
  console.log('  - setMockAIDelay(ms)   设置 Mock 延迟')
  console.log('\n💡 URL 参数: ?mock-ai=true 也可以启用 Mock 模式\n')
}
