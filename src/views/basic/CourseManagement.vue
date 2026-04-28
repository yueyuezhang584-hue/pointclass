<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useCourseStore } from '@/stores/course'
import type { Course, CourseFormData, TeachingMode } from '@/types'
import { Plus, Edit, Delete, Search } from '@element-plus/icons-vue'

const courseStore = useCourseStore()

const searchQuery = ref('')
const drawerVisible = ref(false)
const isEdit = ref(false)
const currentCourseId = ref('')

const formData = ref<CourseFormData>({
  name: '',
  teachingMode: 'ADMIN',
  requiredRoomType: 'ordinary',
  color: '#409EFF',
  weeklyHours: 1
})

const formRules = {
  name: [{ required: true, message: '请输入课程名称', trigger: 'blur' }],
  teachingMode: [{ required: true, message: '请选择教学模式', trigger: 'change' }],
  weeklyHours: [{ required: true, message: '请输入周课时数', trigger: 'blur' }]
}

const teachingModeOptions = [
  { label: '行政班模式', value: 'ADMIN' },
  { label: '专用教室模式', value: 'SPECIAL' },
  { label: '走班模式', value: 'WALK' },
]

const roomTypeOptions = [
  { label: '普通教室', value: 'ordinary' },
  { label: '音乐教室', value: 'music' },
  { label: '美术教室', value: 'art' },
  { label: '实验室', value: 'laboratory' },
  { label: '走班教室', value: 'walking' },
]

const getModeTagType = (mode: TeachingMode) => {
  switch (mode) {
    case 'ADMIN': return 'success'
    case 'SPECIAL': return 'warning'
    case 'WALK': return 'primary'
    default: return 'info'
  }
}

const getModeLabel = (mode: TeachingMode) => {
  switch (mode) {
    case 'ADMIN': return '行政班'
    case 'SPECIAL': return '专用'
    case 'WALK': return '走班'
    default: return mode
  }
}

const handleAdd = () => {
  isEdit.value = false
  formData.value = { name: '', teachingMode: 'ADMIN', requiredRoomType: 'ordinary', color: '#409EFF', weeklyHours: 1 }
  drawerVisible.value = true
}

const handleEdit = (row: Course) => {
  isEdit.value = true
  currentCourseId.value = row.id
  formData.value = {
    name: row.name,
    teachingMode: row.teachingMode,
    requiredRoomType: row.requiredRoomType,
    color: row.color,
    weeklyHours: row.weeklyHours
  }
  drawerVisible.value = true
}

const handleDelete = async (id: string) => {
  await courseStore.deleteCourse(id)
}

const handleSubmit = async () => {
  if (isEdit.value) {
    await courseStore.updateCourse(currentCourseId.value, formData.value)
  } else {
    await courseStore.addCourse(formData.value)
  }
  drawerVisible.value = false
}

onMounted(() => {
  courseStore.fetchCourses()
})
</script>

<template>
  <div class="course-management">
    <div class="toolbar">
      <el-input v-model="searchQuery" placeholder="搜索课程..." style="width: 200px" @keyup.enter="courseStore.fetchCourses()">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新增课程
      </el-button>
    </div>

    <el-table :data="courseStore.courseList" v-loading="courseStore.loading">
      <el-table-column prop="name" label="课程名称" width="120" />
      <el-table-column label="教学模式" width="100">
        <template #default="{ row }">
          <el-tag :type="getModeTagType(row.teachingMode)" size="small">
            {{ getModeLabel(row.teachingMode) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="教室类型" width="100">
        <template #default="{ row }">
          {{ roomTypeOptions.find(r => r.value === row.requiredRoomType)?.label || row.requiredRoomType }}
        </template>
      </el-table-column>
      <el-table-column prop="weeklyHours" label="周课时" width="80">
        <template #default="{ row }">
          {{ row.weeklyHours }}
        </template>
      </el-table-column>
      <el-table-column label="颜色" width="60">
        <template #default="{ row }">
          <div class="color-dot" :style="{ backgroundColor: row.color }"></div>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="handleEdit(row)">
            <el-icon><Edit /></el-icon>编辑
          </el-button>
          <el-button link type="danger" size="small" @click="handleDelete(row.id)">
            <el-icon><Delete /></el-icon>删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-drawer v-model="drawerVisible" :title="isEdit ? '编辑课程' : '新增课程'" size="450px">
      <el-form :model="formData" :rules="formRules" label-width="90px">
        <el-form-item label="课程名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入课程名称" maxlength="30" />
        </el-form-item>
        <el-form-item label="教学模式" prop="teachingMode">
          <el-select v-model="formData.teachingMode" placeholder="请选择教学模式" style="width: 100%">
            <el-option v-for="item in teachingModeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="教室类型" prop="requiredRoomType">
          <el-select v-model="formData.requiredRoomType" placeholder="请选择需要的教室类型" style="width: 100%">
            <el-option v-for="item in roomTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="显示颜色">
          <el-color-picker v-model="formData.color" />
        </el-form-item>
        <el-form-item label="周课时数" prop="weeklyHours">
          <el-input-number v-model="formData.weeklyHours" :min="1" :max="20" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="drawer-footer">
          <el-button @click="drawerVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<style scoped>
.course-management { height: 100%; }
.toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.drawer-footer { display: flex; justify-content: flex-end; gap: 12px; }
.color-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
}
</style>