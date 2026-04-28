// ============ 1. 基础资料 ============

// 年级
export interface Grade {
  id: string
  name: string // 年级：初一、初二
}

// 教室类型
export type ClassroomType = 'ordinary' | 'music' | 'art' | 'laboratory' | 'walking'

// 教室
export interface Classroom {
  id: string
  name: string
  type: ClassroomType
  capacity: number
}

export interface ClassroomFormData {
  name: string
  type: ClassroomType
  capacity: number
}

// 班级是否虚拟
export type ClassVirtualType = 0 | 1 // 0=行政班 1=虚拟分层班

// 班级
export interface ClassInfo {
  id: string
  gradeId: string
  gradeName: string // 年级名称
  name: string // 班级名称：初一1班 / 数学A层
  isVirtual: ClassVirtualType
  courseId?: string // 所属课程（虚拟分层班才有）
  studentCount: number
  teacherId: string // 班主任
  teacherName: string
  classroomId: string // 固定教室（仅行政班）
  classroomName: string
}

export interface ClassFormData {
  gradeId: string
  name: string
  isVirtual: ClassVirtualType
  courseId?: string
  studentCount: number
  teacherId: string
  classroomId: string
}

// 教师
export interface Teacher {
  id: string
  name: string
  phone?: string
}

export interface TeacherFormData {
  name: string
  phone?: string
}

// 课程教学模式
export type TeachingMode = 'ADMIN' | 'SPECIAL' | 'WALK' // ADMIN-行政班 SPECIAL-专用课 WALK-走班

// 课程
export interface Course {
  id: string
  name: string // 语文、数学、英语
  teachingMode: TeachingMode
  requiredRoomType: ClassroomType | 'ordinary' // 需要的教室类型
  color: string // 显示颜色
  weeklyHours: number // 周课时
}

export interface CourseFormData {
  name: string
  teachingMode: TeachingMode
  requiredRoomType: ClassroomType | 'ordinary'
  color: string
  weeklyHours: number
}

// 教师可教课程
export interface TeacherCourse {
  id: string
  teacherId: string
  courseId: string
  courseName: string
}

// 学生
export interface Student {
  id: string
  name: string
  gradeId: string // 所属年级
  gradeName: string // 年级名称
}

export interface StudentFormData {
  name: string
  gradeId: string
}

// 学生-行政班关联表
export interface StudentAdminClass {
  id: string
  studentId: string
  studentName: string
  classId: string
  className: string
  semester: string // 学期
}

export interface StudentAdminClassFormData {
  studentId: string
  classId: string
  semester: string
}

// ============ 2. 排课核心 ============

// 排课计划状态
export type SchedulePlanStatus = 0 | 1 | 2 | 3 // 0=未开始 1=进行中 2=已完成 3=有冲突

// 排课计划
export interface SchedulePlan {
  id: string
  name: string
  term: string // 学期
  status: SchedulePlanStatus
  createdAt: string
}

export interface SchedulePlanFormData {
  name: string
  term: string
}

// 教师分配/教学班
export interface TeacherAssignment {
  id: string
  planId: string
  classId: string
  className: string
  courseId: string
  courseName: string
  teacherId: string
  teacherName: string
  weeklyHours: number
}

export interface TeacherAssignmentFormData {
  planId: string
  classId: string
  courseId: string
  teacherId: string
  weeklyHours: number
}

// 学生分层
export interface StudentLevel {
  id: string
  studentId: string
  studentName: string
  courseId: string
  courseName: string
  levelClassId: string // 分层虚拟班
  levelClassName: string
  score?: number // 分层成绩
  ruleId?: string // 分层规则ID
  assignType?: 'auto' | 'manual' // 分配类型
  semester?: string // 学期
}

// 分层规则
export interface LevelRule {
  id: string
  courseId: string
  courseName: string
  levelName: string // 层级名称：A层、B层、基础、提高
  scoreMin: number // 最低分
  scoreMax: number // 最高分
  maxStudent: number // 最大人数
  semester: string // 学期
}

export interface LevelRuleFormData {
  courseId: string
  levelName: string
  scoreMin: number
  scoreMax: number
  maxStudent: number
  semester: string
}

// 禁止时间
export interface TimeForbidden {
  id: string
  planId: string
  dayOfWeek: number // 1-7
  seq: number // 节次 1-8
}

// ============ 3. 时间段 ============

// 时间段
export interface TimeSlot {
  id: string
  name: string // 名称，如"第一节"、"午休"
  dayOfWeek: number // 1-7
  seq: number // 节次 1-8
  startTime: string
  endTime: string
  type: 'class' | 'break'
  schedulable?: boolean // 是否可排课
}

export interface DayTimetable {
  dayOfWeek: number
  dayName: string
  timeSlots: TimeSlot[]
}

export interface TimetableFormData {
  name: string
  startTime: string
  endTime: string
  type: 'class' | 'break'
  schedulable?: boolean
}

// ============ 4. 最终课表 ============

// 课表条目
export interface TimetableEntry {
  id: string
  assignmentId: string
  assignmentName: string // 教学班名称
  courseName: string
  teacherName: string
  classId: string
  className: string
  slotId: string
  slotName: string // 如"周一 第1节"
  dayOfWeek: number
  seq: number
  startTime: string
  endTime: string
  classroomId: string
  classroomName: string
  status: 'normal' | 'conflict'
}

// 周课表
export interface WeekTimetable {
  weekNumber: number
  entries: TimetableEntry[]
}

// ============ 5. 冲突 ============

export interface Conflict {
  id: string
  type: 'teacher_conflict' | 'classroom_conflict' | 'time_conflict'
  description: string
  details: Array<{
    assignmentId: string
    courseName: string
    slotName: string
    classroomName?: string
  }>
}

// ============ 6. 用户相关 ============

export interface UserInfo {
  id: string
  username: string
  name: string
  role: 'admin' | 'teacher' | 'student'
  avatar?: string
}

export interface LoginParams {
  username: string
  password: string
}

export interface LoginResult {
  token: string
  userInfo: UserInfo
}

// ============ 7. API 响应 ============

export interface ApiResponse<T = any> {
  code: number
  data: T
  message?: string
}
