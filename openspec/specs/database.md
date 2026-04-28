# 智能排课系统 - 数据模型

## 1. 用户模型 (User)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 用户ID |
| username | string | 用户名 |
| password | string | 密码（加密） |
| name | string | 姓名 |
| role | enum | admin/teacher/student |
| createdAt | datetime | 创建时间 |

## 2. 班级模型 (Class)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 班级ID |
| name | string | 班级名称 |
| grade | string | 年级 |
| studentCount | number | 学生人数 |
| headTeacherId | string | 班主任ID |

## 3. 课程模型 (Course)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 课程ID |
| name | string | 课程名称 |
| teacherId | string | 任课教师ID |
| weeklyHours | number | 周课时数 |

## 4. 课表模型 (Schedule)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 课表ID |
| classId | string | 班级ID |
| courseId | string | 课程ID |
| teacherId | string | 教师ID |
| classroomId | string | 场地ID |
| dayOfWeek | number | 星期几 (1-7) |
| timeSlot | string | 时段 (如 "08:00-09:00") |
| weekNumber | number | 第几周 |
| semester | string | 学期 |

## 5. 场地模型 (Venue)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 场地ID |
| name | string | 场地名称 |
| type | enum | classroom/laboratory/sports/meeting |
| capacity | number | 容纳人数 |
| status | enum | available/maintenance/unavailable |

## 6. 冲突记录模型 (Conflict)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 冲突ID |
| type | enum | teacher_conflict/classroom_conflict/time_conflict |
| description | string | 冲突描述 |
| scheduleIds | string[] | 涉及的课表ID列表 |
| createdAt | datetime | 创建时间 |

## 7. 互斥关系模型 (MutexRelation)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 互斥关系ID |
| type | enum | teacher/classroom |
| targetId | string | 目标ID |
| mutexWithId | string | 互斥目标ID |
