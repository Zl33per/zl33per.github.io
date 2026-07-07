<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  BookOpen,
  CalendarDays,
  ChevronDown,
  CheckCircle2,
  ClipboardList,
  Home,
  Layers3,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-vue-next'
import FallingStarsBg from '../components/ui/bg-falling-stars/FallingStarsBg.vue'

const router = useRouter()
const activeTab = ref('notes')
const showNoteForm = ref(false)
const showPlanForm = ref(false)
const editingNoteId = ref(null)
const editingPlanId = ref(null)
const expandedNoteIds = ref([])

const notes = ref([
  {
    id: 1,
    title: 'Vue 组合式 API 梳理',
    subject: 'Frontend',
    date: '2026-06-13',
    summary: 'ref、computed、watch 更适合按状态关系组织逻辑，复杂页面里比 Options API 更容易拆分。',
    tags: ['Vue', 'Composition API'],
  },
  {
    id: 2,
    title: '英语阅读精读记录',
    subject: 'English',
    date: '2026-06-12',
    summary: '先扫文章结构，再逐段标出转折、例证和作者态度，最后整理可复用表达。',
    tags: ['Reading', 'Language'],
  },
])

const plans = ref([
  {
    id: 1,
    title: '前端工程化复盘',
    targetDate: '2026-06-20',
    focus: 'Vite 构建、路由拆分、组件复用',
    tasks: [
      { id: 1, text: '整理项目目录和构建流程', done: true },
      { id: 2, text: '复习 Vue Router 动态导入', done: true },
      { id: 3, text: '写一份组件拆分清单', done: false },
    ],
  },
  {
    id: 2,
    title: '每周阅读计划',
    targetDate: '2026-06-18',
    focus: '技术文章 + 人文随笔',
    tasks: [
      { id: 1, text: '完成 2 篇技术文章笔记', done: false },
      { id: 2, text: '摘录 5 个值得复用的句子', done: false },
    ],
  },
])

const noteDraft = ref({
  title: '',
  subject: '',
  date: new Date().toISOString().slice(0, 10),
  summary: '',
  tags: '',
})

const planDraft = ref({
  title: '',
  targetDate: new Date().toISOString().slice(0, 10),
  focus: '',
  tasks: '',
})

const totalTasks = computed(() => plans.value.reduce((sum, plan) => sum + plan.tasks.length, 0))
const doneTasks = computed(() =>
  plans.value.reduce((sum, plan) => sum + plan.tasks.filter((task) => task.done).length, 0)
)
const progressPercent = computed(() => {
  if (!totalTasks.value) return 0
  return Math.round((doneTasks.value / totalTasks.value) * 100)
})

const planProgress = (plan) => {
  if (!plan.tasks.length) return 0
  return Math.round((plan.tasks.filter((task) => task.done).length / plan.tasks.length) * 100)
}

const isNoteExpanded = (id) => expandedNoteIds.value.includes(id)

const toggleNote = (id) => {
  expandedNoteIds.value = isNoteExpanded(id)
    ? expandedNoteIds.value.filter((item) => item !== id)
    : [...expandedNoteIds.value, id]
}

const addNote = () => {
  const title = noteDraft.value.title.trim()
  const summary = noteDraft.value.summary.trim()
  if (!title || !summary) return

  const nextNote = {
    id: Date.now(),
    title,
    subject: noteDraft.value.subject.trim() || 'General',
    date: noteDraft.value.date || new Date().toISOString().slice(0, 10),
    summary,
    tags: noteDraft.value.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
  }

  if (editingNoteId.value) {
    const note = notes.value.find((item) => item.id === editingNoteId.value)
    if (note) Object.assign(note, { ...nextNote, id: note.id })
  } else {
    notes.value.unshift(nextNote)
  }

  noteDraft.value = {
    title: '',
    subject: '',
    date: new Date().toISOString().slice(0, 10),
    summary: '',
    tags: '',
  }
  editingNoteId.value = null
  showNoteForm.value = false
}

const editNote = (id) => {
  const note = notes.value.find((item) => item.id === id)
  if (!note) return

  editingNoteId.value = id
  noteDraft.value = {
    title: note.title,
    subject: note.subject,
    date: note.date,
    summary: note.summary,
    tags: note.tags.join(','),
  }
  showNoteForm.value = true
  activeTab.value = 'notes'
}

