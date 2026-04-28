import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Course, CourseFormData } from '@/types'
import { mockApi } from '@/utils/mock'

export const useCourseStore = defineStore('course', () => {
  const courseList = ref<Course[]>([])
  const loading = ref(false)

  const fetchCourses = async () => {
    loading.value = true
    try {
      courseList.value = await mockApi.getCourses()
    } finally {
      loading.value = false
    }
  }

  const addCourse = async (data: CourseFormData) => {
    await mockApi.addCourse(data)
    await fetchCourses()
  }

  const updateCourse = async (id: string, data: CourseFormData) => {
    await mockApi.updateCourse(id, data)
    await fetchCourses()
  }

  const deleteCourse = async (id: string) => {
    await mockApi.deleteCourse(id)
    await fetchCourses()
  }

  return { courseList, loading, fetchCourses, addCourse, updateCourse, deleteCourse }
})
