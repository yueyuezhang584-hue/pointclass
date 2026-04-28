<script setup lang="ts">
import type { TimetableEntry } from '@/types'
import { User, Location } from '@element-plus/icons-vue'

interface Props {
  item: TimetableEntry
}

defineProps<Props>()
</script>

<template>
  <div :class="['schedule-card', `status-${item.status}`]">
    <div class="course-name">{{ item.courseName }}</div>
    <div class="info">
      <div class="teacher">
        <el-icon><User /></el-icon>
        {{ item.teacherName }}
      </div>
      <div class="classroom">
        <el-icon><Location /></el-icon>
        {{ item.classroomName }}
      </div>
    </div>
    <div class="time-slot">{{ item.startTime }} - {{ item.endTime }}</div>
  </div>
</template>

<style scoped>
.schedule-card {
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 12px;
  height: 100%;
  min-height: 80px;
  transition: all 0.3s;
}

.schedule-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.schedule-card.status-conflict {
  border-color: #F56C6C;
  background-color: #fef0f0;
}

.schedule-card.status-selected {
  border-color: #409EFF;
  background-color: #ecf5ff;
}

.course-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 8px;
}

.info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: #606266;
  margin-bottom: 8px;
}

.info > div {
  display: flex;
  align-items: center;
  gap: 4px;
}

.time-slot {
  font-size: 11px;
  color: #909399;
}
</style>