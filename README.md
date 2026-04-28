# 智能排课系统

基于 Vue 3 + TypeScript + Element Plus 的智能排课系统前端。

## 功能模块

### 1. 我的课表
- 课程表视图 / 班级课表 / 教师课表 三视图切换
- 周选择器（周一至周日）
- 课程卡片展示（课程名称、教师/班级、场地、时间）

### 2. 排课管理
- 班级维度 / 教师维度 切换
- 冲突检测面板（显示冲突数量和详情）
- 互斥关系配置（新增、编辑、删除）

### 3. 场地管理
- 场地列表（名称、类型、容纳人数、状态）
- 新增/编辑场地（Drawer 抽屉表单）
- 搜索和筛选

## 技术栈

- Vue 3 + Composition API
- TypeScript
- Vite
- Element Plus
- Vue Router 4
- Pinia
- Axios

## 开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 项目结构

```
src/
├── api/              # API 接口
├── components/       # 组件
│   ├── common/       # 通用组件
│   └── layout/       # 布局组件
├── router/           # 路由配置
├── stores/           # Pinia 状态管理
├── types/            # TypeScript 类型
├── views/            # 页面组件
├── App.vue
└── main.ts
```
