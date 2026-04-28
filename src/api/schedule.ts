import request from './request'
import type { WeekTimetable, Conflict } from '@/types'

export const scheduleApi = {
  getWeekTimetable: (planId: string, weekNumber: number = 1) => {
    return request.get<WeekTimetable>('/schedule/week', { params: { planId, weekNumber } }) as unknown as Promise<WeekTimetable>
  },

  getClassSchedule: (classId: string, weekNumber: number = 1) => {
    return request.get<WeekTimetable>(`/schedule/class/${classId}`, { params: { weekNumber } }) as unknown as Promise<WeekTimetable>
  },

  getTeacherSchedule: (teacherId: string, weekNumber: number = 1) => {
    return request.get<WeekTimetable>(`/schedule/teacher/${teacherId}`, { params: { weekNumber } }) as unknown as Promise<WeekTimetable>
  },

  getConflicts: () => {
    return request.get<Conflict[]>('/schedule/conflicts') as unknown as Promise<Conflict[]>
  },

  getMutexRelations: () => {
    return request.get('/schedule/mutex')
  },

  addMutexRelation: (data: any) => {
    return request.post('/schedule/mutex', data)
  }
}
