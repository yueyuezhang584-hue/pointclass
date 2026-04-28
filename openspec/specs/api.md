# 智能排课系统 - API 接口文档

## 1. 认证接口

### 1.1 用户登录
```
POST /api/auth/login
```
**请求参数：**
```json
{
  "username": "string",
  "password": "string"
}
```
**响应：**
```json
{
  "code": 200,
  "data": {
    "token": "string",
    "userInfo": {
      "id": "string",
      "name": "string",
      "role": "string"
    }
  }
}
```

## 2. 课表接口

### 2.1 获取我的课表
```
GET /api/schedule/my
```
**响应：**
```json
{
  "code": 200,
  "data": {
    "weekSchedule": [
      {
        "day": 1,
        "timeSlot": "08:00-09:00",
        "courseName": "语文",
        "teacher": "张三",
        "classroom": "101",
        "classId": "class-001",
        "status": "normal"
      }
    ],
    "currentWeek": 1
  }
}
```

### 2.2 获取班级课表
```
GET /api/schedule/class/:classId
```
**参数：**
- classId: 班级ID

### 2.3 获取教师课表
```
GET /api/schedule/teacher/:teacherId
```
**参数：**
- teacherId: 教师ID

### 2.4 获取冲突列表
```
GET /api/schedule/conflicts
```
**响应：**
```json
{
  "code": 200,
  "data": [
    {
      "id": "conflict-001",
      "type": "teacher_conflict",
      "description": "教师张三在同一时间段有多节课",
      "conflicts": [
        { "scheduleId": "s1", "courseName": "语文", "timeSlot": "08:00-09:00" },
        { "scheduleId": "s2", "courseName": "数学", "timeSlot": "08:00-09:00" }
      ]
    }
  ]
}
```

## 3. 场地接口

### 3.1 获取场地列表
```
GET /api/venues
```
**查询参数：**
- type?: 场地类型
- status?: 场地状态

**响应：**
```json
{
  "code": 200,
  "data": [
    {
      "id": "venue-001",
      "name": "教学楼101",
      "type": "classroom",
      "capacity": 50,
      "status": "available"
    }
  ]
}
```

### 3.2 新增场地
```
POST /api/venues
```
**请求参数：**
```json
{
  "name": "string",
  "type": "classroom | laboratory | sports | meeting",
  "capacity": 50,
  "status": "available | maintenance | unavailable"
}
```

### 3.3 更新场地
```
PUT /api/venues/:id
```

### 3.4 删除场地
```
DELETE /api/venues/:id
```

## 4. 排课管理接口

### 4.1 获取互斥关系列表
```
GET /api/schedule/mutex
```

### 4.2 配置互斥关系
```
POST /api/schedule/mutex
```
**请求参数：**
```json
{
  "type": "teacher | classroom",
  "targetId": "string",
  "mutexWith": ["string"]
}
```
