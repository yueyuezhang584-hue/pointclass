<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useTaskStore } from '@/stores/task'
import { useTeacherStore } from '@/stores/teacher'
import { useVenueStore } from '@/stores/venue'
import { useClassStore } from '@/stores/class'
import { useCourseStore } from '@/stores/course'
import { useTimetableStore } from '@/stores/timetable'
import type { TimeForbidden } from '@/types'
import { Delete, Check } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { mockApi } from '@/utils/mock'
import { useRoute } from 'vue-router'

const route = useRoute()
const taskStore = useTaskStore()
const teacherStore = useTeacherStore()
const venueStore = useVenueStore()
const classStore = useClassStore()
const courseStore = useCourseStore()
const timetableStore = useTimetableStore()

const activeTab = ref<'basic' | 'forbidden' | 'mutex' | 'walking'>('basic')
const selectedPlanId = ref<string>('')
const loading = ref(false)

// ============ 基础规则 ============
const basicRules = ref({
  // 基础冲突检测
  preventTeacherConflict: true,    // 同一教师不可同时上课
  preventClassConflict: true,     // 同一班级不可同时上课
  preventRoomConflict: true,        // 同一教室不可同时上课
  courseRoomMatch: true,           // 课程与教室类型匹配
  // 规则强度
  conflictStrength: 'strict' as 'strict' | 'loose', // strict=严格检查 loose=宽松
})

// ============ 禁排时间 ============
const forbiddenList = ref<TimeForbidden[]>([])

const dayOptions = [
  { label: '周一', value: 1 },
  { label: '周二', value: 2 },
  { label: '周三', value: 3 },
  { label: '周四', value: 4 },
  { label: '周五', value: 5 },
  { label: '周六', value: 6 },
  { label: '周日', value: 7 },
]

const timeSlotOptions = computed(() => {
  const monday = timetableStore.timetables.find(t => t.dayOfWeek === 1)
  if (!monday) return []
  return monday.timeSlots.filter(s => s.type === 'class').map(s => ({
    label: `${s.name} (${s.startTime}-${s.endTime})`,
    value: s.seq,
    dayOfWeek: 1
  }))
})

// ============ 互斥关系 ============
type MutexType = 'teacher' | 'class'
interface MutexRelation {
  id: string
  type: MutexType
  targetId: string
  targetName: string
  mutexWith: Array<{ id: string; name: string }>
}
const mutexList = ref<MutexRelation[]>([])

const mutexDialogVisible = ref(false)
const mutexForm = ref({
  type: 'teacher' as MutexType,
  targetId: '',
  mutexWithIds: [] as string[]
})

// ============ 分层走班规则 ============
const walkingRules = ref({
  requireSameSlot: true,           // 走班课程必须同时段排课
  useWalkingPool: false,           // 使用走班教室池
})

const walkingClassrooms = ref<string[]>([]) // 走班教室池

// ============ 加载数据 ============
const loadForbidden = async (planId: string) => {
  loading.value = true
  try {
    forbiddenList.value = await mockApi.getTimeForbiddens(planId)
  } finally {
    loading.value = false
  }
}

const handlePlanChange = async () => {
  if (selectedPlanId.value) {
    await loadForbidden(selectedPlanId.value)
  }
}

// 切换tab时加载数据
watch(activeTab, async (newTab) => {
  if (newTab === 'forbidden' && selectedPlanId.value) {
    await loadForbidden(selectedPlanId.value)
  }
})

// ============ 禁排时间操作 ============
const handleToggleForbidden = async (dayOfWeek: number, seq: number) => {
  if (!selectedPlanId.value) {
    ElMessage.warning('请先选择排课计划')
    return
  }

  const exists = forbiddenList.value.find(f => f.dayOfWeek === dayOfWeek && f.seq === seq)
  if (exists) {
    await mockApi.deleteTimeForbidden(exists.id)
    ElMessage.success('已取消禁排')
  } else {
    await mockApi.addTimeForbidden(selectedPlanId.value, dayOfWeek, seq)
    ElMessage.success('已设置禁排')
  }
  await loadForbidden(selectedPlanId.value)
}

const isForbidden = (dayOfWeek: number, seq: number) => {
  return forbiddenList.value.some(f => f.dayOfWeek === dayOfWeek && f.seq === seq)
}

