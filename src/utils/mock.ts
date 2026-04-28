import type {
  UserInfo, LoginResult,
  Grade, ClassInfo, ClassFormData,
  Student, StudentFormData,
  StudentAdminClass, StudentAdminClassFormData,
  Teacher, TeacherFormData,
  TeacherCourse,
  Course, CourseFormData,
  Classroom, ClassroomFormData,
  TimeSlot, DayTimetable,
  SchedulePlan, SchedulePlanFormData,
  TeacherAssignment, TeacherAssignmentFormData,
  StudentLevel,
  LevelRule, LevelRuleFormData,
  TimeForbidden,
  TimetableEntry, WeekTimetable,
  Conflict
} from '@/types'

// 模拟延迟
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Mock 用户数据
const mockUser: UserInfo = {
  id: 'u001',
  username: 'admin',
  name: '管理员',
  role: 'admin'
}

// ============ 1. 基础资料数据 ============

// 年级数据
let grades: Grade[] = [
  { id: 'g1', name: '初一' },
  { id: 'g2', name: '初二' },
  { id: 'g3', name: '初三' },
]

// 教室数据
let classrooms: Classroom[] = [
  { id: 'cr1', name: '101教室', type: 'ordinary', capacity: 50 },
  { id: 'cr2', name: '102教室', type: 'ordinary', capacity: 45 },
  { id: 'cr3', name: '103教室', type: 'ordinary', capacity: 48 },
  { id: 'cr4', name: '化学实验室', type: 'laboratory', capacity: 30 },
  { id: 'cr5', name: '物理实验室', type: 'laboratory', capacity: 30 },
  { id: 'cr6', name: '音乐教室', type: 'music', capacity: 40 },
  { id: 'cr7', name: '美术教室', type: 'art', capacity: 35 },
  { id: 'cr8', name: '走班教室A', type: 'walking', capacity: 40 },
  { id: 'cr9', name: '走班教室B', type: 'walking', capacity: 40 },
  { id: 'cr10', name: '操场', type: 'ordinary', capacity: 200 },
]

// 教师数据
let teachers: Teacher[] = [
  { id: 't1', name: '张三', phone: '13800001001' },
  { id: 't2', name: '李四', phone: '13800001002' },
  { id: 't3', name: '王五', phone: '13800001003' },
  { id: 't4', name: '赵六', phone: '13800001004' },
  { id: 't5', name: '钱七', phone: '13800001005' },
  { id: 't6', name: '孙八', phone: '13800001006' },
  { id: 't7', name: '周九', phone: '13800001007' },
  { id: 't8', name: '吴十', phone: '13800001008' },
]

// 教师可教课程
let teacherCourses: TeacherCourse[] = [
  { id: 'tc1', teacherId: 't1', courseId: 'c1', courseName: '语文' },
  { id: 'tc2', teacherId: 't2', courseId: 'c2', courseName: '数学' },
  { id: 'tc3', teacherId: 't3', courseId: 'c3', courseName: '英语' },
  { id: 'tc4', teacherId: 't4', courseId: 'c4', courseName: '化学' },
  { id: 'tc5', teacherId: 't5', courseId: 'c5', courseName: '物理' },
  { id: 'tc6', teacherId: 't6', courseId: 'c6', courseName: '体育' },
  { id: 'tc7', teacherId: 't7', courseId: 'c7', courseName: '音乐' },
  { id: 'tc8', teacherId: 't8', courseId: 'c8', courseName: '美术' },
]

