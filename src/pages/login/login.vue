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
        <text class="link" @click="showRegisterSelect">还没有账号？立即注册</text>
      </view>
    </view>

    <u-popup
      v-model="showRegisterPopup"
      mode="bottom"
      :border-radius="24"
      :close-on-click-mask="true"
    >
      <view class="register-popup">
        <view class="popup-header">
          <text class="popup-title">选择注册身份</text>
          <text class="popup-subtitle">请选择您要注册的账号类型</text>
        </view>

        <view class="register-options">
          <view class="register-option" @click="goPlayerRegister">
            <view class="option-icon player-icon">⚔️</view>
            <view class="option-info">
              <text class="option-name">打手注册</text>
              <text class="option-desc">接单赚钱，查看平台佣金比例</text>
            </view>
            <u-icon name="arrow-right" color="#ccc" size="32"></u-icon>
          </view>

          <view class="register-option" @click="goBossRegister">
            <view class="option-icon boss-icon">👑</view>
            <view class="option-info">
              <text class="option-name">老板注册</text>
              <text class="option-desc">发布订单，查看平台打手列表</text>
            </view>
            <u-icon name="arrow-right" color="#ccc" size="32"></u-icon>
          </view>
        </view>

        <view class="popup-footer">
          <text class="footer-text">
            已有工作室邀请？
            <text class="footer-link" @click="goStudioRegister">点击此处注册</text>
          </text>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/modules/user'

const userStore = useUserStore()
const formRef = ref<any>(null)
const loading = ref(false)
const showRegisterPopup = ref(false)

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

const showRegisterSelect = () => {
  showRegisterPopup.value = true
}

const goPlayerRegister = () => {
  showRegisterPopup.value = false
  setTimeout(() => {
    uni.navigateTo({
      url: '/pages/register/player/index'
    })
  }, 300)
}

const goBossRegister = () => {
  showRegisterPopup.value = false
  setTimeout(() => {
    uni.navigateTo({
      url: '/pages/register/boss/index'
    })
  }, 300)
}

const goStudioRegister = () => {
  showRegisterPopup.value = false
  setTimeout(() => {
    uni.navigateTo({
      url: '/pages/register/register'
    })
  }, 300)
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

.register-popup {
  padding: 0 32rpx;
  padding-bottom: calc(32rpx + var(--safe-area-inset-bottom));
}

.popup-header {
  padding: 32rpx 0;
  text-align: center;
  border-bottom: 1rpx solid #f0f0f0;
}

.popup-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
  display: block;
  margin-bottom: 8rpx;
}

.popup-subtitle {
  font-size: 24rpx;
  color: #999;
  display: block;
}

.register-options {
  padding: 24rpx 0;
}

.register-option {
  display: flex;
  align-items: center;
  padding: 24rpx;
  background: #f8f9fa;
  border-radius: 12rpx;
  margin-bottom: 16rpx;

  &:active {
    background: #e9ecef;
  }
}

.option-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  margin-right: 20rpx;

  &.player-icon {
    background: linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%);
  }

  &.boss-icon {
    background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  }
}

.option-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.option-name {
  font-size: 30rpx;
  font-weight: 500;
  color: #333;
  margin-bottom: 4rpx;
}

.option-desc {
  font-size: 24rpx;
  color: #999;
}

.popup-footer {
  padding: 24rpx 0;
  text-align: center;
}

.footer-text {
  font-size: 24rpx;
  color: #999;
}

.footer-link {
  color: #2979FF;
}
</style>