// ============ 互斥关系操作 ============
const handleAddMutex = async () => {
  if (!mutexForm.value.targetId || mutexForm.value.mutexWithIds.length === 0) {
    ElMessage.warning('请选择目标和互斥对象')
    return
  }

  const targetName = mutexForm.value.type === 'teacher'
    ? teacherStore.teacherList.find(t => t.id === mutexForm.value.targetId)?.name || ''
    : classStore.classList.find(c => c.id === mutexForm.value.targetId)?.name || ''

  const mutexWith = mutexForm.value.mutexWithIds.map(id => ({
    id,
    name: mutexForm.value.type === 'teacher'
      ? teacherStore.teacherList.find(t => t.id === id)?.name || ''
      : classStore.classList.find(c => c.id === id)?.name || ''
  }))

  mutexList.value.push({
    id: 'm' + Date.now(),
    type: mutexForm.value.type,
    targetId: mutexForm.value.targetId,
    targetName,
    mutexWith
  })

  ElMessage.success('添加成功')
  mutexDialogVisible.value = false
  mutexForm.value = { type: 'teacher', targetId: '', mutexWithIds: [] }
}

const handleDeleteMutex = async (id: string) => {
  mutexList.value = mutexList.value.filter(m => m.id !== id)
  ElMessage.success('删除成功')
}

const openMutexDialog = (type: MutexType) => {
  mutexForm.value.type = type
  mutexForm.value.targetId = ''
  mutexForm.value.mutexWithIds = []
  mutexDialogVisible.value = true
}

// ============ 初始化 ============
onMounted(async () => {
  await taskStore.fetchPlans()
  await teacherStore.fetchTeachers()
  await venueStore.fetchVenues()
  await classStore.fetchClasses()
  await courseStore.fetchCourses()
  await timetableStore.fetchTimetables()

  // 如果URL有planId参数，优先使用
  if (route.query.planId) {
    selectedPlanId.value = route.query.planId as string
  } else if (taskStore.planList.length > 0) {
    selectedPlanId.value = taskStore.planList[0].id
  }

  if (selectedPlanId.value) {
    await loadForbidden(selectedPlanId.value)
  }
})
</script>

