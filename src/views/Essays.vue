<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, BookOpen, CalendarDays, Clock3, Feather, Home } from 'lucide-vue-next'
import { loadMarkdownArticles } from '@/lib/markdown'
import MarkdownBody from '@/components/MarkdownBody.vue'
import FallingStarsBg from '../components/ui/bg-falling-stars/FallingStarsBg.vue'

const router = useRouter()
const route = useRoute()
const articleRef = ref(null)

const modules = import.meta.glob('../content/essays/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const articles = computed(() => loadMarkdownArticles(modules))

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
      </section>

      <section class="content-grid" :class="{ 'with-reader': selectedPost }">
        <div class="article-list">
          <p v-if="!articles.length">暂无随笔。</p>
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
          <MarkdownBody :html="selectedPost.html" />
        </article>
      </section>
    </main>
  </div>
</template>

<style scoped>
.essays-root {
  position: relative;
  min-height: 100vh;
  width: 100%;
  overflow-x: clip;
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
