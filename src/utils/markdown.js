/**
 * Markdown 渲染工具
 * 使用 marked 解析 Markdown，DOMPurify 清理 HTML，highlight.js 高亮代码
 */
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import hljs from 'highlight.js'
import 'highlight.js/styles/github-dark.css' // 代码高亮样式

/**
 * 配置 marked
 */
marked.setOptions({
  gfm: true, // GitHub Flavored Markdown
  breaks: true, // 支持换行符
  pedantic: false, // 不严格遵循原始Markdown规范
  smartLists: true, // 更智能的列表
  smartypants: false // 不智能标点
})

/**
 * 配置 highlight.js 代码高亮
 */
marked.setOptions({
  highlight: function (code, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return hljs.highlight(code, { language: lang }).value
      } catch (err) {
        console.error('代码高亮失败:', err)
      }
    }
    return '' // 使用外部默认转义
  }
})

/**
 * 渲染 Markdown 为安全的 HTML
 * @param {String} markdown - Markdown 文本
 * @returns {String} 渲染后的安全 HTML
 */
export function renderMarkdown(markdown) {
  if (!markdown || typeof markdown !== 'string') {
    return ''
  }

  try {
    // 使用 marked 解析 Markdown
    const rawHtml = marked.parse(markdown)

    // 使用 DOMPurify 清理 HTML，防止 XSS 攻击
    const cleanHtml = DOMPurify.sanitize(rawHtml, {
      ALLOWED_TAGS: [
        'p', 'br', 'strong', 'em', 's', 'strike', 'code', 'pre',
        'blockquote', 'ul', 'ol', 'li',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'a', 'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
        'hr', 'div', 'span', 'sub', 'sup',
        // 代码高亮相关标签
        'span', 'class' // 允许span和class属性用于代码高亮
      ],
      ALLOWED_ATTR: [
        'href', 'src', 'alt', 'title', 'target', 'rel',
        'class', 'id' // 允许class和id属性用于样式和代码高亮
      ],
      ALLOW_DATA_ATTR: false, // 不允许data-*属性
      ALLOW_UNKNOWN_PROTOCOLS: false, // 不允许未知协议（除了http, https等）
      ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp):|[^a-z]|[a-z+.\-]+(?:[^a-z.\-]|$))/i
    })

    return cleanHtml
  } catch (error) {
    console.error('Markdown渲染失败:', error)
    // 降级方案：简单的换行处理
    return markdown
      .replace(/\n/g, '<br>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/_(.*?)_/g, '<em>$1</em>')
  }
}

/**
 * 简单的Markdown转纯文本（用于复制等功能）
 * @param {String} markdown - Markdown 文本
 * @returns {String} 纯文本
 */
export function markdownToPlainText(markdown) {
  if (!markdown || typeof markdown !== 'string') {
    return ''
  }

  return markdown
    .replace(/#{1,6}\s+(.*)/g, '$1') // 移除标题标记
    .replace(/\*\*(.*?)\*\*/g, '$1') // 移除粗体标记
    .replace(/__(.*?)__/g, '$1') // 移除斜体标记
    .replace(/`([^`]+)`/g, '$1') // 移除代码标记
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // 将链接转换为文本
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1') // 将图片转换为alt文本
}
