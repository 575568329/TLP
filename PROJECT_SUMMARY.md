# 塔罗牌抽取 uTools 插件 - 项目总结

## 项目概述

这是一个功能完整的塔罗牌抽取 uTools 插件应用，采用现代前端技术栈（Vue 3 + Vite）开发。项目融合了传统塔罗牌文化与现代 AI 技术，为用户提供智能化的塔罗牌占卜体验。

### 核心特色
- **78张完整塔罗牌数据** - 包含大阿尔卡那（22张）和小阿尔卡那（56张）
- **7种经典牌阵** - 从单牌到凯尔特十字，满足不同场景需求
- **AI 智能解读** - 集成 uTools AI API，提供个性化深度解读
- **多语言支持** - 中文/英文双语界面
- **精美动画效果** - 流畅的洗牌、翻牌、揭示动画
- **本地数据持久化** - 历史记录、设置自动保存

---

## 技术架构

### 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Vue 3 | ^3.5.13 | 前端框架（Composition API） |
| Vite | ^6.0.11 | 构建工具和开发服务器 |
| DOMPurify | ^3.3.1 | HTML 净化，防止 XSS 攻击 |
| Marked | ^17.0.1 | Markdown 解析 |
| Highlight.js | ^11.11.1 | 代码高亮 |
| uTools API | ^7.5.1 | uTools 平台集成 |

### 项目结构

```
塔罗牌抽取/
├── public/
│   ├── img/                          # 图片资源
│   │   ├── card/                     # 78张塔罗牌图片 (00-78.jpg)
│   │   ├── logo.png                  # 插件Logo
│   │   └── zs.png                    # 打赏二维码
│   ├── plugin.json                   # uTools插件配置
│   └── preload/
│       └── services.js              # 预加载服务脚本
│
├── src/
│   ├── api/
│   │   └── tarot.js                 # 外部API接口（已弃用，改用本地数据）
│   │
│   ├── components/                   # 19个Vue组件
│   │   ├── TarotDraw.vue            # 核心抽卡组件
│   │   ├── CardLibrary.vue          # 牌库浏览（78张牌展示）
│   │   ├── TarotRules.vue           # 塔罗规则说明
│   │   ├── DrawHistory.vue          # 历史记录管理
│   │   ├── DailyCard.vue            # 每日一卡功能
│   │   ├── Settings.vue             # 设置（主题/语言/AI配置）
│   │   ├── BottomNav.vue            # 底部导航栏
│   │   ├── SpreadSelector.vue       # 牌阵选择器
│   │   ├── DeckDisplay.vue          # 牌组展示动画
│   │   ├── CardRevealing.vue        # 卡牌揭示动画
│   │   ├── DrawResult.vue           # 抽卡结果展示
│   │   ├── AIGuideModal.vue         # AI解读弹窗
│   │   ├── CardDetailModal.vue      # 卡牌详情弹窗
│   │   ├── MeditationGuide.vue      # 冥想引导
│   │   ├── ShareModal.vue           # 分享功能
│   │   ├── ActionBar.vue            # 操作栏
│   │   └── Toast.vue                # 全局提示组件
│   │
│   ├── utils/                        # 14个工具模块
│   │   ├── ai.js                    # AI服务（uTools AI集成）
│   │   ├── aiState.js               # AI状态管理
│   │   ├── aiSettings.js            # AI设置
│   │   ├── cardHelpers.js           # 卡牌辅助函数
│   │   ├── cardImageFileMap.js      # 卡牌图片映射
│   │   ├── data_cn.js               # 中文塔罗牌数据（78张）
│   │   ├── data_en.js               # 英文塔罗牌数据（78张）
│   │   ├── language.js              # 语言切换工具
│   │   ├── markdown.js              # Markdown处理
│   │   ├── spreads.js               # 7种牌阵配置
│   │   ├── statistics.js            # 统计分析
│   │   ├── storage.js               # 本地存储封装
│   │   ├── theme.js                 # 主题管理
│   │   └── useToast.js              # Toast提示工具
│   │
│   ├── styles/
│   │   └── design-system.css        # 设计系统样式
│   ├── App.vue                      # 主应用组件
│   ├── main.js                      # 应用入口
│   └── main.css                     # 全局样式
│
├── index.html                       # HTML入口
├── vite.config.js                   # Vite配置
├── jsconfig.json                    # JS项目配置
├── package.json                     # 项目依赖配置
└── README.md                        # 项目说明
```

