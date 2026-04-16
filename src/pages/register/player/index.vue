<template>
  <view class="register-page">
    <view class="header">
      <view class="back-btn" @click="goBack">
        <u-icon name="arrow-left" color="#fff" size="40"></u-icon>
      </view>
      <text class="header-title">打手注册</text>
      <view></view>
    </view>

    <view class="commission-card" v-if="commissionConfig">
      <view class="commission-title">
        <u-icon name="gem" color="#FFD700" size="36"></u-icon>
        <text class="title-text">平台佣金比例</text>
      </view>
      <view class="commission-content">
        <view class="commission-item">
          <text class="commission-label">打手佣金</text>
          <text class="commission-value">{{ commissionConfig.playerCommissionRate }}%</text>
        </view>
        <view class="commission-item">
          <text class="commission-label">工作室佣金</text>
          <text class="commission-value">{{ commissionConfig.studioCommissionRate }}%</text>
        </view>
      </view>
      <text class="commission-desc" v-if="commissionConfig.description">
        {{ commissionConfig.description }}
      </text>
    </view>

    <view class="form-area">
      <u-form :model="form" :rules="rules" ref="formRef">
        <u-form-item label="用户名" prop="username">
          <u-input
            v-model="form.username"
            placeholder="请输入用户名（4-20位字母数字）"
            :maxlength="20"
            @blur="checkUsername"
          />
        </u-form-item>

        <u-form-item label="邮箱" prop="email">
          <u-input
            v-model="form.email"
            placeholder="请输入邮箱地址"
            :maxlength="50"
            @blur="checkEmail"
          />
        </u-form-item>

        <u-form-item label="手机号" prop="phone">
          <u-input
            v-model="form.phone"
            placeholder="请输入手机号"
            type="number"
            :maxlength="11"
            @blur="checkPhone"
          />
        </u-form-item>

        <u-form-item label="验证码" prop="code">
          <u-input
            v-model="form.code"
            placeholder="请输入验证码"
            type="number"
            :maxlength="6"
          >
            <template #suffix>
              <view 
                class="code-btn" 
                @click="sendCode" 
                :class="{ disabled: countdown > 0 }"
              >
                {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
              </view>
            </template>
          </u-input>
        </u-form-item>

        <u-form-item label="昵称" prop="nickname">
          <u-input
            v-model="form.nickname"
            placeholder="请输入昵称（2-20位）"
            :maxlength="20"
          />
        </u-form-item>

        <u-form-item label="密码" prop="password">
          <u-input
            v-model="form.password"
            placeholder="请输入密码（6-20位）"
            type="password"
            :password="true"
          />
        </u-form-item>

        <u-form-item label="确认密码" prop="confirmPassword">
          <u-input
            v-model="form.confirmPassword"
            placeholder="请再次输入密码"
            type="password"
            :password="true"
          />
        </u-form-item>
      </u-form>

      <view class="agreement">
        <u-checkbox
          v-model="agreed"
          shape="circle"
          active-color="#2979FF"
        >
          <text class="agreement-text">
            我已阅读并同意
            <text class="link" @click.stop="showAgreement('user')">《用户协议》</text>
            和
            <text class="link" @click.stop="showAgreement('privacy')">《隐私政策》</text>
          </text>
        </u-checkbox>
      </view>

      <u-button
        type="primary"
        :loading="loading"
        @click="handleRegister"
        class="register-btn"
      >
        立即注册
      </u-button>

      <view class="link-area">
        <text class="link" @click="goLogin">已有账号？立即登录</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/modules/user'
import userApi from '@/api/user'
import type { PlatformCommissionConfig } from '@/types'

const userStore = useUserStore()
const formRef = ref<any>(null)
const loading = ref(false)
const countdown = ref(0)
const agreed = ref(false)
const commissionConfig = ref<PlatformCommissionConfig | null>(null)
const usernameChecking = ref(false)
const emailChecking = ref(false)
const phoneChecking = ref(false)

const form = reactive({
  username: '',
  email: '',
  phone: '',
  code: '',
  nickname: '',
  password: '',
  confirmPassword: ''
})

const validateConfirmPassword = (rule: any, value: string, callback: any) => {
  if (value !== form.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const validateUsername = (rule: any, value: string, callback: any) => {
  const usernameRegex = /^[a-zA-Z0-9]{4,20}$/
  if (!usernameRegex.test(value)) {
    callback(new Error('用户名需为4-20位字母或数字'))
  } else {
    callback()
  }
}

const validateEmail = (rule: any, value: string, callback: any) => {
  const emailRegex = /^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/
  if (!emailRegex.test(value)) {
    callback(new Error('请输入正确的邮箱地址'))
  } else {
    callback()
  }
}

const rules = reactive({
  username: [
    { required: true, message: '请输入用户名', trigger: ['blur', 'change'] },
    { validator: validateUsername, trigger: ['blur', 'change'] }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: ['blur', 'change'] },
    { validator: validateEmail, trigger: ['blur', 'change'] }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: ['blur', 'change'] },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: ['blur', 'change'] }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: ['blur', 'change'] },
    { len: 6, message: '验证码为6位数字', trigger: ['blur', 'change'] }
  ],
  nickname: [
    { required: true, message: '请输入昵称', trigger: ['blur', 'change'] },
    { min: 2, max: 20, message: '昵称长度为2-20位', trigger: ['blur', 'change'] }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: ['blur', 'change'] },
    { min: 6, max: 20, message: '密码长度为6-20位', trigger: ['blur', 'change'] }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: ['blur', 'change'] },
    { validator: validateConfirmPassword, trigger: ['blur', 'change'] }
  ]
})

const goBack = () => {
  uni.navigateBack()
}

