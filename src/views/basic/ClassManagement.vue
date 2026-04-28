<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useClassStore } from '@/stores/class'
import { useTeacherStore } from '@/stores/teacher'
import type { ClassInfo, ClassFormData } from '@/types'
import { Plus, Edit, Delete, Search, FolderOpened, School } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const classStore = useClassStore()
const teacherStore = useTeacherStore()

const searchQuery = ref('')
const drawerVisible = ref(false)
const isEdit = ref(false)
const currentClassId = ref('')
const selectedGrade = ref('')

const formData = ref<ClassFormData>({
  gradeId: '',
  name: '',
  isVirtual: 0,
  studentCount: 0,
  teacherId: '',
  classroomId: ''
})

const formRules = {
  name: [{ required: true, message: '请输入班级名称', trigger: 'blur' }],
  gradeId: [{ required: true, message: '请选择年级', trigger: 'change' }],
  teacherId: [{ required: true, message: '请选择班主任', trigger: 'change' }],
  studentCount: [{ required: true, message: '请输入学生人数', trigger: 'blur' }]
}

// 从 mock 数据获取年级选项
const gradeOptions = [
  { label: '初一', value: 'g1' },
  { label: '初二', value: 'g2' },
  { label: '初三', value: 'g3' },
]

// 构建年级树数据
const gradeTreeData = computed(() => {
  return gradeOptions.map(grade => ({
    id: grade.value,
    label: grade.label,
    children: classStore.classList
      .filter(c => c.gradeId === grade.value && c.isVirtual === 0) // 只显示行政班
      .map(c => ({
        id: c.id,
        label: c.name,
        teacherName: c.teacherName,
        studentCount: c.studentCount,
        teacherId: c.teacherId,
        isClass: true
      }))
  }))
})

const defaultProps = {
  children: 'children',
  label: 'label'
}

const handleSearch = () => {
  classStore.fetchClasses()
}

const handleAddGrade = () => {
  isEdit.value = false
  formData.value = { gradeId: '', name: '', isVirtual: 0, studentCount: 0, teacherId: '', classroomId: '' }
  drawerVisible.value = true
}

const handleAddClass = (gradeId: string) => {
  isEdit.value = false
  formData.value = { gradeId, name: '', isVirtual: 0, studentCount: 0, teacherId: '', classroomId: '' }
  drawerVisible.value = true
}

const handleEdit = (classInfo: ClassInfo) => {
  isEdit.value = true
  currentClassId.value = classInfo.id
  formData.value = {
    gradeId: classInfo.gradeId,
    name: classInfo.name,
    isVirtual: classInfo.isVirtual,
    studentCount: classInfo.studentCount,
    teacherId: classInfo.teacherId,
    classroomId: classInfo.classroomId
  }
  drawerVisible.value = true
}

