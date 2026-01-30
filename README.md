# 塔罗牌抽取 uTools 插件

一个功能完整的塔罗牌抽取 uTools 插件，使用 Vue 3 + Vite 开发。

## 功能特性

1. **抽卡功能** - 从牌堆随机抽取三张牌，凭直觉选择一张查看解读
2. **牌库浏览** - 查看所有78张塔罗牌的详细含义
3. **规则说明** - 了解塔罗牌的基础知识和使用方法
4. **历史记录** - 自动保存每次抽取的记录和时间

## 项目结构

```
塔罗牌抽取/
├── public/
│   ├── plugin.json          # uTools 插件配置文件
│   └── preload/
│       └── services.js      # 预加载脚本
├── src/
│   ├── api/
│   │   └── tarot.js         # 塔罗牌 API 接口
│   ├── components/
│   │   ├── TarotDraw.vue    # 抽卡组件
│   │   ├── CardLibrary.vue  # 牌库组件
│   │   ├── TarotRules.vue   # 规则说明组件
│   │   └── DrawHistory.vue  # 历史记录组件
│   ├── utils/
│   │   └── storage.js       # 本地存储工具
│   ├── App.vue              # 主应用组件
│   ├── main.js              # 入口文件
│   └── main.css             # 全局样式
├── index.html               # HTML 入口
├── vite.config.js           # Vite 配置
└── package.json             # 项目配置
```

## 开发指南

### 环境要求

- Node.js 18+ (建议使用最新 LTS 版本)
- npm 或 yarn
- uTools 桌面应用

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

开发服务器将在 http://localhost:5173 启动

### 构建

```bash
npm run build
```

构建产物将输出到 `dist` 目录

## 在 uTools 中安装开发版插件

1. 打开 uTools 应用
2. 进入 `设置` -> `插件开发` -> `本地开发`
3. 点击 `+` 添加项目目录
4. 选择本项目根目录
5. 插件将自动加载

## 使用说明

### 功能入口

在 uTools 中可以通过以下方式打开对应功能：

- **塔罗牌抽取**: 输入 "塔罗牌"、"tarot" 或 "抽卡"
- **牌库浏览**: 输入 "塔罗牌库" 或 "牌库"
- **规则说明**: 输入 "塔罗规则" 或 "规则"
- **历史记录**: 输入 "塔罗历史" 或 "历史"

### 抽卡流程

1. 点击"开始抽卡"按钮
2. 系统随机抽取三张牌
3. 凭直觉选择一张有缘的牌
4. 查看该牌的正位、逆位含义及详细说明
5. 记录自动保存到历史中

## API 说明

本插件使用 [Tarot API](https://tarotapi.dev/) 提供的塔罗牌数据：

- **获取随机卡牌**: `GET https://tarotapi.dev/api/v1/cards/random`
- **获取所有卡牌**: `GET https://tarotapi.dev/api/v1/cards`
- **获取宫廷牌**: `GET https://tarotapi.dev/api/v1/cards/courts`

## 技术栈

- **框架**: Vue 3 (Composition API)
- **构建工具**: Vite
- **样式**: CSS3 (渐变、动画、响应式布局)
- **存储**: localStorage
- **API**: Fetch API

## 主要特性

- 精美的渐变背景和卡片翻转动画
- 响应式设计，适配各种屏幕尺寸
- 本地历史记录保存（最多100条）
- 搜索和过滤功能（牌库）
- 卡片详情弹窗展示
- 完整的塔罗牌含义说明

## 注意事项

1. 本项目需要 Node.js 18+ 版本才能正常运行
2. 如果遇到版本警告，请升级 Node.js 版本
3. API 可能会有请求限制，请合理使用
4. 历史记录保存在本地，清除浏览器数据会丢失

## License

MIT
