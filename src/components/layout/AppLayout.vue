<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { computed, ref } from 'vue'
import { Calendar, ArrowDown, FolderOpened, SwitchButton } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const activeMenu = computed(() => route.path)

const menuGroups = [
  {
    title: '公共配置',
    key: 'public',
    children: [
      { path: '/basic/class', title: '班级管理', icon: 'School' },
      { path: '/basic/teacher', title: '教师管理', icon: 'User' },
      { path: '/basic/student', title: '学生管理', icon: 'UserFilled' },
      { path: '/basic/student-level', title: '学生分层', icon: 'TrendCharts' },
      { path: '/basic/course', title: '课程管理', icon: 'Reading' },
      { path: '/basic/timetable', title: '作息时间', icon: 'Clock' }
    ]
  },
  {
    title: '排课管理',
    key: 'scheduling',
    children: [
      { path: '/schedule/rules', title: '排课规则设置', icon: 'Setting' },
      { path: '/schedule/result', title: '排课结果', icon: 'Calendar' },
      { path: '/schedule/my-schedule', title: '我的课表', icon: 'Calendar' },
      { path: '/venue/management', title: '场地管理', icon: 'OfficeBuilding' },
      { path: '/basic/teacher-assignment', title: '教师授课', icon: 'User' }
    ]
  }
]

const navItems = [
  { path: '/basic/scheduling-task', title: '排课任务' }
]

const collapsedGroups = ref<Record<string, boolean>>({})

const toggleGroup = (key: string) => {
  collapsedGroups.value[key] = !collapsedGroups.value[key]
}

const handleLogout = () => {
  userStore.logout()
  router.push('/login')
}

const getBreadcrumb = () => {
  const path = route.path
  const crumbs = [{ title: '首页', path: '/' }]

  for (const group of menuGroups) {
    for (const child of group.children) {
      if (child.path === path) {
        crumbs.push({ title: group.title, path: '' })
        crumbs.push({ title: child.title, path: path })
        return crumbs
      }
    }
  }

  const standalone = navItems.find(item => item.path === path)
  if (standalone) {
    crumbs.push({ title: standalone.title, path: path })
  }

  return crumbs
}

const currentPageTitle = computed(() => {
  return route.meta.title as string || '页面'
})
</script>

<template>
  <div class="app-layout">
    <header class="header">
      <div class="logo">
        <el-icon size="24"><Calendar /></el-icon>
        <span>智能排课系统</span>
      </div>

      <nav class="nav">
        <a
          v-for="item in navItems"
          :key="item.path"
          :class="['nav-link', { active: activeMenu === item.path }]"
          @click="router.push(item.path)"
        >
          <el-icon><Calendar /></el-icon>
          {{ item.title }}
        </a>
      </nav>

      <div class="user-area">
        <el-dropdown @command="handleLogout" trigger="click">
          <div class="user-info">
            <el-avatar :size="36" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)">
              {{ userStore.userInfo?.name?.charAt(0) || 'U' }}
            </el-avatar>
            <span class="username">{{ userStore.userInfo?.name || '用户' }}</span>
            <el-icon><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="logout">
                <el-icon><SwitchButton /></el-icon>
                退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </header>

    <div class="main">
      <aside class="left-nav">
        <div class="nav-section">
          <div
            v-for="group in menuGroups"
            :key="group.key"
            class="nav-group"
          >
            <div
              class="nav-title"
              :class="{ collapsed: collapsedGroups[group.key] }"
              @click="toggleGroup(group.key)"
            >
              <div class="title-content">
                <el-icon><FolderOpened /></el-icon>
                <span>{{ group.title }}</span>
              </div>
              <el-icon class="arrow"><ArrowDown /></el-icon>
            </div>
            <div
              class="nav-items"
              :class="{ hidden: collapsedGroups[group.key] }"
            >
              <div
                v-for="item in group.children"
                :key="item.path"
                class="nav-item"
                :class="{ active: activeMenu === item.path }"
                @click="router.push(item.path)"
              >
                <el-icon><component :is="item.icon" /></el-icon>
                <span>{{ item.title }}</span>
              </div>
            </div>
          </div>

          <div
            class="nav-item stand-alone"
            :class="{ active: activeMenu === '/basic/scheduling-task' }"
            @click="router.push('/basic/scheduling-task')"
          >
            <el-icon><Calendar /></el-icon>
            <span>排课任务</span>
          </div>
        </div>
      </aside>

      <div class="content-wrapper">
        <div class="breadcrumb-nav">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item v-for="(crumb, index) in getBreadcrumb()" :key="index">
              <span v-if="crumb.path" class="breadcrumb-link" @click="router.push(crumb.path)">
                {{ crumb.title }}
              </span>
              <span v-else>{{ crumb.title }}</span>
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <div class="content-panel">
          <div class="content-header">
            <h1 class="page-title">{{ currentPageTitle }}</h1>
            <p class="page-desc">当前页面描述信息</p>
          </div>
          <div class="content-body">
            <router-view />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.app-layout {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%);
}

