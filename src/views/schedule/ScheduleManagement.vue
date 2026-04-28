<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useTaskStore } from '@/stores/task'
import { useTimetableStore } from '@/stores/timetable'
import type { TimetableEntry } from '@/types'
import { View, Delete, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { mockApi } from '@/utils/mock'

const taskStore = useTaskStore()
const timetableStore = useTimetableStore()

const selectedPlan = ref<string>('')
const loading = ref(false)
const timetableEntries = ref<TimetableEntry[]>([])

const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

// 按天分组显示课表
const timetableByDay = computed(() => {
  const result: Record<number, TimetableEntry[]> = {}
  for (let day = 1; day <= 7; day++) {
    result[day] = timetableEntries.value
      .filter(e => e.dayOfWeek === day)
      .sort((a, b) => a.seq - b.seq)
  }
  return result
})

// 获取节次名称
const getSlotName = (seq: number) => {
  const monday = timetableStore.timetables.find(t => t.dayOfWeek === 1)
  if (!monday) return `第${seq}节`
  const slot = monday.timeSlots.find(s => s.seq === seq)
  return slot?.name || `第${seq}节`
}

// 加载选中计划的课表
const loadTimetable = async (planId: string) => {
  loading.value = true
  try {
    const result = await mockApi.getWeekTimetable(planId)
    timetableEntries.value = result.entries
  } finally {
    loading.value = false
  }
}

// 选择计划
const handlePlanChange = async () => {
  if (selectedPlan.value) {
    await loadTimetable(selectedPlan.value)
  }
}

// 查看详情
const handleViewDetail = (entry: TimetableEntry) => {
  ElMessage.info(`课程: ${entry.courseName}, 教师: ${entry.teacherName}, 教室: ${entry.classroomName}`)
}

// 删除课表条目
const handleDeleteEntry = async (id: string) => {
  try {
    await ElMessageBox.confirm('确定要删除此课表条目吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    timetableEntries.value = timetableEntries.value.filter(e => e.id !== id)
    ElMessage.success('删除成功')
  } catch {
    // 用户取消
  }
}

// 生成课表（模拟）
const handleGenerate = async () => {
  if (!selectedPlan.value) {
    ElMessage.warning('请先选择排课计划')
    return
  }
  loading.value = true
  try {
    await mockApi.getWeekTimetable(selectedPlan.value)
    await loadTimetable(selectedPlan.value)
    ElMessage.success('课表生成成功')
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await taskStore.fetchPlans()
  await timetableStore.fetchTimetables()

  if (taskStore.planList.length > 0) {
    selectedPlan.value = taskStore.planList[0].id
    await loadTimetable(selectedPlan.value)
  }
})
</script>

<template>
  <div class="schedule-management">
    <div class="header">
      <h3>排课管理</h3>
      <div class="header-actions">
        <el-select v-model="selectedPlan" placeholder="选择排课计划" style="width: 200px" @change="handlePlanChange">
          <el-option
            v-for="plan in taskStore.planList"
            :key="plan.id"
            :label="plan.name"
            :value="plan.id"
          />
        </el-select>
        <el-button type="primary" @click="handleGenerate" :loading="loading">
          <el-icon><Refresh /></el-icon>
          生成课表
        </el-button>
      </div>
    </div>

    <!-- 课表展示 -->
    <div class="timetable-grid" v-loading="loading">
      <div v-for="day in 7" :key="day" class="day-column" :class="{ 'is-weekend': day > 5 }">
        <div class="day-header">{{ weekDays[day - 1] }}</div>
        <div class="day-content">
          <div
            v-for="entry in timetableByDay[day]"
            :key="entry.id"
            class="timetable-entry"
            :class="{ 'has-conflict': entry.status === 'conflict' }"
          >
            <div class="entry-slot">{{ getSlotName(entry.seq) }}</div>
            <div class="entry-course">{{ entry.courseName }}</div>
            <div class="entry-info">
              <span>{{ entry.teacherName }}</span>
              <span>{{ entry.classroomName }}</span>
            </div>
            <div class="entry-actions">
              <el-button size="small" @click="handleViewDetail(entry)">
                <el-icon><View /></el-icon>
              </el-button>
              <el-button size="small" type="danger" @click="handleDeleteEntry(entry.id)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
            <div v-if="entry.status === 'conflict'" class="conflict-tag">冲突</div>
          </div>
          <el-empty v-if="!timetableByDay[day]?.length" description="无课" />
        </div>
      </div>
    </div>

    <!-- 统计信息 -->
    <div class="stats-bar">
      <span>总课程数: <strong>{{ timetableEntries.length }}</strong></span>
      <span>冲突数: <strong class="conflict">{{ timetableEntries.filter(e => e.status === 'conflict').length }}</strong></span>
    </div>
  </div>
</template>

<style scoped>
.schedule-management { height: 100%; display: flex; flex-direction: column; }

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 12px;
}

.header h3 { margin: 0; }

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.timetable-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 12px;
  flex: 1;
  overflow-y: auto;
}

.day-column {
  background: #f5f7fa;
  border-radius: 8px;
  min-height: 400px;
  display: flex;
  flex-direction: column;
}

.day-column.is-weekend {
  background: #f0f0f0;
}

.day-header {
  font-weight: 600;
  text-align: center;
  padding: 12px;
  background: #fff;
  border-radius: 8px 8px 0 0;
  border-bottom: 2px solid #e4e7ed;
}

.day-content {
  flex: 1;
  padding: 8px;
}

.timetable-entry {
  background: #fff;
  border-radius: 6px;
  padding: 10px;
  margin-bottom: 8px;
  border-left: 3px solid #409eff;
  position: relative;
}

.timetable-entry.has-conflict {
  border-left-color: #f56c6c;
  background: #fef0f0;
}

.entry-slot {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.entry-course {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 6px;
  color: #303133;
}

.entry-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 12px;
  color: #606266;
}

.entry-actions {
  display: flex;
  gap: 4px;
  margin-top: 8px;
  opacity: 0;
  transition: opacity 0.2s;
}

.timetable-entry:hover .entry-actions {
  opacity: 1;
}

.conflict-tag {
  position: absolute;
  top: 8px;
  right: 8px;
  background: #f56c6c;
  color: #fff;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 4px;
}

.stats-bar {
  display: flex;
  gap: 24px;
  padding: 12px 16px;
  background: #fff;
  border-radius: 8px;
  margin-top: 12px;
}

.stats-bar span {
  color: #606266;
  font-size: 13px;
}

.stats-bar strong {
  color: #303133;
  margin-left: 4px;
}

.stats-bar .conflict {
  color: #f56c6c;
}
</style>