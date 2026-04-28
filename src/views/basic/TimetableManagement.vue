<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useTimetableStore } from '@/stores/timetable'
import type { TimeSlot } from '@/types'
import { ElMessage, ElMessageBox } from 'element-plus'

const timetableStore = useTimetableStore()

const activeDay = ref(1)

const dayTabs = [
  { label: '周一', value: 1 },
  { label: '周二', value: 2 },
  { label: '周三', value: 3 },
  { label: '周四', value: 4 },
  { label: '周五', value: 5 },
  { label: '周六', value: 6 },
  { label: '周日', value: 7 },
]

const currentDayTimetable = computed(() => {
  return timetableStore.timetables.find(t => t.dayOfWeek === activeDay.value)
})

const editingId = ref<string | null>(null)
const editForm = ref({ name: '', startTime: '', endTime: '', type: 'class' as 'class' | 'break', schedulable: true })

const isAddingNew = ref(false)
const newForm = ref({ name: '', startTime: '', endTime: '', type: 'class' as 'class' | 'break', schedulable: true })

// 根据时间判断上午/下午
const getTimePeriod = (endTime: string) => {
  const hour = parseInt(endTime.split(':')[0])
  return hour < 12 ? '上午' : '下午'
}

const getTagType = (type: 'class' | 'break', name: string) => {
  if (type === 'class') return 'primary'
  if (name.includes('午休') || name.includes('午间')) return 'warning'
  return 'info'
}

const startEdit = (slot: TimeSlot) => {
  editingId.value = slot.id
  editForm.value = {
    name: slot.name,
    startTime: slot.startTime,
    endTime: slot.endTime,
    type: slot.type,
    schedulable: slot.schedulable !== false
  }
}

const cancelEdit = () => {
  editingId.value = null
}

const saveEdit = async () => {
  const day = currentDayTimetable.value
  if (day) {
    const updatedSlots = day.timeSlots.map(s =>
      s.id === editingId.value
        ? { ...s, ...editForm.value }
        : s
    )
    await timetableStore.updateTimetable(activeDay.value, updatedSlots)
    ElMessage.success('修改成功')
  }
  editingId.value = null
}

