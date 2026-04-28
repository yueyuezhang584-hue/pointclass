import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Conflict, WeekTimetable } from '@/types'
import { mockApi } from '@/utils/mock'

export type ScheduleViewType = 'course' | 'class' | 'teacher'

export const useScheduleStore = defineStore('schedule', () => {
  const weekTimetable = ref<WeekTimetable | null>(null)
  const conflicts = ref<Conflict[]>([])
  const loading = ref(false)
  const currentView = ref<ScheduleViewType>('course')
  const selectedWeek = ref(1)
  const currentPlanId = ref<string | null>(null)

  const fetchMySchedule = async (planId: string = 'sp1', _weekNumber: number = 1) => {
    loading.value = true
    currentPlanId.value = planId
    try {
      weekTimetable.value = await mockApi.getWeekTimetable(planId)
    } finally {
      loading.value = false
    }
  }

  const fetchClassSchedule = async (_classId: string, _weekNumber: number = 1) => {
    loading.value = true
    try {
      weekTimetable.value = await mockApi.getWeekTimetable('sp1')
    } finally {
      loading.value = false
    }
  }

  const fetchTeacherSchedule = async (_teacherId: string, _weekNumber: number = 1) => {
    loading.value = true
    try {
      weekTimetable.value = await mockApi.getWeekTimetable('sp1')
    } finally {
      loading.value = false
    }
  }

  const fetchConflicts = async () => {
    loading.value = true
    try {
      conflicts.value = await mockApi.getConflicts()
    } finally {
      loading.value = false
    }
  }

  const setCurrentView = (view: ScheduleViewType) => {
    currentView.value = view
  }

  const setSelectedWeek = (week: number) => {
    selectedWeek.value = week
  }

  return {
    weekTimetable,
    conflicts,
    loading,
    currentView,
    selectedWeek,
    currentPlanId,
    fetchMySchedule,
    fetchClassSchedule,
    fetchTeacherSchedule,
    fetchConflicts,
    setCurrentView,
    setSelectedWeek
  }
})