.header {
  height: 64px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 32px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  box-shadow: 0 4px 20px rgba(102, 126, 234, 0.3);
}

.logo {
  font-size: 20px;
  font-weight: bold;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 10px;
  text-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.nav {
  display: flex;
  gap: 8px;
}

.nav-link {
  text-decoration: none;
  color: rgba(255,255,255,0.85);
  font-size: 14px;
  padding: 8px 20px;
  border-radius: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.3s;
}

.nav-link:hover {
  color: #fff;
  background: rgba(255,255,255,0.2);
}

.nav-link.active {
  color: #fff;
  background: rgba(255,255,255,0.25);
  font-weight: 500;
}

.user-area :deep(.el-dropdown) {
  cursor: pointer;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #fff;
  padding: 6px 12px;
  border-radius: 24px;
  transition: all 0.3s;
}

.user-info:hover {
  background: rgba(255,255,255,0.2);
}

.username {
  font-size: 14px;
  font-weight: 500;
}

.main {
  margin-top: 84px;
  padding: 24px;
  display: flex;
  gap: 24px;
}

.left-nav {
  width: 220px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.06);
  height: calc(100vh - 132px);
  position: sticky;
  top: 84px;
  overflow-y: auto;
  padding: 16px 0;
}

.nav-section {
  display: flex;
  flex-direction: column;
}

.nav-group {
  margin-bottom: 8px;
}

.nav-title {
  padding: 12px 20px;
  font-size: 13px;
  color: #8c8c8c;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  user-select: none;
  transition: color 0.3s;
}

.nav-title:hover {
  color: #667eea;
}

.title-content {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-title .arrow {
  font-size: 12px;
  transition: transform 0.3s;
}

.nav-title.collapsed .arrow {
  transform: rotate(-90deg);
}

.nav-items {
  overflow: hidden;
  max-height: 400px;
  transition: max-height 0.4s ease;
}

.nav-items.hidden {
  max-height: 0;
}

.nav-item {
  padding: 12px 20px 12px 48px;
  font-size: 14px;
  color: #595959;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: all 0.3s;
  position: relative;
}

.nav-item::before {
  content: '';
  position: absolute;
  left: 20px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #d9d9d9;
  transition: all 0.3s;
}

.nav-item:hover {
  background: linear-gradient(90deg, #f9f9fb 0%, transparent 100%);
  color: #667eea;
}

.nav-item:hover::before {
  background: #667eea;
}

.nav-item.active {
  background: linear-gradient(90deg, #ede9fe 0%, transparent 100%);
  color: #667eea;
  font-weight: 500;
}

.nav-item.active::before {
  background: #667eea;
  box-shadow: 0 0 8px rgba(102, 126, 234, 0.5);
}

.nav-item.stand-alone {
  padding-left: 20px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.nav-item.stand-alone::before {
  display: none;
}

.nav-item.stand-alone.active {
  padding-left: 20px;
  background: linear-gradient(90deg, #ede9fe 0%, transparent 100%);
}

.content-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.breadcrumb-nav {
  background: #fff;
  padding: 16px 24px;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.04);
}

.breadcrumb-nav :deep(.el-breadcrumb) {
  font-size: 13px;
}

.breadcrumb-link {
  color: #8c8c8c;
  cursor: pointer;
  transition: color 0.3s;
}

.breadcrumb-link:hover {
  color: #667eea;
}

.content-panel {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.06);
  overflow: hidden;
}

.content-header {
  padding: 28px 32px;
  border-bottom: 1px solid #f0f0f0;
  background: linear-gradient(135deg, #fafafa 0%, #fff 100%);
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #262626;
  margin: 0 0 8px 0;
}

.page-desc {
  font-size: 14px;
  color: #8c8c8c;
  margin: 0;
}

.content-body {
  padding: 28px 32px;
  min-height: 500px;
}
</style>
