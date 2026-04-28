# 智能排课系统 - 开发任务清单

## Phase 1: 基础数据管理模块

### 1.1 班级管理 ✅
- [x] 创建 ClassManagement.vue 页面
- [x] 添加 drawer 表单（名称、年级、班主任、学生人数）
- [x] 表格展示（名称、年级、班主任、学生人数、操作）
- [x] CRUD 功能实现
- [x] classStore 状态管理
- [x] classApi 接口封装

### 1.2 教师管理 ✅
- [x] 创建 TeacherManagement.vue 页面
- [x] 添加 drawer 表单（工号、姓名、学科、联系电话）
- [x] 表格展示
- [x] CRUD 功能实现
- [x] teacherStore 状态管理
- [x] teacherApi 接口封装

### 1.3 学生管理 ✅
- [x] 创建 StudentManagement.vue 页面
- [x] 添加 drawer 表单（学号、姓名、班级、性别）
- [x] 表格展示
- [x] CRUD 功能实现
- [x] studentStore 状态管理
- [x] studentApi 接口封装

### 1.4 课程管理 ✅
- [x] 创建 CourseManagement.vue 页面
- [x] 添加 drawer 表单（课程名称、学科分类、周课时数、任课教师）
- [x] 表格展示
- [x] CRUD 功能实现
- [x] courseStore 状态管理
- [x] courseApi 接口封装

### 1.5 作息时间管理 ✅
- [x] 创建 TimetableManagement.vue 页面
- [x] 星期 Tab 切换
- [x] 时间段列表展示
- [x] 新增/编辑/删除时间段
- [x] timetableStore 状态管理
- [x] timetableApi 接口封装

### 1.6 排课任务管理 ✅
- [x] 创建 SchedulingTask.vue 页面
- [x] 任务列表表格
- [x] 创建任务表单（任务名称、学期、班级多选、教师多选、开始日期）
- [x] 任务状态展示
- [x] taskStore 状态管理
- [x] taskApi 接口封装

## Phase 2: 路由与布局

### 2.1 路由配置 ✅
- [x] 更新 router/index.ts 添加基础数据管理路由
- [x] 添加 /basic/class、/basic/teacher、/basic/student、/basic/course
- [x] 添加 /basic/timetable、/basic/scheduling-task

### 2.2 侧边栏菜单 ✅
- [x] 更新 AppLayout.vue 添加基础数据管理菜单项
- [x] 添加子菜单结构（基础数据管理、排课管理）

## Phase 3: Mock 数据

### 3.1 扩展 Mock API ✅
- [x] 班级列表 Mock
- [x] 教师列表 Mock
- [x] 学生列表 Mock
- [x] 课程列表 Mock
- [x] 作息时间 Mock
- [x] 排课任务 Mock

## Phase 4: 完善现有模块

### 4.1 排课管理完善
- [x] 冲突检测功能
- [x] 互斥关系配置

### 4.2 场地管理完善
- [x] CRUD 功能

### 4.3 我的课表完善
- [x] 课表展示
- [x] 三视图切换

## 任务进度总览

| 模块 | 任务数 | 完成数 |
|------|--------|--------|
| 班级管理 | 6 | 6 ✅ |
| 教师管理 | 6 | 6 ✅ |
| 学生管理 | 6 | 6 ✅ |
| 课程管理 | 6 | 6 ✅ |
| 作息时间管理 | 6 | 6 ✅ |
| 排课任务管理 | 6 | 6 ✅ |
| 路由与布局 | 2 | 2 ✅ |
| Mock 数据 | 6 | 6 ✅ |
| **总计** | **44** | **44** ✅ |
