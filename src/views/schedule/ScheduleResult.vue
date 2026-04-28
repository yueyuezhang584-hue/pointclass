<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useTaskStore } from '@/stores/task'
import { useTimetableStore } from '@/stores/timetable'
import { useClassStore } from '@/stores/class'
import { useTeacherStore } from '@/stores/teacher'
import { useVenueStore } from '@/stores/venue'
import type { TimetableEntry } from '@/types'
import { Refresh, Edit, Warning } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { mockApi } from '@/utils/mock'

const taskStore = useTaskStore()
const timetableStore = useTimetableStore()
const classStore = useClassStore()
const teacherStore = useTeacherStore()
const venueStore = useVenueStore()

const selectedPlanId = ref<string>('')
const loading = ref(false)
const viewDimension = ref<'class' | 'teacher' | 'room'>('class')
const timetableEntries = ref<TimetableEntry[]>([])

const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

// 冲突列表
interface ConflictItem {
  id: string
  type: 'teacher' | 'class' | 'room'
  priority: number
  message: string
  entry1: TimetableEntry
  entry2: TimetableEntry
}

const conflictList = ref<ConflictItem[]>([])

// 按班级分组
const timetableByClass = computed(() => {
  const result: Record<string, TimetableEntry[]> = {}
  timetableEntries.value.forEach(entry => {
    if (!result[entry.classId]) {
      result[entry.classId] = []
    }
    result[entry.classId].push(entry)
  })
  return result
})

// 按教师分组（使用teacherName作为key）
const timetableByTeacher = computed(() => {
  const result: Record<string, TimetableEntry[]> = {}
  timetableEntries.value.forEach(entry => {
    if (!result[entry.teacherName]) {
      result[entry.teacherName] = []
    }
    result[entry.teacherName].push(entry)
  })
  return result
})

// 按教室分组
const timetableByRoom = computed(() => {
  const result: Record<string, TimetableEntry[]> = {}
  timetableEntries.value.forEach(entry => {
    if (!result[entry.classroomId]) {
      result[entry.classroomId] = []
    }
    result[entry.classroomId].push(entry)
  })
  return result
})

// 获取节次名称
const getSlotName = (seq: number) => {
  const monday = timetableStore.timetables.find(t => t.dayOfWeek === 1)
  if (!monday) return `第${seq}节`
  const slot = monday.timeSlots.find(s => s.seq === seq)
  return slot?.name || `第${seq}节`
}

// 获取班级名称
const getClassName = (classId: string) => {
  return classStore.classList.find(c => c.id === classId)?.name || classId
}

// 获取教室名称
const getRoomName = (roomId: string) => {
  return venueStore.venueList.find(v => v.id === roomId)?.name || roomId
}

// 加载课表
const loadTimetable = async (planId: string) => {
  loading.value = true
  try {
    const result = await mockApi.getWeekTimetable(planId)
    timetableEntries.value = result.entries
    detectConflicts()
  } finally {
    loading.value = false
  }
}

