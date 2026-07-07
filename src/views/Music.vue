<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, BookOpen, CalendarDays, Music2, Pencil, Plus, Sparkles, Trash2 } from 'lucide-vue-next'
import CardBody from '@/components/ui/card-3d/CardBody.vue'
import CardContainer from '@/components/ui/card-3d/CardContainer.vue'
import CardItem from '@/components/ui/card-3d/CardItem.vue'
import FallingStarsBg from '../components/ui/bg-falling-stars/FallingStarsBg.vue'

const router = useRouter()

// 1. 核心状态
const songs = ref([])
const currentIndex = ref(0)
const currentSection = ref(1) // 侧边圆点指示器
const radius = 350      
const tiltAmount = 40   

// 2. 获取数据 (真·持久化方案)
const learningModules = ref([
  {
    id: 'practice',
    title: '练琴',
    description: '曲目、技巧、节拍和每日手感。',
    accent: '#87f2e6',
    records: [
      {
        id: 1,
        date: '2026-06-13',
        title: '音阶与琶音',
        content: 'C 大调双手慢速练习，重点保持手腕放松和节拍稳定。'
      },
      {
        id: 2,
        date: '2026-06-12',
        title: '曲目分段练习',
        content: '拆开副歌部分，先处理左手伴奏型，再合手放慢速度。'
      }
    ]
  },
  {
    id: 'theory',
    title: '乐理',
    description: '和声、视唱、节奏型与听感整理。',
    accent: '#ffd166',
    records: [
      {
        id: 1,
        date: '2026-06-13',
        title: '三和弦转位',
        content: '整理原位、第一转位、第二转位的低音变化，尝试在键盘上快速定位。'
      },
      {
        id: 2,
        date: '2026-06-11',
        title: '节奏听辨',
        content: '练习附点节奏和切分节奏，先拍手再写谱，准确率比上次更稳定。'
      }
    ]
  }
])
const selectedModuleId = ref('')
const newModule = ref({ title: '', description: '' })
const newRecord = ref({ date: new Date().toISOString().slice(0, 10), title: '', content: '' })
const selectedModule = computed(() => learningModules.value.find((item) => item.id === selectedModuleId.value))

const moduleIcon = (id) => (id === 'practice' ? Music2 : BookOpen)

const addModule = () => {
  const title = newModule.value.title.trim()
  const description = newModule.value.description.trim()
  if (!title) return

  learningModules.value.push({
    id: `module-${Date.now()}`,
    title,
    description: description || '新的音乐学习模块。',
    accent: '#c4f1be',
    records: []
  })
  newModule.value = { title: '', description: '' }
}

const deleteModule = (id) => {
  const module = learningModules.value.find((item) => item.id === id)
  if (!module || !window.confirm(`确定删除「${module.title}」模块吗？其中的记录也会一起删除。`)) return

  learningModules.value = learningModules.value.filter((item) => item.id !== id)
  if (selectedModuleId.value === id) {
    selectedModuleId.value = ''
  }
}

const editModule = (id) => {
  const module = learningModules.value.find((item) => item.id === id)
  if (!module) return

  const title = window.prompt('修改模块名称', module.title)
  if (title === null || !title.trim()) return
  const description = window.prompt('修改模块说明', module.description)
  if (description === null) return

  module.title = title.trim()
  module.description = description.trim() || module.description
}

const addRecord = () => {
  if (!selectedModule.value) return
  const title = newRecord.value.title.trim()
  const content = newRecord.value.content.trim()
  if (!title || !content) return

  selectedModule.value.records.unshift({
    id: Date.now(),
    date: newRecord.value.date || new Date().toISOString().slice(0, 10),
    title,
    content
  })
  newRecord.value = { date: new Date().toISOString().slice(0, 10), title: '', content: '' }
}

const deleteRecord = (recordId) => {
  if (!selectedModule.value || !window.confirm('确定删除这条学习记录吗？')) return

  selectedModule.value.records = selectedModule.value.records.filter((record) => record.id !== recordId)
}

const editRecord = (recordId) => {
  const record = selectedModule.value?.records.find((item) => item.id === recordId)
  if (!record) return

  const date = window.prompt('修改日期', record.date)
  if (date === null) return
  const title = window.prompt('修改标题', record.title)
  if (title === null || !title.trim()) return
  const content = window.prompt('修改内容', record.content)
  if (content === null || !content.trim()) return

  record.date = date.trim() || record.date
  record.title = title.trim()
  record.content = content.trim()
}

