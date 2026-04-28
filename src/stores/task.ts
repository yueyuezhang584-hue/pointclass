import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { SchedulePlan, SchedulePlanFormData, TeacherAssignment, TeacherAssignmentFormData } from '@/types'
import { mockApi } from '@/utils/mock'

export const useTaskStore = defineStore('task', () => {
  const planList = ref<SchedulePlan[]>([])
  const assignmentList = ref<TeacherAssignment[]>([])
  const loading = ref(false)

  const fetchPlans = async () => {
    loading.value = true
    try {
      planList.value = await mockApi.getSchedulePlans()
    } finally {
      loading.value = false
    }
  }

  const addPlan = async (data: SchedulePlanFormData) => {
    await mockApi.addSchedulePlan(data)
    await fetchPlans()
  }

  const deletePlan = async (id: string) => {
    await mockApi.deleteSchedulePlan(id)
    await fetchPlans()
  }

  const fetchAssignments = async (planId?: string) => {
    loading.value = true
    try {
      assignmentList.value = await mockApi.getTeacherAssignments(planId)
    } finally {
      loading.value = false
    }
  }

  const addAssignment = async (data: TeacherAssignmentFormData) => {
    await mockApi.addTeacherAssignment(data)
    await fetchAssignments(data.planId)
  }

  const deleteAssignment = async (id: string) => {
    await mockApi.deleteTeacherAssignment(id)
    await fetchAssignments()
  }

  return {
    planList,
    assignmentList,
    loading,
    fetchPlans,
    addPlan,
    deletePlan,
    fetchAssignments,
    addAssignment,
    deleteAssignment
  }
})
