<template>
  <view class="studio-info-page">
    <view class="header">
      <view class="header-left" @click="goBack">
        <u-icon name="arrow-left" color="#fff" size="40"></u-icon>
      </view>
      <text class="header-title">所属工作室</text>
      <view class="header-right"></view>
    </view>

    <view class="studio-card" v-if="studioInfo.id">
      <view class="studio-header">
        <image 
          class="studio-logo" 
          :src="studioInfo.logo || '/static/default-studio.png'" 
          mode="aspectFill" 
        />
        <view class="studio-info">
          <text class="studio-name">{{ studioInfo.name }}</text>
          <view class="studio-tags">
            <text class="tag-item" v-if="studioInfo.playerCount">
              <u-icon name="man" color="#9C27B0" size="24"></u-icon>
              <text>{{ studioInfo.playerCount }} 打手</text>
            </text>
            <text class="tag-item" v-if="studioInfo.bossCount">
              <u-icon name="woman" color="#FF6B9D" size="24"></u-icon>
              <text>{{ studioInfo.bossCount }} 老板</text>
            </text>
          </view>
        </view>
      </view>

      <view class="studio-description" v-if="studioInfo.description">
        <text class="desc-label">工作室简介</text>
        <text class="desc-text">{{ studioInfo.description }}</text>
      </view>
    </view>

    <view class="empty-state" v-else>
      <u-icon name="home" color="#ccc" size="80"></u-icon>
      <text class="empty-text">暂无所属工作室</text>
      <text class="empty-tip">您可以接受工作室邀请加入</text>
    </view>

    <view class="commission-section" v-if="studioInfo.id">
      <view class="section-header">
        <text class="section-title">佣金比例</text>
      </view>
      <view class="commission-card">
        <view class="commission-row">
          <view class="commission-item">
            <text class="commission-label">您的佣金</text>
            <text class="commission-value">{{ userStore.userInfo?.commissionRate || studioInfo.commissionRate }}%</text>
          </view>
          <view class="commission-divider"></view>
          <view class="commission-item">
            <text class="commission-label">工作室抽佣</text>
            <text class="commission-value studio">{{ 100 - (userStore.userInfo?.commissionRate || studioInfo.commissionRate) }}%</text>
          </view>
        </view>
        <view class="commission-tip">
          <text class="tip-text">每笔订单完成后，您将获得订单金额的 {{ userStore.userInfo?.commissionRate || studioInfo.commissionRate }}% 佣金</text>
        </view>
      </view>
    </view>

    <view class="info-section" v-if="studioInfo.id">
      <view class="section-header">
        <text class="section-title">工作室信息</text>
      </view>
      <view class="info-list">
        <view class="info-item">
          <text class="info-label">工作室ID</text>
          <text class="info-value">{{ studioInfo.id }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">工作室名称</text>
          <text class="info-value">{{ studioInfo.name }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">工作室负责人</text>
          <text class="info-value">{{ studioInfo.ownerName }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">邀请码</text>
          <text class="info-value highlight">{{ studioInfo.inviteCode || '-' }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">加入时间</text>
          <text class="info-value">{{ formatDate(userStore.userInfo?.createTime) }}</text>
        </view>
      </view>
    </view>

    <view class="action-section" v-if="studioInfo.id">
      <view class="action-card" @click="goEarnings">
        <view class="action-icon earnings">
          <u-icon name="account" color="#4CAF50" size="40"></u-icon>
        </view>
        <view class="action-content">
          <text class="action-title">查看收入明细</text>
          <text class="action-desc">查看所有订单收入记录</text>
        </view>
        <u-icon name="arrow-right" color="#ccc" size="32"></u-icon>
      </view>

      <view class="action-card" @click="goWallet">
        <view class="action-icon wallet">
          <u-icon name="wallet" color="#2979FF" size="40"></u-icon>
        </view>
        <view class="action-content">
          <text class="action-title">押金提现</text>
          <text class="action-desc">管理押金和余额，申请提现</text>
        </view>
        <u-icon name="arrow-right" color="#ccc" size="32"></u-icon>
      </view>
    </view>

    <view class="help-section">
      <view class="section-header">
        <text class="section-title">帮助说明</text>
      </view>
      <view class="help-list">
        <view class="help-item">
          <view class="help-icon">
            <u-icon name="info-circle" color="#FF9800" size="28"></u-icon>
          </view>
          <view class="help-content">
            <text class="help-title">佣金计算方式</text>
            <text class="help-desc">订单金额 × 您的佣金比例 = 您的实际收入</text>
          </view>
        </view>
        <view class="help-item">
          <view class="help-icon">
            <u-icon name="info-circle" color="#FF9800" size="28"></u-icon>
          </view>
          <view class="help-content">
            <text class="help-title">押金说明</text>
            <text class="help-desc">押金用于保障订单完成，无违规行为可随时提现</text>
          </view>
        </view>
        <view class="help-item">
          <view class="help-icon">
            <u-icon name="info-circle" color="#FF9800" size="28"></u-icon>
          </view>
          <view class="help-content">
            <text class="help-title">提现到账时间</text>
            <text class="help-desc">提现申请提交后，预计1-3个工作日到账</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/modules/user'
import studioApi from '@/api/studio'
import type { StudioInfo } from '@/types'

const userStore = useUserStore()

const studioInfo = ref<StudioInfo>({
  id: '',
  name: '',
  logo: '',
  description: '',
  ownerId: '',
  ownerName: '',
  commissionRate: 0,
  playerCount: 0,
  bossCount: 0,
  createTime: '',
  inviteCode: ''
})

onLoad(() => {
  loadStudioInfo()
})

onShow(() => {
  loadStudioInfo()
})

const loadStudioInfo = async () => {
  try {
    const res = await studioApi.getMyStudio()
    studioInfo.value = res.data
  } catch (error) {
    console.error('获取工作室信息失败:', error)
  }
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  return dateStr.split(' ')[0]
}

const goBack = () => {
  uni.navigateBack()
}

const goEarnings = () => {
  uni.navigateTo({
    url: '/pages/player/earnings/index'
  })
}

const goWallet = () => {
  uni.navigateTo({
    url: '/pages/player/wallet/index'
  })
}
</script>

<style lang="scss" scoped>
.studio-info-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 40rpx;
}

.header {
  background: linear-gradient(135deg, #9C27B0 0%, #E91E63 100%);
  padding: 0 32rpx;
  padding-top: calc(var(--status-bar-height) + 20rpx);
  padding-bottom: 32rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-left,
.header-right {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #fff;
}

.studio-card {
  background: #fff;
  margin: -20rpx 32rpx 24rpx;
  border-radius: 20rpx;
  padding: 32rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.studio-header {
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;
}

.studio-logo {
  width: 120rpx;
  height: 120rpx;
  border-radius: 20rpx;
  margin-right: 24rpx;
}

.studio-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.studio-name {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 12rpx;
}

.studio-tags {
  display: flex;
  gap: 16rpx;
}

.tag-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 22rpx;
  color: #666;
  background: #f5f5f5;
  padding: 8rpx 16rpx;
  border-radius: 12rpx;
}

.studio-description {
  padding-top: 24rpx;
  border-top: 1rpx solid #f0f0f0;
}

.desc-label {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 12rpx;
  display: block;
}

.desc-text {
  font-size: 26rpx;
  color: #666;
  line-height: 1.6;
}

.empty-state {
  background: #fff;
  margin: -20rpx 32rpx 24rpx;
  border-radius: 20rpx;
  padding: 80rpx 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.empty-text {
  font-size: 28rpx;
  color: #333;
  margin-top: 20rpx;
}

.empty-tip {
  font-size: 24rpx;
  color: #999;
  margin-top: 8rpx;
}

.commission-section {
  padding: 0 32rpx;
  margin-bottom: 24rpx;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.section-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
}

.commission-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 32rpx;
}

.commission-row {
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;
}

.commission-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.commission-label {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 12rpx;
}

.commission-value {
  font-size: 48rpx;
  font-weight: 700;
  color: #9C27B0;

  &.studio {
    color: #FF5722;
  }
}

.commission-divider {
  width: 2rpx;
  height: 80rpx;
  background: #f0f0f0;
}

.commission-tip {
  padding: 20rpx;
  background: rgba(156, 39, 176, 0.05);
  border-radius: 12rpx;
}

.tip-text {
  font-size: 24rpx;
  color: #666;
  line-height: 1.6;
}

.info-section {
  padding: 0 32rpx;
  margin-bottom: 24rpx;
}

.info-list {
  background: #fff;
  border-radius: 20rpx;
  overflow: hidden;
}

.info-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx;
  border-bottom: 1rpx solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }
}

.info-label {
  font-size: 28rpx;
  color: #666;
}

.info-value {
  font-size: 28rpx;
  color: #333;

  &.highlight {
    color: #2979FF;
    font-weight: 500;
  }
}

.action-section {
  padding: 0 32rpx;
  margin-bottom: 24rpx;
}

.action-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx 32rpx;
  display: flex;
  align-items: center;
  margin-bottom: 16rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.action-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 24rpx;

  &.earnings {
    background: rgba(76, 175, 80, 0.1);
  }

  &.wallet {
    background: rgba(41, 121, 255, 0.1);
  }
}

.action-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.action-title {
  font-size: 30rpx;
  font-weight: 500;
  color: #333;
  margin-bottom: 8rpx;
}

.action-desc {
  font-size: 24rpx;
  color: #999;
}

.help-section {
  padding: 0 32rpx;
}

.help-list {
  background: #fff;
  border-radius: 20rpx;
  overflow: hidden;
}

.help-item {
  display: flex;
  align-items: flex-start;
  padding: 24rpx 32rpx;
  border-bottom: 1rpx solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }
}

.help-icon {
  margin-right: 16rpx;
  margin-top: 4rpx;
}

.help-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.help-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
  margin-bottom: 8rpx;
}

.help-desc {
  font-size: 24rpx;
  color: #666;
  line-height: 1.5;
}
</style>