---

## 功能模块详解

### 1. 抽卡系统 (TarotDraw.vue)

**核心功能**
- Fisher-Yates 洗牌算法确保真随机性
- 三选一直觉抽卡模式
- 正位/逆位机制（50%概率）
- 避免短时间内重复抽到同一张牌

**动画效果**
- 洗牌动画（卡牌背面翻转）
- 选牌高亮效果
- 翻牌3D动画（CSS transform）
- 结果揭示动画

**文件位置**: [src/components/TarotDraw.vue](src/components/TarotDraw.vue)

### 2. 牌阵系统 (spreads.js)

支持7种经典牌阵：

| 牌阵 | 卡牌数 | 适用场景 |
|------|--------|----------|
| 单张占卜 | 1 | 日常快速指引 |
| 三张牌阵 | 3 | 过去-现在-未来时间线 |
| 凯尔特十字 | 10 | 全面深入解读 |
| 十字交叉 | 4 | 四维简洁解读 |
| 每日一牌 | 1 | 日常运势（仅限每日一抽入口） |
| 爱情牌阵 | 3 | 感情关系分析 |
| 事业牌阵 | 4 | 职业发展指导 |

**特殊说明：每日一抽**
- 每日一牌牌阵已从常规牌阵选择器中移除
- 仅通过右侧导航栏"📅 每日"按钮访问
- 每天限制只能抽取一次（基于日期检测）
- 抽取完成后可手动点击AI解读按钮进行五维运势分析（事业/感情/健康/财富/综合）
- 抽卡流程需用户主动点击开始，不会自动触发

**文件位置**: [src/utils/spreads.js](src/utils/spreads.js)

### 3. AI 智能解读 (ai.js)

**技术实现**
- 集成 uTools AI API
- 支持流式输出（实时显示生成内容）
- 支持推理模型（DeepSeek R1等）
- 超时保护机制（默认30秒）

**解读配置**
- **深度级别**: 简洁/详细/专家
- **问题类型**: 事业/感情/健康/财富/学业/人际/综合
- **AI模型**: 支持多种模型（默认deepseek-v3）
- **每日一卡模式**: 专属五维运势解读（事业/感情/健康/财富/综合）

**安全措施**
- 明确边界提示（不能替代专业建议）
- 积极引导语言
- 避免绝对化表述
- 尊重自由意志

**文件位置**: [src/utils/ai.js](src/utils/ai.js)

### 4. 数据管理

#### 卡牌数据结构
```javascript
{
  id: 0,                    // 卡牌ID (0-77)
  name: "愚者",             // 中文名称
  name_en: "The Fool",      // 英文名称
  type: "major",            // 类型: major/minor
  suit: null,               // 花色: wands/cups/swords/pentacles
  meaning_up: "新的开始...", // 正位含义
  meaning_rev: "冒险...",   // 逆位含义
  description: "..."        // 详细描述
}
```

#### 本地存储 (storage.js)
- **tarot_history**: 抽卡历史记录
- **tarot_settings**: 用户设置（主题、语言、AI配置）
- **tarot_favorites**: 收藏列表
- **tarot_drawn_cards_collection**: 已抽取卡牌集合（独立存储）
- **tarot_daily_card**: 每日一卡记录
- **tarot_spread_selection**: 牌阵选择记录
- **tarot_daily_ai_reading**: 每日AI解读缓存

**文件位置**: [src/utils/storage.js](src/utils/storage.js)

### 5. 牌库浏览 (CardLibrary.vue)

**功能特性**
- 78张塔罗牌完整展示
- 分类浏览：
  - 大阿尔卡那（22张）
  - 小阿尔卡那-权杖（14张）
  - 小阿尔卡那-圣杯（14张）
  - 小阿尔卡那-宝剑（14张）
  - 小阿尔卡那-星币（14张）
- 实时搜索功能
- 点击查看详情（正位/逆位含义）
- 收藏功能（快速筛选）
- 已抽取状态追踪（显示抽取进度：X/78）

