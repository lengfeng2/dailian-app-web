import request from '@/utils/request'
import type { LoginForm, RegisterForm, UserInfo, UserRole } from '@/types'

interface LoginResult {
  token: string
  userInfo: UserInfo
}

interface SelectRoleParams {
  role: UserRole
  inviteCode?: string
}

const userApi = {
  login(data: LoginForm) {
    return request.post<LoginResult>('/user/login', data)
  },

  register(data: RegisterForm) {
    return request.post<{ success: boolean }>('/user/register', data)
  },

  selectRole(data: SelectRoleParams) {
    return request.post<{ userInfo: UserInfo }>('/user/select-role', data)
  },

  getUserInfo() {
    return request.get<UserInfo>('/user/info')
  },

  updateProfile(data: Partial<UserInfo>) {
    return request.put<UserInfo>('/user/profile', data)
  },

  changePassword(oldPassword: string, newPassword: string) {
    return request.put('/user/password', { oldPassword, newPassword })
  },

  sendCode(phone: string, type: 'register' | 'reset' = 'register') {
    return request.post('/user/send-code', { phone, type })
  }
}

export default userApi
