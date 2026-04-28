import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Teacher, TeacherFormData } from '@/types'
import { mockApi } from '@/utils/mock'

export const useTeacherStore = defineStore('teacher', () => {
  const teacherList = ref<Teacher[]>([])
  const loading = ref(false)

  const fetchTeachers = async () => {
    loading.value = true
    try {
      teacherList.value = await mockApi.getTeachers()
    } finally {
      loading.value = false
    }
  }

  const addTeacher = async (data: TeacherFormData) => {
    await mockApi.addTeacher(data)
    await fetchTeachers()
  }

  const updateTeacher = async (id: string, data: TeacherFormData) => {
    await mockApi.updateTeacher(id, data)
    await fetchTeachers()
  }

  const deleteTeacher = async (id: string) => {
    await mockApi.deleteTeacher(id)
    await fetchTeachers()
  }

  return { teacherList, loading, fetchTeachers, addTeacher, updateTeacher, deleteTeacher }
})