**UI设计**
- 图片尺寸：134px × 225px（固定比例）
- 卡片宽度：154px（包含padding）
- 网格布局：自适应列数，居中对齐
- 未抽取卡牌显示背面图案（月亮符号）
- 已抽取卡牌显示正面图片

**抽取状态机制**
- **独立存储**：使用 `tarot_drawn_cards_collection` 单独存储已抽取状态
- **初始化逻辑**：首次使用时从历史记录导入，之后完全独立
- **增量更新**：每次抽卡后自动标记，不清空历史不影响状态
- **清空分离**：清空历史记录不会重置牌库的抽取状态

**文件位置**: [src/components/CardLibrary.vue](src/components/CardLibrary.vue)

**相关样式优化**
- 卡牌背面月亮符号居中修复（全局 `line-height: 1`）
- 牌库使用公共样式，保持一致性

### 6. 历史记录 (DrawHistory.vue)

**功能特性**
- 自动保存每次抽卡记录
- 显示抽卡时间、牌阵、卡牌
- 支持重新查看和AI解读
- 支持删除单条记录
- 支持清空所有记录
- 数据持久化到 localStorage

**文件位置**: [src/components/DrawHistory.vue](src/components/DrawHistory.vue)

### 7. 设置系统 (Settings.vue)

**配置项**
- **主题切换**: 深色/浅色/神秘紫/星空蓝/森林绿/玫瑰金
- **语言切换**: 中文/English
- **AI设置**: 模型选择、深度级别
- **其他**: 清空缓存、重置设置

**AI设置架构 (默认+临时覆盖模式)**

为解决设置页面和AI解读弹窗中设置重复的问题，采用分层设计：

1. **设置页面 (Settings.vue)** - 全局默认配置
   - 管理默认AI模型、解读深度
   - 这些设置影响所有解读操作的默认行为

2. **AI解读弹窗 (AIGuideModal.vue)** - 双模式设计
   - **快速模式**: 显示当前默认设置，提供一键开始解读
     - 适用场景：80%的解读需求，直接使用默认配置
   - **高级模式**: 允许临时调整设置，不影响全局默认值
     - 适用场景：20%的特殊需求，需要单次定制化解读
   - 显示视觉提示标明当前默认值

**数据流向**
```
用户在设置页修改 → aiSettings.js (持久化) → AIGuideModal读取默认值
                    ↓
              全局默认配置更新
```

**核心文件**
- [src/components/Settings.vue](src/components/Settings.vue) - 设置页面
- [src/components/AIGuideModal.vue](src/components/AIGuideModal.vue) - AI解读弹窗
- [src/utils/aiSettings.js](src/utils/aiSettings.js) - AI设置管理模块

**优势**
- 消除配置重复，单一数据源
- 快速模式提升大部分用户的使用效率
- 高级模式保留灵活性，不污染默认配置
- 清晰的职责分离（设置=长期偏好，弹窗=即时操作）

---

## 设计系统

### 视觉风格
- **渐变背景**: 多种动态渐变效果
- **卡牌设计**: 精美的3D翻转效果
- **动画系统**: 流畅的过渡动画
- **响应式布局**: 适配各种屏幕尺寸

### 主题配置
```javascript
const themes = {
  dark: { name: '深色主题', gradient: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' },
  light: { name: '浅色主题', gradient: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' },
  mystic: { name: '神秘紫', gradient: 'linear-gradient(135deg, #2c3e50 0%, #4ca1af 100%)' },
  // ... 更多主题
}
```

**文件位置**: [src/styles/design-system.css](src/styles/design-system.css)

---

## uTools 集成

### plugin.json 配置

**功能入口**
```json
{
  "code": "tarot",
  "cmds": ["塔罗", "占卜", "抽卡", "运势", "命理"]
}
```

**可用功能**
| 功能代码 | 命令关键词 | 说明 |
|----------|-----------|------|
| tarot | 塔罗、占卜、抽卡 | 主抽卡界面 |
| library | 牌库、card | 牌库浏览 |
| rules | 规则 | 使用规则说明 |
| history | 历史、记录 | 历史记录 |

**文件位置**: [public/plugin.json](public/plugin.json)

