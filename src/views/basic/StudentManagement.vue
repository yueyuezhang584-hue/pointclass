<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useStudentStore } from '@/stores/student'
import type { Student, StudentFormData, Grade } from '@/types'
import { Plus, Edit, Delete, Search } from '@element-plus/icons-vue'
import { mockApi } from '@/utils/mock'

const studentStore = useStudentStore()

const searchQuery = ref('')
const drawerVisible = ref(false)
const isEdit = ref(false)
const currentStudentId = ref('')
const gradeList = ref<Grade[]>([])

const formData = ref<StudentFormData>({
  name: '',
  gradeId: ''
})

const formRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gradeId: [{ required: true, message: '请选择年级', trigger: 'change' }]
}

const handleAdd = () => {
  isEdit.value = false
  formData.value = { name: '', gradeId: '' }
  drawerVisible.value = true
}

const handleEdit = (row: Student) => {
  isEdit.value = true
  currentStudentId.value = row.id
  formData.value = {
    name: row.name,
    gradeId: row.gradeId
  }
  drawerVisible.value = true
}

const handleDelete = async (id: string) => {
  await studentStore.deleteStudent(id)
}

const handleSubmit = async () => {
  if (isEdit.value) {
    await studentStore.updateStudent(currentStudentId.value, formData.value)
  } else {
    await studentStore.addStudent(formData.value)
  }
  drawerVisible.value = false
}

onMounted(async () => {
  await studentStore.fetchStudents()
  gradeList.value = await mockApi.getGrades()
})
</script>

<template>
  <div class="student-management">
    <div class="toolbar">
      <el-input v-model="searchQuery" placeholder="搜索学生..." style="width: 200px" @keyup.enter="studentStore.fetchStudents()">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新增学生
      </el-button>
    </div>

    <el-table :data="studentStore.studentList" v-loading="studentStore.loading">
      <el-table-column prop="name" label="姓名" width="120" />
      <el-table-column prop="gradeName" label="年级" />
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

    <el-drawer v-model="drawerVisible" :title="isEdit ? '编辑学生' : '新增学生'" size="400px">
      <el-form :model="formData" :rules="formRules" label-width="80px">
        <el-form-item label="姓名" prop="name">
          <el-input v-model="formData.name" placeholder="请输入姓名" maxlength="20" />
        </el-form-item>
        <el-form-item label="年级" prop="gradeId">
          <el-select v-model="formData.gradeId" placeholder="请选择年级" style="width: 100%">
            <el-option v-for="item in gradeList" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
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
.student-management { height: 100%; }
.toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.drawer-footer { display: flex; justify-content: flex-end; gap: 12px; }
</style>