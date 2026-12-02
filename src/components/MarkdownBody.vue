<script setup>
defineProps({ html: { type: String, required: true } })
</script>

<template>
  <div class="markdown-body" v-html="html"></div>
</template>

<style scoped>
.markdown-body {
  min-width: 0;
  overflow-wrap: anywhere;
  color: rgba(255, 255, 255, 0.82);
  font-size: 1.02rem;
  line-height: 1.95;
}

.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3) {
  color: #fff;
  line-height: 1.3;
  margin: 2rem 0 0.85rem;
}

.markdown-body :deep(p) {
  margin: 1rem 0;
}

.markdown-body :deep(a) {
  color: #87f2e6;
}

.markdown-body :deep(blockquote) {
  margin: 1.4rem 0;
  padding: 0.75rem 1rem;
  border-left: 3px solid #87f2e6;
  background: rgba(135, 242, 230, 0.07);
  color: rgba(255, 255, 255, 0.74);
}

.markdown-body :deep(ul) {
  padding-left: 1.3rem;
}

.markdown-body :deep(li) {
  margin: 0.45rem 0;
}

.markdown-body :deep(code) {
  border-radius: 6px;
  padding: 0.12rem 0.35rem;
  background: rgba(255, 255, 255, 0.1);
  color: #f9eb75;
}

.markdown-body :deep(pre) {
  overflow-x: auto;
  border-radius: 8px;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.45);
}

.markdown-body :deep(pre code) {
  padding: 0;
  background: transparent;
}

.markdown-body :deep(hr) {
  border: 0;
  height: 1px;
  margin: 2rem 0;
  background: rgba(255, 255, 255, 0.12);
}

</style>
