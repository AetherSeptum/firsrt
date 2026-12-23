<script setup lang="ts">
defineProps<{
  title: string
}>()
</script>

<template>
  <section class="page-placeholder">
    <h1>{{ title }}</h1>
    <div class="empty-box">页面待开发</div>
  </section>
</template>

<style scoped>
.page-placeholder h1 {
  margin: 0 0 16px;
  font-size: 22px;
  color: var(--ink);
}

.empty-box {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 320px;
  border: 1px dashed var(--line);
  border-radius: var(--radius);
  background: var(--card);
  color: var(--muted);
  font-size: 13.5px;
}
</style>
