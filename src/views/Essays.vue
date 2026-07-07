<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, BookOpen, CalendarDays, Clock3, Feather, Home, Pencil, Plus, Save, Trash2, X } from 'lucide-vue-next'
import FallingStarsBg from '../components/ui/bg-falling-stars/FallingStarsBg.vue'

const router = useRouter()
const route = useRoute()
const articleRef = ref(null)
const savedEssays = ref([])
const showComposer = ref(false)
const editingEssaySlug = ref('')
const essayDraft = ref({
  title: '',
  date: new Date().toISOString().slice(0, 10),
  tags: '',
  excerpt: '',
  body: '',
})

const modules = import.meta.glob('../content/essays/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')

const slugFromPath = (path) =>
  path
    .split('/')
    .pop()
    .replace(/\.md$/, '')

const slugFromTitle = (title) => {
  const slug = title
    .trim()
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return slug || `essay-${Date.now()}`
}

const parseFrontmatter = (raw) => {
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

const articles = computed(() =>
  [
    ...Object.entries(modules)
    .map(([path, raw]) => {
      const { meta, body } = parseFrontmatter(raw)
      const title = meta.title || body.match(/^#\s+(.+)$/m)?.[1] || slugFromPath(path)
      const plainText = body.replace(/[#>*`[\]()-]/g, '').replace(/\s+/g, ' ').trim()

      return {
        slug: meta.slug || slugFromPath(path),
        title,
        date: meta.date || '',
        tags: meta.tags ? meta.tags.split(',').map((tag) => tag.trim()).filter(Boolean) : [],
        excerpt: meta.excerpt || plainText.slice(0, 120),
        readingTime: Math.max(1, Math.ceil(plainText.length / 500)),
        html: markdownToHtml(body.replace(/^#\s+.+\n?/, '')),
      }
    }),
    ...savedEssays.value.map((essay) => {
      const plainText = essay.body.replace(/[#>*`[\]()-]/g, '').replace(/\s+/g, ' ').trim()

      return {
        ...essay,
        readingTime: Math.max(1, Math.ceil(plainText.length / 500)),
        html: markdownToHtml(essay.body),
      }
    }),
  ]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
)

const selectedPost = computed(() => {
  const slug = route.query.post
  return articles.value.find((article) => article.slug === slug) || null
})

const openPost = (slug) => {
  router.push({ path: '/essays', query: { post: slug } })
}

const closePost = () => {
  router.push('/essays')
}

const resetEssayDraft = () => {
  essayDraft.value = {
    title: '',
    date: new Date().toISOString().slice(0, 10),
    tags: '',
    excerpt: '',
    body: '',
  }
  editingEssaySlug.value = ''
}

const saveEssay = () => {
  const title = essayDraft.value.title.trim()
  const body = essayDraft.value.body.trim()
  if (!title || !body) return

  const tags = essayDraft.value.tags
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)

  const plainText = body.replace(/[#>*`[\]()-]/g, '').replace(/\s+/g, ' ').trim()

  if (editingEssaySlug.value) {
    const essay = savedEssays.value.find((item) => item.slug === editingEssaySlug.value)
    if (!essay) return

    essay.title = title
    essay.date = essayDraft.value.date
    essay.tags = tags
    essay.excerpt = essayDraft.value.excerpt.trim() || plainText.slice(0, 120)
    essay.body = body
    localStorage.setItem('saved-essays', JSON.stringify(savedEssays.value))
    showComposer.value = false
    resetEssayDraft()
    openPost(essay.slug)
    return
  }

  const baseSlug = slugFromTitle(title)
  const existingSlugs = new Set(articles.value.map((article) => article.slug))
  let slug = baseSlug
  let count = 2
  while (existingSlugs.has(slug)) {
    slug = `${baseSlug}-${count}`
    count += 1
  }

  savedEssays.value.unshift({
    slug,
    title,
    date: essayDraft.value.date,
    tags,
    excerpt: essayDraft.value.excerpt.trim() || plainText.slice(0, 120),
    body,
    source: 'local',
  })

  localStorage.setItem('saved-essays', JSON.stringify(savedEssays.value))
  resetEssayDraft()
  showComposer.value = false
  openPost(slug)
}

const editEssay = (slug) => {
  const essay = savedEssays.value.find((item) => item.slug === slug)
  if (!essay) return

  editingEssaySlug.value = slug
  essayDraft.value = {
    title: essay.title,
    date: essay.date,
    tags: essay.tags.join(','),
    excerpt: essay.excerpt,
    body: essay.body,
  }
  showComposer.value = true
  closePost()
}

const deleteEssay = (slug) => {
  const essay = savedEssays.value.find((item) => item.slug === slug)
  if (!essay || !window.confirm(`确定删除「${essay.title}」吗？`)) return

  savedEssays.value = savedEssays.value.filter((item) => item.slug !== slug)
  localStorage.setItem('saved-essays', JSON.stringify(savedEssays.value))

  if (selectedPost.value?.slug === slug) {
    closePost()
  }
}

onMounted(() => {
  const saved = localStorage.getItem('saved-essays')
  if (!saved) return

  try {
    savedEssays.value = JSON.parse(saved)
  } catch (error) {
    console.error('加载随笔失败:', error)
  }
})

watch(selectedPost, async (post) => {
  if (!post) return
  await nextTick()
  articleRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
})
</script>

<template>
  <div class="essays-root">
    <FallingStarsBg :color="'#FFF'" :count="130" class="absolute inset-0 z-0" />

    <header class="navbar-v2">
      <button class="brand-btn" type="button" @click="router.push('/')">
        <Home :size="18" />
        <span>Zleeper</span>
      </button>
      <nav class="nav-links-v2">
        <a @click="router.push('/learning')">学习</a>
        <a @click="router.push('/music')">音乐</a>
        <a class="active">随笔</a>
        <a @click="router.push('/sports')">运动</a>
      </nav>
    </header>

    <main class="essays-shell">
      <section class="essays-hero">
        <div class="hero-mark">
          <Feather :size="28" />
        </div>
        <p class="eyebrow">ESSAY GARDEN</p>
        <h1>文字在这里慢慢发光</h1>
        <p class="hero-copy">一些生活切片、阅读回声，以及偶尔冒出来的想法。</p>
        <button class="compose-toggle" type="button" @click="showComposer = !showComposer">
          <component :is="showComposer ? X : Plus" :size="18" />
          <span>{{ showComposer ? '收起编辑' : '新增随笔' }}</span>
        </button>
      </section>

      <form v-if="showComposer" class="composer-panel" @submit.prevent="saveEssay">
        <div class="composer-row">
          <label>
            <span>标题</span>
            <input v-model="essayDraft.title" type="text" placeholder="写一个标题" />
          </label>
          <label>
            <span>日期</span>
            <input v-model="essayDraft.date" type="date" />
          </label>
        </div>

        <div class="composer-row">
          <label>
            <span>标签</span>
            <input v-model="essayDraft.tags" type="text" placeholder="用英文逗号分隔，例如：生活,阅读" />
          </label>
          <label>
            <span>摘要</span>
            <input v-model="essayDraft.excerpt" type="text" placeholder="留空则自动截取正文" />
          </label>
        </div>

        <label class="composer-body">
          <span>正文</span>
          <textarea v-model="essayDraft.body" rows="10" placeholder="支持简单 Markdown：标题、列表、引用、代码块等"></textarea>
        </label>

        <div class="composer-actions">
          <button class="reader-back" type="button" @click="showComposer = false; resetEssayDraft()">
            <X :size="18" />
            <span>取消</span>
          </button>
          <button class="save-btn" type="submit">
            <Save :size="18" />
            <span>{{ editingEssaySlug ? '保存修改' : '保存随笔' }}</span>
          </button>
        </div>
      </form>

      <section class="content-grid" :class="{ 'with-reader': selectedPost }">
        <div class="article-list">
          <article
            v-for="article in articles"
            :key="article.slug"
            class="article-card"
            :class="{ active: selectedPost?.slug === article.slug }"
            @click="openPost(article.slug)"
          >
            <div class="card-meta">
              <span><CalendarDays :size="14" />{{ article.date || 'Undated' }}</span>
              <span><Clock3 :size="14" />{{ article.readingTime }} min</span>
              <span v-if="article.source === 'local'" class="local-badge">本地新增</span>
            </div>
            <button
              v-if="article.source === 'local'"
              class="essay-edit"
              type="button"
              title="编辑随笔"
              @click.stop="editEssay(article.slug)"
            >
              <Pencil :size="16" />
            </button>
            <button
              v-if="article.source === 'local'"
              class="essay-delete"
              type="button"
              title="删除随笔"
              @click.stop="deleteEssay(article.slug)"
            >
              <Trash2 :size="16" />
            </button>
            <h2>{{ article.title }}</h2>
            <p>{{ article.excerpt }}</p>
            <div class="tag-row" v-if="article.tags.length">
              <span v-for="tag in article.tags" :key="tag">{{ tag }}</span>
            </div>
          </article>
        </div>

        <article v-if="selectedPost" ref="articleRef" class="reader-panel">
          <button class="reader-back" type="button" @click="closePost">
            <ArrowLeft :size="18" />
            <span>返回列表</span>
          </button>
          <div class="reader-title">
            <BookOpen :size="22" />
            <div>
              <p>{{ selectedPost.date }}</p>
              <h2>{{ selectedPost.title }}</h2>
            </div>
          </div>
          <div class="reader-body" v-html="selectedPost.html"></div>
        </article>
      </section>
    </main>
  </div>
</template>

<style scoped>
.essays-root {
  position: relative;
  min-height: 100vh;
  width: 100vw;
  overflow-x: hidden;
  background:
    radial-gradient(circle at 20% 10%, rgba(135, 242, 230, 0.16), transparent 28rem),
    radial-gradient(circle at 80% 0%, rgba(249, 235, 117, 0.08), transparent 24rem),
    #000;
  color: #fff;
}

.navbar-v2 {
  position: sticky;
  top: 0;
  z-index: 20;
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-sizing: border-box;
  padding: 1.2rem 4rem;
  background: rgba(255, 255, 255, 0.04);
  backdrop-filter: blur(15px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.brand-btn,
.reader-back {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  cursor: pointer;
  font-family: 'Montserrat', sans-serif;
  font-weight: 700;
  letter-spacing: 0.08em;
  transition: all 0.25s ease;
}

.brand-btn {
  height: 2.5rem;
  padding: 0 0.95rem;
  border-radius: 8px;
}

.brand-btn:hover,
.reader-back:hover {
  border-color: #87f2e6;
  color: #87f2e6;
}

.nav-links-v2 {
  display: flex;
  align-items: center;
  gap: 3rem;
}

.nav-links-v2 a {
  position: relative;
  color: rgba(255, 255, 255, 0.72);
  cursor: pointer;
  font-family: 'Montserrat', sans-serif;
  font-weight: 500;
  text-decoration: none;
  transition: color 0.25s ease;
}

.nav-links-v2 a.active,
.nav-links-v2 a:hover {
  color: #87f2e6;
}

.nav-links-v2 a.active::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -0.35rem;
  width: 100%;
  height: 2px;
  border-radius: 2px;
  background: #87f2e6;
}

.essays-shell {
  position: relative;
  z-index: 1;
  width: min(1180px, calc(100% - 48px));
  margin: 0 auto;
  padding: 5.5rem 0 6rem;
}

.essays-hero {
  max-width: 760px;
  margin-bottom: 3rem;
}

.hero-mark {
  width: 3.25rem;
  height: 3.25rem;
  display: grid;
  place-items: center;
  border: 1px solid rgba(135, 242, 230, 0.4);
  border-radius: 8px;
  color: #87f2e6;
  background: rgba(135, 242, 230, 0.08);
  box-shadow: 0 0 30px rgba(135, 242, 230, 0.12);
}

.eyebrow {
  margin: 1.35rem 0 0.6rem;
  color: #87f2e6;
  font-family: 'Montserrat', sans-serif;
  font-size: 0.78rem;
  letter-spacing: 0.34em;
}

.essays-hero h1 {
  margin: 0;
  font-size: clamp(2.2rem, 5vw, 4.2rem);
  line-height: 1.08;
  font-weight: 800;
}

.hero-copy {
  max-width: 600px;
  margin: 1rem 0 0;
  color: rgba(255, 255, 255, 0.64);
  font-size: 1rem;
  line-height: 1.8;
}

.compose-toggle,
.save-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  min-height: 2.65rem;
  border: 0;
  border-radius: 8px;
  padding: 0 1rem;
  background: #87f2e6;
  color: #061012;
  cursor: pointer;
  font-weight: 800;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.compose-toggle {
  margin-top: 1.6rem;
}

.compose-toggle:hover,
.save-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 28px rgba(135, 242, 230, 0.18);
}

.composer-panel {
  display: grid;
  gap: 1rem;
  margin: 0 0 1.5rem;
  border: 1px solid rgba(135, 242, 230, 0.18);
  border-radius: 8px;
  padding: clamp(1rem, 2.5vw, 1.5rem);
  background: rgba(255, 255, 255, 0.07);
  backdrop-filter: blur(18px);
}

.composer-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.composer-panel label {
  display: grid;
  gap: 0.45rem;
}

.composer-panel label span {
  color: rgba(255, 255, 255, 0.68);
  font-size: 0.82rem;
  font-weight: 700;
}

.composer-panel input,
.composer-panel textarea {
  width: 100%;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.22);
  padding: 0.8rem 0.9rem;
  color: #fff;
  outline: none;
}

.composer-panel textarea {
  resize: vertical;
  min-height: 13rem;
  line-height: 1.7;
}

.composer-panel input:focus,
.composer-panel textarea:focus {
  border-color: #87f2e6;
  box-shadow: 0 0 0 3px rgba(135, 242, 230, 0.12);
}

.composer-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.4rem;
  align-items: start;
}

.content-grid.with-reader {
  grid-template-columns: minmax(280px, 0.88fr) minmax(0, 1.35fr);
}

.article-list {
  display: grid;
  gap: 1rem;
}

.article-card {
  position: relative;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 1.35rem;
  background: rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(16px);
  cursor: pointer;
  transition: transform 0.25s ease, border-color 0.25s ease, background 0.25s ease;
}

.article-card:hover,
.article-card.active {
  transform: translateY(-4px);
  border-color: rgba(135, 242, 230, 0.62);
  background: rgba(135, 242, 230, 0.09);
}

.card-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
  margin-bottom: 0.9rem;
  color: rgba(255, 255, 255, 0.48);
  font-size: 0.8rem;
}

.card-meta span {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.card-meta .local-badge {
  border: 1px solid rgba(135, 242, 230, 0.26);
  border-radius: 999px;
  padding: 0.08rem 0.48rem;
  color: #87f2e6;
  background: rgba(135, 242, 230, 0.08);
}

.essay-edit,
.essay-delete {
  position: absolute;
  top: 1rem;
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.07);
  color: rgba(255, 255, 255, 0.56);
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease, background 0.2s ease;
}

.essay-edit {
  right: 3.75rem;
}

.essay-delete {
  right: 1rem;
}

.essay-edit:hover {
  border-color: rgba(135, 242, 230, 0.36);
  background: rgba(19, 78, 74, 0.3);
  color: #87f2e6;
}

.essay-delete:hover {
  border-color: rgba(248, 113, 113, 0.42);
  background: rgba(127, 29, 29, 0.3);
  color: #fca5a5;
}

.article-card h2 {
  margin: 0;
  color: #fff;
  font-size: 1.25rem;
  line-height: 1.35;
}

.article-card p {
  margin: 0.75rem 0 0;
  color: rgba(255, 255, 255, 0.62);
  line-height: 1.7;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}

.tag-row span {
  border: 1px solid rgba(135, 242, 230, 0.28);
  border-radius: 8px;
  padding: 0.25rem 0.55rem;
  color: #87f2e6;
  font-size: 0.76rem;
  background: rgba(135, 242, 230, 0.06);
}

.reader-panel {
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  padding: clamp(1.4rem, 3vw, 2.4rem);
  background: rgba(8, 12, 14, 0.82);
  backdrop-filter: blur(20px);
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.34);
}

.reader-back {
  height: 2.4rem;
  padding: 0 0.85rem;
  border-radius: 8px;
  font-size: 0.78rem;
}

.reader-title {
  display: flex;
  gap: 0.9rem;
  align-items: flex-start;
  margin: 1.8rem 0 1.6rem;
  padding-bottom: 1.4rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  color: #87f2e6;
}

.reader-title p {
  margin: 0 0 0.35rem;
  color: rgba(255, 255, 255, 0.48);
  font-size: 0.82rem;
}

.reader-title h2 {
  margin: 0;
  color: #fff;
  font-size: clamp(1.8rem, 3vw, 2.55rem);
  line-height: 1.2;
}

.reader-body {
  color: rgba(255, 255, 255, 0.82);
  font-size: 1.02rem;
  line-height: 1.95;
}

.reader-body :deep(h1),
.reader-body :deep(h2),
.reader-body :deep(h3) {
  color: #fff;
  line-height: 1.3;
  margin: 2rem 0 0.85rem;
}

.reader-body :deep(p) {
  margin: 1rem 0;
}

.reader-body :deep(a) {
  color: #87f2e6;
}

.reader-body :deep(blockquote) {
  margin: 1.4rem 0;
  padding: 0.75rem 1rem;
  border-left: 3px solid #87f2e6;
  background: rgba(135, 242, 230, 0.07);
  color: rgba(255, 255, 255, 0.74);
}

.reader-body :deep(ul) {
  padding-left: 1.3rem;
}

.reader-body :deep(li) {
  margin: 0.45rem 0;
}

.reader-body :deep(code) {
  border-radius: 6px;
  padding: 0.12rem 0.35rem;
  background: rgba(255, 255, 255, 0.1);
  color: #f9eb75;
}

.reader-body :deep(pre) {
  overflow-x: auto;
  border-radius: 8px;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.45);
}

.reader-body :deep(pre code) {
  padding: 0;
  background: transparent;
}

.reader-body :deep(hr) {
  border: 0;
  height: 1px;
  margin: 2rem 0;
  background: rgba(255, 255, 255, 0.12);
}

@media (max-width: 820px) {
  .navbar-v2 {
    padding: 1rem 1.2rem;
  }

  .nav-links-v2 {
    gap: 1rem;
    font-size: 0.9rem;
  }

  .brand-btn span {
    display: none;
  }

  .essays-shell {
    width: min(100% - 32px, 680px);
    padding-top: 3.8rem;
  }

  .content-grid.with-reader {
    grid-template-columns: 1fr;
  }

  .composer-row {
    grid-template-columns: 1fr;
  }

  .composer-actions {
    flex-direction: column-reverse;
  }

  .composer-actions .reader-back,
  .composer-actions .save-btn {
    width: 100%;
  }
}
</style>
