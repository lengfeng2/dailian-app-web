<template>
  <view class="register-page">
    <view class="header">
      <view class="back-btn" @click="goBack">
        <u-icon name="arrow-left" color="#fff" size="40"></u-icon>
      </view>
      <text class="header-title">注册账号</text>
      <view></view>
    </view>

    <view class="form-area">
      <u-form :model="form" :rules="rules" ref="formRef">
        <u-form-item label="手机号" prop="phone">
          <u-input
            v-model="form.phone"
            placeholder="请输入手机号"
            type="number"
            :maxlength="11"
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
              <view class="code-btn" @click="sendCode" :class="{ disabled: countdown > 0 }">
                {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
              </view>
            </template>
          </u-input>
        </u-form-item>

        <u-form-item label="昵称" prop="nickname">
          <u-input
            v-model="form.nickname"
            placeholder="请输入昵称"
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

        <u-form-item label="邀请码" prop="inviteCode">
          <u-input
            v-model="form.inviteCode"
            placeholder="如有邀请码请输入（选填）"
            :maxlength="20"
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
        注册
      </u-button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useUserStore } from '@/store/modules/user'
import userApi from '@/api/user'

const userStore = useUserStore()
const formRef = ref<any>(null)
const loading = ref(false)
const countdown = ref(0)
const agreed = ref(false)

const form = reactive({
  phone: '',
  code: '',
  nickname: '',
  password: '',
  confirmPassword: '',
  inviteCode: ''
})

const validateConfirmPassword = (rule: any, value: string, callback: any) => {
  if (value !== form.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const rules = reactive({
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
    await userStore.register({
      phone: form.phone,
      password: form.password,
      confirmPassword: form.confirmPassword,
      nickname: form.nickname,
      code: form.code,
      inviteCode: form.inviteCode
    })
    
    uni.showToast({
      title: '注册成功，请登录',
      icon: 'success'
    })
    
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (error) {
    console.error('注册失败:', error)
  } finally {
    loading.value = false
  }
}

const showAgreement = (type: 'user' | 'privacy') => {
  uni.showToast({
    title: type === 'user' ? '用户协议' : '隐私政策',
    icon: 'none'
  })
}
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

.form-area {
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
  padding: 48rpx 32rpx;
  margin-top: 40rpx;
  min-height: calc(100vh - 128rpx - var(--status-bar-height));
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
</style>
