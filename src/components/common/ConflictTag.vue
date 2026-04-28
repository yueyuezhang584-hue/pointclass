<script setup lang="ts">
interface Props {
  type: string
  count: number
}

defineProps<Props>()
</script>

<template>
  <span class="conflict-tag">
    <el-icon><Warning /></el-icon>
    {{ count }} 个冲突
  </span>
</template>

<style scoped>
.conflict-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background-color: #fde2e2;
  color: #F56C6C;
  border-radius: 4px;
  font-size: 12px;
}
</style>
