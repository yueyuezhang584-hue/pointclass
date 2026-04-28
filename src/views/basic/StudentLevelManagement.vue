<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useStudentStore } from '@/stores/student'
import { useCourseStore } from '@/stores/course'
import { useClassStore } from '@/stores/class'
import type { StudentLevel, Grade, StudentAdminClass } from '@/types'
import { mockApi } from '@/utils/mock'
import { Plus, Delete, Refresh, Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const studentStore = useStudentStore()
const courseStore = useCourseStore()
const classStore = useClassStore()

const loading = ref(false)
const dialogVisible = ref(false)
const gradeList = ref<Grade[]>([])
const semester = ref('2025上')
const studentAdminClasses = ref<StudentAdminClass[]>([])

const searchText = ref('')
const selectedCourse = ref('')
const selectedLevelClass = ref('')

// 表单中的年级和行政班筛选
const formFilterGradeId = ref('')
const formFilterAdminClassId = ref('')
const formStudentSearchText = ref('')

const formData = ref({
  studentId: '',
  courseId: '',
  levelClassId: '',
  score: undefined as number | undefined,
  assignType: 'manual' as 'auto' | 'manual'
})

const studentLevels = ref<StudentLevel[]>([])

// 行政班列表（仅行政班）
const adminClasses = computed(() => {
  return classStore.classList.filter(c => c.isVirtual === 0)
})

// 走班课程列表
const walkCourses = computed(() => {
  return courseStore.courseList.filter(c => c.teachingMode === 'WALK')
})

// 虚拟分层班列表
const levelClasses = computed(() => {
  return classStore.classList.filter(c => c.isVirtual === 1)
})

// 根据所选课程过滤的分层班级
const filteredLevelClassesByCourse = computed(() => {
  if (!formData.value.courseId) return []
  return classStore.classList.filter(c => c.isVirtual === 1 && c.courseId === formData.value.courseId)
})

// 根据年级过滤的行政班
const filteredAdminClassesByGrade = computed(() => {
  if (!formFilterGradeId.value) return adminClasses.value
  return adminClasses.value.filter(c => c.gradeId === formFilterGradeId.value)
})

// 筛选后的分层数据
const filteredData = computed(() => {
  return studentLevels.value.filter(sl => {
    if (semester.value && sl.semester !== semester.value) return false
    if (selectedCourse.value && sl.courseId !== selectedCourse.value) return false
    if (selectedLevelClass.value && sl.levelClassId !== selectedLevelClass.value) return false
    if (searchText.value && !sl.studentName.toLowerCase().includes(searchText.value.toLowerCase())) return false
    return true
  })
})

// 按课程分组显示
const groupedByCourse = computed(() => {
  const groups: Record<string, StudentLevel[]> = {}
  filteredData.value.forEach(sl => {
    if (!groups[sl.courseId]) {
      groups[sl.courseId] = []
    }
    groups[sl.courseId].push(sl)
  })
  return Object.entries(groups).map(([courseId, items]) => {
    const course = courseStore.courseList.find(c => c.id === courseId)
    return {
      courseId,
      courseName: course?.name || '',
      items
    }
  })
})

// 统计数据
const stats = computed(() => {
  const data = filteredData.value
  const byLevel: Record<string, number> = {}
  data.forEach(sl => {
    byLevel[sl.levelClassName] = (byLevel[sl.levelClassName] || 0) + 1
  })
  return {
    total: data.length,
    autoCount: data.filter(sl => sl.assignType === 'auto').length,
    manualCount: data.filter(sl => sl.assignType === 'manual').length,
    byLevel
  }
})

// 筛选后的可选学生
const availableStudents = computed(() => {
  const assigned = studentLevels.value
    .filter(sl => sl.courseId === formData.value.courseId && sl.semester === semester.value)
    .map(sl => sl.studentId)

  let students = studentStore.studentList.filter(s => !assigned.includes(s.id))

  // 根据所选课程关联的分层班级过滤学生（只显示同年级的学生）
  if (formData.value.courseId && filteredLevelClassesByCourse.value.length > 0) {
    const courseGradeId = filteredLevelClassesByCourse.value[0].gradeId
    students = students.filter(s => s.gradeId === courseGradeId)
  }

  // 根据年级筛选
  if (formFilterGradeId.value) {
    students = students.filter(s => s.gradeId === formFilterGradeId.value)
  }

  // 根据行政班筛选
  if (formFilterAdminClassId.value) {
    const studentIds = studentAdminClasses.value
      .filter(s => s.classId === formFilterAdminClassId.value && s.semester === semester.value)
      .map(s => s.studentId)
    students = students.filter(s => studentIds.includes(s.id))
  }

  // 根据姓名搜索
  if (formStudentSearchText.value) {
    students = students.filter(s => s.name.includes(formStudentSearchText.value))
  }

  return students
})

const fetchStudentAdminClasses = async () => {
  studentAdminClasses.value = await mockApi.getStudentAdminClasses(semester.value)
}

const fetchStudentLevels = async () => {
  loading.value = true
  try {
    studentLevels.value = await mockApi.getStudentLevels()
  } finally {
    loading.value = false
  }
}

const handleReset = () => {
  searchText.value = ''
  selectedCourse.value = ''
  selectedLevelClass.value = ''
}

const handleAdd = () => {
  formData.value = {
    studentId: '',
    courseId: '',
    levelClassId: '',
    score: undefined,
    assignType: 'manual'
  }
  formFilterGradeId.value = ''
  formFilterAdminClassId.value = ''
  formStudentSearchText.value = ''
  dialogVisible.value = true
}

const handleCourseChange = () => {
  formData.value.studentId = ''
  formData.value.levelClassId = ''
  formFilterGradeId.value = ''
  formFilterAdminClassId.value = ''
  formStudentSearchText.value = ''
}

const handleGradeChange = () => {
  formData.value.studentId = ''
  formFilterAdminClassId.value = ''
}

const handleSubmit = async () => {
  if (!formData.value.courseId) {
    ElMessage.warning('请选择课程')
    return
  }
  if (!formData.value.studentId) {
    ElMessage.warning('请选择学生')
    return
  }
  if (!formData.value.levelClassId) {
    ElMessage.warning('请选择分层班级')
    return
  }

  await mockApi.addStudentLevel({
    studentId: formData.value.studentId,
    courseId: formData.value.courseId,
    levelClassId: formData.value.levelClassId,
    score: formData.value.score,
    assignType: formData.value.assignType,
    semester: semester.value
  })

  await fetchStudentLevels()
  dialogVisible.value = false
  ElMessage.success('添加成功')
}

const handleDelete = async (id: string) => {
  try {
    await ElMessageBox.confirm('确定要删除此分层结果吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await mockApi.deleteStudentLevel(id)
    await fetchStudentLevels()
    ElMessage.success('删除成功')
  } catch {
    // 用户取消
  }
}

onMounted(async () => {
  await studentStore.fetchStudents()
  await courseStore.fetchCourses()
  await classStore.fetchClasses()
  gradeList.value = await mockApi.getGrades()
  await fetchStudentAdminClasses()
  await fetchStudentLevels()
})
</script>

<template>
  <div class="student-level-management">
    <!-- 顶部统计卡片 -->
    <div class="stats-cards">
      <div class="stat-card">
        <div class="stat-value">{{ stats.total }}</div>
        <div class="stat-label">总人数</div>
      </div>
      <div class="stat-card primary">
        <div class="stat-value">{{ stats.autoCount }}</div>
        <div class="stat-label">自动分层</div>
      </div>
      <div class="stat-card warning">
        <div class="stat-value">{{ stats.manualCount }}</div>
        <div class="stat-label">手动调整</div>
      </div>
      <div class="stat-card" v-for="(count, name) in stats.byLevel" :key="name">
        <div class="stat-value">{{ count }}</div>
        <div class="stat-label">{{ name }}</div>
      </div>
    </div>

    <!-- 工具栏 -->
    <div class="toolbar">
      <div class="left">
        <el-select v-model="semester" placeholder="选择学期" style="width: 120px">
          <el-option label="2025上" value="2025上" />
          <el-option label="2025下" value="2025下" />
        </el-select>
        <el-input
          v-model="searchText"
          placeholder="搜索学生姓名"
          style="width: 160px"
          clearable
        >
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-select v-model="selectedCourse" placeholder="按课程" style="width: 130px" clearable>
          <el-option v-for="c in walkCourses" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
        <el-select v-model="selectedLevelClass" placeholder="按分层班" style="width: 130px" clearable>
          <el-option v-for="c in levelClasses" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
        <el-button @click="handleReset">重置</el-button>
      </div>
      <div class="right">
        <el-button @click="fetchStudentLevels">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          添加分层
        </el-button>
      </div>
    </div>

    <!-- 分组列表 -->
    <div class="group-list" v-loading="loading">
      <el-empty v-if="groupedByCourse.length === 0" description="暂无分层数据" />

      <div v-for="group in groupedByCourse" :key="group.courseId" class="course-group">
        <div class="group-header">
          <el-tag type="success" size="large">{{ group.courseName }}</el-tag>
          <span class="group-count">{{ group.items.length }} 人</span>
        </div>

        <el-table :data="group.items" stripe size="small">
          <el-table-column prop="studentName" label="学生" width="120" />
          <el-table-column prop="levelClassName" label="分层班级">
            <template #default="{ row }">
              <el-tag type="info">{{ row.levelClassName }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="score" label="成绩" width="80" />
          <el-table-column prop="assignType" label="方式" width="80">
            <template #default="{ row }">
              <el-tag :type="row.assignType === 'auto' ? 'primary' : 'warning'" size="small">
                {{ row.assignType === 'auto' ? '自动' : '手动' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80" fixed="right">
            <template #default="{ row }">
              <el-button type="danger" size="small" link @click="handleDelete(row.id)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 添加对话框 -->
    <el-dialog v-model="dialogVisible" title="添加学生分层" width="550px" destroy-on-close>
      <el-form label-width="90px">
        <el-form-item label="学期">
          <el-select v-model="semester" style="width: 100%">
            <el-option label="2025上" value="2025上" />
            <el-option label="2025下" value="2025下" />
          </el-select>
        </el-form-item>
        <el-form-item label="课程" required>
          <el-select v-model="formData.courseId" placeholder="请选择课程" style="width: 100%" @change="handleCourseChange">
            <el-option v-for="c in walkCourses" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>

        <!-- 年级、行政班、学生姓名三级筛选 -->
        <el-form-item label="年级">
          <el-select v-model="formFilterGradeId" placeholder="选择年级" style="width: 100%" @change="handleGradeChange" :disabled="!formData.courseId">
            <el-option v-for="g in gradeList" :key="g.id" :label="g.name" :value="g.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="行政班">
          <el-select v-model="formFilterAdminClassId" placeholder="选择行政班" style="width: 100%" @change="() => formData.studentId = ''" :disabled="!formFilterGradeId">
            <el-option v-for="c in filteredAdminClassesByGrade" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="学生姓名">
          <el-input v-model="formStudentSearchText" placeholder="输入学生姓名搜索" clearable />
        </el-form-item>

        <el-form-item label="学生" required>
          <el-select v-model="formData.studentId" placeholder="请选择学生" style="width: 100%">
            <el-option v-for="s in availableStudents" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="分层班级" required>
          <el-select v-model="formData.levelClassId" placeholder="请先选择课程" style="width: 100%" :disabled="!formData.courseId">
            <el-option v-for="c in filteredLevelClassesByCourse" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="分层成绩">
          <el-input-number v-model="formData.score" :min="0" :max="100" />
        </el-form-item>
        <el-form-item label="分配方式">
          <el-radio-group v-model="formData.assignType">
            <el-radio label="auto">自动</el-radio>
            <el-radio label="manual">手动</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.student-level-management {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.stats-cards {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.stat-card {
  background: linear-gradient(135deg, #fff 0%, #f5f7fa 100%);
  border-radius: 12px;
  padding: 16px 24px;
  min-width: 100px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.04);
}

.stat-card.primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-card.primary .stat-value,
.stat-card.primary .stat-label {
  color: #fff;
}

.stat-card.warning {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-card.warning .stat-value,
.stat-card.warning .stat-label {
  color: #fff;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #262626;
}

.stat-label {
  font-size: 13px;
  color: #8c8c8c;
  margin-top: 4px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.toolbar .left {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

.toolbar .right {
  display: flex;
  gap: 10px;
}

.group-list {
  flex: 1;
  overflow-y: auto;
}

.course-group {
  margin-bottom: 20px;
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.04);
}

.group-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.group-count {
  color: #8c8c8c;
  font-size: 13px;
}
</style>