### 生命周期钩子
- `onPluginEnter` - 插件启动时触发
- `onPluginOut` - 插件关闭时触发
- 路由持久化（刷新恢复）

---

## 关键算法

### Fisher-Yates 洗牌算法

```javascript
function shuffle(array) {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
```

**特点**
- 时间复杂度: O(n)
- 空间复杂度: O(n)
- 真随机性保证

---

## 安全性考虑

### XSS 防护
- 使用 DOMPurify 净化用户输入
- 安全的 HTML 渲染
- 转义特殊字符

### 数据隐私
- 所有数据存储在本地
- 不上传任何个人信息
- AI 请求不包含敏感信息

### AI 安全
- 明确提示边界（不能替代专业建议）
- 避免绝对化预测
- 积极引导用户理性看待

---

## 性能优化

### 图片优化
- 卡牌图片按需加载
- 图片懒加载策略
- 响应式图片尺寸

### 渲染优化
- Vue 3 Composition API
- 按需组件加载
- 事件防抖/节流

### 存储优化
- 历史记录限制（最多100条）
- 定期清理过期数据
- localStorage 压缩

---

## 使用文档 
- https://www.u-tools.cn/docs/developer/utools-api/ai.html - AI
- https://www.u-tools.cn/docs/developer/utools-api/events.html
- https://www.u-tools.cn/docs/developer/utools-api/payment.html
- https://www.u-tools.cn/docs/developer/utools-api/db.html - 数据
- https://www.u-tools.cn/docs/developer/utools-api/input.html

### 支持语言
- 中文（简体）
- English

### 语言文件
- [src/utils/data_cn.js](src/utils/data_cn.js) - 中文数据
- [src/utils/data_en.js](src/utils/data_en.js) - 英文数据
- [src/utils/language.js](src/utils/language.js) - 语言切换工具

---

## 开发指南

### 环境要求
- Node.js 18+
- npm 或 yarn
- uTools 桌面应用

### 开发命令

```bash
# 安装依赖
npm install

# 开发模式
npm run dev
# 访问 http://localhost:5173

# 构建生产版本
npm run build
# 输出到 dist/ 目录
```

### uTools 本地开发
1. 打开 uTools
2. 设置 → 插件开发 → 本地开发
3. 添加项目根目录
4. 插件自动加载

---

## 依赖说明

### 生产依赖
```json
{
  "vue": "^3.5.13",           // Vue 3框架
  "dompurify": "^3.3.1",      // HTML净化
  "marked": "^17.0.1",        // Markdown解析
  "highlight.js": "^11.11.1"  // 代码高亮
}
```

### 开发依赖
```json
{
  "@vitejs/plugin-vue": "^5.2.1",  // Vue插件
  "vite": "^6.0.11",                // 构建工具
  "utools-api-types": "^7.5.1"     // uTools类型定义
}
```

---

## 已知问题和限制

1. **AI 依赖**: 需要 uTools AI 插件才能使用AI解读功能
2. **本地存储**: 清除浏览器数据会丢失历史记录
3. **网络依赖**: 首次加载需要网络（图片资源）
4. **平台限制**: 仅支持 uTools 桌面平台

---

## 未来扩展方向

### 功能增强
- [ ] 自定义牌阵
- [ ] 导出解读报告（PDF/图片）
- [ ] 社区分享功能
- [ ] 冥想音乐播放
- [ ] 卡牌学习模式

### 技术优化
- [ ] PWA 支持（离线使用）
- [ ] Web Workers 优化计算
- [ ] IndexedDB 存储升级
- [ ] 单元测试覆盖

---

## 版本历史

### 近期提交
- `526a740` - 移除loading状态中的文字提示
- `e21d4f7` - 优化AI解读loading样式
- `d9c18fa` - 修复事件监听器和流式输出逻辑
- `7ededf9` - 代码重构和优化
- `a2a2956` - 准备发布版本

### 功能优化记录

**AI解读状态清理优化**
- 问题：使用相同牌阵再次抽卡时，上次的AI解读内容未清空
- 解决：在 `drawCards()`, `restart()`, `fullRestart()` 中添加 `clearAIReading()` 调用
- 影响文件：[src/components/TarotDraw.vue](src/components/TarotDraw.vue)

