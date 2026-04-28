<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useTaskStore } from '@/stores/task'
import type { SchedulePlan, SchedulePlanFormData } from '@/types'
import { Plus, Setting, View, Check } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()
const taskStore = useTaskStore()

const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentPlan = ref<SchedulePlan | null>(null)

const formData = ref<SchedulePlanFormData>({
  name: '',
  term: ''
})

const formRules = {
  name: [{ required: true, message: '请输入计划名称', trigger: 'blur' }],
  term: [{ required: true, message: '请选择学期', trigger: 'change' }]
}

const semesterOptions = [
  { label: '2024-秋季', value: '2024-秋季' },
  { label: '2025-春季', value: '2025-春季' },
  { label: '2025-夏季', value: '2025-夏季' },
  { label: '2025-秋季', value: '2025-秋季' },
]

// 状态选项
type PlanStatus = 0 | 1 | 2 | 3
const statusOptions: Record<number, { label: string; type: string; description: string }> = {
  0: { label: '未配置', type: 'info', description: '请配置排课规则' },
  1: { label: '配置完成', type: 'warning', description: '规则已配置，可开始排课' },
  2: { label: '已排课', type: 'primary', description: '课表已生成，可查看或调整' },
  3: { label: '已发布', type: 'success', description: '课表已发布' }
}

// 获取状态描述
const getStatusDescription = (status: number) => statusOptions[status]?.description || ''

// 获取可用操作
const getAvailableActions = (status: PlanStatus) => {
  switch (status) {
    case 0: return ['config', 'delete']
    case 1: return ['schedule', 'config', 'delete']
    case 2: return ['view', 'publish', 'config', 'delete']
    case 3: return ['view', 'delete']
    default: return []
  }
}

const handleAdd = () => {
  formData.value = { name: '', term: '' }
  dialogVisible.value = true
}

const handleConfig = (plan: SchedulePlan) => {
  // 跳转到规则设置页面，并传递计划ID
  router.push({ path: '/schedule/rules', query: { planId: plan.id } })
}

const handleSchedule = async (plan: SchedulePlan) => {
  if (plan.status < 1) {
    ElMessage.warning('请先配置排课规则')
    return
  }
  // 跳转到排课结果页面
  router.push({ path: '/schedule/result', query: { planId: plan.id } })
}

const handleViewTimetable = (plan: SchedulePlan) => {
  // 跳转到我的课表页面，传递计划ID
  router.push({ path: '/schedule/my-schedule', query: { planId: plan.id } })
}

const handlePublish = async (plan: SchedulePlan) => {
  ElMessage.success(`计划"${plan.name}"已发布`)
}

const handleDeletePlan = async (id: string) => {
  await taskStore.deletePlan(id)
  ElMessage.success('删除成功')
}

const handleSubmit = async () => {
  await taskStore.addPlan(formData.value)
  dialogVisible.value = false
  ElMessage.success('创建成功')
}

// 页面加载时获取数据
onMounted(() => {
  taskStore.fetchPlans()
})
</script>

<template>
  <div class="scheduling-task">
    <div class="page-header">
      <h3>排课任务</h3>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新建计划
      </el-button>
    </div>

    <!-- 计划列表 -->
    <div class="plan-list">
      <el-table :data="taskStore.planList" v-loading="taskStore.loading" stripe>
        <el-table-column prop="name" label="计划名称" min-width="150">
          <template #default="{ row }">
            <div class="plan-name">
              <span>{{ row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="term" label="适用学期" width="120">
          <template #default="{ row }">
            <el-tag type="info">{{ row.term }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="150">
          <template #default="{ row }">
            <div class="status-cell">
              <el-tag :type="statusOptions[row.status]?.type">
                {{ statusOptions[row.status]?.label }}
              </el-tag>
              <span class="status-desc">{{ getStatusDescription(row.status) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="300" fixed="right">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button
                v-if="getAvailableActions(row.status).includes('config')"
                type="primary"
                size="small"
                @click="handleConfig(row)"
              >
                <el-icon><Setting /></el-icon>
                {{ row.status === 0 ? '配置规则' : '修改规则' }}
              </el-button>
              <el-button
                v-if="getAvailableActions(row.status).includes('schedule')"
                type="success"
                size="small"
                @click="handleSchedule(row)"
              >
                <el-icon><Play /></el-icon>
                开始排课
              </el-button>
              <el-button
                v-if="getAvailableActions(row.status).includes('view')"
                size="small"
                @click="handleViewTimetable(row)"
              >
                <el-icon><View /></el-icon>
                查看课表
              </el-button>
              <el-button
                v-if="getAvailableActions(row.status).includes('publish')"
                type="warning"
                size="small"
                @click="handlePublish(row)"
              >
                <el-icon><Check /></el-icon>
                发布
              </el-button>
              <el-button
                v-if="getAvailableActions(row.status).includes('delete')"
                type="danger"
                size="small"
                @click="handleDeletePlan(row.id)"
              >
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-if="!taskStore.loading && taskStore.planList.length === 0" description="暂无排课计划，点击上方按钮创建" />
    </div>

    <!-- 创建计划抽屉 -->
    <el-drawer v-model="dialogVisible" title="新建排课计划" size="450px">
      <el-form :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="计划名称" prop="name">
          <el-input v-model="formData.name" placeholder="如：2024年秋季排课" />
        </el-form-item>
        <el-form-item label="适用学期" prop="term">
          <el-select v-model="formData.term" placeholder="请选择学期" style="width: 100%">
            <el-option v-for="item in semesterOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="drawer-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">创建</el-button>
        </div>
      </template>
    </el-drawer>

    <!-- 计划详情弹窗 -->
    <el-dialog v-model="detailVisible" title="计划详情" width="500px">
      <el-descriptions v-if="currentPlan" :column="2" border>
        <el-descriptions-item label="计划名称" :span="2">{{ currentPlan.name }}</el-descriptions-item>
        <el-descriptions-item label="适用学期">{{ currentPlan.term }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusOptions[currentPlan.status]?.type">
            {{ statusOptions[currentPlan.status]?.label }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ currentPlan.createdAt }}</el-descriptions-item>
        <el-descriptions-item label="说明" :span="2">
          <span class="status-desc">{{ getStatusDescription(currentPlan.status) }}</span>
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleConfig(currentPlan!)">配置规则</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.scheduling-task { height: 100%; }

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h3 { margin: 0; }

.plan-list {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
}

.plan-name {
  font-weight: 500;
}

.status-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.status-desc {
  font-size: 11px;
  color: #909399;
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>