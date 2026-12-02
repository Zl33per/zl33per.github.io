const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')

const slugFromPath = (path) => path.split('/content/')[1].split('/').slice(1).join('/').replace(/\.md$/, '')

const parseFrontmatter = (raw) => {
  raw = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!match) return { meta: {}, body: raw }

  const meta = match[1].split('\n').reduce((acc, line) => {
    const separator = line.indexOf(':')
    if (separator === -1) return acc

    const key = line.slice(0, separator).trim()
    const value = line.slice(separator + 1).trim()
    acc[key] = value.replace(/^["']|["']$/g, '')
    return acc
  }, {})

  return { meta, body: match[2] }
}

const inlineMarkdown = (text) => {
  const codeTokens = []
  let value = escapeHtml(text).replace(/`([^`]+)`/g, (_, code) => {
    const token = `@@CODE${codeTokens.length}@@`
    codeTokens.push(`<code>${code}</code>`)
    return token
  })

  value = value
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>')

  codeTokens.forEach((code, index) => {
    value = value.replace(`@@CODE${index}@@`, code)
  })

  return value
}

const markdownToHtml = (markdown) => {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const html = []
  let paragraph = []
  let list = []
  let inCode = false
  let code = []

  const flushParagraph = () => {
    if (!paragraph.length) return
    html.push(`<p>${inlineMarkdown(paragraph.join(' '))}</p>`)
    paragraph = []
  }

  const flushList = () => {
    if (!list.length) return
    html.push(`<ul>${list.map((item) => `<li>${inlineMarkdown(item)}</li>`).join('')}</ul>`)
    list = []
  }

  lines.forEach((line) => {
    if (line.trim().startsWith('```')) {
      if (inCode) {
        html.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`)
        code = []
        inCode = false
      } else {
        flushParagraph()
        flushList()
        inCode = true
      }
      return
    }

    if (inCode) {
      code.push(line)
      return
    }

    const trimmed = line.trim()
    if (!trimmed) {
      flushParagraph()
      flushList()
      return
    }

    const heading = trimmed.match(/^(#{1,3})\s+(.+)$/)
    if (heading) {
      flushParagraph()
      flushList()
      html.push(`<h${heading[1].length}>${inlineMarkdown(heading[2])}</h${heading[1].length}>`)
      return
    }

    if (/^[-*]\s+/.test(trimmed)) {
      flushParagraph()
      list.push(trimmed.replace(/^[-*]\s+/, ''))
      return
    }

    if (/^>\s+/.test(trimmed)) {
      flushParagraph()
      flushList()
      html.push(`<blockquote>${inlineMarkdown(trimmed.replace(/^>\s+/, ''))}</blockquote>`)
      return
    }

    if (/^---+$/.test(trimmed)) {
      flushParagraph()
      flushList()
      html.push('<hr />')
      return
    }

    paragraph.push(trimmed)
  })

  flushParagraph()
  flushList()
  if (inCode) html.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`)

  return html.join('')
}

export const loadMarkdownPlans = (modules) =>
  Object.entries(modules).map(([path, raw]) => {
    const { meta, body } = parseFrontmatter(raw)
    const tasks = []
    let fence = null
    const description = body.split('\n').filter((line) => {
      const marker = line.trim().match(/^(`{3,}|~{3,})/)
      if (marker) {
        if (!fence) fence = marker[1]
        else if (marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = null
        return true
      }
      if (fence) return true
      const task = line.match(/^\s*[-*+]\s+\[([ xX])\]\s+(.+)$/)
      if (!task) return true
      tasks.push({ id: tasks.length + 1, text: task[2], done: task[1].toLowerCase() === 'x' })
      return false
    }).join('\n').replace(/^\s*#\s+.+\n?/, '').trim()
    return {
      id: meta.slug || slugFromPath(path),
      title: meta.title || body.match(/^#\s+(.+)$/m)?.[1] || slugFromPath(path),
      targetDate: meta.targetDate || meta.date || '',
      focus: meta.focus || meta.excerpt || '',
      tasks,
      html: markdownToHtml(description),
    }
  }).sort((a, b) => b.targetDate.localeCompare(a.targetDate) || a.id.localeCompare(b.id))

export const loadMarkdownArticles = (modules) =>
  Object.entries(modules).map(([path, raw]) => {
    const { meta, body } = parseFrontmatter(raw)
    const plainText = body.replace(/[#>*`[\]()-]/g, '').replace(/\s+/g, ' ').trim()
    const slug = meta.slug || slugFromPath(path)
    return {
      id: slug,
      slug,
      title: meta.title || body.match(/^#\s+(.+)$/m)?.[1] || slugFromPath(path),
      date: meta.date || '',
      subject: meta.subject || '学习笔记',
      tags: meta.tags ? meta.tags.split(/[,，]/).map((tag) => tag.trim()).filter(Boolean) : [],
      excerpt: meta.excerpt || plainText.slice(0, 120),
      readingTime: Math.max(1, Math.ceil(plainText.length / 500)),
      html: markdownToHtml(body.replace(/^\s*#\s+.+\n?/, '')),
    }
  }).sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
