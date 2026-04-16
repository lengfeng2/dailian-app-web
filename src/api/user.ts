import request from '@/utils/request'
import type { LoginForm, RegisterForm, UserInfo, UserRole, PlatformCommissionConfig } from '@/types'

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
    return request.post<{ success: boolean; userInfo?: UserInfo }>('/user/register', data)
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
  },

  getPlatformCommissionConfig() {
    return request.get<PlatformCommissionConfig>('/user/platform-commission')
  },

  checkUsername(username: string) {
    return request.post<{ available: boolean }>('/user/check-username', { username })
  },

  checkEmail(email: string) {
    return request.post<{ available: boolean }>('/user/check-email', { email })
  },

  checkPhone(phone: string) {
    return request.post<{ available: boolean }>('/user/check-phone', { phone })
  }
}

export default userApi