const deleteNote = (id) => {
  const note = notes.value.find((item) => item.id === id)
  if (!note || !window.confirm(`确定删除「${note.title}」吗？`)) return
  notes.value = notes.value.filter((item) => item.id !== id)
}

const addPlan = () => {
  const title = planDraft.value.title.trim()
  if (!title) return

  const taskList = planDraft.value.tasks
    .split('\n')
    .map((task) => task.trim())
    .filter(Boolean)
    .map((task, index) => ({
      id: Date.now() + index,
      text: task,
      done: false,
    }))

  const nextPlan = {
    id: Date.now(),
    title,
    targetDate: planDraft.value.targetDate || new Date().toISOString().slice(0, 10),
    focus: planDraft.value.focus.trim() || '阶段性学习目标',
    tasks: taskList.length ? taskList : [{ id: Date.now() + 1, text: '写下第一项任务', done: false }],
  }

  if (editingPlanId.value) {
    const plan = plans.value.find((item) => item.id === editingPlanId.value)
    if (plan) Object.assign(plan, { ...nextPlan, id: plan.id })
  } else {
    plans.value.unshift(nextPlan)
  }

  planDraft.value = {
    title: '',
    targetDate: new Date().toISOString().slice(0, 10),
    focus: '',
    tasks: '',
  }
  editingPlanId.value = null
  showPlanForm.value = false
}

const editPlan = (id) => {
  const plan = plans.value.find((item) => item.id === id)
  if (!plan) return

  editingPlanId.value = id
  planDraft.value = {
    title: plan.title,
    targetDate: plan.targetDate,
    focus: plan.focus,
    tasks: plan.tasks.map((task) => task.text).join('\n'),
  }
  showPlanForm.value = true
  activeTab.value = 'plans'
}

const deletePlan = (id) => {
  const plan = plans.value.find((item) => item.id === id)
  if (!plan || !window.confirm(`确定删除「${plan.title}」计划吗？`)) return
  plans.value = plans.value.filter((item) => item.id !== id)
}

const toggleTask = (planId, taskId) => {
  const plan = plans.value.find((item) => item.id === planId)
  const task = plan?.tasks.find((item) => item.id === taskId)
  if (task) task.done = !task.done
}

onMounted(() => {
  const savedNotes = localStorage.getItem('learning-notes')
  const savedPlans = localStorage.getItem('learning-plans')

  try {
    if (savedNotes) notes.value = JSON.parse(savedNotes)
    if (savedPlans) plans.value = JSON.parse(savedPlans)
  } catch (error) {
    console.error('加载学习数据失败:', error)
  }
})

watch(notes, (value) => localStorage.setItem('learning-notes', JSON.stringify(value)), { deep: true })
watch(plans, (value) => localStorage.setItem('learning-plans', JSON.stringify(value)), { deep: true })
</script>

