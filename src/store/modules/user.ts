import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserInfo, UserRole } from '@/types'
import userApi from '@/api/user'

export const useUserStore = defineStore('user', () => {
  const userInfo = ref<UserInfo | null>(null)
  const token = ref<string>('')

  const isLoggedIn = computed(() => !!token.value && !!userInfo.value)
  
  const role = computed<UserRole | null>(() => userInfo.value?.role || null)
  
  const isPlatformPlayer = computed(() => userInfo.value?.role === 'platform_player')
  const isPlatformBoss = computed(() => userInfo.value?.role === 'platform_boss')
  const isStudio = computed(() => userInfo.value?.role === 'studio')
  const isStudioPlayer = computed(() => userInfo.value?.role === 'studio_player')
  const isStudioBoss = computed(() => userInfo.value?.role === 'studio_boss')
  
  const hasStudio = computed(() => !!userInfo.value?.studioId)
  const studioId = computed(() => userInfo.value?.studioId || '')
  const studioName = computed(() => userInfo.value?.studioName || '')

  const initUserInfo = () => {
    const savedToken = uni.getStorageSync('token')
    const savedUserInfo = uni.getStorageSync('userInfo')
    
    if (savedToken && savedUserInfo) {
      token.value = savedToken
      userInfo.value = JSON.parse(savedUserInfo)
    }
  }

  const login = async (phone: string, password: string) => {
    const res = await userApi.login({ phone, password })
    const { token: newToken, userInfo: info } = res.data
    
    token.value = newToken
    userInfo.value = info
    
    uni.setStorageSync('token', newToken)
    uni.setStorageSync('userInfo', JSON.stringify(info))
    
    return res.data
  }

  const register = async (form: any) => {
    const res = await userApi.register(form)
    return res.data
  }

  const selectRole = async (role: UserRole, inviteCode?: string) => {
    const res = await userApi.selectRole({ role, inviteCode })
    const { userInfo: info } = res.data
    
    userInfo.value = info
    uni.setStorageSync('userInfo', JSON.stringify(info))
    
    return info
  }

  const logout = () => {
    token.value = ''
    userInfo.value = null
    uni.removeStorageSync('token')
    uni.removeStorageSync('userInfo')
    
    uni.reLaunch({
      url: '/pages/login/login'
    })
  }

  const updateUserInfo = async (data: Partial<UserInfo>) => {
    const res = await userApi.updateProfile(data)
    if (res.data) {
      userInfo.value = { ...userInfo.value, ...res.data }
      uni.setStorageSync('userInfo', JSON.stringify(userInfo.value))
    }
    return res.data
  }

  const getHomePage = () => {
    const r = role.value
    if (!r) return '/pages/login/login'
    
    switch (r) {
      case 'platform_player':
        return '/pages/platform-player/index/index'
      case 'platform_boss':
        return '/pages/platform-boss/index/index'
      case 'studio':
        return '/pages/studio/index/index'
      case 'studio_player':
        return '/pages/studio-player/index/index'
      case 'studio_boss':
        return '/pages/studio-boss/index/index'
      default:
        return '/pages/login/login'
    }
  }

  return {
    userInfo,
    token,
    isLoggedIn,
    role,
    isPlatformPlayer,
    isPlatformBoss,
    isStudio,
    isStudioPlayer,
    isStudioBoss,
    hasStudio,
    studioId,
    studioName,
    initUserInfo,
    login,
    register,
    selectRole,
    logout,
    updateUserInfo,
    getHomePage
  }
})
