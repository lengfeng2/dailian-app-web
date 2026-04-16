<template>
  <view class="studio-boss-page">
    <view class="header">
      <view class="user-info" @click="goMine">
        <image class="avatar" :src="userStore.userInfo?.avatar || '/static/default-avatar.png'" mode="aspectFill" />
        <view class="info">
          <text class="nickname">{{ userStore.userInfo?.nickname || '老板' }}</text>
          <view class="studio-badge">
            <u-icon name="home" color="#fff" size="24"></u-icon>
            <text class="studio-name">{{ userStore.studioName || '工作室老板' }}</text>
          </view>
        </view>
      </view>
    </view>

    <view class="quick-actions">
      <view class="action-card" @click="createOrder">
        <view class="action-icon">
          <u-icon name="plus-circle" color="#fff" size="48"></u-icon>
        </view>
        <text class="action-text">发布订单</text>
      </view>
      <view class="action-card" @click="viewStudioPlayers">
        <view class="action-icon purple">
          <u-icon name="man" color="#fff" size="48"></u-icon>
        </view>
        <text class="action-text">工作室打手</text>
      </view>
    </view>

    <view class="notice-card">
      <view class="notice-header">
        <u-icon name="info-circle" color="#FF9800" size="32"></u-icon>
        <text class="notice-title">温馨提示</text>
      </view>
      <text class="notice-content">作为工作室老板，您发布订单时只能选择本工作室的打手进行接单。</text>
    </view>

    <view class="section">
      <view class="section-header">
        <text class="section-title">工作室打手</text>
        <text class="section-more" @click="viewStudioPlayers">查看全部</text>
      </view>
      <view class="player-list">
        <view class="player-item" v-for="player in studioPlayers" :key="player.id">
          <view class="player-info">
            <image class="player-avatar" :src="player.avatar" mode="aspectFill" />
            <view class="player-detail">
              <view class="player-header">
                <text class="player-name">{{ player.username }}</text>
                <view class="player-tag">工作室打手</view>
              </view>
              <view class="player-stats">
                <text class="stat-item">接单: {{ player.orderCount }}</text>
                <text class="stat-item">完成率: {{ player.successRate }}%</text>
              </view>
            </view>
          </view>
          <view class="player-actions">
            <u-button type="primary" size="mini" @click="orderForPlayer(player)">下单</u-button>
          </view>
        </view>
        <view class="empty-tip" v-if="studioPlayers.length === 0">
          <u-icon name="man" color="#ccc" size="80"></u-icon>
          <text class="empty-text">暂无工作室打手</text>
        </view>
      </view>
    </view>

    <view class="section">
      <view class="section-header">
        <text class="section-title">我的订单</text>
        <text class="section-more" @click="goOrderHistory">查看全部</text>
      </view>
      <view class="order-list">
        <view class="order-item" v-for="order in myOrders" :key="order.id" @click="goOrderDetail(order.id)">
          <view class="order-header">
            <text class="order-title">{{ order.title }}</text>
            <text class="order-status" :class="order.status">{{ getStatusText(order.status) }}</text>
          </view>
          <view class="order-info">
            <view class="info-item">
              <u-icon name="game" color="#999" size="28"></u-icon>
              <text class="info-text">{{ order.gameType }}</text>
            </view>
            <view class="info-item">
              <u-icon name="price" color="#999" size="28"></u-icon>
              <text class="info-text">¥{{ order.price }}</text>
            </view>
          </view>
          <view class="order-footer">
            <text class="order-time">{{ order.createTime }}</text>
            <view v-if="order.playerName" class="player-info-footer">
              <text class="player-label">打手:</text>
              <text class="player-name">{{ order.playerName }}</text>
            </view>
          </view>
        </view>
        <view class="empty-tip" v-if="myOrders.length === 0">
          <u-icon name="inbox" color="#ccc" size="80"></u-icon>
          <text class="empty-text">暂无订单记录</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/modules/user'
import orderApi from '@/api/order'
import type { Order, PlayerProfile } from '@/types'

const userStore = useUserStore()

const studioPlayers = ref<PlayerProfile[]>([])
const myOrders = ref<Order[]>([])

onLoad(() => {
  loadStudioPlayers()
  loadMyOrders()
})

const loadStudioPlayers = async () => {
  try {
    const res = await orderApi.getAvailablePlayers()
    studioPlayers.value = res.data.filter((p: any) => !p.isPlatformPlayer)
  } catch (error) {
    console.error('获取工作室打手失败:', error)
  }
}

const loadMyOrders = async () => {
  try {
    const res = await orderApi.getList({ role: 'boss' })
    myOrders.value = res.data.list.slice(0, 5)
  } catch (error) {
    console.error('获取我的订单失败:', error)
  }
}

const createOrder = () => {
  uni.navigateTo({
    url: '/pages/create-order/create-order?studioOnly=true'
  })
}

const viewStudioPlayers = () => {
  uni.navigateTo({
    url: '/pages/player-list/player-list?type=studio'
  })
}

