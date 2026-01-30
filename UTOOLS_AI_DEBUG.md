# 🔧 uTools AI 调试指南

## 问题：uTools 环境检测不到 AI

### 快速诊断命令

在浏览器控制台运行以下命令进行诊断：

```javascript
// ========== 1. 基础环境检查 ==========
console.log('=== 基础环境检查 ===')
console.log('window 存在:', typeof window !== 'undefined')
console.log('utools 存在:', typeof window.utools !== 'undefined')
console.log('utools.ai 存在:', !!window.utools?.ai)
console.log('chat 函数存在:', typeof window.utools?.ai?.chat === 'function')

// ========== 2. 完整环境信息 ==========
console.log('\n=== 完整环境信息 ===')
console.log('完整 utools 对象:', window.utools)
console.log('完整 AI 对象:', window.utools?.ai)

// ========== 3. 检测 AI 可用性 ==========
console.log('\n=== AI 可用性检测 ===')

// 方法 1：直接检测
const isAIAvailable_Direct = typeof window !== 'undefined' &&
                              window.utools &&
                              window.utools.ai &&
                              typeof window.utools.ai.chat === 'function'

console.log('直接检测结果:', isAIAvailable_Direct)

// 方法 2：安全检测
const isAIAvailable_Safe = () => {
  try {
    return !!(
      typeof window !== 'undefined' &&
      window.utools &&
      window.utools.ai &&
      typeof window.utools.ai.chat === 'function'
    )
  } catch (e) {
    console.error('检测出错:', e)
    return false
  }
}

console.log('安全检测结果:', isAIAvailable_Safe())

// ========== 4. 测试 AI 调用 ==========
console.log('\n=== 测试 AI 调用 ===')

if (window.utools?.ai?.chat) {
  console.log('✅ AI API 可用，准备测试...')

  window.utools.ai.chat({
    messages: [
      {
        role: 'user',
        content: '你好，请回复"测试成功"'
      }
    ],
    temperature: 0.7,
    max_tokens: 100
  }).then(response => {
    console.log('✅ AI 调用成功！')
    console.log('AI 响应:', response)
  }).catch(error => {
    console.error('❌ AI 调用失败:', error)
  })
} else {
  console.log('❌ AI API 不可用')
}

// ========== 5. 检查 uTools 插件列表 ==========
console.log('\n=== uTools 插件信息 ===')

// uTools 3.x+
if (window.utools?.dbPromises) {
  console.log('uTools 版本: 3.x+')
  console.log('可用功能:', Object.keys(window.utools).filter(k => k !== 'dbPromises'))
}

// 检查是否有 AI 相关配置
if (window.utools?.getFeature) {
  try {
    const features = window.utools.getFeature()
    console.log('uTools 功能特性:', features)
  } catch (e) {
    console.log('无法获取功能特性')
  }
}
```

---

## 常见问题和解决方案

### ❌ 问题 1：`window.utools` 不存在

**原因**：不在 uTools 环境中运行

**解决**：
- 确保在 uTools 插件中运行，而不是普通浏览器
- 检查 `manifest.json` 或 `plugin.json` 配置

### ❌ 问题 2：`window.utools.ai` 不存在

**原因**：uTools AI 插件未安装

**解决步骤**：

1. **打开 uTools**
   ```
   确保 uTools 版本 >= 3.0.0
   ```

2. **安装 AI 插件**
   - 进入 uTools 主界面
   - 点击"插件市场"或"应用中心"
   - 搜索关键词：`AI`、`ChatGPT`、`OpenAI`
   - 安装以下任一插件：
     - ✅ **uTools AI 官方插件**（推荐）
     - ✅ **ChatGPT 助手**
     - ✅ **OpenAI 集成**

3. **启用 AI 插件**
   - 安装完成后，确保插件已启用
   - 有些插件需要配置 API Key

4. **重启 uTools**
   ```
   完全退出 uTools
   重新打开
   ```

### ❌ 问题 3：`window.utools.ai.chat` 不是函数

**原因**：AI 插件版本不兼容或 API 变更

**解决**：
```javascript
// 检查 AI API 的实际结构
console.log('AI 对象的所有方法:', Object.keys(window.utools.ai || {}))
console.log('AI.chat 类型:', typeof window.utools.ai?.chat)
console.log('AI.sendMessage 类型:', typeof window.utools.ai?.sendMessage)

// 可能的替代方法
if (window.utools.ai?.sendMessage) {
  // 使用 sendMessage 而不是 chat
  window.utools.ai.sendMessage({ content: '你好' })
}
```

### ❌ 问题 4：检测时机过早

**原因**：uTools API 还未完全初始化

**解决**：添加延迟检测或监听就绪事件

