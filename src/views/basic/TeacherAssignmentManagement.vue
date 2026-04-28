<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useTeacherStore } from '@/stores/teacher'
import { useCourseStore } from '@/stores/course'
import { useClassStore } from '@/stores/class'
import type { Teacher, Grade } from '@/types'
import { Plus, Delete, Edit } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { mockApi } from '@/utils/mock'

const teacherStore = useTeacherStore()
const courseStore = useCourseStore()
const classStore = useClassStore()

const dialogVisible = ref(false)
const selectedTeacher = ref<Teacher | null>(null)
const loading = ref(false)
const gradeList = ref<Grade[]>([])

// 授课关系类型
interface Assignment {
  id: string
  courseId: string
  courseName: string
  classId: string
  className: string
}

// 当前教师的授课数据
const teacherAssignments = ref<Assignment[]>([])

const selectedCourse = ref('')
const selectedClass = ref('')
const selectedGrade = ref('')

// 根据年级和课程教学模式筛选班级
const filteredClasses = computed(() => {
  let classes = classStore.classList

  // 按年级筛选
  if (selectedGrade.value) {
    classes = classes.filter(c => c.gradeId === selectedGrade.value)
  }

  // 根据课程教学模式筛选班级类型
  const course = courseStore.courseList.find(c => c.id === selectedCourse.value)
  if (course) {
    if (course.teachingMode === 'WALK') {
      // 走班课程只显示虚拟分层班
      classes = classes.filter(c => c.isVirtual === 1)
    } else {
      // 非走班课程只显示行政班
      classes = classes.filter(c => c.isVirtual === 0)
    }
  }

  return classes
})

const handleOpenDialog = async (teacher: Teacher) => {
  selectedTeacher.value = teacher
  dialogVisible.value = true
  loading.value = true
  try {
    // 获取该教师的所有授课分配
    const assignments = await mockApi.getTeacherAssignments()
    teacherAssignments.value = assignments
      .filter(a => a.teacherId === teacher.id)
      .map(a => ({
        id: a.id,
        courseId: a.courseId,
        courseName: a.courseName,
        classId: a.classId,
        className: a.className
      }))
  } finally {
    loading.value = false
  }
}

const handleAddAssignment = async () => {
  if (!selectedTeacher.value || !selectedCourse.value) {
    ElMessage.warning('请选择课程')
    return
  }
  if (!selectedClass.value) {
    ElMessage.warning('请选择班级')
    return
  }

  // 验证课程与班级类型匹配
  const course = courseStore.courseList.find(c => c.id === selectedCourse.value)
  const cls = classStore.classList.find(c => c.id === selectedClass.value)
  if (course && cls) {
    if (course.teachingMode === 'WALK' && cls.isVirtual === 0) {
      ElMessage.warning('走班课程只能选择虚拟分层班')
      return
    }
    if (course.teachingMode !== 'WALK' && cls.isVirtual === 1) {
      ElMessage.warning('非走班课程只能选择行政班')
      return
    }
  }

  // 检查是否已存在
  const exists = teacherAssignments.value.some(
    a => a.courseId === selectedCourse.value && a.classId === selectedClass.value
  )
  if (exists) {
    ElMessage.warning('该课程和班级的授课关系已存在')
    return
  }

  await mockApi.addTeacherAssignment({
    planId: 'sp1', // 默认使用第一个计划
    classId: selectedClass.value,
    courseId: selectedCourse.value,
    teacherId: selectedTeacher.value.id,
    weeklyHours: 1
  })

  // 刷新数据
  const assignments = await mockApi.getTeacherAssignments()
  teacherAssignments.value = assignments
    .filter(a => a.teacherId === selectedTeacher.value?.id)
    .map(a => ({
      id: a.id,
      courseId: a.courseId,
      courseName: a.courseName,
      classId: a.classId,
      className: a.className
    }))

  selectedCourse.value = ''
  selectedClass.value = ''
  selectedGrade.value = ''
  ElMessage.success('添加成功')
}

const handleDeleteAssignment = async (id: string) => {
  try {
    await ElMessageBox.confirm('确定要删除此授课关系吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await mockApi.deleteTeacherAssignment(id)

    // 刷新数据
    const assignments = await mockApi.getTeacherAssignments()
    teacherAssignments.value = assignments
      .filter(a => a.teacherId === selectedTeacher.value?.id)
      .map(a => ({
        id: a.id,
        courseId: a.courseId,
        courseName: a.courseName,
        classId: a.classId,
        className: a.className
      }))

    ElMessage.success('删除成功')
  } catch {
    // 用户取消
  }
}

const handleCloseDialog = () => {
  selectedTeacher.value = null
  teacherAssignments.value = []
  selectedCourse.value = ''
  selectedClass.value = ''
  selectedGrade.value = ''
}

onMounted(async () => {
  teacherStore.fetchTeachers()
  courseStore.fetchCourses()
  classStore.fetchClasses()
  gradeList.value = await mockApi.getGrades()
})
</script>

<template>
  <div class="teacher-assignment-management">
    <div class="toolbar">
      <h3>教师授课管理</h3>
    </div>

    <el-table :data="teacherStore.teacherList" v-loading="teacherStore.loading" stripe>
      <el-table-column prop="name" label="教师姓名" width="120" />
      <el-table-column prop="phone" label="联系电话" width="150" />
      <el-table-column label="授课管理" min-width="200">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="handleOpenDialog(row)">
            <el-icon><Edit /></el-icon>
            管理授课
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 授课管理对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="`${selectedTeacher?.name} - 授课管理`"
      width="750px"
      @close="handleCloseDialog"
    >
      <div class="assignment-header">
        <el-select v-model="selectedGrade" placeholder="选择年级" style="width: 120px" clearable>
          <el-option
            v-for="grade in gradeList"
            :key="grade.id"
            :label="grade.name"
            :value="grade.id"
          />
        </el-select>
        <el-select v-model="selectedCourse" placeholder="选择课程" style="width: 200px" clearable>
          <el-option
            v-for="course in courseStore.courseList"
            :key="course.id"
            :label="course.name"
            :value="course.id"
          />
        </el-select>
        <el-select v-model="selectedClass" placeholder="选择班级" style="width: 200px" clearable>
          <el-option-group
            v-if="filteredClasses.length > 0"
            :label="filteredClasses[0].isVirtual === 1 ? '虚拟分层班' : '行政班'"
          >
            <el-option
              v-for="cls in filteredClasses"
              :key="cls.id"
              :label="cls.name"
              :value="cls.id"
            />
          </el-option-group>
        </el-select>
        <el-button type="primary" @click="handleAddAssignment">
          <el-icon><Plus /></el-icon>
          添加
        </el-button>
      </div>

      <el-divider content-position="left">已分配的授课关系</el-divider>

      <el-table :data="teacherAssignments" v-loading="loading" size="small">
        <el-table-column prop="courseName" label="课程" width="150">
          <template #default="{ row }">
            <el-tag type="success">{{ row.courseName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="className" label="班级">
          <template #default="{ row }">
            <el-tag type="info">{{ row.className }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="80">
          <template #default="{ row }">
            <el-button
              type="danger"
              size="small"
              @click="handleDeleteAssignment(row.id)"
            >
              <el-icon><Delete /></el-icon>
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-if="teacherAssignments.length === 0 && !loading" description="暂无授课分配，点击上方添加" />

      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.teacher-assignment-management { height: 100%; }

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.toolbar h3 { margin: 0; }

.assignment-header {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 16px;
}
</style>