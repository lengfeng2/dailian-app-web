<template>
  <view class="mine-page">
    <view class="header">
      <view class="user-info">
        <image class="avatar" :src="userStore.userInfo?.avatar || '/static/default-avatar.png'" mode="aspectFill" />
        <view class="info">
          <text class="nickname">{{ userStore.userInfo?.nickname || '用户' }}</text>
          <view class="role-badge">
            <text class="role-text">{{ getRoleText() }}</text>
          </view>
        </view>
      </view>
      <view class="edit-btn" @click="goEditProfile">
        <u-icon name="edit" color="#fff" size="36"></u-icon>
      </view>
    </view>

    <view class="stats-card" v-if="userStore.isPlatformPlayer || userStore.isStudioPlayer">
      <view class="stats-item">
        <text class="stats-value">{{ playerStats.totalOrders || 0 }}</text>
        <text class="stats-label">总接单</text>
      </view>
      <view class="stats-item">
        <text class="stats-value">{{ playerStats.totalEarnings || 0 }}</text>
        <text class="stats-label">总收益(元)</text>
      </view>
      <view class="stats-item">
        <text class="stats-value">{{ playerStats.successRate || 0 }}%</text>
        <text class="stats-label">完成率</text>
      </view>
    </view>

    <view class="stats-card" v-if="userStore.isPlatformBoss || userStore.isStudioBoss">
      <view class="stats-item">
        <text class="stats-value">{{ bossStats.totalOrders || 0 }}</text>
        <text class="stats-label">总下单</text>
      </view>
      <view class="stats-item">
        <text class="stats-value">{{ bossStats.totalSpent || 0 }}</text>
        <text class="stats-label">总花费(元)</text>
      </view>
      <view class="stats-item">
        <text class="stats-value">{{ bossStats.completedOrders || 0 }}</text>
        <text class="stats-label">已完成</text>
      </view>
    </view>

    <view class="menu-list">
      <view class="menu-section">
        <view class="menu-item" @click="goOrderHistory">
          <view class="menu-left">
            <view class="menu-icon blue">
              <u-icon name="list" color="#fff" size="36"></u-icon>
            </view>
            <text class="menu-text">订单记录</text>
          </view>
          <view class="menu-right">
            <u-icon name="arrow-right" color="#ccc" size="28"></u-icon>
          </view>
        </view>

        <view class="menu-item" @click="goCommissionRecord" v-if="userStore.isPlatformPlayer || userStore.isStudioPlayer">
          <view class="menu-left">
            <view class="menu-icon green">
              <u-icon name="wallet" color="#fff" size="36"></u-icon>
            </view>
            <text class="menu-text">佣金记录</text>
          </view>
          <view class="menu-right">
            <u-icon name="arrow-right" color="#ccc" size="28"></u-icon>
          </view>
        </view>

        <view class="menu-item" @click="goInvitations" v-if="userStore.isStudio || userStore.isStudioPlayer">
          <view class="menu-left">
            <view class="menu-icon purple">
              <u-icon name="mail" color="#fff" size="36"></u-icon>
            </view>
            <text class="menu-text">邀请管理</text>
          </view>
          <view class="menu-right">
            <view class="badge" v-if="pendingInvitationCount > 0">{{ pendingInvitationCount }}</view>
            <u-icon name="arrow-right" color="#ccc" size="28"></u-icon>
          </view>
        </view>
      </view>

      <view class="menu-section">
        <view class="menu-item" @click="goEditProfile">
          <view class="menu-left">
            <view class="menu-icon orange">
              <u-icon name="user" color="#fff" size="36"></u-icon>
            </view>
            <text class="menu-text">个人资料</text>
          </view>
          <view class="menu-right">
            <u-icon name="arrow-right" color="#ccc" size="28"></u-icon>
          </view>
        </view>

        <view class="menu-item" @click="goSecurity">
          <view class="menu-left">
            <view class="menu-icon red">
              <u-icon name="lock" color="#fff" size="36"></u-icon>
            </view>
            <text class="menu-text">账号安全</text>
          </view>
          <view class="menu-right">
            <u-icon name="arrow-right" color="#ccc" size="28"></u-icon>
          </view>
        </view>
      </view>

      <view class="menu-section">
        <view class="menu-item" @click="goFeedback">
          <view class="menu-left">
            <view class="menu-icon cyan">
              <u-icon name="chat" color="#fff" size="36"></u-icon>
            </view>
            <text class="menu-text">意见反馈</text>
          </view>
          <view class="menu-right">
            <u-icon name="arrow-right" color="#ccc" size="28"></u-icon>
          </view>
        </view>

        <view class="menu-item" @click="goAbout">
          <view class="menu-left">
            <view class="menu-icon gray">
              <u-icon name="info-circle" color="#fff" size="36"></u-icon>
            </view>
            <text class="menu-text">关于我们</text>
          </view>
          <view class="menu-right">
            <u-icon name="arrow-right" color="#ccc" size="28"></u-icon>
          </view>
        </view>
      </view>
    </view>

    <view class="logout-section">
      <u-button type="error" plain @click="handleLogout" class="logout-btn">退出登录</u-button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/modules/user'