const handleDelete = async (slotId: string) => {
  try {
    await ElMessageBox.confirm('确定要删除此时段吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await timetableStore.deleteTimeSlot(activeDay.value, slotId)
    ElMessage.success('删除成功')
  } catch {
    // 用户取消
  }
}

const toggleSchedulable = async (slot: TimeSlot) => {
  const day = currentDayTimetable.value
  if (day) {
    const newValue = slot.schedulable === false ? true : false
    const updatedSlots = day.timeSlots.map(s =>
      s.id === slot.id ? { ...s, schedulable: newValue } : s
    )
    await timetableStore.updateTimetable(activeDay.value, updatedSlots)
  }
}

const startAdd = () => {
  isAddingNew.value = true
  newForm.value = { name: '', startTime: '', endTime: '', type: 'class', schedulable: true }
}

const cancelAdd = () => {
  isAddingNew.value = false
}

const saveAdd = async () => {
  if (!newForm.value.name || !newForm.value.startTime || !newForm.value.endTime) {
    ElMessage.warning('请填写完整信息')
    return
  }
  await timetableStore.addTimeSlot(activeDay.value, {
    name: newForm.value.name,
    startTime: newForm.value.startTime,
    endTime: newForm.value.endTime,
    type: newForm.value.type,
    schedulable: newForm.value.schedulable
  })
  ElMessage.success('新增成功')
  isAddingNew.value = false
}

const handleCopyToAllWeekdays = async () => {
  try {
    await ElMessageBox.confirm('确定要将周一的作息时间复制到所有工作日（周一至周五）吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const mondayTimetable = timetableStore.timetables.find(t => t.dayOfWeek === 1)
    if (mondayTimetable) {
      for (let day = 1; day <= 5; day++) {
        if (day !== 1) {
          await timetableStore.updateTimetable(day, mondayTimetable.timeSlots.map((s, i) => ({ ...s, id: `ts-${day}-${i}-${Date.now()}` })))
        }
      }
      ElMessage.success('已复制到所有工作日')
    }
  } catch {
    // 用户取消
  }
}

const handleCopyToWeekend = async () => {
  try {
    await ElMessageBox.confirm('确定要将周五的作息时间复制到周末（周六、周日）吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const fridayTimetable = timetableStore.timetables.find(t => t.dayOfWeek === 5)
    if (fridayTimetable) {
      for (let day of [6, 7]) {
        await timetableStore.updateTimetable(day, fridayTimetable.timeSlots.map((s, i) => ({ ...s, id: `ts-${day}-${i}-${Date.now()}` })))
      }
      ElMessage.success('已复制到周末')
    }
  } catch {
    // 用户取消
  }
}

onMounted(() => {
  timetableStore.fetchTimetables()
})
</script>

<template>
  <div class="timetable-management">
    <div class="header">
      <el-tabs v-model="activeDay" class="day-tabs">
        <el-tab-pane v-for="day in dayTabs" :key="day.value" :label="day.label" :name="day.value" />
      </el-tabs>
      <div class="header-actions">
        <el-button @click="handleCopyToAllWeekdays" :disabled="activeDay !== 1">
          复制到工作日
        </el-button>
        <el-button @click="handleCopyToWeekend" :disabled="activeDay !== 5">
          复制到周末
        </el-button>
        <el-button type="primary" @click="startAdd" v-if="!isAddingNew">
          新增时段
        </el-button>
      </div>
    </div>

    <div class="timeline-container" v-loading="timetableStore.loading">
      <!-- 新增行 -->
      <div v-if="isAddingNew" class="timeline-item add-row">
        <div class="timeline-dot"></div>
        <div class="timeline-content">
          <div class="form-row">
            <el-input v-model="newForm.name" placeholder="节次名称" style="width: 100px" />
            <el-time-select
              v-model="newForm.startTime"
              placeholder="开始"
              style="width: 90px"
            />
            <span class="time-sep">至</span>
            <el-time-select
              v-model="newForm.endTime"
              placeholder="结束"
              style="width: 90px"
            />
            <el-select v-model="newForm.type" placeholder="类型" style="width: 80px">
              <el-option value="class" label="上课" />
              <el-option value="break" label="休息" />
            </el-select>
            <el-switch v-model="newForm.schedulable" />
          </div>
          <div class="form-row actions">
            <el-button type="primary" size="small" @click="saveAdd">保存</el-button>
            <el-button size="small" @click="cancelAdd">取消</el-button>
          </div>
        </div>
      </div>

      <!-- 时间段列表 -->
      <el-timeline v-if="currentDayTimetable?.timeSlots.length" placement="top">
        <el-timeline-item
          v-for="slot in currentDayTimetable.timeSlots"
          :key="slot.id"
          :hollow="slot.type === 'break'"
        >
          <!-- 编辑模式 -->
          <div v-if="editingId === slot.id" class="timeline-item edit-row">
            <div class="form-row">
              <el-input v-model="editForm.name" placeholder="节次名称" style="width: 100px" />
              <el-time-select
                v-model="editForm.startTime"
                placeholder="开始"
                style="width: 90px"
              />
              <span class="time-sep">至</span>
              <el-time-select
                v-model="editForm.endTime"
                placeholder="结束"
                style="width: 90px"
              />
              <el-select v-model="editForm.type" placeholder="类型" style="width: 80px">
                <el-option value="class" label="上课" />
                <el-option value="break" label="休息" />
              </el-select>
              <el-switch v-model="editForm.schedulable" />
            </div>
            <div class="form-row actions">
              <el-button type="primary" size="small" @click="saveEdit">保存</el-button>
              <el-button size="small" @click="cancelEdit">取消</el-button>
            </div>
          </div>

          <!-- 显示模式 -->
          <div v-else class="timeline-item view-row">
            <div class="timeline-content">
              <div class="timeline-item-left">
                <span class="time-period">{{ getTimePeriod(slot.endTime) }}</span>
                <el-tag :type="getTagType(slot.type, slot.name)" effect="dark">
                  {{ slot.name }}
                </el-tag>
                <span class="time-range">
                  {{ slot.startTime }} - {{ slot.endTime }}
                </span>
              </div>
              <div class="timeline-item-right">
                <span class="switch-label">{{ slot.schedulable === false ? '不可排课' : '可排课' }}</span>
                <el-switch
                  :model-value="slot.schedulable !== false"
                  @change="() => toggleSchedulable(slot)"
                  size="small"
                />
                <el-button size="small" @click="startEdit(slot)">编辑</el-button>
                <el-button size="small" type="danger" @click="handleDelete(slot.id)">删除</el-button>
              </div>
            </div>
          </div>
        </el-timeline-item>
      </el-timeline>

      <el-empty v-else-if="!isAddingNew" description="暂无时间段数据，点击上方按钮添加" />
    </div>
  </div>
</template>

<style scoped>
.timetable-management { height: 100%; }

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.day-tabs { flex: 1; min-width: 300px; }

.header-actions {
  display: flex;
  gap: 8px;
}

.timeline-container {
  min-height: 400px;
}

.timeline-item {
  display: flex;
  align-items: flex-start;
  padding: 8px 0;
}

.timeline-content {
  flex: 1;
}

.view-row .timeline-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.timeline-item-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.time-period {
  font-size: 13px;
  color: #909399;
  min-width: 32px;
}

.time-range {
  font-size: 14px;
  color: #606266;
  font-family: monospace;
}

.timeline-item-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.switch-label {
  font-size: 12px;
  color: #606266;
  min-width: 56px;
}

.add-row, .edit-row {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 8px;
}

.form-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.form-row.actions {
  margin-top: 12px;
}

.time-sep {
  color: #999;
  font-size: 13px;
}

:deep(.el-timeline-item) {
  padding-bottom: 8px;
}

:deep(.el-timeline-item__hollow) {
  border-color: #909399;
}

:deep(.el-timeline-item__node) {
  background-color: #409eff;
}

:deep(.el-timeline-item__hollow .el-timeline-item__node) {
  background-color: transparent;
  border-color: #909399;
}
</style>