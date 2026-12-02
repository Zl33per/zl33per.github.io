# Zl33per's Blog

Welcome to Zleeper’s personal corner! This is a space where I document whimsical ideas and my latest explorations. Built with Vite and Vue, and powered by templates from Inspira UI. Feel free to look around!

## 用 Markdown 发布内容

- 学习笔记放在 `src/content/learning/`，显示在 Learning 的「笔记分享」。
- 随笔放在 `src/content/essays/`，显示在 Essays 页面。
- 支持子文件夹，例如 `src/content/learning/vue/reactivity.md`。

复制以下模板保存为 UTF-8 编码的 `.md` 文件，无需修改页面代码：

```md
---
title: 我的文章标题
date: 2026-12-02
subject: Frontend
tags: Vue, 学习
excerpt: 文章列表中显示的摘要。
---

# 我的文章标题

这里写正文，支持标题、段落、列表、引用、粗体、链接和代码块。
```

元信息均可省略：标题默认取正文的一级标题或文件名，摘要默认从正文提取。`subject` 用于学习笔记分类；`tags` 用英文或中文逗号分隔。日期使用 `YYYY-MM-DD`，列表按日期倒序排列。

默认使用相对文件路径作为文章标识；可选填 `slug: my-post` 固定随笔链接，同一目录下请保持唯一。

运行 `npm run dev` 时，新增或修改文件保存后会自动更新。线上站点是静态构建，添加文件后需要重新构建并部署（`npm run build`），才会对访问者生效。删除文章时直接删除对应 `.md` 文件再发布。

## 用 Markdown 发布学习计划

学习计划放在 `src/content/learning-plans/`，支持子文件夹，自动显示在 Learning 的「学习计划」中。例如：

```md
---
title: 本周学习计划
targetDate: 2026-12-09
focus: Vue 和前端工程化
---

# 本周学习计划

这里写计划的详细说明，也可以添加小标题、引用和代码块。

- [x] 整理已有笔记
- [ ] 学习组件通信
- [ ] 完成练习项目
```

`targetDate` 是截止日期，也可使用 `date`。`focus` 是简短说明，可省略。标题默认取正文一级标题或文件名。计划按日期倒序显示。

任务使用 `- [ ]` 表示未完成、`- [x]` 表示已完成，页面自动计算每个计划及总体进度。修改文件中的勾选状态即可更新进度，访问者无法在页面上修改或删除计划。普通正文也会渲染，代码块中的任务示例不会计入进度。

保存后本地开发自动更新，线上仍需重新构建并部署。页面不提供访问者上传或新增文章入口。
