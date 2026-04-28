import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { DayTimetable, TimeSlot } from '@/types'
import { mockApi } from '@/utils/mock'

export const useTimetableStore = defineStore('timetable', () => {
  const timetables = ref<DayTimetable[]>([])
  const loading = ref(false)

  const fetchTimetables = async () => {
    loading.value = true
    try {
      timetables.value = await mockApi.getTimetables()
    } finally {
      loading.value = false
    }
  }

  const updateTimetable = async (dayOfWeek: number, timeSlots: TimeSlot[]) => {
    await mockApi.updateTimetable(dayOfWeek, timeSlots)
    await fetchTimetables()
  }

  // 添加时自动设置 dayOfWeek 和 seq
  const addTimeSlot = async (dayOfWeek: number, slot: Omit<TimeSlot, 'id' | 'dayOfWeek' | 'seq'>) => {
    const day = timetables.value.find(t => t.dayOfWeek === dayOfWeek)
    if (day) {
      const newSeq = day.timeSlots.length > 0
        ? Math.max(...day.timeSlots.map(s => s.seq)) + 1
        : 1
      const newSlot: TimeSlot = {
        ...slot,
        id: 'ts-' + Date.now(),
        dayOfWeek,
        seq: newSeq
      }
      await updateTimetable(dayOfWeek, [...day.timeSlots, newSlot])
    }
  }

  const deleteTimeSlot = async (dayOfWeek: number, slotId: string) => {
    const day = timetables.value.find(t => t.dayOfWeek === dayOfWeek)
    if (day) {
      await updateTimetable(dayOfWeek, day.timeSlots.filter(s => s.id !== slotId))
    }
  }

  return { timetables, loading, fetchTimetables, updateTimetable, addTimeSlot, deleteTimeSlot }
})