const handleDelete = async (classInfo: ClassInfo) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除班级"${classInfo.name}"吗？`,
      '删除确认',
      { type: 'warning' }
    )
    await classStore.deleteClass(classInfo.id)
    ElMessage.success('删除成功')
  } catch {
    // 用户取消
  }
}

const handleSubmit = async () => {
  if (isEdit.value) {
    await classStore.updateClass(currentClassId.value, formData.value)
    ElMessage.success('更新成功')
  } else {
    await classStore.addClass(formData.value)
    ElMessage.success('添加成功')
  }
  drawerVisible.value = false
}

const handleNodeClick = (data: any) => {
  if (data.isClass) {
    selectedGrade.value = data.label
  }
}

onMounted(() => {
  classStore.fetchClasses()
  teacherStore.fetchTeachers()
})
</script>

<template>
  <div class="class-management">
    <div class="class-layout">
      <!-- 左侧年级树 -->
      <aside class="grade-tree-panel">
        <div class="panel-header">
          <span class="panel-title">
            <el-icon><FolderOpened /></el-icon>
            年级结构
          </span>
          <el-button type="primary" link @click="handleAddGrade">
            <el-icon><Plus /></el-icon>
          </el-button>
        </div>
        <div class="tree-container">
          <el-tree
            :data="gradeTreeData"
            :props="defaultProps"
            default-expand-all
            @node-click="handleNodeClick"
          >
            <template #default="{ node, data }">
              <div class="tree-node">
                <div class="node-content">
                  <el-icon v-if="data.isClass"><School /></el-icon>
                  <el-icon v-else><FolderOpened /></el-icon>
                  <span>{{ node.label }}</span>
                </div>
                <div v-if="!data.isClass" class="node-actions">
                  <el-button type="primary" link @click.stop="handleAddClass(data.id)">
                    <el-icon><Plus /></el-icon>
                  </el-button>
                </div>
                <div v-else class="node-info">
                  {{ data.studentCount }}人
                </div>
              </div>
            </template>
          </el-tree>
        </div>
      </aside>

      <!-- 右侧班级列表 -->
      <main class="class-list-panel">
        <div class="toolbar">
          <el-input
            v-model="searchQuery"
            placeholder="搜索班级..."
            style="width: 240px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-button type="primary" @click="handleAddGrade">
            <el-icon><Plus /></el-icon>
            新增班级
          </el-button>
        </div>

        <el-table :data="classStore.classList" v-loading="classStore.loading" stripe>
          <el-table-column prop="name" label="班级名称" min-width="120" />
          <el-table-column prop="gradeName" label="年级" width="100">
            <template #default="{ row }">
              <el-tag type="info">{{ row.gradeName }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="teacherName" label="班主任" min-width="100" />
          <el-table-column prop="studentCount" label="学生人数" width="100">
            <template #default="{ row }">
              {{ row.studentCount }} 人
            </template>
          </el-table-column>
          <el-table-column label="类型" width="80">
            <template #default="{ row }">
              <el-tag :type="row.isVirtual === 1 ? 'warning' : 'success'" size="small">
                {{ row.isVirtual === 1 ? '虚拟' : '行政' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="handleEdit(row)">
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
              <el-button link type="danger" size="small" @click="handleDelete(row)">
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </main>
    </div>

    <!-- 抽屉表单 -->
    <el-drawer v-model="drawerVisible" :title="isEdit ? '编辑班级' : '新增班级'" size="400px">
      <el-form :model="formData" :rules="formRules" label-width="80px">
        <el-form-item label="班级名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入班级名称" maxlength="30" />
        </el-form-item>
        <el-form-item label="年级" prop="gradeId">
          <el-select v-model="formData.gradeId" placeholder="请选择年级" style="width: 100%">
            <el-option v-for="item in gradeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="班主任" prop="teacherId">
          <el-select v-model="formData.teacherId" placeholder="请选择班主任" style="width: 100%">
            <el-option v-for="item in teacherStore.teacherList" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="学生人数" prop="studentCount">
          <el-input-number v-model="formData.studentCount" :min="1" :max="200" style="width: 100%" />
        </el-form-item>
        <el-form-item label="班级类型">
          <el-radio-group v-model="formData.isVirtual">
            <el-radio :value="0">行政班</el-radio>
            <el-radio :value="1">虚拟分层班</el-radio>
          </el-radio-group>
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
.class-management {
  height: 100%;
}

.class-layout {
  display: flex;
  gap: 20px;
  height: 100%;
}

.grade-tree-panel {
  width: 260px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.04);
  display: flex;
  flex-direction: column;
}

.panel-header {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.panel-title {
  font-size: 15px;
  font-weight: 600;
  color: #262626;
  display: flex;
  align-items: center;
  gap: 8px;
}

.tree-container {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.tree-node {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding-right: 4px;
}

.node-content {
  display: flex;
  align-items: center;
  gap: 8px;
}

.node-actions {
  opacity: 0;
  transition: opacity 0.2s;
}

.tree-node:hover .node-actions {
  opacity: 1;
}

.node-info {
  font-size: 12px;
  color: #8c8c8c;
}

.class-list-panel {
  flex: 1;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.04);
  padding: 20px;
  display: flex;
  flex-direction: column;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

:deep(.el-tree) {
  background: transparent;
}

:deep(.el-tree-node__content) {
  height: 36px;
  border-radius: 8px;
  margin-bottom: 4px;
}

:deep(.el-tree-node__content:hover) {
  background: #f5f7fa;
}
</style>