**每日一抽功能合并**
- 问题：右侧导航栏的"每日一抽"按钮与牌阵选择器中的"每日一牌"功能重复
- 解决方案：完全合并（方案1）
  1. 移除牌阵选择器中的每日一牌选项
  2. 每日一抽仅通过右侧导航"📅 每日"按钮访问
  3. 每日一抽使用统一的AI解读按钮进行五维运势分析
- 影响文件：
  - [src/utils/spreads.js](src/utils/spreads.js) - 过滤每日牌阵
  - [src/App.vue](src/App.vue) - 路由逻辑优化
  - [src/components/BottomNav.vue](src/components/BottomNav.vue) - 导航顺序调整

**AI设置架构优化**
- 问题：设置页面和AI解读弹窗中的AI设置重复
- 解决方案：采用"默认+临时覆盖"模式
  - 设置页面：管理全局默认配置
  - AI解读弹窗：
    - 快速模式：显示默认设置，一键开始（80%场景）
    - 高级模式：临时覆盖设置，不影响默认值（20%场景）
- 核心优势：
  - 消除配置重复，单一数据源（aiSettings.js）
  - 提升大部分用户的使用效率
  - 保留灵活性，不污染默认配置
- 影响文件：
  - [src/utils/aiSettings.js](src/utils/aiSettings.js) - 统一设置管理
  - [src/components/AIGuideModal.vue](src/components/AIGuideModal.vue) - 双模式实现
  - [src/components/Settings.vue](src/components/Settings.vue) - 默认配置管理

**AI设置简化优化**
- 问题：设置页面中的"每日一卡AI开关"功能不明确，与用户体验不符
- 解决方案：移除"每日一卡AI开关"，优化每日一抽的弹窗体验
  - 移除设置页面中的"每日一卡AI开关"（简化配置项）
  - AI解读弹窗自动识别每日一抽，预设问题为"今日运势"
  - 预设问题类型为"综合"，用户可直接开始或修改
- 核心优势：
  - 简化设置页面，减少混淆
  - 每日一抽体验更流畅，自动填充合适的问题
  - 保持灵活性，用户仍可修改预设值
- 影响文件：
  - [src/components/Settings.vue](src/components/Settings.vue) - 移除开关
  - [src/components/AIGuideModal.vue](src/components/AIGuideModal.vue) - 预设每日一抽问题

**代码清理与用户体验优化**
- 问题：存在死代码、废弃函数
- 解决方案：全面清理死代码，优化用户体验
  1. 删除废弃的 DailyCard.vue 组件（功能已合并到 TarotDraw）
  2. 从 aiSettings.js 移除废弃的 getDailyAIEnabled/setDailyAIEnabled 函数
  3. 移除每日一抽自动弹出AI解读弹窗的逻辑（让用户主动选择）
  4. 添加 cleanupDeprecatedSettings 函数清理废弃数据
- 核心优势：
  - 代码库更整洁，无死代码残留
  - 每日一抽体验更自然，用户可自主决定是否使用AI解读
  - localStorage 自动清理，避免数据冗余
- 影响文件：
  - [src/components/DailyCard.vue](src/components/DailyCard.vue) - 删除文件
  - [src/utils/aiSettings.js](src/utils/aiSettings.js) - 移除废弃函数，添加清理函数
  - [src/components/TarotDraw.vue](src/components/TarotDraw.vue) - 移除自动打开AI弹窗逻辑
  - [src/App.vue](src/App.vue) - 应用启动时清理废弃数据

**AI解读终止功能实现**
- 问题：用户在AI解读流式输出时无法终止，只能等待完成或关闭应用
- 解决方案：实现完整的AI解读终止机制
  1. AIGuideModal.vue 保存 abort 函数和中止标志
  2. 在流式输出回调中检查中止标志，立即停止处理后续数据
  3. TarotDraw.vue 暴露终止接口供 ActionBar 调用
  4. AI解读中只显示"⏹️ 终止解读"按钮，隐藏其他操作按钮
  5. 终止后静默处理（不显示提示消息）
- 核心优势：
  - 用户可随时终止不满意的AI解读
  - 立即停止流式数据处理，避免资源浪费
  - UI状态清晰，防止误操作
