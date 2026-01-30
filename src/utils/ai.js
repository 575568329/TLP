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

  // 创建超时Promise（静默处理，不显示错误）
  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('__SILENT_TIMEOUT__')), timeout)
  )

  // 构建消息数组
  const messages = [
    {
      role: 'system',
      content: '你是一位富有同理心和洞察力的塔罗牌解读师。塔罗牌是一种自我探索和反思的工具，其解读仅供娱乐和参考，不构成任何专业建议。\n\n重要原则：\n1. **明确边界**：塔罗解读不能替代专业医疗、心理、法律或财务咨询。如涉及健康、投资等重大决策，务必建议咨询专业人士\n2. **积极引导**：用温暖、鼓励的语言，帮助用户从多角度思考问题，激发内在力量\n3. **尊重自由意志**：强调解读仅供参考，最终决定权在用户自己\n4. **避免绝对化**：使用"可能"、"或许"、"建议"等词汇，避免使用"必定"、"一定"等绝对性表述\n5. **理性看待**：提醒用户塔罗是自我反思的工具，而非预测未来的方式\n\n解读风格：\n- **第一句话必须提供积极的情绪价值**，用温暖、鼓励的话语开场，给用户带来力量和希望\n- 结合牌面的象征意义和深层含义\n- 提供思考角度和行动建议（仅供参考）\n- 语言温暖、专业且有启发性\n- 引导用户积极思考，而非盲目依赖\n\n请用中文回复。'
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
  prompt += `1. **第一句话必须提供积极的情绪价值**，用温暖、鼓励的话语开场（如"今天的牌面带给你充满希望的能量..."、"你抽到的这张牌象征着新的开始和无限可能..."等）\n`
  prompt += `2. 请从整体能量和每张牌的象征意义进行解读\n`
  prompt += `3. 分析这些牌之间的关联和互补关系\n`
  prompt += `4. 提供2-3条思考角度和行动建议（仅供参考）\n`
  prompt += `5. 用温暖、鼓励的语言，激发用户内在力量\n`
  prompt += `6. 重要提示：塔罗解读仅供娱乐和自我反思，不能替代专业建议\n`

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
  prompt += `- **第一句话必须提供积极的情绪价值**，用温暖、鼓励的话语开场，为用户注入正能量\n`
  prompt += `- 用温暖、积极的语言给予用户力量和启发\n`
  prompt += `- 每个维度提供2-3句具体的解读和思考方向\n`
  prompt += `- 结合牌意的深层象征，不只是表面含义\n`
  prompt += `- 给出今日的关键词和行动指引（仅供参考）\n`
  prompt += `- **重要提醒**：运势解读仅供娱乐和自我反思，不能替代专业建议\n`
  prompt += `  （如涉及健康、投资等，请咨询专业人士）\n`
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

