<template>
  <view class="login-page">
    <view class="logo-area">
      <view class="logo-icon">🎮</view>
      <text class="logo-title">游戏代练</text>
      <text class="logo-desc">专业游戏代练服务平台</text>
    </view>

    <view class="form-area">
      <u-form :model="form" :rules="rules" ref="formRef">
        <u-form-item label="手机号" prop="phone">
          <u-input
            v-model="form.phone"
            placeholder="请输入手机号"
            type="number"
            :maxlength="11"
            prefix-icon="phone"
          />
        </u-form-item>

        <u-form-item label="密码" prop="password">
          <u-input
            v-model="form.password"
            placeholder="请输入密码"
            type="password"
            :password="true"
            prefix-icon="lock"
          />
        </u-form-item>
      </u-form>

      <u-button
        type="primary"
        :loading="loading"
        @click="handleLogin"
        class="login-btn"
      >
        登录
      </u-button>

      <view class="link-area">
        <text class="link" @click="goRegister">还没有账号？立即注册</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/modules/user'

const userStore = useUserStore()
const formRef = ref<any>(null)
const loading = ref(false)

const form = reactive({
  phone: '',
  password: ''
})

const rules = reactive({
  phone: [
    { required: true, message: '请输入手机号', trigger: ['blur', 'change'] },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: ['blur', 'change'] }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: ['blur', 'change'] },
    { min: 6, message: '密码长度不能少于6位', trigger: ['blur', 'change'] }
  ]
})

onLoad(() => {
  checkLoginStatus()
})

const checkLoginStatus = () => {
  if (userStore.isLoggedIn) {
    uni.reLaunch({
      url: userStore.getHomePage()
    })
  }
}

const handleLogin = async () => {
  const valid = await formRef.value.validate()
  if (!valid) return

  loading.value = true
  try {
    await userStore.login(form.phone, form.password)
    uni.showToast({
      title: '登录成功',
      icon: 'success'
    })
    
    setTimeout(() => {
      uni.reLaunch({
        url: userStore.getHomePage()
      })
    }, 1000)
  } catch (error) {
    console.error('登录失败:', error)
  } finally {
    loading.value = false
  }
}

const goRegister = () => {
  uni.navigateTo({
    url: '/pages/register/register'
  })
}
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #2979FF 0%, #64B5F6 100%);
  padding: 0 32rpx;
  display: flex;
  flex-direction: column;
}

.logo-area {
  padding-top: 120rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 80rpx;
}

.logo-icon {
  font-size: 120rpx;
  margin-bottom: 20rpx;
}

.logo-title {
  font-size: 48rpx;
  font-weight: bold;
  color: #fff;
  margin-bottom: 16rpx;
}

.logo-desc {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.8);
}

.form-area {
  background: #fff;
  border-radius: 24rpx;
  padding: 48rpx 32rpx;
  flex: 1;
}

.login-btn {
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

.link {
  font-size: 28rpx;
  color: #2979FF;
}
</style>
