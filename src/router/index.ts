import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/components/layout/AppLayout.vue'),
    redirect: '/schedule/my-schedule',
    children: [
      // 基础数据管理
      {
        path: '/basic/class',
        name: 'ClassManagement',
        component: () => import('@/views/basic/ClassManagement.vue'),
        meta: { title: '班级管理', requiresAuth: true }
      },
      {
        path: '/basic/teacher',
        name: 'TeacherManagement',
        component: () => import('@/views/basic/TeacherManagement.vue'),
        meta: { title: '教师管理', requiresAuth: true }
      },
      {
        path: '/basic/student',
        name: 'StudentManagement',
        component: () => import('@/views/basic/StudentManagement.vue'),
        meta: { title: '学生管理', requiresAuth: true }
      },
      {
        path: '/basic/student-level',
        name: 'StudentLevelManagement',
        component: () => import('@/views/basic/StudentLevelManagement.vue'),
        meta: { title: '学生分层', requiresAuth: true }
      },
      {
        path: '/basic/course',
        name: 'CourseManagement',
        component: () => import('@/views/basic/CourseManagement.vue'),
        meta: { title: '课程管理', requiresAuth: true }
      },
      {
        path: '/basic/timetable',
        name: 'TimetableManagement',
        component: () => import('@/views/basic/TimetableManagement.vue'),
        meta: { title: '作息时间', requiresAuth: true }
      },
      {
        path: '/basic/teacher-assignment',
        name: 'TeacherAssignmentManagement',
        component: () => import('@/views/basic/TeacherAssignmentManagement.vue'),
        meta: { title: '教师授课管理', requiresAuth: true }
      },
      {
        path: '/basic/scheduling-task',
        name: 'SchedulingTask',
        component: () => import('@/views/basic/SchedulingTask.vue'),
        meta: { title: '排课任务', requiresAuth: true }
      },
      // 排课与课表
      {
        path: '/schedule/my-schedule',
        name: 'MySchedule',
        component: () => import('@/views/schedule/MySchedule.vue'),
        meta: { title: '我的课表', requiresAuth: true }
      },
      {
        path: '/schedule/management',
        name: 'ScheduleManagement',
        component: () => import('@/views/schedule/ScheduleManagement.vue'),
        meta: { title: '排课管理', requiresAuth: true }
      },
      {
        path: '/schedule/rules',
        name: 'SchedulingRules',
        component: () => import('@/views/schedule/SchedulingRules.vue'),
        meta: { title: '排课规则', requiresAuth: true }
      },
      {
        path: '/schedule/result',
        name: 'ScheduleResult',
        component: () => import('@/views/schedule/ScheduleResult.vue'),
        meta: { title: '排课结果', requiresAuth: true }
      },
      {
        path: '/venue/management',
        name: 'VenueManagement',
        component: () => import('@/views/venue/VenueManagement.vue'),
        meta: { title: '场地管理', requiresAuth: true }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, _from, next) => {
  document.title = (to.meta.title as string) || '智能排课系统'

  const userStore = useUserStore()
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth !== false)

  if (requiresAuth && !userStore.token) {
    next('/login')
  } else if (to.path === '/login' && userStore.token) {
    next('/')
  } else {
    next()
  }
})

export default router
