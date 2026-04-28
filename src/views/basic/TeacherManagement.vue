<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useTeacherStore } from '@/stores/teacher'
import type { Teacher, TeacherFormData } from '@/types'
import { Plus, Edit, Delete, Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const teacherStore = useTeacherStore()

const searchQuery = ref('')
const drawerVisible = ref(false)
const isEdit = ref(false)
const currentTeacherId = ref('')

const formData = ref<TeacherFormData>({
  name: '',
  phone: ''
})

const formRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }]
}

const handleAdd = () => {
  isEdit.value = false
  formData.value = { name: '', phone: '' }
  drawerVisible.value = true
}

const handleEdit = (row: Teacher) => {
  isEdit.value = true
  currentTeacherId.value = row.id
  formData.value = {
    name: row.name,
    phone: row.phone || ''
  }
  drawerVisible.value = true
}

const handleDelete = async (row: Teacher) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除教师"${row.name}"吗？`,
      '删除确认',
      { type: 'warning' }
    )
    await teacherStore.deleteTeacher(row.id)
    ElMessage.success('删除成功')
  } catch {
    // 用户取消
  }
}

const handleSubmit = async () => {
  if (isEdit.value) {
    await teacherStore.updateTeacher(currentTeacherId.value, formData.value)
    ElMessage.success('更新成功')
  } else {
    await teacherStore.addTeacher(formData.value)
    ElMessage.success('添加成功')
  }
  drawerVisible.value = false
}

onMounted(() => {
  teacherStore.fetchTeachers()
})
</script>

<template>
  <div class="teacher-management">
    <div class="toolbar">
      <el-input v-model="searchQuery" placeholder="搜索教师..." style="width: 200px" @keyup.enter="teacherStore.fetchTeachers()">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新增教师
      </el-button>
    </div>

    <el-table :data="teacherStore.teacherList" v-loading="teacherStore.loading" stripe>
      <el-table-column prop="name" label="姓名" min-width="120" />
      <el-table-column prop="phone" label="联系电话" width="150" />
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="handleEdit(row)">
            <el-icon><Edit /></el-icon>编辑
          </el-button>
          <el-button link type="danger" size="small" @click="handleDelete(row)">
            <el-icon><Delete /></el-icon>删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-drawer v-model="drawerVisible" :title="isEdit ? '编辑教师' : '新增教师'" size="400px">
      <el-form :model="formData" :rules="formRules" label-width="80px">
        <el-form-item label="姓名" prop="name">
          <el-input v-model="formData.name" placeholder="请输入姓名" maxlength="20" />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="formData.phone" placeholder="请输入联系电话" />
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
.teacher-management { height: 100%; }
.toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.drawer-footer { display: flex; justify-content: flex-end; gap: 12px; }
</style>