// 课程数据
let courses: Course[] = [
  { id: 'c1', name: '语文', teachingMode: 'ADMIN', requiredRoomType: 'ordinary', color: '#409EFF', weeklyHours: 6 },
  { id: 'c2', name: '数学', teachingMode: 'ADMIN', requiredRoomType: 'ordinary', color: '#67C23A', weeklyHours: 5 },
  { id: 'c3', name: '英语', teachingMode: 'ADMIN', requiredRoomType: 'ordinary', color: '#E6A23C', weeklyHours: 4 },
  { id: 'c4', name: '化学', teachingMode: 'SPECIAL', requiredRoomType: 'laboratory', color: '#F56C6C', weeklyHours: 3 },
  { id: 'c5', name: '物理', teachingMode: 'SPECIAL', requiredRoomType: 'laboratory', color: '#909399', weeklyHours: 3 },
  { id: 'c6', name: '体育', teachingMode: 'SPECIAL', requiredRoomType: 'ordinary', color: '#00CED1', weeklyHours: 2 },
  { id: 'c7', name: '音乐', teachingMode: 'SPECIAL', requiredRoomType: 'music', color: '#DA70D6', weeklyHours: 1 },
  { id: 'c8', name: '美术', teachingMode: 'SPECIAL', requiredRoomType: 'art', color: '#FF69B4', weeklyHours: 1 },
  { id: 'c9', name: '数学A层', teachingMode: 'WALK', requiredRoomType: 'walking', color: '#67C23A', weeklyHours: 5 },
  { id: 'c10', name: '数学B层', teachingMode: 'WALK', requiredRoomType: 'walking', color: '#909399', weeklyHours: 5 },
]

// 班级数据
let classes: ClassInfo[] = [
  // 初一行政班
  { id: 'cl1', gradeId: 'g1', gradeName: '初一', name: '初一1班', isVirtual: 0, studentCount: 45, teacherId: 't1', teacherName: '张三', classroomId: 'cr1', classroomName: '101教室' },
  { id: 'cl2', gradeId: 'g1', gradeName: '初一', name: '初一2班', isVirtual: 0, studentCount: 42, teacherId: 't2', teacherName: '李四', classroomId: 'cr2', classroomName: '102教室' },
  { id: 'cl3', gradeId: 'g1', gradeName: '初一', name: '初一3班', isVirtual: 0, studentCount: 48, teacherId: 't3', teacherName: '王五', classroomId: 'cr3', classroomName: '103教室' },
  // 初二行政班
  { id: 'cl4', gradeId: 'g2', gradeName: '初二', name: '初二1班', isVirtual: 0, studentCount: 44, teacherId: 't4', teacherName: '赵六', classroomId: 'cr1', classroomName: '101教室' },
  { id: 'cl5', gradeId: 'g2', gradeName: '初二', name: '初二2班', isVirtual: 0, studentCount: 40, teacherId: 't5', teacherName: '钱七', classroomId: 'cr2', classroomName: '102教室' },
  // 初三行政班
  { id: 'cl6', gradeId: 'g3', gradeName: '初三', name: '初三1班', isVirtual: 0, studentCount: 42, teacherId: 't6', teacherName: '孙八', classroomId: 'cr1', classroomName: '101教室' },
  // 数学分层虚拟班（初一）
  { id: 'cl7', gradeId: 'g1', gradeName: '初一', name: '数学A层', isVirtual: 1, courseId: 'c2', studentCount: 30, teacherId: 't2', teacherName: '李四', classroomId: 'cr8', classroomName: '走班教室A' },
  { id: 'cl8', gradeId: 'g1', gradeName: '初一', name: '数学B层', isVirtual: 1, courseId: 'c2', studentCount: 35, teacherId: 't2', teacherName: '李四', classroomId: 'cr9', classroomName: '走班教室B' },
]

// 学生数据
let students: Student[] = [
  { id: 's1', name: '王小明', gradeId: 'g1', gradeName: '初一' },
  { id: 's2', name: '李小红', gradeId: 'g1', gradeName: '初一' },
  { id: 's3', name: '张小刚', gradeId: 'g1', gradeName: '初一' },
  { id: 's4', name: '李小雨', gradeId: 'g1', gradeName: '初一' },
  { id: 's5', name: '陈小华', gradeId: 'g1', gradeName: '初一' },
  { id: 's6', name: '周小明', gradeId: 'g2', gradeName: '初二' },
  { id: 's7', name: '吴小丽', gradeId: 'g2', gradeName: '初二' },
  { id: 's8', name: '郑小松', gradeId: 'g3', gradeName: '初三' },
]