const goLogin = () => {
  uni.navigateTo({
    url: '/pages/login/login'
  })
}

const loadCommissionConfig = async () => {
  try {
    const res = await userApi.getPlatformCommissionConfig()
    commissionConfig.value = res.data
  } catch (error) {
    console.error('获取佣金配置失败:', error)
    commissionConfig.value = {
      playerCommissionRate: 80,
      studioCommissionRate: 10,
      updateTime: new Date().toISOString(),
      description: '注册成为平台打手后，将获得每笔订单80%的佣金分成'
    }
  }
}

const checkUsername = async () => {
  if (!form.username || form.username.length < 4) return
  usernameChecking.value = true
  try {
    const res = await userApi.checkUsername(form.username)
    if (!res.data.available) {
      uni.showToast({
        title: '用户名已被使用',
        icon: 'none'
      })
    }
  } catch (error) {
    console.error('检查用户名失败:', error)
  } finally {
    usernameChecking.value = false
  }
}

const checkEmail = async () => {
  if (!form.email) return
  emailChecking.value = true
  try {
    const res = await userApi.checkEmail(form.email)
    if (!res.data.available) {
      uni.showToast({
        title: '邮箱已被使用',
        icon: 'none'
      })
    }
  } catch (error) {
    console.error('检查邮箱失败:', error)
  } finally {
    emailChecking.value = false
  }
}

const checkPhone = async () => {
  if (!/^1[3-9]\d{9}$/.test(form.phone)) return
  phoneChecking.value = true
  try {
    const res = await userApi.checkPhone(form.phone)
    if (!res.data.available) {
      uni.showToast({
        title: '手机号已被使用',
        icon: 'none'
      })
    }
  } catch (error) {
    console.error('检查手机号失败:', error)
  } finally {
    phoneChecking.value = false
  }
}

const sendCode = async () => {
  if (countdown.value > 0) return
  
  if (!/^1[3-9]\d{9}$/.test(form.phone)) {
    uni.showToast({
      title: '请输入正确的手机号',
      icon: 'none'
    })
    return
  }

  try {
    await userApi.sendCode(form.phone, 'register')
    uni.showToast({
      title: '验证码已发送',
      icon: 'success'
    })
    
    countdown.value = 60
    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(timer)
      }
    }, 1000)
  } catch (error) {
    console.error('发送验证码失败:', error)
    uni.showToast({
      title: '发送验证码失败，请重试',
      icon: 'none'
    })
  }
}

const handleRegister = async () => {
  const valid = await formRef.value.validate()
  if (!valid) return

  if (!agreed.value) {
    uni.showToast({
      title: '请先阅读并同意协议',
      icon: 'none'
    })
    return
  }

  loading.value = true
  try {
    const res = await userApi.register({
      username: form.username,
      email: form.email,
      phone: form.phone,
      password: form.password,
      confirmPassword: form.confirmPassword,
      nickname: form.nickname,
      code: form.code,
      role: 'platform_player'
    })
    
    if (res.data.success) {
      uni.showToast({
        title: '注册成功，请登录',
        icon: 'success'
      })
      
      setTimeout(() => {
        uni.reLaunch({
          url: '/pages/login/login'
        })
      }, 1500)
    }
  } catch (error) {
    console.error('注册失败:', error)
  } finally {
    loading.value = false
  }
}

const showAgreement = (type: 'user' | 'privacy') => {
  uni.showModal({
    title: type === 'user' ? '用户协议' : '隐私政策',
    content: type === 'user' 
      ? '欢迎使用游戏代练平台！请仔细阅读以下用户协议...' 
      : '我们非常重视您的隐私保护，请阅读以下隐私政策...',
    showCancel: false,
    confirmText: '我知道了'
  })
}

onLoad(() => {
  loadCommissionConfig()
})
</script>

<style lang="scss" scoped>
.register-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #2979FF 0%, #64B5F6 100%);
}

.header {
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32rpx;
  padding-top: var(--status-bar-height);
}

.back-btn {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-title {
  font-size: 32rpx;
  font-weight: 500;
  color: #fff;
}

.commission-card {
  margin: 24rpx 32rpx;
  padding: 32rpx;
  background: linear-gradient(135deg, #FFF8DC 0%, #FFFACD 100%);
  border-radius: 16rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
}

.commission-title {
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;
}

.title-text {
  font-size: 28rpx;
  font-weight: 600;
  color: #8B4513;
  margin-left: 12rpx;
}

.commission-content {
  display: flex;
  justify-content: space-around;
  margin-bottom: 16rpx;
}

.commission-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.commission-label {
  font-size: 24rpx;
  color: #A0522D;
  margin-bottom: 8rpx;
}

.commission-value {
  font-size: 36rpx;
  font-weight: bold;
  color: #D2691E;
}

.commission-desc {
  font-size: 22rpx;
  color: #8B7355;
  text-align: center;
  display: block;
}

.form-area {
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
  padding: 48rpx 32rpx;
  margin-top: 24rpx;
  min-height: calc(100vh - 200rpx - var(--status-bar-height));
}

.code-btn {
  font-size: 26rpx;
  color: #2979FF;
  padding: 8rpx 16rpx;

  &.disabled {
    color: #999;
  }
}

.agreement {
  margin-top: 24rpx;
}

.agreement-text {
  font-size: 24rpx;
  color: #666;
}

.link {
  color: #2979FF;
}

.register-btn {
  margin-top: 48rpx;
  height: 96rpx;
  border-radius: 48rpx;
  font-size: 32rpx;
  font-weight: 500;
}

.link-area {
  margin-top: 32rpx;
  display: flex;
  justify-content: center;
}
</style>