<template>
  <div class="scheduling-rules">
    <!-- 页面头部 -->
    <div class="page-header">
      <h3>排课规则设置</h3>
      <el-select
        v-model="selectedPlanId"
        placeholder="选择排课计划"
        style="width: 220px"
        @change="handlePlanChange"
      >
        <el-option
          v-for="plan in taskStore.planList"
          :key="plan.id"
          :label="plan.name"
          :value="plan.id"
        />
      </el-select>
    </div>

    <!-- 标签页 -->
    <el-tabs v-model="activeTab" class="rule-tabs">
      <!-- 1. 基础规则 -->
      <el-tab-pane label="基础规则" name="basic">
        <div class="rule-section">
          <h4>基础冲突检测</h4>
          <p class="section-desc">开启后，系统将在排课时自动检测并阻止冲突</p>

          <div class="rules-grid">
            <el-card class="rule-card">
              <template #header>
                <div class="card-header">
                  <span>教师冲突检测</span>
                  <el-switch v-model="basicRules.preventTeacherConflict" />
                </div>
              </template>
              <div class="card-body">
                <p>同一教师在同一时段不能安排多节课</p>
                <el-tag v-if="basicRules.preventTeacherConflict" type="success" size="small">已启用</el-tag>
                <el-tag v-else type="info" size="small">已禁用</el-tag>
              </div>
            </el-card>

            <el-card class="rule-card">
              <template #header>
                <div class="card-header">
                  <span>班级冲突检测</span>
                  <el-switch v-model="basicRules.preventClassConflict" />
                </div>
              </template>
              <div class="card-body">
                <p>同一班级在同一时段不能安排多节课</p>
                <el-tag v-if="basicRules.preventClassConflict" type="success" size="small">已启用</el-tag>
                <el-tag v-else type="info" size="small">已禁用</el-tag>
              </div>
            </el-card>

            <el-card class="rule-card">
              <template #header>
                <div class="card-header">
                  <span>教室冲突检测</span>
                  <el-switch v-model="basicRules.preventRoomConflict" />
                </div>
              </template>
              <div class="card-body">
                <p>同一教室在同一时段不能被多班使用</p>
                <el-tag v-if="basicRules.preventRoomConflict" type="success" size="small">已启用</el-tag>
                <el-tag v-else type="info" size="small">已禁用</el-tag>
              </div>
            </el-card>

            <el-card class="rule-card">
              <template #header>
                <div class="card-header">
                  <span>教室类型匹配</span>
                  <el-switch v-model="basicRules.courseRoomMatch" />
                </div>
              </template>
              <div class="card-body">
                <p>课程必须在对应类型的教室上课（如音乐课必须在音乐教室）</p>
                <el-tag v-if="basicRules.courseRoomMatch" type="success" size="small">已启用</el-tag>
                <el-tag v-else type="info" size="small">已禁用</el-tag>
              </div>
            </el-card>
          </div>

          <h4 style="margin-top: 24px">规则强度</h4>
          <el-radio-group v-model="basicRules.conflictStrength">
            <el-radio value="strict">严格模式（必须满足所有规则）</el-radio>
            <el-radio value="loose">宽松模式（可生成课表后再调整）</el-radio>
          </el-radio-group>
        </div>
      </el-tab-pane>

      <!-- 2. 禁排时间 -->
      <el-tab-pane label="禁排时间" name="forbidden">
        <div class="rule-section">
          <div class="section-header">
            <div>
              <h4>禁排时间配置</h4>
              <p class="section-desc">设置某些时间段不允许排课（如升旗仪式、午休等）</p>
            </div>
          </div>

          <div class="forbidden-grid" v-if="timeSlotOptions.length > 0">
            <div v-for="day in dayOptions" :key="day.value" class="day-column" :class="{ weekend: day.value > 5 }">
              <div class="day-header">{{ day.label }}</div>
              <div
                v-for="slot in timeSlotOptions"
                :key="slot.value"
                class="time-slot-cell"
                :class="{ forbidden: isForbidden(day.value, slot.value) }"
                @click="handleToggleForbidden(day.value, slot.value)"
              >
                <span class="slot-name">{{ slot.label.split(' ')[0] }}</span>
                <span class="slot-time">{{ slot.label.split(' ')[1] }}</span>
                <el-icon v-if="isForbidden(day.value, slot.value)" class="check-icon"><Check /></el-icon>
              </div>
            </div>
          </div>

          <div class="forbidden-list">
            <h4>已设置的禁排时间</h4>
            <el-table :data="forbiddenList" v-loading="loading" size="small">
              <el-table-column label="星期" width="100">
                <template #default="{ row }">
                  {{ dayOptions.find(d => d.value === row.dayOfWeek)?.label }}
                </template>
              </el-table-column>
              <el-table-column label="节次" width="180">
                <template #default="{ row }">
                  {{ timeSlotOptions.find(s => s.value === row.seq)?.label || `第${row.seq}节` }}
                </template>
              </el-table-column>
              <el-table-column label="操作" width="80">
                <template #default="{ row }">
                  <el-button type="danger" size="small" @click="mockApi.deleteTimeForbidden(row.id); loadForbidden(selectedPlanId)">
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            <el-empty v-if="forbiddenList.length === 0" description="暂无禁排时间" />
          </div>
        </div>
      </el-tab-pane>

      <!-- 3. 互斥关系 -->
      <el-tab-pane label="互斥关系" name="mutex">
        <div class="rule-section">
          <div class="section-header">
            <div>
              <h4>互斥关系配置</h4>
              <p class="section-desc">设置教师或班级之间的互斥关系，互斥对象不能在同一时段上课</p>
            </div>
            <div class="header-actions">
              <el-button @click="openMutexDialog('teacher')">添加教师互斥</el-button>
              <el-button @click="openMutexDialog('class')">添加班级互斥</el-button>
            </div>
          </div>

          <el-table :data="mutexList" v-loading="loading">
            <el-table-column label="维度" width="100">
              <template #default="{ row }">
                <el-tag :type="row.type === 'teacher' ? 'primary' : 'success'">
                  {{ row.type === 'teacher' ? '教师' : '班级' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="targetName" label="目标" />
            <el-table-column label="互斥对象">
              <template #default="{ row }">
                <el-tag v-for="item in row.mutexWith" :key="item.id" size="small" style="margin-right: 4px">
                  {{ item.name }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80">
              <template #default="{ row }">
                <el-button type="danger" size="small" @click="handleDeleteMutex(row.id)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-empty v-if="mutexList.length === 0" description="暂无互斥关系，点击上方按钮添加" />
        </div>
      </el-tab-pane>

      <!-- 4. 分层走班规则 -->
      <el-tab-pane label="分层走班" name="walking">
        <div class="rule-section">
          <h4>分层走班规则</h4>
          <p class="section-desc">配置数学等分层教学和走班制的排课规则</p>

          <div class="rules-grid">
            <el-card class="rule-card">
              <template #header>
                <div class="card-header">
                  <span>同时段排课</span>
                  <el-switch v-model="walkingRules.requireSameSlot" />
                </div>
              </template>
              <div class="card-body">
                <p>走班课程（如数学A层、B层）必须在同一时段排课，确保学生能按时走班</p>
                <el-tag v-if="walkingRules.requireSameSlot" type="success" size="small">已启用</el-tag>
                <el-tag v-else type="info" size="small">已禁用</el-tag>
              </div>
            </el-card>

            <el-card class="rule-card">
              <template #header>
                <div class="card-header">
                  <span>走班教室池</span>
                  <el-switch v-model="walkingRules.useWalkingPool" />
                </div>
              </template>
              <div class="card-body">
                <p>启用后，走班课程将在配置的教室池中自动分配</p>
                <el-tag v-if="walkingRules.useWalkingPool" type="success" size="small">已启用</el-tag>
                <el-tag v-else type="info" size="small">已禁用</el-tag>
              </div>
            </el-card>
          </div>

          <div v-if="walkingRules.useWalkingPool" class="walking-pool">
            <h4>走班教室池</h4>
            <el-select
              v-model="walkingClassrooms"
              multiple
              placeholder="选择走班教室"
              style="width: 400px"
            >
              <el-option
                v-for="room in venueStore.venueList.filter(v => v.type === 'walking')"
                :key="room.id"
                :label="room.name"
                :value="room.id"
              />
            </el-select>
            <p class="tip">走班教室池中的教室将用于分层走班课程</p>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 互斥关系弹窗 -->
    <el-dialog v-model="mutexDialogVisible" :title="mutexForm.type === 'teacher' ? '添加教师互斥' : '添加班级互斥'" width="500px">
      <el-form :model="mutexForm" label-width="80px">
        <el-form-item label="维度">
          <el-tag :type="mutexForm.type === 'teacher' ? 'primary' : 'success'">
            {{ mutexForm.type === 'teacher' ? '教师' : '班级' }}
          </el-tag>
        </el-form-item>
        <el-form-item label="目标">
          <el-select v-model="mutexForm.targetId" placeholder="选择目标" style="width: 100%">
            <template v-if="mutexForm.type === 'teacher'">
              <el-option v-for="t in teacherStore.teacherList" :key="t.id" :label="t.name" :value="t.id" />
            </template>
            <template v-else>
              <el-option v-for="c in classStore.classList" :key="c.id" :label="c.name" :value="c.id" />
            </template>
          </el-select>
        </el-form-item>
        <el-form-item label="互斥对象">
          <el-select v-model="mutexForm.mutexWithIds" multiple placeholder="选择互斥对象" style="width: 100%">
            <template v-if="mutexForm.type === 'teacher'">
              <el-option v-for="t in teacherStore.teacherList.filter(t => t.id !== mutexForm.targetId)" :key="t.id" :label="t.name" :value="t.id" />
            </template>
            <template v-else>
              <el-option v-for="c in classStore.classList.filter(c => c.id !== mutexForm.targetId)" :key="c.id" :label="c.name" :value="c.id" />
            </template>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="mutexDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAddMutex">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.scheduling-rules { height: 100%; }

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h3 { margin: 0; }

.rule-tabs {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
}

.rule-section {
  min-height: 400px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.section-header h4 { margin: 0 0 4px 0; }
.section-desc { color: #909399; font-size: 13px; margin: 0; }

.header-actions {
  display: flex;
  gap: 8px;
}

.rules-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-top: 16px;
}

.rule-card {
  border-radius: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-body {
  font-size: 13px;
  color: #606266;
}

.card-body p { margin: 8px 0; }

.forbidden-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
  margin-bottom: 24px;
}

.day-column {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 8px;
}

.day-column.weekend {
  background: #f0f0f0;
}

.day-header {
  font-weight: 600;
  text-align: center;
  padding: 8px;
  border-bottom: 1px solid #e4e7ed;
  margin-bottom: 8px;
}

.time-slot-cell {
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 8px;
  margin-bottom: 6px;
  text-align: center;
  cursor: pointer;
  position: relative;
  font-size: 12px;
  transition: all 0.2s;
}

.time-slot-cell:hover {
  border-color: #409eff;
  background: #ecf5ff;
}

.time-slot-cell.forbidden {
  background: #fef0f0;
  border-color: #f56c6c;
  color: #f56c6c;
}

.slot-name {
  display: block;
  font-weight: 500;
}

.slot-time {
  display: block;
  font-size: 10px;
  color: #909399;
  margin-top: 2px;
}

.check-icon {
  position: absolute;
  top: 2px;
  right: 2px;
  color: #f56c6c;
}

.forbidden-list {
  border-top: 1px solid #f0f0f0;
  padding-top: 20px;
}

.forbidden-list h4 { margin: 0 0 12px 0; }

.walking-pool {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #f0f0f0;
}

.walking-pool h4 { margin: 0 0 12px 0; }

.tip {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
}
</style>