// 学生-行政班关联数据
let studentAdminClasses: StudentAdminClass[] = [
  { id: 'sac1', studentId: 's1', studentName: '王小明', classId: 'cl1', className: '初一1班', semester: '2025上' },
  { id: 'sac2', studentId: 's2', studentName: '李小红', classId: 'cl1', className: '初一1班', semester: '2025上' },
  { id: 'sac3', studentId: 's3', studentName: '张小刚', classId: 'cl2', className: '初一2班', semester: '2025上' },
  { id: 'sac4', studentId: 's4', studentName: '李小雨', classId: 'cl2', className: '初一2班', semester: '2025上' },
  { id: 'sac5', studentId: 's5', studentName: '陈小华', classId: 'cl3', className: '初一3班', semester: '2025上' },
  { id: 'sac6', studentId: 's6', studentName: '周小明', classId: 'cl4', className: '初二1班', semester: '2025上' },
  { id: 'sac7', studentId: 's7', studentName: '吴小丽', classId: 'cl5', className: '初二2班', semester: '2025上' },
  { id: 'sac8', studentId: 's8', studentName: '郑小松', classId: 'cl6', className: '初三1班', semester: '2025上' },
]

// 学生分层数据
let studentLevels: StudentLevel[] = [
  { id: 'sl1', studentId: 's1', studentName: '王小明', courseId: 'c2', courseName: '数学', levelClassId: 'cl7', levelClassName: '数学A层', score: 92, ruleId: 'lr1', assignType: 'auto', semester: '2025上' },
  { id: 'sl2', studentId: 's2', studentName: '李小红', courseId: 'c2', courseName: '数学', levelClassId: 'cl7', levelClassName: '数学A层', score: 88, ruleId: 'lr1', assignType: 'auto', semester: '2025上' },
  { id: 'sl3', studentId: 's3', studentName: '张小刚', courseId: 'c2', courseName: '数学', levelClassId: 'cl8', levelClassName: '数学B层', score: 75, ruleId: 'lr2', assignType: 'auto', semester: '2025上' },
  { id: 'sl4', studentId: 's4', studentName: '李小雨', courseId: 'c2', courseName: '数学', levelClassId: 'cl8', levelClassName: '数学B层', score: 68, ruleId: 'lr2', assignType: 'manual', semester: '2025上' },
]

// 分层规则数据
let levelRules: LevelRule[] = [
  { id: 'lr1', courseId: 'c2', courseName: '数学', levelName: 'A层', scoreMin: 85, scoreMax: 100, maxStudent: 30, semester: '2025上' },
  { id: 'lr2', courseId: 'c2', courseName: '数学', levelName: 'B层', scoreMin: 60, scoreMax: 84, maxStudent: 35, semester: '2025上' },
  { id: 'lr3', courseId: 'c2', courseName: '数学', levelName: 'C层', scoreMin: 0, scoreMax: 59, maxStudent: 35, semester: '2025上' },
]

// ============ 2. 作息时间数据 ============

const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

let timetables: DayTimetable[] = dayNames.map((name, index) => ({
  dayOfWeek: index + 1,
  dayName: name,
  timeSlots: index < 5 ? [
    { id: `ts-${index}-1`, dayOfWeek: index + 1, seq: 1, name: '第一节', startTime: '08:00', endTime: '08:45', type: 'class', schedulable: true },
    { id: `ts-${index}-2`, dayOfWeek: index + 1, seq: 2, name: '第二节', startTime: '08:55', endTime: '09:40', type: 'class', schedulable: true },
    { id: `ts-${index}-3`, dayOfWeek: index + 1, seq: 3, name: '第三节', startTime: '10:00', endTime: '10:45', type: 'class', schedulable: true },
    { id: `ts-${index}-4`, dayOfWeek: index + 1, seq: 4, name: '第四节', startTime: '10:55', endTime: '11:40', type: 'class', schedulable: true },
    { id: `ts-${index}-5`, dayOfWeek: index + 1, seq: 5, name: '午休', startTime: '11:40', endTime: '13:30', type: 'break', schedulable: false },
    { id: `ts-${index}-6`, dayOfWeek: index + 1, seq: 6, name: '第五节', startTime: '13:30', endTime: '14:15', type: 'class', schedulable: true },
    { id: `ts-${index}-7`, dayOfWeek: index + 1, seq: 7, name: '第六节', startTime: '14:25', endTime: '15:10', type: 'class', schedulable: true },
    { id: `ts-${index}-8`, dayOfWeek: index + 1, seq: 8, name: '第七节', startTime: '15:20', endTime: '16:05', type: 'class', schedulable: true },
    { id: `ts-${index}-9`, dayOfWeek: index + 1, seq: 9, name: '第八节', startTime: '16:15', endTime: '17:00', type: 'class', schedulable: true },
  ] : []
}))