<template>
  <div class="learning-root">
    <FallingStarsBg :color="'#FFF'" :count="130" class="absolute inset-0 z-0" />

    <header class="navbar-v2">
      <button class="brand-btn" type="button" @click="router.push('/')">
        <Home :size="18" />
        <span>Zleeper</span>
      </button>
      <nav class="nav-links-v2">
        <a class="active">学习</a>
        <a @click="router.push('/music')">音乐</a>
        <a @click="router.push('/essays')">随笔</a>
        <a @click="router.push('/sports')">运动</a>
      </nav>
    </header>

    <main class="learning-shell">
      <section class="learning-hero">
        <div class="hero-mark">
          <Sparkles :size="28" />
        </div>
        <p class="eyebrow">LEARNING SPACE</p>
        <h1>把输入整理成可继续生长的东西</h1>
        <p class="hero-copy">这里放笔记分享、阶段计划和每天一点点向前推进的证据。</p>

        <div class="stat-row">
          <div>
            <strong>{{ notes.length }}</strong>
            <span>Notes</span>
          </div>
          <div>
            <strong>{{ plans.length }}</strong>
            <span>Plans</span>
          </div>
          <div>
            <strong>{{ progressPercent }}%</strong>
            <span>Progress</span>
          </div>
        </div>
      </section>

      <section class="toolbar">
        <div class="tab-switch">
          <button type="button" :class="{ active: activeTab === 'notes' }" @click="activeTab = 'notes'">
            <BookOpen :size="18" />
            笔记分享
          </button>
          <button type="button" :class="{ active: activeTab === 'plans' }" @click="activeTab = 'plans'">
            <ClipboardList :size="18" />
            学习计划
          </button>
        </div>

        <button
          v-if="activeTab === 'notes'"
          class="primary-action"
          type="button"
          @click="showNoteForm = !showNoteForm"
        >
          <component :is="showNoteForm ? X : Plus" :size="18" />
            {{ showNoteForm ? '收起编辑' : '新增笔记' }}
        </button>
        <button v-else class="primary-action" type="button" @click="showPlanForm = !showPlanForm">
          <component :is="showPlanForm ? X : Plus" :size="18" />
          {{ showPlanForm ? '收起编辑' : '新增计划' }}
        </button>
      </section>

      <section v-if="activeTab === 'notes'" class="panel-area">
        <form v-if="showNoteForm" class="composer-panel" @submit.prevent="addNote">
          <div class="form-row">
            <label>
              <span>标题</span>
              <input v-model="noteDraft.title" type="text" placeholder="例如：CSS Grid 学习笔记" />
            </label>
            <label>
              <span>主题</span>
              <input v-model="noteDraft.subject" type="text" placeholder="Frontend / English / Math" />
            </label>
            <label>
              <span>日期</span>
              <input v-model="noteDraft.date" type="date" />
            </label>
          </div>
          <label>
            <span>摘要</span>
            <textarea v-model="noteDraft.summary" rows="4" placeholder="写下这份笔记最值得分享的内容"></textarea>
          </label>
          <label>
            <span>标签</span>
            <input v-model="noteDraft.tags" type="text" placeholder="用英文逗号分隔，例如：Vue,阅读" />
          </label>
          <div class="form-actions">
            <button class="ghost-action" type="button" @click="showNoteForm = false; editingNoteId = null">
              <X :size="18" />
              取消
            </button>
            <button class="primary-action" type="submit">
              <Save :size="18" />
              {{ editingNoteId ? '保存修改' : '保存笔记' }}
            </button>
          </div>
        </form>

        <div class="notes-grid">
          <article v-for="note in notes" :key="note.id" class="note-card">
            <button class="edit-btn" type="button" title="编辑笔记" @click="editNote(note.id)">
              <Pencil :size="16" />
            </button>
            <button class="delete-btn" type="button" title="删除笔记" @click="deleteNote(note.id)">
              <Trash2 :size="16" />
            </button>
            <div class="card-meta">
              <span><CalendarDays :size="14" />{{ note.date }}</span>
              <span><Layers3 :size="14" />{{ note.subject }}</span>
            </div>
            <h2>{{ note.title }}</h2>
            <p class="note-summary" :class="{ expanded: isNoteExpanded(note.id) }">{{ note.summary }}</p>
            <div class="tag-row" v-if="note.tags.length">
              <span v-for="tag in note.tags" :key="tag">{{ tag }}</span>
            </div>
            <button class="expand-note" type="button" @click="toggleNote(note.id)">
              <ChevronDown :size="16" :class="{ rotated: isNoteExpanded(note.id) }" />
              {{ isNoteExpanded(note.id) ? '收起' : '展开' }}
            </button>
          </article>
        </div>
      </section>

      <section v-else class="panel-area">
        <form v-if="showPlanForm" class="composer-panel" @submit.prevent="addPlan">
          <div class="form-row">
            <label>
              <span>计划名称</span>
              <input v-model="planDraft.title" type="text" placeholder="例如：一周算法练习" />
            </label>
            <label>
              <span>目标日期</span>
              <input v-model="planDraft.targetDate" type="date" />
            </label>
          </div>
          <label>
            <span>重点</span>
            <input v-model="planDraft.focus" type="text" placeholder="这轮计划主要解决什么" />
          </label>
          <label>
            <span>任务</span>
            <textarea v-model="planDraft.tasks" rows="5" placeholder="每行一个任务"></textarea>
          </label>
          <div class="form-actions">
            <button class="ghost-action" type="button" @click="showPlanForm = false; editingPlanId = null">
              <X :size="18" />
              取消
            </button>
            <button class="primary-action" type="submit">
              <Save :size="18" />
              {{ editingPlanId ? '保存修改' : '保存计划' }}
            </button>
          </div>
        </form>

        <div class="plans-grid">
          <article v-for="plan in plans" :key="plan.id" class="plan-card">
            <button class="edit-btn" type="button" title="编辑计划" @click="editPlan(plan.id)">
              <Pencil :size="16" />
            </button>
            <button class="delete-btn" type="button" title="删除计划" @click="deletePlan(plan.id)">
              <Trash2 :size="16" />
            </button>
            <div class="plan-head">
              <div>
                <span class="eyebrow small"><CalendarDays :size="14" />{{ plan.targetDate }}</span>
                <h2>{{ plan.title }}</h2>
                <p>{{ plan.focus }}</p>
              </div>
              <strong>{{ planProgress(plan) }}%</strong>
            </div>
            <div class="progress-track">
              <span :style="{ width: `${planProgress(plan)}%` }"></span>
            </div>
            <div class="task-list">
              <button
                v-for="task in plan.tasks"
                :key="task.id"
                class="task-item"
                type="button"
                :class="{ done: task.done }"
                @click="toggleTask(plan.id, task.id)"
              >
                <CheckCircle2 :size="18" />
                <span>{{ task.text }}</span>
              </button>
            </div>
          </article>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.learning-root {
  position: relative;
  min-height: 100vh;
  width: 100vw;
  overflow-x: hidden;
  background:
    radial-gradient(circle at 18% 8%, rgba(135, 242, 230, 0.16), transparent 28rem),
    radial-gradient(circle at 82% 4%, rgba(249, 235, 117, 0.08), transparent 22rem),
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
.ghost-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  cursor: pointer;
  font-family: 'Montserrat', sans-serif;
  font-weight: 700;
  letter-spacing: 0.06em;
  transition: all 0.25s ease;
}

