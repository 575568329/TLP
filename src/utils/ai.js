/**
 * AI 辅助解读服务
 * 使用 uTools AI API 提供个性化的塔罗牌解读
 */

/**
 * 检查 uTools AI 是否可用
 */
export function isAIAvailable() {
  return typeof window !== 'undefined' &&
         window.utools &&
         window.utools.ai &&
         typeof window.utools.ai === 'function'
}

/**
 * 获取所有可用的 AI 模型
 * @returns {Promise<Array>} AI模型列表
 */
export async function getAvailableAIModels() {
  if (!isAIAvailable()) {
    return []
  }

  try {
    const models = await window.utools.allAiModels()
    return models
  } catch (error) {
    console.error('获取AI模型列表失败:', error)
    return []
  }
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
 * @param {Function} options.onStream - 流式回调函数，可选
 * @param {string} options.model - AI模型ID，默认'deepseek-v3'
 * @param {boolean} options.isDailyCard - 是否是每日一卡模式
 * @returns {Promise<{content: string, abort: Function}>} AI解读结果和中止函数
 */
export async function generateAIReading(options) {
  const {
    cards = [],
    question = '',
    spreadName = '',
    questionType = '综合',
    depth = '详细',
    timeout = 30000,
    onStream = null,
    model = 'deepseek-v3',
    isDailyCard = false
  } = options

  // 检查AI是否可用
  if (!isAIAvailable()) {
    throw new Error('uTools AI 服务不可用，请确保已安装并启用 uTools AI 插件')
  }

  if (cards.length === 0) {
    throw new Error('没有可解读的卡牌')
  }

  // 构建提示词
  const prompt = isDailyCard
    ? buildDailyCardPrompt(cards, depth)
    : buildPrompt(cards, question, spreadName, questionType, depth)

  // 创建超时Promise
  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('AI响应超时')), timeout)
  )

  // 构建消息数组
  const messages = [
    {
      role: 'system',
      content: '你是一位经验丰富、富有洞察力的塔罗牌解读大师。你擅长结合塔罗牌的象征意义、元素属性、数字命理学等多维度，为人们提供深入而温暖的指引。你的解读应该：\n\n1. 充满同理心和智慧\n2. 结合牌面的直观含义和深层象征\n3. 提供实用的行动建议\n4. 语言温暖而富有诗意\n5. 尊重来访者的自由意志\n\n请用中文回复，语言风格要温暖、专业且富有启发性的。'
    },
    {
      role: 'user',
      content: prompt
    }
  ]

  // AI调用选项
  const aiOption = {
    model,
    messages
  }

  let fullContent = ''

  // 如果有流式回调，使用流式调用
  if (onStream && typeof onStream === 'function') {
    // 流式调用
    const aiPromise = window.utools.ai(aiOption, (chunk) => {
      // 处理流式返回的数据块
      if (chunk.content) {
        fullContent += chunk.content
        onStream({
          content: fullContent,
          reasoning: chunk.reasoning_content,
          isStreaming: true
        })
      } else if (chunk.reasoning_content) {
        // 推理模型的推理过程
        onStream({
          content: fullContent,
          reasoning: chunk.reasoning_content,
          isStreaming: true
        })
      }
    })

    // 等待流式调用完成
    await Promise.race([aiPromise, timeoutPromise])

    // 流式调用完成后，发送结束信号
    onStream({
      content: fullContent,
      isStreaming: false
    })

    return {
      content: fullContent,
      isPartial: false,
      abort: () => aiPromise.abort()
    }
  } else {
    // 非流式调用
    const aiPromise = window.utools.ai(aiOption)
    const message = await Promise.race([aiPromise, timeoutPromise])

    return {
      content: message.content || '',
      reasoning: message.reasoning_content,
      isPartial: false,
      abort: () => aiPromise.abort()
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
 * 构建每日一卡专用AI提示词
 * @param {Array} cards - 抽到的卡牌数组（只有一张）
 * @param {String} depth - 解读深度
 * @returns {String} 提示词
 */
function buildDailyCardPrompt(cards, depth) {
  const card = cards[0]
  let prompt = `请为今日塔罗牌提供全方位的运势解读，重点包含以下五个方面：\n\n`
  prompt += `【今日牌】${card.name}\n`
  prompt += `【正位含义】${card.meaning_up || '暂无说明'}\n`
  if (card.meaning_rev) {
    prompt += `【逆位含义】${card.meaning_rev}\n`
  }
  prompt += `\n请从以下五个维度进行解读：\n\n`
  prompt += `1. **💼 事业运势** - 工作、职业发展、目标达成\n`
  prompt += `2. **❤️ 感情运势** - 人际关系、情感状态、家庭和谐\n`
  prompt += `3. **🏥 健康运势** - 身心健康、精力状态、养生建议\n`
  prompt += `4. **💰 财富运势** - 财务状况、投资机会、消费建议\n`
  prompt += `5. **✨ 综合运势** - 整体能量、今日重点、行动建议\n\n`
  prompt += `【解读要求】\n`
  prompt += `- 用温暖、积极的语言给予用户力量和希望\n`
  prompt += `- 每个维度提供2-3句具体的解读和建议\n`
  prompt += `- 结合牌意的深层象征，不只是表面含义\n`
  prompt += `- 给出今日的关键词和行动指引\n`
  prompt += `- ${depth === '简洁' ? '简洁明了（每个维度2句话以内）' : depth === '详细' ? '详细深入（每个维度3-4句话）' : '全面深入（每个维度5句话以上，包含深层分析）'}\n`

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