- 技术实现：
  - 使用 `isAborted` 标志阻止后续流式数据更新
  - 调用 uTools AI API 的 `abort()` 函数中止请求
  - 清空 UI 状态和 AI 解读内容
- 影响文件：
  - [src/components/AIGuideModal.vue](src/components/AIGuideModal.vue) - 添加中止机制
  - [src/components/TarotDraw.vue](src/components/TarotDraw.vue) - 添加终止函数
  - [src/components/ActionBar.vue](src/components/ActionBar.vue) - 添加终止按钮UI

**每日一抽操作按钮优化**
- 问题：每日一抽结果显示"相同牌阵"和"重新选择牌阵"按钮，与功能逻辑不符
- 解决方案：根据功能特性定制操作按钮
  - 每日一抽结果页面只显示："AI解读"（未解读时）和"分享"
  - 已解读后隐藏"AI解读"按钮（避免重复解读）
  - 普通牌阵保持完整按钮组
- 核心优势：
  - UI与功能逻辑一致，避免用户困惑
  - 每日一抽的特殊性得到体现（每天一次）
  - 减少误操作可能性
- 影响文件：
  - [src/components/ActionBar.vue](src/components/ActionBar.vue) - 条件渲染按钮
  - [src/components/TarotDraw.vue](src/components/TarotDraw.vue) - 传递 hasAIReading 状态

**每日一抽AI解读缓存**
- 问题：每日一抽的AI解读结果没有保存，重新打开应用后丢失
- 解决方案：实现每日一抽专用AI解读缓存
  - 使用 saveDailyAIReading 保存AI解读内容
  - 启动时检查并恢复已缓存的解读
  - 缓存包含解读内容和使用的模型信息
- 核心优势：
  - 用户可随时查看今日运势解读
  - 节省AI调用次数，提升响应速度
  - 数据持久化，刷新不丢失
- 影响文件：
  - [src/components/TarotDraw.vue](src/components/TarotDraw.vue) - 保存和恢复逻辑
  - [src/utils/storage.js](src/utils/storage.js) - 存储API封装

**牌库抽取状态独立存储优化**
- 问题：清空历史记录会导致牌库的"已抽取"状态也被重置
- 解决方案：实现独立的抽取状态存储机制
  - 新增 `tarot_drawn_cards_collection` 独立存储键
  - 首次使用时从历史记录导入已抽取的卡牌
  - 之后抽卡时使用 `markCardsAsDrawn()` 增量更新
  - 清空历史记录不影响牌库抽取状态
- 核心优势：
  - 数据分离：历史记录和牌库状态完全独立
  - 兼容性：自动从旧数据迁移
  - 灵活性：用户可清空历史而不丢失抽取进度
- 影响文件：
  - [src/utils/storage.js](src/utils/storage.js) - 独立存储API
  - [src/components/CardLibrary.vue](src/components/CardLibrary.vue) - 使用独立API
  - [src/components/TarotDraw.vue](src/components/TarotDraw.vue) - 抽取时标记状态

**牌库UI优化**
- 问题：牌库卡片尺寸不统一，月亮符号未居中
- 解决方案：统一卡片尺寸和样式
  - 图片固定尺寸：134px × 225px
  - 卡片固定宽度：154px（包含10px padding）
  - 网格布局自适应（auto-fill，每列154px）
  - 月亮符号居中：全局 `line-height: 1` 修复
- 核心优势：
  - 视觉统一，卡片排列整齐
  - 月亮符号完全居中显示
  - 响应式布局适配不同屏幕
- 影响文件：
  - [src/components/CardLibrary.vue](src/components/CardLibrary.vue) - 卡片尺寸样式
  - [src/styles/design-system.css](src/styles/design-system.css) - 月亮符号居中

**用户体验全面优化**
- 问题：使用原生 alert/confirm 弹窗，体验不佳；代码存在重复
- 解决方案：系统化用户体验改进
  1. 用 Toast 通知替换所有 alert 弹窗（success/error/info/warning）
  2. 创建 ConfirmDialog 组件替换 confirm 弹窗
  3. TarotDraw.vue 提取公共函数 loadDailySpreadIfNeeded 消除重复
  4. 添加响应式断点支持小屏幕设备（379px、339px）
  5. 优化 cardHelpers.js 注释说明占位图逻辑
