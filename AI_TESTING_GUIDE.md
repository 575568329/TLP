# 🧪 uTools AI 功能测试指南

本文档介绍如何在开发/测试环境下测试 uTools AI 功能。

## 📋 目录

1. [快速开始](#快速开始)
2. [测试模式](#测试模式)
3. [使用方法](#使用方法)
4. [测试工具函数](#测试工具函数)
5. [常见问题](#常见问题)

---

## 🚀 快速开始

### 方式 1：URL 参数启动（最简单）

在浏览器中访问：
```
http://localhost:5173/?mock-ai=true
```

### 方式 2：控制台命令

1. 打开浏览器开发者工具（F12）
2. 在控制台运行：
```javascript
import { enableMockAI } from './src/utils/ai.js'
enableMockAI()
```

### 方式 3：localStorage 设置

在控制台运行：
```javascript
localStorage.setItem('tarot_mock_ai', 'true')
// 然后刷新页面
location.reload()
```

---

## 🎭 测试模式

### Mock AI 模式特性

- ✅ **无需 uTools 环境**：在普通浏览器中即可测试
- ✅ **模拟响应延迟**：默认 2 秒，可自定义
- ✅ **返回真实格式**：模拟真实的 AI 解读结构
- ✅ **不影响代码**：零侵入，不修改生产代码

### 工作原理

```javascript
// 自动检测测试环境
if (isTestEnvironment()) {
  // 使用 Mock AI
  return await mockAIChat(options)
} else {
  // 使用真实的 uTools AI
  return await window.utools.ai.chat(options)
}
```

---

## 🛠️ 使用方法

### 1. 启用 Mock AI

```javascript
// 在浏览器控制台运行
localStorage.setItem('tarot_mock_ai', 'true')
```

### 2. 测试 AI 解读

在应用中：
1. 抽取任意塔罗牌
2. 点击 "AI 解读" 按钮
3. 填写问题（可选）
4. 点击 "开始解读"
5. 查看 Mock AI 返回的测试结果

### 3. 禁用 Mock AI

```javascript
// 在浏览器控制台运行
localStorage.removeItem('tarot_mock_ai')
```

---

## 🔧 测试工具函数

### `enableMockAI()`

启用 Mock AI 模式

```javascript
import { enableMockAI } from '@/utils/ai.js'
enableMockAI()
// 输出: ✅ Mock AI 模式已启用
```

### `disableMockAI()`

禁用 Mock AI 模式

```javascript
import { disableMockAI } from '@/utils/ai.js'
disableMockAI()
// 输出: ❌ Mock AI 模式已禁用
```

### `getMockAIStatus()`

查看当前 AI 状态

```javascript
import { getMockAIStatus } from '@/utils/ai.js'
const status = getMockAIStatus()
console.log(status)

// 输出示例:
// {
//   mockAI: true,
//   testEnvironment: true,
//   uToolsAIAvailable: true,
//   mode: 'Mock AI'
// }
```

### `setMockAIDelay(delay)`

设置 Mock 响应延迟（用于测试加载状态）

```javascript
import { setMockAIDelay } from '@/utils/ai.js'

// 设置为 5 秒延迟
setMockAIDelay(5000)
// 输出: ⏱️ Mock AI 延迟已设置为 5000ms
```

### `testAIReading()`

一键测试 AI 解读功能

```javascript
import { testAIReading } from '@/utils/ai.js'
testAIReading()

// 输出:
// 🧪 开始测试 AI 解读功能...
// 📊 当前状态: { ... }
// 🎴 测试卡牌: 魔术师、女皇、皇帝
// 📝 测试问题: 测试：近期事业发展如何？
// ⏳ 开始 AI 解读...
// ✅ 测试成功！
// ⏱️ 耗时: 2003ms
// 📄 解读结果: ...
```

---

## 💡 开发提示

### 自动识别测试环境

Mock AI 会自动在以下环境启用：

- ✅ `localhost` / `127.0.0.1`
- ✅ URL 包含 `?mock-ai=true`
- ✅ localStorage 设置了 `tarot_mock_ai=true`

### 控制台提示

在测试环境下，控制台会自动输出：

```
🔮 塔罗牌 AI 功能 - 测试模式
当前处于测试环境，Mock AI 已自动启用

📚 可用命令:
  - enableMockAI()       启用 Mock AI
  - disableMockAI()      禁用 Mock AI
  - getMockAIStatus()    查看 AI 状态
  - testAIReading()      测试 AI 解读
  - setMockAIDelay(ms)   设置 Mock 延迟

💡 URL 参数: ?mock-ai=true 也可以启用 Mock 模式
```

---

## ❓ 常见问题

### Q1: Mock AI 返回的内容和真实 AI 一样吗？

**A**: 不完全一样。Mock AI 返回的是预设模板，主要用于测试：
- ✅ UI 交互流程
- ✅ 加载状态显示
- ✅ 错误处理机制
- ✅ 响应格式解析

真实 AI 会根据卡牌和问题提供个性化解读。

### Q2: 如何测试超时场景？

**A**: 设置超长延迟：

```javascript
// 设置 60 秒延迟
setMockAIDelay(60000)

// 然后测试 AI 解读，观察超时处理
```

### Q3: 如何测试 AI 不可用场景？

**A**: 禁用 Mock AI + 不在 uTools 环境：

```javascript
// 1. 禁用 Mock AI
disableMockAI()

// 2. 确保不在 uTools 环境（普通浏览器）

// 3. 调用 AI 功能，会自动使用降级方案（模板解读）
```

### Q4: Mock AI 可以自定义响应内容吗？

**A**: 可以！修改 [src/utils/ai.js](src/utils/ai.js#L30-L80) 中的 `mockAIChat()` 函数：

```javascript
async function mockAIChat(options) {
  await new Promise(resolve => setTimeout(resolve, MOCK_AI_DELAY))

  // 自定义你的测试响应
  return `## 你的自定义测试内容\n\n...`
}
```

### Q5: 生产环境会使用 Mock AI 吗？

**A**: 不会。Mock AI 只在以下环境启用：
- 开发环境（localhost）
- 明确启用时（URL 参数或 localStorage）

在 uTools 生产环境，会自动使用真实的 uTools AI API。

---

## 📝 测试检查清单

在发布前，确保测试了以下场景：

### UI 交互测试
- [ ] 打开 AI 解读弹窗
- [ ] 输入问题（可选）
- [ ] 选择问题类型
- [ ] 选择解读深度
- [ ] 查看加载状态
- [ ] 显示解读结果
- [ ] 复制解读内容
- [ ] 重新解读

### 功能测试
- [ ] Mock AI 模式正常
- [ ] 降级方案（模板解读）正常
- [ ] 超时处理正常
- [ ] 错误处理正常
- [ ] 语言切换后 AI 仍可用

### 性能测试
- [ ] 响应时间 < 30 秒
- [ ] 加载动画流畅
- [ ] 内存占用正常

---

## 🔗 相关文件

- [src/utils/ai.js](src/utils/ai.js) - AI 服务核心代码
- [src/components/AIGuideModal.vue](src/components/AIGuideModal.vue) - AI 解读弹窗组件
- [plan.md](plan.md) - 项目规划文档

---

## 📞 技术支持

如有问题，请查看：
1. 浏览器控制台错误日志
2. `getMockAIStatus()` 查看当前状态
3. 本文档的常见问题部分

---

**最后更新**: 2025-01-30
**版本**: 2.0
**维护者**: Claude Code Assistant
