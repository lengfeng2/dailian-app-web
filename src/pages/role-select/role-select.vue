<template>
  <view class="role-select-page">
    <view class="header">
      <view class="back-btn" @click="goBack">
        <u-icon name="arrow-left" color="#fff" size="40"></u-icon>
      </view>
      <text class="header-title">选择角色</text>
      <view></view>
    </view>

    <view class="content">
      <text class="subtitle">请选择您想要使用的身份</text>

      <view class="role-list">
        <view
          class="role-item"
          :class="{ active: selectedRole === 'platform_boss' }"
          @click="selectRole('platform_boss')"
        >
          <view class="role-icon boss-icon">👑</view>
          <view class="role-info">
            <text class="role-name">平台老板</text>
            <text class="role-desc">下单时可查看平台所有打手</text>
          </view>
          <view class="role-check" v-if="selectedRole === 'platform_boss'">
            <u-icon name="checkmark" color="#2979FF" size="40"></u-icon>
          </view>
        </view>

        <view
          class="role-item"
          :class="{ active: selectedRole === 'platform_player' }"
          @click="selectRole('platform_player')"
        >
          <view class="role-icon player-icon">⚔️</view>
          <view class="role-info">
            <text class="role-name">平台打手</text>
            <text class="role-desc">可查看平台设置的佣金比例，接平台订单</text>
          </view>
          <view class="role-check" v-if="selectedRole === 'platform_player'">
            <u-icon name="checkmark" color="#2979FF" size="40"></u-icon>
          </view>
        </view>

        <view
          class="role-item"
          :class="{ active: selectedRole === 'studio' }"
          @click="selectRole('studio')"
        >
          <view class="role-icon studio-icon">🏢</view>
          <view class="role-info">
            <text class="role-name">工作室</text>
            <text class="role-desc">创建工作室，邀请打手和老板入驻</text>
          </view>
          <view class="role-check" v-if="selectedRole === 'studio'">
            <u-icon name="checkmark" color="#2979FF" size="40"></u-icon>
          </view>
        </view>
      </view>

      <view class="tip" v-if="showInviteCode">
        <u-form :model="inviteForm">
          <u-form-item label="邀请码" prop="inviteCode">
            <u-input
              v-model="inviteForm.inviteCode"
              placeholder="请输入邀请码"
            />
          </u-form-item>
        </u-form>
        <text class="tip-text">* 如收到邀请，请填写邀请码</text>
      </view>

      <u-button
        type="primary"
        :loading="loading"
        @click="confirmRole"
        class="confirm-btn"
        :disabled="!selectedRole"
      >
        确认选择
      </u-button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useUserStore } from '@/store/modules/user'
import type { UserRole } from '@/types'

const userStore = useUserStore()
const loading = ref(false)
const selectedRole = ref<UserRole | ''>('')
const showInviteCode = ref(false)

const inviteForm = reactive({
  inviteCode: ''
})

const goBack = () => {
  uni.navigateBack()
}

const selectRole = (role: UserRole) => {
  selectedRole.value = role
  showInviteCode.value = true
}

const confirmRole = async () => {
  if (!selectedRole.value) {
    uni.showToast({
      title: '请选择角色',
      icon: 'none'
    })
    return
  }

  loading.value = true
  try {
    await userStore.selectRole(
      selectedRole.value,
      inviteForm.inviteCode || undefined
    )
    
    uni.showToast({
      title: '角色选择成功',
      icon: 'success'
    })
    
    setTimeout(() => {
      uni.reLaunch({
        url: userStore.getHomePage()
      })
    }, 1000)
  } catch (error) {
    console.error('选择角色失败:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.role-select-page {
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

.content {
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
  padding: 48rpx 32rpx;
  margin-top: 40rpx;
  min-height: calc(100vh - 128rpx - var(--status-bar-height));
}

.subtitle {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 40rpx;
  display: block;
}

.role-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.role-item {
  display: flex;
  align-items: center;
  padding: 32rpx;
  background: #f8f9fa;
  border-radius: 16rpx;
  border: 2rpx solid transparent;
  transition: all 0.3s;

  &.active {
    background: rgba(41, 121, 255, 0.08);
    border-color: #2979FF;
  }
}

.role-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  margin-right: 24rpx;

  &.boss-icon {
    background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  }

  &.player-icon {
    background: linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%);
  }

  &.studio-icon {
    background: linear-gradient(135deg, #9C27B0 0%, #E91E63 100%);
  }
}

.role-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.role-name {
  font-size: 32rpx;
  font-weight: 500;
  color: #333;
  margin-bottom: 8rpx;
}

.role-desc {
  font-size: 24rpx;
  color: #999;
}

.role-check {
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tip {
  margin-top: 40rpx;
  padding: 24rpx;
  background: #f8f9fa;
  border-radius: 12rpx;
}

.tip-text {
  font-size: 22rpx;
  color: #999;
  margin-top: 12rpx;
  display: block;
}

.confirm-btn {
  margin-top: 48rpx;
  height: 96rpx;
  border-radius: 48rpx;
  font-size: 32rpx;
  font-weight: 500;
}
</style>