import studioApi from '@/api/studio'

const userStore = useUserStore()

const pendingInvitationCount = ref(0)

const playerStats = reactive({
  totalOrders: 0,
  totalEarnings: 0,
  successRate: 0
})

const bossStats = reactive({
  totalOrders: 0,
  totalSpent: 0,
  completedOrders: 0
})

onShow(() => {
  loadPendingInvitations()
})

const loadPendingInvitations = async () => {
  if (!userStore.isStudio && !userStore.isStudioPlayer) return
  
  try {
    const res = await studioApi.getInvitationList({
      status: 'pending',
      type: userStore.isStudio ? 'sent' : 'received'
    })
    pendingInvitationCount.value = res.data.list.length
  } catch (error) {
    console.error('获取待处理邀请失败:', error)
  }
}

const getRoleText = () => {
  const roleMap: Record<string, string> = {
    platform_player: '平台打手',
    platform_boss: '平台老板',
    studio: '工作室管理员',
    studio_player: '工作室打手',
    studio_boss: '工作室老板'
  }
  return roleMap[userStore.role || ''] || '普通用户'
}

const goEditProfile = () => {
  uni.navigateTo({
    url: '/pages/profile/profile'
  })
}

const goOrderHistory = () => {
  uni.navigateTo({
    url: '/pages/order-history/order-history'
  })
}

const goCommissionRecord = () => {
  uni.navigateTo({
    url: '/pages/commission-record/commission-record'
  })
}

const goInvitations = () => {
  const type = userStore.isStudio ? 'sent' : 'received'
  uni.navigateTo({
    url: `/pages/studio/invitations/invitations?type=${type}`
  })
}

const goSecurity = () => {
  uni.navigateTo({
    url: '/pages/security/security'
  })
}

const goFeedback = () => {
  uni.navigateTo({
    url: '/pages/feedback/feedback'
  })
}

const goAbout = () => {
  uni.navigateTo({
    url: '/pages/about/about'
  })
}

const handleLogout = () => {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        userStore.logout()
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.mine-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 60rpx;
}

.header {
  background: linear-gradient(135deg, #2979FF 0%, #64B5F6 100%);
  padding: 0 32rpx;
  padding-top: calc(var(--status-bar-height) + 20rpx);
  padding-bottom: 40rpx;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.user-info {
  display: flex;
  align-items: center;
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  border: 4rpx solid rgba(255, 255, 255, 0.5);
  margin-right: 24rpx;
}

.info {
  display: flex;
  flex-direction: column;
}

.nickname {
  font-size: 40rpx;
  font-weight: 600;
  color: #fff;
  margin-bottom: 12rpx;
}

.role-badge {
  display: inline-flex;
  background: rgba(255, 255, 255, 0.25);
  padding: 6rpx 20rpx;
  border-radius: 24rpx;
}

.role-text {
  font-size: 24rpx;
  color: #fff;
}

.edit-btn {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stats-card {
  background: #fff;
  margin: -20rpx 32rpx 32rpx;
  border-radius: 20rpx;
  padding: 32rpx;
  display: flex;
  align-items: center;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.stats-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stats-value {
  font-size: 44rpx;
  font-weight: 700;
  color: #2979FF;
  margin-bottom: 8rpx;
}

.stats-label {
  font-size: 24rpx;
  color: #999;
}

.menu-list {
  padding: 0 32rpx;
}

.menu-section {
  background: #fff;
  border-radius: 16rpx;
  margin-bottom: 24rpx;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 24rpx;
  border-bottom: 1rpx solid #f5f5f5;

  &:last-child {
    border-bottom: none;
  }
}

.menu-left {
  display: flex;
  align-items: center;
}

.menu-icon {
  width: 64rpx;
  height: 64rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;

  &.blue {
    background: linear-gradient(135deg, #2979FF 0%, #64B5F6 100%);
  }
  &.green {
    background: linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%);
  }
  &.purple {
    background: linear-gradient(135deg, #9C27B0 0%, #E91E63 100%);
  }
  &.orange {
    background: linear-gradient(135deg, #FF9800 0%, #FFC107 100%);
  }
  &.red {
    background: linear-gradient(135deg, #F44336 0%, #E91E63 100%);
  }
  &.cyan {
    background: linear-gradient(135deg, #00BCD4 0%, #03A9F4 100%);
  }
  &.gray {
    background: linear-gradient(135deg, #607D8B 0%, #9E9E9E 100%);
  }
}

.menu-text {
  font-size: 28rpx;
  color: #333;
}

.menu-right {
  display: flex;
  align-items: center;
}

.badge {
  min-width: 36rpx;
  height: 36rpx;
  padding: 0 10rpx;
  background: #FF5722;
  color: #fff;
  font-size: 20rpx;
  border-radius: 18rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12rpx;
}

.logout-section {
  padding: 40rpx 32rpx;
}

.logout-btn {
  height: 96rpx;
  border-radius: 48rpx;
  font-size: 32rpx;
}
</style>