// ============ 3. 排课核心数据 ============

// 排课计划
let schedulePlans: SchedulePlan[] = [
  { id: 'sp1', name: '2024年秋季排课', term: '2024-秋季', status: 2, createdAt: '2024-08-20 10:00:00' },
  { id: 'sp2', name: '2025年春季排课', term: '2025-春季', status: 0, createdAt: '2025-01-15 09:00:00' },
]

// 教师分配/教学班
let teacherAssignments: TeacherAssignment[] = [
  { id: 'ta1', planId: 'sp1', classId: 'cl1', className: '初一1班', courseId: 'c1', courseName: '语文', teacherId: 't1', teacherName: '张三', weeklyHours: 6 },
  { id: 'ta2', planId: 'sp1', classId: 'cl1', className: '初一1班', courseId: 'c2', courseName: '数学', teacherId: 't2', teacherName: '李四', weeklyHours: 5 },
  { id: 'ta3', planId: 'sp1', classId: 'cl1', className: '初一1班', courseId: 'c3', courseName: '英语', teacherId: 't3', teacherName: '王五', weeklyHours: 4 },
  { id: 'ta4', planId: 'sp1', classId: 'cl2', className: '初一2班', courseId: 'c1', courseName: '语文', teacherId: 't1', teacherName: '张三', weeklyHours: 6 },
  { id: 'ta5', planId: 'sp1', classId: 'cl2', className: '初一2班', courseId: 'c2', courseName: '数学', teacherId: 't2', teacherName: '李四', weeklyHours: 5 },
  { id: 'ta6', planId: 'sp1', classId: 'cl3', className: '初三1班', courseId: 'c4', courseName: '化学', teacherId: 't4', teacherName: '赵六', weeklyHours: 3 },
  { id: 'ta7', planId: 'sp1', classId: 'cl5', className: '初二2班', courseId: 'c5', courseName: '物理', teacherId: 't5', teacherName: '钱七', weeklyHours: 3 },
  { id: 'ta8', planId: 'sp1', classId: 'cl6', className: '初三1班', courseId: 'c6', courseName: '体育', teacherId: 't6', teacherName: '孙八', weeklyHours: 2 },
]

// 禁止时间
let timeForbiddens: TimeForbidden[] = [
  { id: 'tf1', planId: 'sp1', dayOfWeek: 1, seq: 5 }, // 周一午休
  { id: 'tf2', planId: 'sp1', dayOfWeek: 2, seq: 5 }, // 周二午休
  { id: 'tf3', planId: 'sp1', dayOfWeek: 3, seq: 5 }, // 周三午休
  { id: 'tf4', planId: 'sp1', dayOfWeek: 4, seq: 5 }, // 周四午休
  { id: 'tf5', planId: 'sp1', dayOfWeek: 5, seq: 5 }, // 周五午休
]

// ============ 4. 最终课表数据 ============

