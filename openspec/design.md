# 智能排课系统 - 设计文档

## 1. 基础数据管理模块

### 1.1 班级管理

**页面路径：** `/basic/class`

**布局：**
- 顶部工具栏：搜索框、新增按钮
- 主内容：班级列表表格
- 右侧抽屉：新增/编辑表单

**表格列：**
| 列名 | 说明 |
|------|------|
| 班级名称 | 文本 |
| 年级 | 标签 |
| 班主任 | 教师姓名 |
| 学生人数 | 数字 |
| 操作 | 编辑、删除 |

**表单字段：**
```typescript
interface ClassFormData {
  name: string       // 必填，最长30字符
  grade: string      // 必填：一年级/二年级/三年级...
  headTeacherId: string  // 必填，教师ID
  studentCount: number   // 必填，正整数
}
```

### 1.2 教师管理

**页面路径：** `/basic/teacher`

**表格列：**
| 列名 | 说明 |
|------|------|
| 工号 | 文本 |
| 姓名 | 文本 |
| 学科 | 标签 |
| 联系电话 | 文本 |
| 操作 | 编辑、删除 |

**表单字段：**
```typescript
interface TeacherFormData {
  employeeNo: string    // 必填，工号
  name: string          // 必填，最长20字符
  subject: string       // 必填，学科
  phone: string         // 选填，手机号
}
```

### 1.3 学生管理

**页面路径：** `/basic/student`

**表格列：**
| 列名 | 说明 |
|------|------|
| 学号 | 文本 |
| 姓名 | 文本 |
| 班级 | 班级名称 |
| 性别 | 标签 |
| 操作 | 编辑、删除 |

**表单字段：**
```typescript
interface StudentFormData {
  studentNo: string   // 必填，学号
  name: string        // 必填，最长20字符
  classId: string     // 必填，班级ID
  gender: 'male' | 'female'  // 必填
}
```

### 1.4 课程管理

**页面路径：** `/basic/course`

**表格列：**
| 列名 | 说明 |
|------|------|
| 课程名称 | 文本 |
| 学科分类 | 标签 |
| 周课时数 | 数字 |
| 任课教师 | 教师姓名 |
| 操作 | 编辑、删除 |

**表单字段：**
```typescript
interface CourseFormData {
  name: string         // 必填，最长30字符
  subject: string      // 必填，学科分类
  weeklyHours: number  // 必填，1-20
  teacherId: string    // 选填，教师ID
}
```

### 1.5 作息时间管理

**页面路径：** `/basic/timetable`

**布局：**
- 星期选择 Tab（周一至周日）
- 每个星期的时间段列表
- 新增时间段按钮

**时间段数据结构：**
```typescript
interface TimeSlot {
  id: string
  name: string        // 第一节、第二节、午休等
  startTime: string   // HH:mm
  endTime: string     // HH:mm
  type: 'class' | 'break'  // 上课时段/休息时段
}
```

### 1.6 排课任务管理

**页面路径：** `/basic/scheduling-task`

**表格列：**
| 列名 | 说明 |
|------|------|
| 任务名称 | 文本 |
| 学期 | 日期范围 |
| 排课范围 | 班级列表 |
| 状态 | 标签：待排课/排课中/已完成/有冲突 |
| 创建时间 | 日期时间 |
| 操作 | 查看详情、删除 |

**创建任务表单：**
```typescript
interface SchedulingTaskFormData {
  name: string         // 必填，任务名称
  semester: string     // 必填，学期 如 "2024-秋季"
  classIds: string[]   // 必填，排课班级
  teacherIds: string[] // 选填，指定教师
  startDate: string    // 必填，开始日期
}
```

## 2. 排课管理模块

### 2.1 冲突检测面板

**布局：**
- 顶部：冲突统计卡片
- 主体：冲突列表（可折叠）

**冲突类型：**
- `teacher_conflict`：同一教师同一时段多节课
- `classroom_conflict`：同一场地同一时段多班使用
- `time_conflict`：同一班级同一时段多节课

### 2.2 互斥关系配置

**表格列：**
| 列名 | 说明 |
|------|------|
| 维度 | 标签：教师/班级 |
| 目标 | 教师姓名/班级名称 |
| 互斥对象 | 互斥列表 |
| 操作 | 编辑、删除 |

## 3. 场地管理模块

**表格列：**
| 列名 | 说明 |
|------|------|
| 场地名称 | 文本 |
| 场地类型 | 标签 |
| 容纳人数 | 数字 |
| 状态 | 标签：可用/维护中/不可用 |
| 操作 | 编辑、删除 |

**表单字段：**
```typescript
interface VenueFormData {
  name: string           // 必填，最长20字符
  type: VenueType        // 必填
  capacity: number       // 必填，正整数
  status: VenueStatus   // 默认 available
}
```

## 4. 我的课表模块

**布局：**
- 顶部 Tab：课程表视图 / 班级课表 / 教师课表
- 左侧：周选择器（200px 固定宽度）
- 右侧：课表网格（7列 × 时段行）

**课程卡片：**
```typescript
interface ScheduleCard {
  courseName: string
  teacher?: string      // 课程表/班级视图
  className?: string     // 教师视图
  classroom: string
  timeSlot: string
  status: 'normal' | 'conflict'
}
```

## 5. 样式规范

### 5.1 颜色系统
| 用途 | 色值 | 说明 |
|------|------|------|
| 主色 | #409EFF | Element Plus 蓝 |
| 成功 | #67C23A | 可用状态 |
| 警告 | #E6A23C | 维护中状态 |
| 危险 | #F56C6C | 冲突、不可用状态 |
| 信息 | #909399 | 次要文字 |
| 文字主色 | #303133 | 主要文字 |
| 文字次色 | #606266 | 次要文字 |

### 5.2 间距规范
| 名称 | 值 | 用途 |
|------|-----|------|
| xs | 4px | 紧凑间距 |
| sm | 8px | 小间距 |
| md | 12px | 中间距 |
| lg | 16px | 大间距 |
| xl | 20px | 页面内边距 |
| xxl | 24px | 大区块间距 |

### 5.3 字体规范
| 用途 | 字号 | 字重 |
|------|------|------|
| 页面标题 | 18px | 600 |
| 卡片标题 | 16px | 500 |
| 正文 | 14px | 400 |
| 辅助文字 | 12px | 400 |

## 6. 侧边栏菜单结构

```
├── 首页
├── 基础数据管理
│   ├── 班级管理
│   ├── 教师管理
│   ├── 学生管理
│   ├── 课程管理
│   ├── 作息时间
│   └── 排课任务
├── 排课管理
├── 场地管理
└── 我的课表
```