// 检测冲突
const detectConflicts = () => {
  const conflicts: ConflictItem[] = []

  // 按时间段分组
  const bySlot: Record<string, TimetableEntry[]> = {}
  timetableEntries.value.forEach(entry => {
    const key = `${entry.dayOfWeek}-${entry.seq}`
    if (!bySlot[key]) bySlot[key] = []
    bySlot[key].push(entry)
  })

  // 检测教师冲突
  Object.values(bySlot).forEach(entries => {
    const teacherMap: Record<string, TimetableEntry[]> = {}
    entries.forEach(e => {
      if (!teacherMap[e.teacherName]) teacherMap[e.teacherName] = []
      teacherMap[e.teacherName].push(e)
    })

    Object.entries(teacherMap).forEach(([teacherName, teacherEntries]) => {
      if (teacherEntries.length > 1) {
        conflicts.push({
          id: 'tc-' + teacherName + '-' + teacherEntries[0].id,
          type: 'teacher',
          priority: 1,
          message: `教师 ${teacherName} 在同一时段有多节课`,
          entry1: teacherEntries[0],
          entry2: teacherEntries[1]
        })
      }
    })

    // 检测班级冲突
    const classMap: Record<string, TimetableEntry[]> = {}
    entries.forEach(e => {
      if (!classMap[e.classId]) classMap[e.classId] = []
      classMap[e.classId].push(e)
    })

    Object.entries(classMap).forEach(([classId, classEntries]) => {
      if (classEntries.length > 1) {
        conflicts.push({
          id: 'cc-' + classId + '-' + classEntries[0].id,
          type: 'class',
          priority: 2,
          message: `班级 ${getClassName(classId)} 在同一时段有多节课`,
          entry1: classEntries[0],
          entry2: classEntries[1]
        })
      }
    })

    // 检测教室冲突
    const roomMap: Record<string, TimetableEntry[]> = {}
    entries.forEach(e => {
      if (!roomMap[e.classroomId]) roomMap[e.classroomId] = []
      roomMap[e.classroomId].push(e)
    })

    Object.entries(roomMap).forEach(([roomId, roomEntries]) => {
      if (roomEntries.length > 1) {
        conflicts.push({
          id: 'rc-' + roomId + '-' + roomEntries[0].id,
          type: 'room',
          priority: 3,
          message: `教室 ${getRoomName(roomId)} 在同一时段被多班使用`,
          entry1: roomEntries[0],
          entry2: roomEntries[1]
        })
      }
    })
  })

  conflictList.value = conflicts.sort((a, b) => a.priority - b.priority)
}