onMounted(async () => {
  const savedModules = localStorage.getItem('music-learning-modules')
  if (savedModules) {
    try {
      learningModules.value = JSON.parse(savedModules)
    } catch (error) {
      console.error('加载音乐学习记录失败:', error)
    }
  }

  try {
    const response = await fetch('./music-data.json')
    const data = await response.json()
    songs.value = data
  } catch (error) {
    console.error('加载音乐数据失败:', error)
  }

  // 监听滚动实现侧边点同步
  const container = document.querySelector('.snap-container')
  container.addEventListener('scroll', (e) => {
    const scrollTop = e.target.scrollTop
    const windowHeight = window.innerHeight
    currentSection.value = Math.round(scrollTop / windowHeight) + 1
  })
})

// 3. 3D 样式计算
watch(
  learningModules,
  (modules) => {
    localStorage.setItem('music-learning-modules', JSON.stringify(modules))
  },
  { deep: true }
)

const getCardStyle = (index) => {
  const n = songs.value.length
  if (n === 0) return {}
  const angle = (index - currentIndex.value) * (360 / n)
  const radian = (angle * Math.PI) / 180
  const translateY = Math.cos(radian) * tiltAmount 
  
  return {
    transform: `rotateY(${angle}deg) translateZ(${radius}px) translateY(${translateY}px)`,
    zIndex: Math.round(Math.cos(radian) * 100),
    opacity: Math.cos(radian) < -0.6 ? 0.3 : 1,
    transition: 'all 0.8s cubic-bezier(0.25, 1, 0.5, 1)'
  }
}

const next = () => currentIndex.value++
const prev = () => currentIndex.value--
const toggleFlip = (index) => {
  songs.value[index].isFlipped = !songs.value[index].isFlipped
}

// 导航逻辑
const scrollToSection = (index) => {
  const container = document.querySelector('.snap-container')
  container.scrollTo({ top: (index - 1) * window.innerHeight, behavior: 'smooth' })
}
</script>

