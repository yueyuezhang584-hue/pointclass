import request from './request'
import type { Classroom, ClassroomFormData, ClassroomType } from '@/types'

export const venueApi = {
  getClassrooms: (type?: ClassroomType) => {
    return request.get<Classroom[]>('/classrooms', { params: { type } }) as unknown as Promise<Classroom[]>
  },

  addClassroom: (data: ClassroomFormData) => {
    return request.post('/classrooms', data)
  },

  updateClassroom: (id: string, data: ClassroomFormData) => {
    return request.put(`/classrooms/${id}`, data)
  },

  deleteClassroom: (id: string) => {
    return request.delete(`/classrooms/${id}`)
  }
}
