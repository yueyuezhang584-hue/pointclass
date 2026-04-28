import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Classroom, ClassroomFormData, ClassroomType } from '@/types'
import { mockApi } from '@/utils/mock'

export const useVenueStore = defineStore('venue', () => {
  const venueList = ref<Classroom[]>([])
  const loading = ref(false)

  const venueTypes: { label: string; value: ClassroomType }[] = [
    { label: '普通教室', value: 'ordinary' },
    { label: '音乐教室', value: 'music' },
    { label: '美术教室', value: 'art' },
    { label: '实验室', value: 'laboratory' },
    { label: '走班教室', value: 'walking' }
  ]

  const fetchVenues = async (_type?: ClassroomType) => {
    loading.value = true
    try {
      venueList.value = await mockApi.getClassrooms()
    } finally {
      loading.value = false
    }
  }

  const addVenue = async (data: ClassroomFormData) => {
    await mockApi.addClassroom(data)
    await fetchVenues()
  }

  const updateVenue = async (id: string, data: ClassroomFormData) => {
    await mockApi.updateClassroom(id, data)
    await fetchVenues()
  }

  const deleteVenue = async (id: string) => {
    await mockApi.deleteClassroom(id)
    await fetchVenues()
  }

  return {
    venueList,
    loading,
    venueTypes,
    fetchVenues,
    addVenue,
    updateVenue,
    deleteVenue
  }
})