// 最终生成的课表
let timetablesEntries: TimetableEntry[] = [
  { id: 'te1', assignmentId: 'ta1', assignmentName: '初一1班-语文', courseName: '语文', teacherName: '张三', classId: 'cl1', className: '初一1班', slotId: 'ts-0-1', slotName: '周一 第1节', dayOfWeek: 1, seq: 1, startTime: '08:00', endTime: '08:45', classroomId: 'cr1', classroomName: '101教室', status: 'normal' },
  { id: 'te2', assignmentId: 'ta2', assignmentName: '初一1班-数学', courseName: '数学', teacherName: '李四', classId: 'cl1', className: '初一1班', slotId: 'ts-0-2', slotName: '周一 第2节', dayOfWeek: 1, seq: 2, startTime: '08:55', endTime: '09:40', classroomId: 'cr1', classroomName: '101教室', status: 'normal' },
  { id: 'te3', assignmentId: 'ta3', assignmentName: '初一1班-英语', courseName: '英语', teacherName: '王五', classId: 'cl1', className: '初一1班', slotId: 'ts-0-3', slotName: '周一 第3节', dayOfWeek: 1, seq: 3, startTime: '10:00', endTime: '10:45', classroomId: 'cr1', classroomName: '101教室', status: 'conflict' },
  { id: 'te4', assignmentId: 'ta4', assignmentName: '初一2班-语文', courseName: '语文', teacherName: '张三', classId: 'cl2', className: '初一2班', slotId: 'ts-1-1', slotName: '周二 第1节', dayOfWeek: 2, seq: 1, startTime: '08:00', endTime: '08:45', classroomId: 'cr2', classroomName: '102教室', status: 'normal' },
  { id: 'te5', assignmentId: 'ta5', assignmentName: '初一2班-数学', courseName: '数学', teacherName: '李四', classId: 'cl2', className: '初一2班', slotId: 'ts-1-2', slotName: '周二 第2节', dayOfWeek: 2, seq: 2, startTime: '08:55', endTime: '09:40', classroomId: 'cr2', classroomName: '102教室', status: 'normal' },
  { id: 'te6', assignmentId: 'ta6', assignmentName: '初三1班-化学', courseName: '化学', teacherName: '赵六', classId: 'cl6', className: '初三1班', slotId: 'ts-2-1', slotName: '周三 第1节', dayOfWeek: 3, seq: 1, startTime: '08:00', endTime: '08:45', classroomId: 'cr4', classroomName: '化学实验室', status: 'normal' },
  { id: 'te7', assignmentId: 'ta7', assignmentName: '初二2班-物理', courseName: '物理', teacherName: '钱七', classId: 'cl5', className: '初二2班', slotId: 'ts-2-2', slotName: '周三 第2节', dayOfWeek: 3, seq: 2, startTime: '08:55', endTime: '09:40', classroomId: 'cr5', classroomName: '物理实验室', status: 'normal' },
  { id: 'te8', assignmentId: 'ta8', assignmentName: '初三1班-体育', courseName: '体育', teacherName: '孙八', classId: 'cl6', className: '初三1班', slotId: 'ts-3-1', slotName: '周四 第1节', dayOfWeek: 4, seq: 1, startTime: '08:00', endTime: '08:45', classroomId: 'cr10', classroomName: '操场', status: 'normal' },
]

// 冲突数据
const mockConflicts: Conflict[] = [
  {
    id: '1',
    type: 'teacher_conflict',
    description: '教师张三在 周一 第3节 有课程冲突',
    details: [
      { assignmentId: 'ta1', courseName: '语文', slotName: '周一 第3节' },
      { assignmentId: 'ta4', courseName: '语文', slotName: '周一 第3节' }
    ]
  },
  {
    id: '2',
    type: 'classroom_conflict',
    description: '教室 101教室 在 周一 第1节 被多班使用',
    details: [
      { assignmentId: 'ta1', courseName: '语文', slotName: '周一 第1节', classroomName: '101教室' }
    ]
  },
  {
    id: '3',
    type: 'time_conflict',
    description: '班级 初一1班 在 周一 第3节 有课程冲突',
    details: [
      { assignmentId: 'ta1', courseName: '语文', slotName: '周一 第3节' },
      { assignmentId: 'ta3', courseName: '英语', slotName: '周一 第3节' }
    ]
  }
]

// ============ Mock API ============

