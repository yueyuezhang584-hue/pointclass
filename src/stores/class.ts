import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ClassInfo, ClassFormData } from '@/types'
import { mockApi } from '@/utils/mock'

export const useClassStore = defineStore('class', () => {
  const classList = ref<ClassInfo[]>([])
  const loading = ref(false)

  const fetchClasses = async () => {
    loading.value = true
    try {
      classList.value = await mockApi.getClasses()
    } finally {
      loading.value = false
    }
  }

  const addClass = async (data: ClassFormData) => {
    await mockApi.addClass(data)
    await fetchClasses()
  }

  const updateClass = async (id: string, data: ClassFormData) => {
    await mockApi.updateClass(id, data)
    await fetchClasses()
  }

  const deleteClass = async (id: string) => {
    await mockApi.deleteClass(id)
    await fetchClasses()
  }

  return { classList, loading, fetchClasses, addClass, updateClass, deleteClass }
})