const orderForPlayer = (player: PlayerProfile) => {
  uni.navigateTo({
    url: `/pages/create-order/create-order?playerId=${player.id}&playerName=${player.username}&studioOnly=true`
  })
}

const goMine = () => {
  uni.switchTab({
    url: '/pages/mine/index/index'
  })
}

const goOrderHistory = () => {
  uni.navigateTo({
    url: '/pages/order-history/order-history'
  })
}

const goOrderDetail = (id: string) => {
  uni.navigateTo({
    url: `/pages/order-detail/order-detail?id=${id}`
  })
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待接单',
    accepted: '已接单',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消',
    disputed: '争议中'
  }
  return statusMap[status] || status
}
</script>

<style lang="scss" scoped>
.studio-boss-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  background: linear-gradient(135deg, #673AB7 0%, #9C27B0 100%);
  padding: 0 32rpx;
  padding-top: calc(var(--status-bar-height) + 20rpx);
  padding-bottom: 40rpx;
}

.user-info {
  display: flex;
  align-items: center;
}

.avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  border: 4rpx solid rgba(255, 255, 255, 0.5);
  margin-right: 24rpx;
}

.info {
  display: flex;
  flex-direction: column;
}

.nickname {
  font-size: 36rpx;
  font-weight: 600;
  color: #fff;
  margin-bottom: 8rpx;
}

.studio-badge {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.2);
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
  gap: 8rpx;
}

.studio-name {
  font-size: 22rpx;
  color: #fff;
}

.quick-actions {
  padding: 0 32rpx;
  margin: -20rpx 0 32rpx;
  display: flex;
  gap: 24rpx;
}

.action-card {
  flex: 1;
  background: #fff;
  border-radius: 20rpx;
  padding: 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.action-icon {
  width: 96rpx;
  height: 96rpx;
  background: linear-gradient(135deg, #673AB7 0%, #9C27B0 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16rpx;

  &.purple {
    background: linear-gradient(135deg, #E91E63 0%, #FF5722 100%);
  }
}

.action-text {
  font-size: 28rpx;
  color: #333;
  font-weight: 500;
}

.notice-card {
  background: rgba(255, 152, 0, 0.1);
  margin: 0 32rpx 32rpx;
  padding: 24rpx;
  border-radius: 16rpx;
  border: 1rpx solid rgba(255, 152, 0, 0.2);
}

.notice-header {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.notice-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #FF9800;
}

.notice-content {
  font-size: 24rpx;
  color: #FF9800;
  line-height: 1.6;
}

.section {
  margin: 0 32rpx;
  margin-bottom: 32rpx;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.section-more {
  font-size: 24rpx;
  color: #673AB7;
}

.player-list {
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.player-item {
  padding: 24rpx;
  border-bottom: 1rpx solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }
}

.player-info {
  display: flex;
  align-items: center;
  margin-bottom: 16rpx;
}

.player-avatar {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  margin-right: 20rpx;
}

.player-detail {
  flex: 1;
}

.player-header {
  display: flex;
  align-items: center;
  margin-bottom: 12rpx;
}

.player-name {
  font-size: 30rpx;
  font-weight: 500;
  color: #333;
  margin-right: 16rpx;
}

.player-tag {
  font-size: 20rpx;
  color: #673AB7;
  background: rgba(103, 58, 183, 0.1);
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
}

.player-stats {
  display: flex;
  gap: 24rpx;
}

.stat-item {
  font-size: 24rpx;
  color: #999;
}

.player-actions {
  display: flex;
  justify-content: flex-end;
}

.order-list {
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.order-item {
  padding: 24rpx;
  border-bottom: 1rpx solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }
}

.order-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.order-title {
  font-size: 30rpx;
  font-weight: 500;
  color: #333;
  flex: 1;
}

.order-status {
  font-size: 24rpx;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;

  &.pending {
    color: #FF9800;
    background: rgba(255, 152, 0, 0.1);
  }
  &.accepted {
    color: #2979FF;
    background: rgba(41, 121, 255, 0.1);
  }
  &.in_progress {
    color: #9C27B0;
    background: rgba(156, 39, 176, 0.1);
  }
  &.completed {
    color: #4CAF50;
    background: rgba(76, 175, 80, 0.1);
  }
  &.cancelled {
    color: #999;
    background: rgba(153, 153, 153, 0.1);
  }
}

.order-info {
  display: flex;
  gap: 32rpx;
  margin-bottom: 16rpx;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.info-text {
  font-size: 24rpx;
  color: #999;
}

.order-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 16rpx;
  border-top: 1rpx solid #f0f0f0;
}

.order-time {
  font-size: 22rpx;
  color: #ccc;
}

.player-info-footer {
  display: flex;
  align-items: center;
}

.player-label {
  font-size: 22rpx;
  color: #999;
  margin-right: 8rpx;
}

.player-name {
  font-size: 22rpx;
  color: #673AB7;
}

.empty-tip {
  padding: 60rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.empty-text {
  font-size: 26rpx;
  color: #999;
  margin-top: 20rpx;
}
</style>