.brand-btn {
  height: 2.5rem;
  padding: 0 0.95rem;
}

.brand-btn:hover,
.ghost-action:hover {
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

.learning-shell {
  position: relative;
  z-index: 1;
  width: min(1180px, calc(100% - 48px));
  margin: 0 auto;
  padding: 5.5rem 0 6rem;
}

.learning-hero {
  max-width: 820px;
  margin-bottom: 2.4rem;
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
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  margin: 1.35rem 0 0.6rem;
  color: #87f2e6;
  font-family: 'Montserrat', sans-serif;
  font-size: 0.78rem;
  letter-spacing: 0.28em;
  text-transform: uppercase;
}

.eyebrow.small {
  margin: 0 0 0.65rem;
  font-size: 0.74rem;
  letter-spacing: 0.12em;
}

.learning-hero h1 {
  margin: 0;
  font-size: clamp(2.2rem, 5vw, 4.2rem);
  line-height: 1.08;
  font-weight: 800;
  letter-spacing: 0;
}

.hero-copy {
  max-width: 620px;
  margin: 1rem 0 0;
  color: rgba(255, 255, 255, 0.64);
  font-size: 1rem;
  line-height: 1.8;
}

.stat-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 150px));
  gap: 0.85rem;
  margin-top: 1.7rem;
}

.stat-row div {
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.06);
}

.stat-row strong {
  display: block;
  font-size: 1.75rem;
  line-height: 1;
}

.stat-row span {
  display: block;
  margin-top: 0.45rem;
  color: rgba(255, 255, 255, 0.52);
  font-size: 0.78rem;
  text-transform: uppercase;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.2rem;
}

.tab-switch {
  display: inline-flex;
  gap: 0.4rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 0.35rem;
  background: rgba(255, 255, 255, 0.06);
}

.tab-switch button,
.primary-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  min-height: 2.65rem;
  border: 0;
  border-radius: 8px;
  padding: 0 1rem;
  cursor: pointer;
  font-weight: 800;
  transition: transform 0.25s ease, background 0.25s ease, color 0.25s ease;
}

.tab-switch button {
  background: transparent;
  color: rgba(255, 255, 255, 0.62);
}

.tab-switch button.active {
  background: #87f2e6;
  color: #061012;
}

.primary-action {
  background: #87f2e6;
  color: #061012;
}