export const mockApi = {
  // 认证
  login: async (username: string, password: string): Promise<LoginResult> => {
    await delay(500)
    if (username === 'admin' && password === 'admin123') {
      return { token: 'mock-token-' + Date.now(), userInfo: mockUser }
    }
    throw new Error('用户名或密码错误')
  },

  // 年级
  getGrades: async () => {
    await delay(200)
    return [...grades]
  },

  // 教室
  getClassrooms: async () => {
    await delay(300)
    return [...classrooms]
  },
  addClassroom: async (data: ClassroomFormData) => {
    await delay(300)
    const newClassroom: Classroom = { id: 'cr' + Date.now(), ...data }
    classrooms.push(newClassroom)
    return newClassroom
  },
  updateClassroom: async (id: string, data: ClassroomFormData) => {
    await delay(300)
    const index = classrooms.findIndex(c => c.id === id)
    if (index !== -1) {
      classrooms[index] = { ...classrooms[index], ...data }
      return classrooms[index]
    }
    throw new Error('教室不存在')
  },
  deleteClassroom: async (id: string) => {
    await delay(300)
    classrooms = classrooms.filter(c => c.id !== id)
  },

  // 教师
  getTeachers: async () => {
    await delay(300)
    return [...teachers]
  },
  addTeacher: async (data: TeacherFormData) => {
    await delay(300)
    const newTeacher: Teacher = { id: 't' + Date.now(), ...data }
    teachers.push(newTeacher)
    return newTeacher
  },
  updateTeacher: async (id: string, data: TeacherFormData) => {
    await delay(300)
    const index = teachers.findIndex(t => t.id === id)
    if (index !== -1) {
      teachers[index] = { ...teachers[index], ...data }
      return teachers[index]
    }
    throw new Error('教师不存在')
  },
  deleteTeacher: async (id: string) => {
    await delay(300)
    teachers = teachers.filter(t => t.id !== id)
  },

  // 教师可教课程
  getTeacherCourses: async () => {
    await delay(200)
    return [...teacherCourses]
  },
  addTeacherCourse: async (teacherId: string, courseId: string) => {
    await delay(200)
    const course = courses.find(c => c.id === courseId)
    const newTC: TeacherCourse = { id: 'tc' + Date.now(), teacherId, courseId, courseName: course?.name || '' }
    teacherCourses.push(newTC)
    return newTC
  },
  deleteTeacherCourse: async (id: string) => {
    await delay(200)
    teacherCourses = teacherCourses.filter(tc => tc.id !== id)
  },

  // 课程
  getCourses: async () => {
    await delay(300)
    return [...courses]
  },
  addCourse: async (data: CourseFormData) => {
    await delay(300)
    const newCourse: Course = { id: 'c' + Date.now(), ...data }
    courses.push(newCourse)
    return newCourse
  },
  updateCourse: async (id: string, data: CourseFormData) => {
    await delay(300)
    const index = courses.findIndex(c => c.id === id)
    if (index !== -1) {
      courses[index] = { ...courses[index], ...data }
      return courses[index]
    }
    throw new Error('课程不存在')
  },
  deleteCourse: async (id: string) => {
    await delay(300)
    courses = courses.filter(c => c.id !== id)
  },

  // 班级
  getClasses: async () => {
    await delay(300)
    return [...classes]
  },
  addClass: async (data: ClassFormData) => {
    await delay(300)
    const grade = grades.find(g => g.id === data.gradeId)
    const teacher = teachers.find(t => t.id === data.teacherId)
    const classroom = classrooms.find(c => c.id === data.classroomId)
    const newClass: ClassInfo = {
      id: 'cl' + Date.now(),
      gradeId: data.gradeId,
      gradeName: grade?.name || '',
      name: data.name,
      isVirtual: data.isVirtual,
      studentCount: data.studentCount,
      teacherId: data.teacherId,
      teacherName: teacher?.name || '',
      classroomId: data.classroomId,
      classroomName: classroom?.name || ''
    }
    classes.push(newClass)
    return newClass
  },
  updateClass: async (id: string, data: ClassFormData) => {
    await delay(300)
    const index = classes.findIndex(c => c.id === id)
    if (index !== -1) {
      const grade = grades.find(g => g.id === data.gradeId)
      const teacher = teachers.find(t => t.id === data.teacherId)
      const classroom = classrooms.find(c => c.id === data.classroomId)
      classes[index] = {
        ...classes[index],
        gradeId: data.gradeId,
        gradeName: grade?.name || '',
        name: data.name,
        isVirtual: data.isVirtual,
        studentCount: data.studentCount,
        teacherId: data.teacherId,
        teacherName: teacher?.name || '',
        classroomId: data.classroomId,
        classroomName: classroom?.name || ''
      }
      return classes[index]
    }
    throw new Error('班级不存在')
  },
  deleteClass: async (id: string) => {
    await delay(300)
    classes = classes.filter(c => c.id !== id)
  },

  // 学生
  getStudents: async () => {
    await delay(300)
    return [...students]
  },
  addStudent: async (data: StudentFormData) => {
    await delay(300)
    const grade = grades.find(g => g.id === data.gradeId)
    const newStudent: Student = {
      id: 's' + Date.now(),
      name: data.name,
      gradeId: data.gradeId,
      gradeName: grade?.name || ''
    }
    students.push(newStudent)
    return newStudent
  },
  updateStudent: async (id: string, data: StudentFormData) => {
    await delay(300)
    const index = students.findIndex(s => s.id === id)
    if (index !== -1) {
      const grade = grades.find(g => g.id === data.gradeId)
      students[index] = {
        ...students[index],
        name: data.name,
        gradeId: data.gradeId,
        gradeName: grade?.name || ''
      }
      return students[index]
    }
    throw new Error('学生不存在')
  },
  deleteStudent: async (id: string) => {
    await delay(300)
    students = students.filter(s => s.id !== id)
    // 同时删除关联的行政班和分层数据
    studentAdminClasses = studentAdminClasses.filter(sac => sac.studentId !== id)
    studentLevels = studentLevels.filter(sl => sl.studentId !== id)
  },

  // 学生-行政班关联
  getStudentAdminClasses: async (semester?: string) => {
    await delay(200)
    if (semester) {
      return studentAdminClasses.filter(sac => sac.semester === semester)
    }
    return [...studentAdminClasses]
  },
  addStudentAdminClass: async (data: StudentAdminClassFormData) => {
    await delay(200)
    const student = students.find(s => s.id === data.studentId)
    const cls = classes.find(c => c.id === data.classId)
    const newSac: StudentAdminClass = {
      id: 'sac' + Date.now(),
      studentId: data.studentId,
      studentName: student?.name || '',
      classId: data.classId,
      className: cls?.name || '',
      semester: data.semester
    }
    studentAdminClasses.push(newSac)
    return newSac
  },
  deleteStudentAdminClass: async (id: string) => {
    await delay(200)
    studentAdminClasses = studentAdminClasses.filter(sac => sac.id !== id)
  },

  // 学生分层
  getStudentLevels: async () => {
    await delay(200)
    return [...studentLevels]
  },
  addStudentLevel: async (data: { studentId: string; courseId: string; levelClassId: string; score?: number; ruleId?: string; assignType?: 'auto' | 'manual'; semester?: string }) => {
    await delay(200)
    const student = students.find(s => s.id === data.studentId)
    const course = courses.find(c => c.id === data.courseId)
    const cls = classes.find(c => c.id === data.levelClassId)
    const rule = levelRules.find(r => r.id === data.ruleId)
    const newLevel: StudentLevel = {
      id: 'sl' + Date.now(),
      studentId: data.studentId,
      studentName: student?.name || '',
      courseId: data.courseId,
      courseName: course?.name || '',
      levelClassId: data.levelClassId,
      levelClassName: cls?.name || '',
      score: data.score,
      ruleId: data.ruleId,
      assignType: data.assignType || 'manual',
      semester: data.semester || '2025上'
    }
    studentLevels.push(newLevel)
    return newLevel
  },
  deleteStudentLevel: async (id: string) => {
    await delay(200)
    studentLevels = studentLevels.filter(sl => sl.id !== id)
  },

  // 分层规则
  getLevelRules: async (semester?: string) => {
    await delay(200)
    if (semester) {
      return levelRules.filter(lr => lr.semester === semester)
    }
    return [...levelRules]
  },
  addLevelRule: async (data: LevelRuleFormData) => {
    await delay(200)
    const course = courses.find(c => c.id === data.courseId)
    const newRule: LevelRule = {
      id: 'lr' + Date.now(),
      ...data,
      courseName: course?.name || ''
    }
    levelRules.push(newRule)
    return newRule
  },
  deleteLevelRule: async (id: string) => {
    await delay(200)
    levelRules = levelRules.filter(lr => lr.id !== id)
  },

  // 作息时间
  getTimetables: async () => {
    await delay(300)
    return timetables.map(t => ({ ...t, timeSlots: [...t.timeSlots] }))
  },
  updateTimetable: async (dayOfWeek: number, timeSlots: TimeSlot[]) => {
    await delay(300)
    const index = timetables.findIndex(t => t.dayOfWeek === dayOfWeek)
    if (index !== -1) {
      timetables[index].timeSlots = timeSlots
      return timetables[index]
    }
    throw new Error('作息时间不存在')
  },

  // 排课计划
  getSchedulePlans: async () => {
    await delay(300)
    return [...schedulePlans]
  },
  addSchedulePlan: async (data: SchedulePlanFormData) => {
    await delay(300)
    const newPlan: SchedulePlan = {
      id: 'sp' + Date.now(),
      ...data,
      status: 0,
      createdAt: new Date().toLocaleString()
    }
    schedulePlans.push(newPlan)
    return newPlan
  },
  deleteSchedulePlan: async (id: string) => {
    await delay(300)
    schedulePlans = schedulePlans.filter(sp => sp.id !== id)
  },

  // 教师分配
  getTeacherAssignments: async (planId?: string) => {
    await delay(300)
    if (planId) {
      return teacherAssignments.filter(ta => ta.planId === planId)
    }
    return [...teacherAssignments]
  },
  addTeacherAssignment: async (data: TeacherAssignmentFormData) => {
    await delay(300)
    const cls = classes.find(c => c.id === data.classId)
    const course = courses.find(c => c.id === data.courseId)
    const teacher = teachers.find(t => t.id === data.teacherId)
    const newAssignment: TeacherAssignment = {
      id: 'ta' + Date.now(),
      planId: data.planId,
      classId: data.classId,
      className: cls?.name || '',
      courseId: data.courseId,
      courseName: course?.name || '',
      teacherId: data.teacherId,
      teacherName: teacher?.name || '',
      weeklyHours: data.weeklyHours
    }
    teacherAssignments.push(newAssignment)
    return newAssignment
  },
  deleteTeacherAssignment: async (id: string) => {
    await delay(300)
    teacherAssignments = teacherAssignments.filter(ta => ta.id !== id)
  },

  // 禁止时间
  getTimeForbiddens: async (planId: string) => {
    await delay(200)
    return timeForbiddens.filter(tf => tf.planId === planId)
  },
  addTimeForbidden: async (planId: string, dayOfWeek: number, seq: number) => {
    await delay(200)
    const newTF: TimeForbidden = { id: 'tf' + Date.now(), planId, dayOfWeek, seq }
    timeForbiddens.push(newTF)
    return newTF
  },
  deleteTimeForbidden: async (id: string) => {
    await delay(200)
    timeForbiddens = timeForbiddens.filter(tf => tf.id !== id)
  },

  // 课表
  getWeekTimetable: async (_planId: string): Promise<WeekTimetable> => {
    await delay(300)
    return { weekNumber: 1, entries: timetablesEntries.filter(te => te.assignmentId.startsWith('ta')) }
  },
  getConflicts: async () => {
    await delay(300)
    return mockConflicts
  },

  // 兼容旧接口
  getVenues: async () => {
    await delay(300)
    return classrooms.map(c => ({
      id: c.id,
      name: c.name,
      type: c.type === 'ordinary' ? 'classroom' : c.type,
      capacity: c.capacity,
      status: 'available' as const
    }))
  }
}

// 导出基础数据供其他模块使用
export { grades, teachers, students, courses, classrooms, classes, teacherAssignments }
