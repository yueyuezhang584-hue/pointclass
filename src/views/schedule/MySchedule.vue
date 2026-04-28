<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useScheduleStore, type ScheduleViewType } from '@/stores/schedule'
import ScheduleCard from '@/components/common/ScheduleCard.vue'
import WeekSelector from '@/components/common/WeekSelector.vue'
import type { TimetableEntry } from '@/types'

const scheduleStore = useScheduleStore()

const activeTab = ref<ScheduleViewType>('course')
const selectedWeek = ref(1)

const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
const timeSlots = ['08:00-09:00', '09:00-10:00', '10:00-11:00', '14:00-15:00']

// 按时间和星期分组
const scheduleGrid = computed(() => {
  const grid: Record<string, Record<number, TimetableEntry[]>> = {}
  const entries = scheduleStore.weekTimetable?.entries || []
  timeSlots.forEach(slot => {
    grid[slot] = {}
    for (let day = 1; day <= 7; day++) {
      grid[slot][day] = entries.filter(item => item.startTime === slot.split('-')[0] && item.dayOfWeek === day)
    }
  })
  return grid
})

const handleTabChange = (tab: ScheduleViewType) => {
  activeTab.value = tab
  scheduleStore.setCurrentView(tab)
}

const handleWeekChange = (week: number) => {
  selectedWeek.value = week
  scheduleStore.setSelectedWeek(week)
}

onMounted(() => {
  scheduleStore.fetchMySchedule('sp1', selectedWeek.value)
})
</script>

<template>
  <div class="my-schedule">
    <div class="card-header">
      <el-radio-group v-model="activeTab" @change="handleTabChange">
        <el-radio-button value="course">课程表视图</el-radio-button>
        <el-radio-button value="class">班级课表</el-radio-button>
        <el-radio-button value="teacher">教师课表</el-radio-button>
      </el-radio-group>
      <WeekSelector :selected-week="selectedWeek" @change="handleWeekChange" />
    </div>

    <el-skeleton :loading="scheduleStore.loading" animated :rows="5">
      <template #default>
        <div class="schedule-container">
          <div class="schedule-grid">
            <!-- 表头：星期 -->
            <div class="grid-header">
              <div class="time-header"></div>
              <div v-for="day in weekDays" :key="day" class="day-header">
                {{ day }}
              </div>
            </div>

            <!-- 课表内容 -->
            <div v-for="slot in timeSlots" :key="slot" class="grid-row">
              <div class="time-label">{{ slot }}</div>
              <div v-for="day in 7" :key="day" class="day-cell">
                <ScheduleCard
                  v-for="item in scheduleGrid[slot]?.[day] || []"
                  :key="item.id"
                  :item="item"
                />
              </div>
            </div>
          </div>
        </div>
      </template>
    </el-skeleton>
  </div>
</template>

<style scoped>
.my-schedule {
  height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
}

.schedule-container {
  overflow-x: auto;
}

.schedule-grid {
  min-width: 800px;
}

.grid-header {
  display: grid;
  grid-template-columns: 100px repeat(7, 1fr);
  gap: 8px;
  margin-bottom: 8px;
}

.time-header {
  width: 100px;
}

.day-header {
  text-align: center;
  font-weight: 500;
  color: #606266;
  padding: 8px 0;
}

.grid-row {
  display: grid;
  grid-template-columns: 100px repeat(7, 1fr);
  gap: 8px;
  margin-bottom: 8px;
}

.time-label {
  width: 100px;
  font-size: 13px;
  color: #909399;
  padding: 8px 0;
  text-align: center;
}

.day-cell {
  min-height: 80px;
  background: #f5f7fa;
  border-radius: 4px;
  padding: 4px;
}
</style>