.primary-action:hover,
.tab-switch button:hover {
  transform: translateY(-2px);
}

.panel-area {
  display: grid;
  gap: 1.2rem;
}

.composer-panel {
  display: grid;
  gap: 1rem;
  border: 1px solid rgba(135, 242, 230, 0.18);
  border-radius: 8px;
  padding: clamp(1rem, 2.5vw, 1.5rem);
  background: rgba(255, 255, 255, 0.07);
  backdrop-filter: blur(18px);
}

.form-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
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
  line-height: 1.7;
}

.composer-panel input:focus,
.composer-panel textarea:focus {
  border-color: #87f2e6;
  box-shadow: 0 0 0 3px rgba(135, 242, 230, 0.12);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

.ghost-action {
  min-height: 2.65rem;
  padding: 0 1rem;
}

.notes-grid,
.plans-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.note-card,
.plan-card {
  position: relative;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 1.35rem;
  background: rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(16px);
  transition: transform 0.25s ease, border-color 0.25s ease, background 0.25s ease;
}

.note-card:hover,
.plan-card:hover {
  transform: translateY(-4px);
  border-color: rgba(135, 242, 230, 0.62);
  background: rgba(135, 242, 230, 0.09);
}

.edit-btn,
.delete-btn {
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

.edit-btn {
  right: 3.75rem;
}

.delete-btn {
  right: 1rem;
}

.edit-btn:hover {
  border-color: rgba(135, 242, 230, 0.36);
  background: rgba(19, 78, 74, 0.3);
  color: #87f2e6;
}

.delete-btn:hover {
  border-color: rgba(248, 113, 113, 0.42);
  background: rgba(127, 29, 29, 0.3);
  color: #fca5a5;
}

.card-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
  padding-right: 5.8rem;
  margin-bottom: 0.9rem;
  color: rgba(255, 255, 255, 0.48);
  font-size: 0.8rem;
}

.card-meta span {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.note-card h2,
.plan-card h2 {
  margin: 0;
  color: #fff;
  font-size: 1.25rem;
  line-height: 1.35;
}

.note-card p,
.plan-card p {
  margin: 0.75rem 0 0;
  color: rgba(255, 255, 255, 0.62);
  line-height: 1.7;
}

.note-summary {
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.note-summary.expanded {
  display: block;
  overflow: visible;
}

.expand-note {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin-top: 1rem;
  border: 1px solid rgba(135, 242, 230, 0.22);
  border-radius: 8px;
  padding: 0.42rem 0.65rem;
  background: rgba(135, 242, 230, 0.06);
  color: #87f2e6;
  cursor: pointer;
  font-size: 0.78rem;
  font-weight: 800;
}

.expand-note svg {
  transition: transform 0.2s ease;
}

.expand-note svg.rotated {
  transform: rotate(180deg);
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

.plan-head {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding-right: 5.8rem;
}

.plan-head strong {
  flex: 0 0 auto;
  color: #87f2e6;
  font-size: 1.5rem;
}

.progress-track {
  height: 8px;
  margin: 1rem 0;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
}

.progress-track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #87f2e6;
  transition: width 0.25s ease;
}

.task-list {
  display: grid;
  gap: 0.55rem;
}

.task-item {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  width: 100%;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 0.72rem 0.8rem;
  background: rgba(0, 0, 0, 0.18);
  color: rgba(255, 255, 255, 0.72);
  text-align: left;
  cursor: pointer;
}

.task-item svg {
  flex: 0 0 auto;
  color: rgba(255, 255, 255, 0.32);
}

.task-item.done {
  border-color: rgba(135, 242, 230, 0.24);
  color: rgba(255, 255, 255, 0.42);
  text-decoration: line-through;
}

.task-item.done svg {
  color: #87f2e6;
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

  .learning-shell {
    width: min(100% - 32px, 680px);
    padding-top: 3.8rem;
  }

  .stat-row,
  .notes-grid,
  .plans-grid,
  .form-row {
    grid-template-columns: 1fr;
  }

  .toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .tab-switch,
  .primary-action {
    width: 100%;
  }

  .tab-switch button {
    flex: 1;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .form-actions button {
    width: 100%;
  }

  .card-meta,
  .plan-head {
    padding-right: 5.4rem;
  }

  .plan-head {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