```javascript
// 方法 1：延迟检测
setTimeout(() => {
  console.log('延迟检测:', isAIAvailable())
}, 2000)

// 方法 2：轮询检测
let attempts = 0
const maxAttempts = 10

const checkInterval = setInterval(() => {
  attempts++
  if (isAIAvailable()) {
    console.log('✅ AI 已就绪')
    clearInterval(checkInterval)
  } else if (attempts >= maxAttempts) {
    console.log('❌ AI 未就绪，已达到最大尝试次数')
    clearInterval(checkInterval)
  } else {
    console.log(`等待 AI 就绪... (${attempts}/${maxAttempts})`)
  }
}, 500)

// 方法 3：监听 uTools 就绪事件
if (window.utools) {
  window.utools.onPluginEnter((action) => {
    console.log('插件进入:', action)
    console.log('AI 可用性:', isAIAvailable())
  })
}
```

---

## 修改建议：增强检测逻辑

### 建议修改 `src/utils/ai.js`

```javascript
/**
 * 检查 uTools AI 是否可用（增强版）
 */
export function isAIAvailable() {
  // 测试环境下，Mock AI 总是可用
  if (isTestEnvironment()) {
    return true
  }

  // 基础检测
  const hasWindow = typeof window !== 'undefined'
  const hasUtools = hasWindow && typeof window.utools !== 'undefined'
  const hasAI = hasUtools && typeof window.utools.ai !== 'undefined'
  const hasChatFunction = hasAI && typeof window.utools.ai.chat === 'function'

  // 详细日志（便于调试）
  if (!hasChatFunction && hasUtools) {
    console.warn('🔍 uTools AI 检测详情:', {
      hasWindow,
      hasUtools,
      hasAI,
      hasChatFunction,
      aiObject: window.utools.ai,
      aiMethods: hasAI ? Object.keys(window.utools.ai) : []
    })
  }

  return hasChatFunction
}

/**
 * 等待 AI 就绪（用于延迟加载场景）
 */
export function waitForAIReady(timeout = 5000) {
  return new Promise((resolve) => {
    if (isAIAvailable()) {
      resolve(true)
      return
    }

    const startTime = Date.now()
    const interval = setInterval(() => {
      if (isAIAvailable()) {
        clearInterval(interval)
        resolve(true)
      } else if (Date.now() - startTime > timeout) {
        clearInterval(interval)
        console.warn('等待 AI 就绪超时')
        resolve(false)
      }
    }, 200)
  })
}
```

---

## 推荐的调试流程

### 第 1 步：环境检查

在 uTools 插件启动时运行：

```javascript
console.log('=== uTools AI 环境检查 ===')
console.table({
  'window': typeof window !== 'undefined',
  'utools': typeof window.utools !== 'undefined',
  'utools.ai': !!window.utools?.ai,
  'utools.ai.chat': typeof window.utools?.ai?.chat
})
```

### 第 2 步：安装 AI 插件

如果检测到 `utools.ai` 不存在：

1. 打开 uTools 插件市场
2. 搜索 "uTools AI" 或 "ChatGPT"
3. 安装并启用
4. 重启 uTools

### 第 3 步：验证安装

重新运行检测命令，确认：

```javascript
window.utools.ai.chat({
  messages: [{ role: 'user', content: '测试' }]
}).then(console.log).catch(console.error)
```

### 第 4 步：测试应用

1. 打开塔罗牌插件
2. 抽取卡牌
3. 点击 "AI 解读"
4. 观察控制台输出

---

## 预期的控制台输出

### ✅ 成功案例

```
=== uTools AI 环境检查 ===
┌─────────────────────────┬───────────┐
│ (index)                 │ Values    │
├─────────────────────────┼───────────┤
│ window                  │ true      │
│ utools                  │ true      │
│ utools.ai               │ true      │
│ utools.ai.chat          │ "function"│
└─────────────────────────┴───────────┘

🧪 AI 解读开始...
✅ AI 调用成功！
AI 响应: "根据您抽取的塔罗牌..."
```

### ❌ 失败案例 1：AI 插件未安装

```
=== uTools AI 环境检查 ===
┌─────────────────────────┬───────────┐
│ (index)                 │ Values    │
├─────────────────────────┼───────────┤
│ window                  │ true      │
│ utools                  │ true      │
│ utools.ai               │ false     │ ❌
│ utools.ai.chat          │ "undefined"│
└─────────────────────────┴───────────┘

⚠️  解决方案：安装 uTools AI 插件
```

### ❌ 失败案例 2：不在 uTools 环境

```
=== uTools AI 环境检查 ===
┌─────────────────────────┬───────────┐
│ (index)                 │ Values    │
├─────────────────────────┼───────────┤
│ window                  │ true      │
│ utools                  │ false     │ ❌
│ utools.ai               │ false     │
│ utools.ai.chat          │ "undefined"│
└─────────────────────────┴───────────┘

⚠️  解决方案：在 uTools 插件中运行，而非浏览器
```

---

## 联系支持

如果以上方法都无法解决问题：

1. **检查 uTools 版本**
   ```javascript
   console.log('uTools 版本:', window.utools?.getVersion?.())
   ```

2. **查看 uTools 官方文档**
   - https://u.tools/docs/ai/api

3. **在 uTools 社区提问**
   - 附上控制台输出
   - 说明 uTools 版本
   - 说明 AI 插件名称和版本

---

**最后更新**: 2025-01-30