// 一键重排
const handleRepack = async () => {
  if (!selectedPlanId.value) {
    ElMessage.warning('请先选择排课计划')
    return
  }

  try {
    await ElMessageBox.confirm('确定要一键重排吗？当前课表将被覆盖。', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    loading.value = true
    await mockApi.getWeekTimetable(selectedPlanId.value)
    await loadTimetable(selectedPlanId.value)
    ElMessage.success('重排成功')
  } catch {
    // 用户取消
  } finally {
    loading.value = false
  }
}

// 手动调课弹窗
const adjustDialogVisible = ref(false)
const currentEntry = ref<TimetableEntry | null>(null)

const handleAdjust = (entry: TimetableEntry) => {
  currentEntry.value = entry
  adjustDialogVisible.value = true
}

// 确认调课
const confirmAdjust = async () => {
  ElMessage.success('调课成功')
  adjustDialogVisible.value = false
}

// 查看冲突详情
const handleViewConflict = (conflict: ConflictItem) => {
  ElMessage.info(`冲突：${conflict.message}`)
}

const handlePlanChange = async () => {
  if (selectedPlanId.value) {
    await loadTimetable(selectedPlanId.value)
  }
}

onMounted(async () => {
  await taskStore.fetchPlans()
  await classStore.fetchClasses()
  await teacherStore.fetchTeachers()
  await venueStore.fetchVenues()
  await timetableStore.fetchTimetables()

  if (taskStore.planList.length > 0) {
    selectedPlanId.value = taskStore.planList[0].id
    await loadTimetable(selectedPlanId.value)
  }
})
</script>

<template>
  <div class="schedule-result">
    <!-- 页面头部 -->
    <div class="page-header">
      <h3>排课结果与冲突检测</h3>
      <div class="header-actions">
        <el-select v-model="selectedPlanId" placeholder="选择排课计划" style="width: 200px" @change="handlePlanChange">
          <el-option
            v-for="plan in taskStore.planList"
            :key="plan.id"
            :label="plan.name"
            :value="plan.id"
          />
        </el-select>
        <el-button type="warning" @click="handleRepack" :loading="loading">
          <el-icon><Refresh /></el-icon>
          一键重排
        </el-button>
      </div>
    </div>

    <!-- 视图切换 -->
    <div class="view-tabs">
      <el-radio-group v-model="viewDimension">
        <el-radio-button value="class">班级维度</el-radio-button>
        <el-radio-button value="teacher">教师维度</el-radio-button>
        <el-radio-button value="room">教室维度</el-radio-button>
      </el-radio-group>
    </div>

    <div class="main-content">
      <!-- 左侧：课表总览 -->
      <div class="timetable-section">
        <!-- 班级维度视图 -->
        <div v-if="viewDimension === 'class'" class="dimension-view">
          <div v-for="(entries, classId) in timetableByClass" :key="classId" class="class-card">
            <div class="class-header">
              <span class="class-name">{{ getClassName(classId) }}</span>
              <span class="entry-count">{{ entries.length }}节课</span>
            </div>
            <div class="class-timetable">
              <div v-for="entry in entries" :key="entry.id" class="timetable-entry">
                <div class="entry-slot">{{ weekDays[entry.dayOfWeek - 1] }} {{ getSlotName(entry.seq) }}</div>
                <div class="entry-course">{{ entry.courseName }}</div>
                <div class="entry-info">
                  <span>{{ entry.teacherName }}</span>
                  <span>{{ getRoomName(entry.classroomId) }}</span>
                </div>
                <div class="entry-actions">
                  <el-button size="small" @click="handleAdjust(entry)">
                    <el-icon><Edit /></el-icon>
                  </el-button>
                </div>
              </div>
              <el-empty v-if="entries.length === 0" description="暂无课表" />
            </div>
          </div>
        </div>

        <!-- 教师维度视图 -->
        <div v-else-if="viewDimension === 'teacher'" class="dimension-view">
          <div v-for="(entries, teacherName) in timetableByTeacher" :key="teacherName" class="class-card">
            <div class="class-header">
              <span class="class-name">{{ teacherName }}</span>
              <span class="entry-count">{{ entries.length }}节课</span>
            </div>
            <div class="class-timetable">
              <div v-for="entry in entries" :key="entry.id" class="timetable-entry">
                <div class="entry-slot">{{ weekDays[entry.dayOfWeek - 1] }} {{ getSlotName(entry.seq) }}</div>
                <div class="entry-course">{{ entry.courseName }}</div>
                <div class="entry-info">
                  <span>{{ getClassName(entry.classId) }}</span>
                  <span>{{ getRoomName(entry.classroomId) }}</span>
                </div>
                <div class="entry-actions">
                  <el-button size="small" @click="handleAdjust(entry)">
                    <el-icon><Edit /></el-icon>
                  </el-button>
                </div>
              </div>
              <el-empty v-if="entries.length === 0" description="暂无课表" />
            </div>
          </div>
        </div>

        <!-- 教室维度视图 -->
        <div v-else class="dimension-view">
          <div v-for="(entries, roomId) in timetableByRoom" :key="roomId" class="class-card">
            <div class="class-header">
              <span class="class-name">{{ getRoomName(roomId) }}</span>
              <span class="entry-count">{{ entries.length }}节课</span>
            </div>
            <div class="class-timetable">
              <div v-for="entry in entries" :key="entry.id" class="timetable-entry">
                <div class="entry-slot">{{ weekDays[entry.dayOfWeek - 1] }} {{ getSlotName(entry.seq) }}</div>
                <div class="entry-course">{{ entry.courseName }}</div>
                <div class="entry-info">
                  <span>{{ getClassName(entry.classId) }}</span>
                  <span>{{ entry.teacherName }}</span>
                </div>
                <div class="entry-actions">
                  <el-button size="small" @click="handleAdjust(entry)">
                    <el-icon><Edit /></el-icon>
                  </el-button>
                </div>
              </div>
              <el-empty v-if="entries.length === 0" description="暂无课表" />
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：冲突列表 -->
      <div class="conflict-section">
        <div class="conflict-header">
          <h4>冲突列表</h4>
          <el-badge :value="conflictList.length" type="danger" />
        </div>

        <div v-if="conflictList.length > 0" class="conflict-list">
          <div
            v-for="conflict in conflictList"
            :key="conflict.id"
            class="conflict-item"
            :class="{ 'high-priority': conflict.priority === 1 }"
            @click="handleViewConflict(conflict)"
          >
            <div class="conflict-type">
              <el-tag :type="conflict.type === 'teacher' ? 'danger' : conflict.type === 'class' ? 'warning' : 'info'" size="small">
                {{ conflict.type === 'teacher' ? '教师' : conflict.type === 'class' ? '班级' : '教室' }}
              </el-tag>
              <span class="priority-tag">P{{ conflict.priority }}</span>
            </div>
            <div class="conflict-message">{{ conflict.message }}</div>
            <div class="conflict-detail">
              <span>{{ weekDays[conflict.entry1.dayOfWeek - 1] }} {{ getSlotName(conflict.entry1.seq) }}</span>
            </div>
            <el-icon class="warning-icon"><Warning /></el-icon>
          </div>
        </div>
        <el-empty v-else description="暂无冲突" />
      </div>
    </div>

    <!-- 调课弹窗 -->
    <el-dialog v-model="adjustDialogVisible" title="手动调课" width="600px">
      <div v-if="currentEntry" class="adjust-form">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="课程">{{ currentEntry.courseName }}</el-descriptions-item>
          <el-descriptions-item label="班级">{{ getClassName(currentEntry.classId) }}</el-descriptions-item>
          <el-descriptions-item label="教师">{{ currentEntry.teacherName }}</el-descriptions-item>
          <el-descriptions-item label="教室">{{ getRoomName(currentEntry.classroomId) }}</el-descriptions-item>
          <el-descriptions-item label="时间">
            {{ weekDays[currentEntry.dayOfWeek - 1] }} {{ getSlotName(currentEntry.seq) }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>调整信息</el-divider>

        <el-form label-width="80px">
          <el-form-item label="目标时间">
            <el-select placeholder="选择时段">
              <el-option v-for="day in 7" :key="day" :label="weekDays[day - 1]" :value="day" />
            </el-select>
          </el-form-item>
          <el-form-item label="目标教室">
            <el-select placeholder="选择教室">
              <el-option v-for="room in venueStore.venueList" :key="room.id" :label="room.name" :value="room.id" />
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="adjustDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAdjust">确认调课</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.schedule-result { height: 100%; display: flex; flex-direction: column; }

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.page-header h3 { margin: 0; }

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.view-tabs {
  margin-bottom: 16px;
}

.main-content {
  display: flex;
  gap: 20px;
  flex: 1;
  min-height: 0;
}

.timetable-section {
  flex: 1;
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  overflow-y: auto;
}

.conflict-section {
  width: 320px;
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
}

.conflict-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.conflict-header h4 { margin: 0; }

.conflict-list {
  flex: 1;
  overflow-y: auto;
}

.conflict-item {
  background: #fff7e6;
  border: 1px solid #ffe7ba;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.conflict-item:hover {
  background: #fff3d9;
  transform: translateX(2px);
}

.conflict-item.high-priority {
  background: #fff0f0;
  border-color: #ffcdd9;
}

.conflict-type {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.priority-tag {
  font-size: 10px;
  background: #ff4d4f;
  color: #fff;
  padding: 2px 6px;
  border-radius: 4px;
}

.conflict-message {
  font-size: 13px;
  color: #606266;
  margin-bottom: 4px;
}

.conflict-detail {
  font-size: 12px;
  color: #909399;
}

.warning-icon {
  position: absolute;
  top: 12px;
  right: 12px;
  color: #ff4d4f;
}

.dimension-view {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.class-card {
  background: #fafafa;
  border-radius: 8px;
  padding: 12px;
  border: 1px solid #f0f0f0;
}

.class-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e4e7ed;
}

.class-name {
  font-weight: 600;
  font-size: 14px;
}

.entry-count {
  font-size: 12px;
  color: #909399;
}

.class-timetable {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 8px;
}

.timetable-entry {
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  padding: 10px;
  border-left: 3px solid #409eff;
}

.entry-slot {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.entry-course {
  font-weight: 600;
  font-size: 13px;
  margin-bottom: 4px;
}

.entry-info {
  display: flex;
  gap: 8px;
  font-size: 11px;
  color: #606266;
}

.entry-actions {
  display: flex;
  gap: 4px;
  margin-top: 6px;
  opacity: 0;
  transition: opacity 0.2s;
}

.timetable-entry:hover .entry-actions {
  opacity: 1;
}

.adjust-form {
  padding: 8px 0;
}
</style>
