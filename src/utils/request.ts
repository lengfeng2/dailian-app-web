import type { ApiResponse } from '@/types'

const baseUrl = 'http://localhost:8080/api'

interface RequestOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: any
  header?: any
  showLoading?: boolean
  showError?: boolean
}

const request = async <T = any>(options: RequestOptions): Promise<ApiResponse<T>> => {
  const { 
    url, 
    method = 'GET', 
    data, 
    header = {},
    showLoading = true,
    showError = true
  } = options

  if (showLoading) {
    uni.showLoading({
      title: '加载中...',
      mask: true
    })
  }

  const token = uni.getStorageSync('token')
  if (token) {
    header['Authorization'] = `Bearer ${token}`
  }
  header['Content-Type'] = 'application/json'

  try {
    const res = await uni.request({
      url: baseUrl + url,
      method,
      data,
      header
    })

    if (showLoading) {
      uni.hideLoading()
    }

    const response = res.data as ApiResponse<T>

    if (response.code === 200) {
      return response
    } else if (response.code === 401) {
      uni.removeStorageSync('token')
      uni.removeStorageSync('userInfo')
      uni.reLaunch({
        url: '/pages/login/login'
      })
      return Promise.reject(new Error('登录已过期'))
    } else {
      if (showError) {
        uni.showToast({
          title: response.message || '请求失败',
          icon: 'none'
        })
      }
      return Promise.reject(new Error(response.message))
    }
  } catch (error) {
    if (showLoading) {
      uni.hideLoading()
    }
    if (showError) {
      uni.showToast({
        title: '网络错误，请稍后重试',
        icon: 'none'
      })
    }
    return Promise.reject(error)
  }
}

export default {
  get<T = any>(url: string, data?: any, options?: Omit<RequestOptions, 'url' | 'method' | 'data'>) {
    return request<T>({ url, method: 'GET', data, ...options })
  },
  post<T = any>(url: string, data?: any, options?: Omit<RequestOptions, 'url' | 'method' | 'data'>) {
    return request<T>({ url, method: 'POST', data, ...options })
  },
  put<T = any>(url: string, data?: any, options?: Omit<RequestOptions, 'url' | 'method' | 'data'>) {
    return request<T>({ url, method: 'PUT', data, ...options })
  },
  delete<T = any>(url: string, data?: any, options?: Omit<RequestOptions, 'url' | 'method' | 'data'>) {
    return request<T>({ url, method: 'DELETE', data, ...options })
  }
}