<template>
  <div class="music-root">
    <div class="side-dots">
      <div v-for="i in 3" :key="i" class="dot" :class="{ active: currentSection === i }" @click="scrollToSection(i)"></div>
    </div>

    <div class="snap-container">
      <section class="section section-1">
        <FallingStarsBg :color="'#FFF'" :count="150" class="absolute inset-0" />
        <div class="hero-box">
          <div class="vinyl-record">
            <div class="vinyl-disk"></div>
          </div>
          <h1 class="fade-in-text">MUSIC GARDEN</h1>
          <p class="subtitle">旋律于此生长，灵魂在此栖息</p>
        </div>
        <div class="scroll-indicator">Scroll Down</div>
      </section>

      <section class="section section-2">
        <header class="navbar-v2">
            <div class="header-left cursor-pointer" @click="router.push('/')">
            <span class="site-name-v2">Zleeper</span>
            </div>
          <nav class="nav-links-v2">
            <a @click="router.push('/learning')">学习</a>
            <a class="active">音乐</a>
            <a @click="router.push('/essays')">随笔</a>
            <a @click="router.push('/sports')">运动</a>
          </nav>
        </header>

        <div class="content-box">
          <div class="header-title-box">
            <h2 class="section-title">最近在听</h2>
            <div class="title-underline"></div>
          </div>

          <div class="carousel-container">
            <div class="carousel-stage">
              <div v-for="(song, index) in songs" :key="song.id" class="card-wrapper" :style="getCardStyle(index)">
                <CardContainer>
                  <CardBody 
                    class="relative w-[14rem] h-[20rem] transition-all duration-700 cursor-pointer shadow-2xl"
                    :class="[song.isFlipped ? '[transform:rotateY(180deg)]' : '']"
                    style="transform-style: preserve-3d;" 
                    @click.stop="toggleFlip(index)"
                  >
                    <div class="w-full h-full relative" style="transform-style: preserve-3d;">
                      <div class="card-front absolute inset-0 w-full h-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-5" style="backface-visibility: hidden;">
                        <CardItem :translateZ="60" class="w-full">
                          <img :src="song.cover || 'https://via.placeholder.com/300'" class="aspect-square w-full object-cover rounded-2xl shadow-lg" />
                        </CardItem>
                        <CardItem :translateZ="80" class="text-2xl font-bold text-white mt-8 tracking-tight font-mont">
                          {{ song.title }}
                        </CardItem>
                        <CardItem :translateZ="50" class="text-white/40 text-sm mt-2 uppercase tracking-widest">
                          {{ song.artist }}
                        </CardItem>
                      </div>
                      <div class="card-back absolute inset-0 w-full h-full flex flex-col justify-center items-center p-8 text-center bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl" style="backface-visibility: hidden; transform: rotateY(180deg);">
                        <div class="quote-icon">“</div>
                        <CardItem :translateZ="100" class="text-base leading-relaxed text-gray-200 font-light italic">
                          {{ song.review || '暂无感受...' }}
                        </CardItem>
                        <div class="quote-icon rotate-180">“</div>
                      </div>
                    </div>
                  </CardBody>
                </CardContainer>
              </div>
            </div>
          </div>

          <div class="advanced-controls" v-if="songs.length > 0">
            <button @click="prev" class="ctrl-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
                </svg>
            </button>
            
            <div class="counter">
                <span class="curr">{{ (currentIndex % songs.length + songs.length) % songs.length + 1 }}</span>
                <span class="sep">/</span>
                <span class="total">{{ songs.length }}</span>
            </div>

            <button @click="next" class="ctrl-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
            </button>
         </div>
        </div>
      </section>

      <section class="section section-3">
        <div class="learning-panel">
          <div v-if="!selectedModule" class="learning-overview">
            <div class="learning-heading">
              <span class="eyebrow"><Sparkles :size="16" /> Music Study</span>
              <h2>音乐学习记录</h2>
              <p>把练琴、乐理和之后新增的方向都收进这里。</p>
            </div>

            <div class="module-grid">
              <article
                v-for="module in learningModules"
                :key="module.id"
                class="module-card"
                role="button"
                tabindex="0"
                :style="{ '--accent': module.accent }"
                @click="selectedModuleId = module.id"
                @keydown.enter="selectedModuleId = module.id"
              >
                <span class="module-icon">
                  <component :is="moduleIcon(module.id)" :size="24" />
                </span>
                <span class="module-copy">
                  <strong>{{ module.title }}</strong>
                  <small>{{ module.description }}</small>
                </span>
                <span class="record-count">{{ module.records.length }} 条</span>
                <button class="edit-btn module-edit" type="button" title="编辑模块" @click.stop="editModule(module.id)">
                  <Pencil :size="16" />
                </button>
                <button class="delete-btn module-delete" type="button" title="删除模块" @click.stop="deleteModule(module.id)">
                  <Trash2 :size="16" />
                </button>
              </article>
            </div>

            <form class="add-module-form" @submit.prevent="addModule">
              <input v-model="newModule.title" type="text" placeholder="新模块名称" />
              <input v-model="newModule.description" type="text" placeholder="模块说明" />
              <button class="icon-action" type="submit" title="添加模块">
                <Plus :size="18" />
              </button>
            </form>
          </div>

          <div v-else class="module-detail">
            <div class="detail-topbar">
              <button class="back-btn" type="button" @click="selectedModuleId = ''" title="返回模块列表">
                <ArrowLeft :size="20" />
              </button>
              <div>
                <span class="eyebrow"><CalendarDays :size="16" /> Learning Log</span>
                <h2>{{ selectedModule.title }}</h2>
              </div>
            </div>

            <form class="add-record-form" @submit.prevent="addRecord">
              <input v-model="newRecord.date" type="date" />
              <input v-model="newRecord.title" type="text" placeholder="记录标题" />
              <textarea v-model="newRecord.content" rows="3" placeholder="写下今天的学习细节"></textarea>
              <button type="submit">
                <Plus :size="18" />
                添加记录
              </button>
            </form>

            <div class="record-list">
              <article v-for="record in selectedModule.records" :key="record.id" class="record-item">
                <div class="record-head">
                  <time>{{ record.date }}</time>
                  <button class="edit-btn" type="button" title="编辑记录" @click="editRecord(record.id)">
                  <Pencil :size="15" />
                </button>
                  <button class="delete-btn" type="button" title="删除记录" @click="deleteRecord(record.id)">
                  <Trash2 :size="15" />
                  </button>
                </div>
                <h3>{{ record.title }}</h3>
                <p>{{ record.content }}</p>
              </article>
              <div v-if="selectedModule.records.length === 0" class="empty-records">
                还没有记录，先写下第一条。
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* 1. 基础布局容器 */
.music-root { height: 100vh; width: 100vw; background: #000; overflow: hidden; }
.snap-container {
  height: 100vh; width: 100vw; overflow-y: scroll; scroll-snap-type: y mandatory; scrollbar-width: none;
}
.snap-container::-webkit-scrollbar { display: none; }
.section {
  height: 100vh; width: 100%; scroll-snap-align: start; position: relative;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
}

/* 2. 第一页：封面页样式 */
.section-1 { background: radial-gradient(circle at center, #111 0%, #000 100%); }
.hero-box { z-index: 10; text-align: center; }
.fade-in-text {
  font-family: 'Montserrat', sans-serif; font-size: 3.5rem; font-weight: 500;
  letter-spacing: 0.6em; color: white; margin-top: 40px;
  animation: reveal 1.8s cubic-bezier(0.77, 0, 0.175, 1);
}
.subtitle { font-family: 'Montserrat', sans-serif; color: #87f2e6; letter-spacing: 0.3em; margin-top: 10px; opacity: 0.8; }

.vinyl-record {
  width: 200px; height: 200px;
  border-radius: 50%;
  margin: 0 auto;
  background: repeating-radial-gradient(#222, #000 2px, #222 4px);
  position: relative;
  /* 关键点：将两个动画组合起来（旋转和呼吸） */
  animation: 
    rotate 10s linear infinite,
    vinyl-breathe 4s ease-in-out infinite; 
}
.vinyl-disk {
  position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
  width: 70px; height: 70px; border-radius: 50%; background: #87f2e6; border: 4px solid #000;
}

/* 3. 第二页：3D 音乐环样式 */
.section-2 { background-color: #000; }
.navbar-v2 {
  position: absolute; top: 0; width: 100%; display: flex; justify-content: space-between;
  padding: 1.5rem 4rem; z-index: 100; background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(15px); border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.site-name-v2 { font-family: 'Montserrat', sans-serif; font-size: 1.4rem; font-weight: 700; color: white; letter-spacing: 0.1em; }
.nav-links-v2 { display: flex; gap: 3rem; }
.nav-links-v2 a { 
  font-family: 'Montserrat', sans-serif; color: rgba(255, 255, 255, 0.7); cursor: pointer; transition: 0.3s;
  position: relative; font-weight: 500;
}
.nav-links-v2 a.active, .nav-links-v2 a:hover { color: #87f2e6; }
.nav-links-v2 a.active::after {
  content: ''; position: absolute; bottom: -5px; left: 0; width: 100%; height: 2px; background: #87f2e6;
}

.content-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  /* 增加向上偏移或调整 margin，确保为下方控件留出空间 */
  margin-top: 60px; 
  gap: 20px; 
}

/* 也可以微调 3D 舞台的高度 */
.carousel-container {
  width: 100vw;
  height: 50vh; /* 从 55vh 稍微缩小到 50vh */
  display: flex;
  align-items: center;
  justify-content: center;
  transform-style: preserve-3d;
  perspective: 1500px;
}
.header-title-box { text-align: center; margin-bottom: 30px; }
.section-title { font-family: 'Montserrat', sans-serif; font-size: 2.2rem; font-weight: 800; letter-spacing: 8px; color: #fff; text-transform: uppercase; }
.title-underline { width: 50px; height: 4px; background: #87f2e6; margin: 15px auto 0; border-radius: 2px; }

/* 3D 舞台渲染修复 */
.carousel-container { width: 100vw; height: 55vh; display: flex; align-items: center; justify-content: center; transform-style: preserve-3d; perspective: 1500px; }
.carousel-stage { position: relative; width: 280px; height: 400px; transform-style: preserve-3d; }
.card-wrapper { position: absolute; inset: 0; transform-style: preserve-3d; }
:deep(.card-3d-container) { overflow: visible !important; }

/* 4. 第三页样式 */
.section-3 {
  background:
    radial-gradient(circle at 20% 15%, rgba(135, 242, 230, 0.18), transparent 28%),
    linear-gradient(135deg, #f7fbff 0%, #f4f0e8 48%, #eef8ef 100%);
  color: #111;
  padding: 7rem 5rem 4rem;
  align-items: stretch;
}

.learning-panel {
  width: min(1120px, 100%);
  height: min(720px, calc(100vh - 11rem));
  margin: 0 auto;
  overflow: hidden;
}

.learning-overview,
.module-detail {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.learning-heading {
  max-width: 640px;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: 'Montserrat', sans-serif;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  color: #008b83;
  text-transform: uppercase;
}

.learning-heading h2,
.module-detail h2 {
  margin-top: 12px;
  font-family: 'Montserrat', sans-serif;
  font-size: clamp(2rem, 5vw, 4.5rem);
  font-weight: 800;
  letter-spacing: 0;
  line-height: 1;
}

.learning-heading p {
  margin-top: 18px;
  color: rgba(17, 17, 17, 0.62);
  font-size: 1rem;
}

.module-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  margin-top: 42px;
}

.module-card {
  min-height: 150px;
  display: grid;
  grid-template-columns: 56px 1fr auto 40px 40px;
  align-items: center;
  gap: 18px;
  padding: 24px;
  border: 1px solid rgba(17, 17, 17, 0.1);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.62);
  color: #111;
  text-align: left;
  cursor: pointer;
  transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
}

.module-card:hover {
  transform: translateY(-4px);
  border-color: var(--accent);
  box-shadow: 0 18px 45px rgba(17, 17, 17, 0.12);
}

.module-icon {
  width: 56px;
  height: 56px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--accent);
  color: #111;
}

.module-copy {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.module-copy strong {
  font-size: 1.35rem;
}

.module-copy small {
  color: rgba(17, 17, 17, 0.58);
  line-height: 1.6;
}

.record-count {
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(17, 17, 17, 0.08);
  font-size: 0.78rem;
  white-space: nowrap;
}

.edit-btn,
.delete-btn {
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(17, 17, 17, 0.12);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.72);
  color: rgba(17, 17, 17, 0.56);
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease, background 0.2s ease;
}

.delete-btn:hover {
  border-color: rgba(220, 38, 38, 0.32);
  background: rgba(254, 226, 226, 0.9);
  color: #dc2626;
}

.edit-btn:hover {
  border-color: rgba(0, 139, 131, 0.28);
  background: rgba(209, 250, 244, 0.9);
  color: #008b83;
}

.module-edit,
.module-delete {
  justify-self: end;
}

.add-module-form {
  display: grid;
  grid-template-columns: minmax(140px, 220px) minmax(180px, 1fr) 44px;
  gap: 12px;
  margin-top: auto;
  padding-top: 28px;
}

.add-module-form input,
.add-record-form input,
.add-record-form textarea {
  width: 100%;
  border: 1px solid rgba(17, 17, 17, 0.12);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.72);
  padding: 12px 14px;
  color: #111;
  outline: none;
}

.add-module-form input:focus,
.add-record-form input:focus,
.add-record-form textarea:focus {
  border-color: #008b83;
  box-shadow: 0 0 0 3px rgba(0, 139, 131, 0.12);
}

.icon-action,
.back-btn {
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 50%;
  background: #111;
  color: #fff;
  cursor: pointer;
}

.detail-topbar {
  display: flex;
  align-items: flex-start;
  gap: 18px;
}

.add-record-form {
  display: grid;
  grid-template-columns: 170px 1fr 160px;
  gap: 12px;
  margin-top: 28px;
}

.add-record-form textarea {
  grid-column: 1 / 3;
  resize: none;
}

.add-record-form button {
  grid-row: 1 / 3;
  grid-column: 3;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 0;
  border-radius: 8px;
  background: #111;
  color: #fff;
  font-weight: 700;
  cursor: pointer;
}

.record-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 26px;
  padding-right: 8px;
  overflow: auto;
}

.record-item,
.empty-records {
  border: 1px solid rgba(17, 17, 17, 0.1);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.65);
  padding: 18px;
}

.record-item time {
  color: #008b83;
  font-size: 0.78rem;
  font-weight: 700;
}

.record-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.record-item h3 {
  margin-top: 8px;
  font-size: 1.05rem;
  font-weight: 800;
}

.record-item p {
  margin-top: 8px;
  color: rgba(17, 17, 17, 0.64);
  line-height: 1.65;
}

.empty-records {
  color: rgba(17, 17, 17, 0.55);
}

/* 5. 侧边点导航 */
.side-dots {
  position: fixed; right: 40px; top: 50%; transform: translateY(-50%); z-index: 1000;
  display: flex; flex-direction: column; gap: 15px;
}
.dot {
  width: 8px; height: 8px; background: rgba(255, 255, 255, 0.2); border-radius: 50%; cursor: pointer;
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.dot.active { background: #87f2e6; height: 30px; border-radius: 10px; }

/* 6. 通用动画 */
@keyframes rotate { from { transform: rotate(0); } to { transform: rotate(360deg); } }
@keyframes reveal {
  0% { opacity: 0; transform: translateY(20px); filter: blur(10px); }
  100% { opacity: 1; transform: translateY(0); filter: blur(0); }
}
.scroll-indicator {
  position: absolute; bottom: 40px; left: 50%; transform: translateX(-50%);
  font-family: 'Montserrat', sans-serif; font-size: 0.7rem; letter-spacing: 0.3em;
  opacity: 0.5; animation: bounce 2s infinite;
}
@keyframes bounce { 0%, 100% { transform: translate(-50%, 0); } 50% { transform: translate(-50%, -10px); } }

/* 7. 卡片细节 */
.font-mont { font-family: 'Montserrat', sans-serif; }
.quote-icon { font-size: 3rem; color: #87f2e6; opacity: 0.4; }
/* 1. 缩小按钮并确保点击灵敏 */
.advanced-controls {
  margin-top: 20px; /* 进一步拉开与卡片的距离 */
  display: flex;
  align-items: center;
  gap: 30px;        /* 缩短间距更精致 */
  z-index: 999;     /* 必须高于卡片容器 */
  position: relative;
  pointer-events: auto; /* 确保可点击 */
}

.ctrl-btn {
  width: 44px;      /* 从 56px 缩小 */
  height: 44px;
  border-radius: 50%;
  border: 1px solid rgba(255,255,255,0.15);
  background: rgba(255,255,255,0.08);
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  user-select: none;
}

.ctrl-btn:hover {
  background: #fff;
  color: #000;
  transform: scale(1.1);
}

.ctrl-btn:active {
  transform: scale(0.9); /* 点击反馈 */
}

.ctrl-btn svg {
  width: 18px;      /* 相应缩小图标 */
  height: 18px;
}

/* 2. 1/n 样式数字 */
.counter {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: 'Space Mono', 'Montserrat', monospace;
}

.curr {
  font-size: 1.8rem; /* 稍微缩小一点更协调 */
  font-weight: 800;
  color: #fff;
}

.sep {
  font-size: 1.2rem;
  color: rgba(255,255,255,0.3);
  margin: 0 2px;
}

.total {
  font-size: 1rem;
  color: rgba(255,255,255,0.5);
  transform: translateY(2px); /* 让总数稍微下沉一点点，形成错位美感 */
}

/* 3. 彻底防止 3D 容器遮挡 */
.carousel-container {
  pointer-events: none; /* 让点击穿透容器 */
}

/* 但要让卡片本身保持可点击（翻转） */
.card-wrapper {
  pointer-events: auto;
}
/* 呼吸发光动画 */
@keyframes vinyl-breathe {
  0%, 100% {
    box-shadow: 
      0 0 25px rgba(135, 242, 230, 0.5), 
      0 0 50px rgba(135, 242, 230, 0.2);
  }
  50% {
    box-shadow: 
      0 0 40px rgba(135, 242, 230, 0.8), 
      0 0 80px rgba(135, 242, 230, 0.4);
  }
}

@media (max-width: 820px) {
  .section-3 {
    padding: 5.5rem 1.2rem 2rem;
  }

  .learning-panel {
    height: calc(100vh - 7.5rem);
    overflow-y: auto;
  }

  .module-grid,
  .record-list {
    grid-template-columns: 1fr;
  }

  .module-card {
    grid-template-columns: 48px 1fr 38px 38px;
  }

  .module-icon {
    width: 48px;
    height: 48px;
  }

  .record-count {
    grid-column: 2;
    width: fit-content;
  }

  .module-delete {
    grid-column: 4;
    grid-row: 1 / 3;
  }

  .module-edit {
    grid-column: 3;
    grid-row: 1 / 3;
  }

  .add-module-form,
  .add-record-form {
    grid-template-columns: 1fr;
  }

  .add-record-form textarea,
  .add-record-form button {
    grid-column: auto;
    grid-row: auto;
  }

  .add-record-form button {
    min-height: 44px;
  }

  .side-dots {
    right: 18px;
  }
}
</style>