- 核心优势：
  - 统一的通知系统，视觉体验一致
  - 可自定义的确认对话框，支持多种类型
  - 代码更简洁，可维护性提升
  - 移动端适配更完善
- 影响文件：
  - [src/utils/useToast.js](src/utils/useToast.js) - Toast工具
  - [src/components/Toast.vue](src/components/Toast.vue) - Toast组件（非scoped、z-index:99999）
  - [src/components/ConfirmDialog.vue](src/components/ConfirmDialog.vue) - 确认对话框组件
  - [src/components/TarotDraw.vue](src/components/TarotDraw.vue) - 重构代码
  - [src/components/CardLibrary.vue](src/components/CardLibrary.vue) - 响应式样式
  - [src/components/ShareModal.vue](src/components/ShareModal.vue) - 使用Toast
  - [src/components/DrawHistory.vue](src/components/DrawHistory.vue) - 使用ConfirmDialog

**Toast 通知自动消失修复**
- 问题：uTools 环境中 Toast 消息无法自动消失
- 解决方案：多机制保障自动消失
  1. 移除 scoped 样式确保 Teleport 后样式正确应用
  2. 提高 z-index 到 99999 适配 uTools iframe 环境
  3. 添加点击立即关闭功能
  4. 实现 setTimeout 主定时器 + setInterval 备份检查机制
  5. 添加 onMounted 钩子处理初始状态
- 核心优势：
  - 多重保障确保 Toast 正常消失
  - 用户体验友好，可手动关闭
  - 适配特殊环境（uTools）
- 影响文件：
  - [src/components/Toast.vue](src/components/Toast.vue) - 定时器和样式修复

**每日一抽启动路由逻辑**
- 功能：根据今日是否已抽取决定启动页面
  - 未抽取：进入每日一抽页面（停留开始页面，需手动点击开始）
  - 已抽取：进入普通抽卡页面
- 核心优势：
  - 首次使用引导清晰
  - 已抽取用户快速进入主功能
  - 用户可自主决定抽卡时机
- 影响文件：
  - [src/App.vue](src/App.vue) - 路由初始化逻辑
  - [src/components/TarotDraw.vue](src/components/TarotDraw.vue) - loadDailySpreadIfNeeded 函数

**构建性能优化**
- 问题：主 JS 文件过大（1.34MB），影响加载性能
- 解决方案：配置 Vite 代码分割（manualChunks）
  - 分离 Vue 框架到 vendor-vue.js (73.22 kB)
  - 分离 Markdown 相关库到 vendor-markdown.js (1,033 kB)
  - 分离主要组件到 components.js (219.46 kB)
  - 主入口文件减小到 index.js (14.82 kB)
  - CSS 也分离成两个文件
- 核心优势：
  - 主文件减小 99%（1.34MB → 14.82KB）
  - 代码分离清晰，缓存友好
  - 第三方库可长期缓存
  - 提升页面加载速度
- 构建结果：
  - index.html: 0.70 kB
  - index.css: 28.23 kB (gzip: 6.26 kB)
  - components.css: 61.61 kB (gzip: 10.37 kB)
  - index.js: 14.82 kB (gzip: 5.98 kB)
  - vendor-vue.js: 73.22 kB (gzip: 29.12 kB)
  - components.js: 219.46 kB (gzip: 80.87 kB)
  - vendor-markdown.js: 1,033.39 kB (gzip: 332.65 kB)
- 影响文件：
  - [vite.config.js](vite.config.js) - 添加 manualChunks 配置

---

## 贡献指南

### 代码规范
- 使用 Vue 3 Composition API
- 遵循 ESLint 规范
- 组件命名使用 PascalCase
- 工具函数使用 camelCase

### 提交规范
```
type(scope): description

例如:
feat(draw): 添加逆位抽卡功能
fix(ai): 修复AI解读超时问题
docs(readme): 更新安装说明
```

---

## 许可证

MIT License

---

## 联系方式

- 项目仓库: [GitHub](https://github.com/your-repo)
- 问题反馈: [Issues](https://github.com/your-repo/issues)
- 打赏支持: 见应用内打赏功能

---

*最后更新: 2026-02-01*
