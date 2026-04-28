import request from './request'
import type { LoginParams, LoginResult } from '@/types'

export const authApi = {
  login: (params: LoginParams) => {
    return request.post<LoginResult>('/auth/login', params) as unknown as Promise<LoginResult>
  },

  logout: () => {
    return request.post('/auth/logout')
  },

  getCurrentUser: () => {
    return request.get('/auth/current')
  }
}
