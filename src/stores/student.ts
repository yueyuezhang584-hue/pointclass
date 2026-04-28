import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Student, StudentFormData } from '@/types'
import { mockApi } from '@/utils/mock'

export const useStudentStore = defineStore('student', () => {
  const studentList = ref<Student[]>([])
  const loading = ref(false)

  const fetchStudents = async () => {
    loading.value = true
    try {
      studentList.value = await mockApi.getStudents()
    } finally {
      loading.value = false
    }
  }

  const addStudent = async (data: StudentFormData) => {
    await mockApi.addStudent(data)
    await fetchStudents()
  }

  const updateStudent = async (id: string, data: StudentFormData) => {
    await mockApi.updateStudent(id, data)
    await fetchStudents()
  }

  const deleteStudent = async (id: string) => {
    await mockApi.deleteStudent(id)
    await fetchStudents()
  }

  return { studentList, loading, fetchStudents, addStudent, updateStudent, deleteStudent }
})
