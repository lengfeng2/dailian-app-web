<template>
  <view class="studio-player-page">
    <view class="header">
      <view class="user-info">
        <image class="avatar" :src="userStore.userInfo?.avatar || '/static/default-avatar.png'" mode="aspectFill" />
        <view class="info">
          <text class="nickname">{{ userStore.userInfo?.nickname || '打手' }}</text>
          <view class="studio-badge">
            <u-icon name="home" color="#fff" size="24"></u-icon>
            <text class="studio-name">{{ userStore.studioName || '工作室打手' }}</text>
          </view>
        </view>
      </view>
    </view>

    <view class="commission-card">
      <view class="commission-header">
        <text class="commission-title">工作室佣金比例</text>
      </view>
      <view class="commission-value">
        <text class="rate">{{ commissionRate }}%</text>
        <text class="unit">佣金比例</text>
      </view>
      <view class="commission-tip">
        <text class="tip-text">工作室设置的佣金比例，每笔订单您将获得订单金额的 {{ commissionRate }}% 佣金</text>
      </view>
    </view>

    <view class="invitation-section" v-if="pendingInvitations.length > 0">
      <view class="section-header">
        <text class="section-title">待处理邀请</text>
        <text class="section-more" @click="goInvitations">查看全部</text>
      </view>
      <view class="invitation-list">
        <view class="invitation-item" v-for="item in pendingInvitations" :key="item.id">
          <view class="invitation-content">
            <view class="invitation-header">
              <text class="from-name">{{ item.fromName }}</text>
              <text class="from-type">来自{{ item.fromType === 'studio' ? '工作室' : '打手' }}邀请</text>
            </view>
            <view class="invitation-info">
              <text class="studio-name-tag">{{ item.studioName }}</text>
              <text class="commission-tag">佣金: {{ item.commissionRate }}%</text>
            </view>
          </view>
          <view class="invitation-actions">
            <view class="action-btn reject" @click="rejectInvitation(item)">拒绝</view>
            <view class="action-btn accept" @click="acceptInvitation(item)">同意</view>
          </view>
        </view>
      </view>
    </view>

    <view class="stats-card">
      <view class="stats-item">
        <text class="stats-value">{{ stats.totalOrders || 0 }}</text>
        <text class="stats-label">总接单</text>
      </view>
      <view class="stats-item">
        <text class="stats-value">{{ stats.totalEarnings || 0 }}</text>
        <text class="stats-label">总收益(元)</text>
      </view>
      <view class="stats-item">
        <text class="stats-value">{{ stats.successRate || 0 }}%</text>
        <text class="stats-label">完成率</text>
      </view>
    </view>

    <view class="action-grid">
      <view class="action-card" @click="goEarnings">
        <view class="action-icon earnings">
          <u-icon name="account" color="#4CAF50" size="48"></u-icon>
        </view>
        <text class="action-title">收入明细</text>
        <text class="action-desc">查看订单收入记录</text>
      </view>

      <view class="action-card" @click="goWallet">
        <view class="action-icon wallet">
          <u-icon name="wallet" color="#2979FF" size="48"></u-icon>
        </view>
        <text class="action-title">押金提现</text>
        <text class="action-desc">管理押金和余额</text>
      </view>

      <view class="action-card" @click="goStudioInfo">
        <view class="action-icon studio">
          <u-icon name="home" color="#9C27B0" size="48"></u-icon>
        </view>
        <text class="action-title">工作室</text>
        <text class="action-desc">查看所属工作室</text>
      </view>
    </view>

    <view class="tabs">
      <view 
        class="tab-item" 
        :class="{ active: activeTab === 'available' }"
        @click="switchTab('available')"
      >
        <text>工作室订单</text>
      </view>
      <view 
        class="tab-item" 
        :class="{ active: activeTab === 'my' }"
        @click="switchTab('my')"
      >
        <text>我的订单</text>
      </view>
    </view>

    <view class="order-list" v-if="activeTab === 'available'">
      <view class="order-item" v-for="order in studioOrders" :key="order.id" @click="goOrderDetail(order.id)">
        <view class="order-header">
          <text class="order-title">{{ order.title }}</text>
          <text class="order-price">¥{{ order.price }}</text>
        </view>
        <view class="order-info">
          <view class="info-item">
            <u-icon name="game" color="#999" size="28"></u-icon>
            <text class="info-text">{{ order.gameType }}</text>
          </view>
          <view class="info-item">
            <u-icon name="account" color="#999" size="28"></u-icon>
            <text class="info-text">{{ order.bossName }}</text>
          </view>
        </view>
        <view class="order-footer">
          <text class="order-time">{{ order.createTime }}</text>
          <u-button type="primary" size="mini" @click.stop="acceptOrder(order)">接单</u-button>
        </view>
      </view>
      <view class="empty-tip" v-if="studioOrders.length === 0">
        <u-icon name="inbox" color="#ccc" size="80"></u-icon>
        <text class="empty-text">暂无工作室订单</text>
      </view>
    </view>

    <view class="order-list" v-if="activeTab === 'my'">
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
        </view>
      </view>
      <view class="empty-tip" v-if="myOrders.length === 0">
        <u-icon name="inbox" color="#ccc" size="80"></u-icon>
        <text class="empty-text">暂无订单记录</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/modules/user'
import studioApi from '@/api/studio'
import orderApi from '@/api/order'
import type { Order, Invitation } from '@/types'

const userStore = useUserStore()

const commissionRate = ref(0)
const activeTab = ref<'available' | 'my'>('available')
const studioOrders = ref<Order[]>([])
const myOrders = ref<Order[]>([])
const pendingInvitations = ref<Invitation[]>([])

const stats = reactive({
  totalOrders: 0,
  totalEarnings: 0,
  successRate: 0
})

onLoad(() => {
  loadCommissionConfig()
  loadPendingInvitations()
  loadStudioOrders()
  loadMyOrders()
})

const loadCommissionConfig = async () => {
  try {
    commissionRate.value = 25
  } catch (error) {
    console.error('获取佣金比例失败:', error)
  }
}

const loadPendingInvitations = async () => {
  try {
    const res = await studioApi.getInvitationList({
      status: 'pending',
      type: 'received'
    })
    pendingInvitations.value = res.data.list
  } catch (error) {
    console.error('获取邀请列表失败:', error)
  }
}

const loadStudioOrders = async () => {
  try {
    const res = await orderApi.getList({ status: 'pending' })
    studioOrders.value = res.data.list
  } catch (error) {
    console.error('获取工作室订单失败:', error)
  }
}

const loadMyOrders = async () => {
  try {
    const res = await orderApi.getList({ role: 'player' })
    myOrders.value = res.data.list
  } catch (error) {
    console.error('获取我的订单失败:', error)
  }
}

const switchTab = (tab: 'available' | 'my') => {
  activeTab.value = tab
  if (tab === 'available') {
    loadStudioOrders()
  } else {
    loadMyOrders()
  }
}

const acceptInvitation = async (invitation: Invitation) => {
  try {
    await studioApi.acceptInvitation(invitation.id)
    uni.showToast({
      title: '已接受邀请',
      icon: 'success'
    })
    loadPendingInvitations()
  } catch (error) {
    console.error('接受邀请失败:', error)
  }
}

const rejectInvitation = async (invitation: Invitation) => {
  try {
    await studioApi.rejectInvitation(invitation.id)
    uni.showToast({
      title: '已拒绝邀请',
      icon: 'none'
    })
    loadPendingInvitations()
  } catch (error) {
    console.error('拒绝邀请失败:', error)
  }
}

const acceptOrder = async (order: Order) => {
  try {
    await orderApi.acceptOrder(order.id)
    uni.showToast({
      title: '接单成功',
      icon: 'success'
    })
    loadStudioOrders()
  } catch (error) {
    console.error('接单失败:', error)
  }
}

const goInvitations = () => {
  uni.navigateTo({
    url: '/pages/studio/invitations/invitations?type=received'
  })
}

const goOrderDetail = (id: string) => {
  uni.navigateTo({
    url: `/pages/order-detail/order-detail?id=${id}`
  })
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

const goStudioInfo = () => {
  uni.navigateTo({
    url: '/pages/player/studio-info/index'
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
.studio-player-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  background: linear-gradient(135deg, #9C27B0 0%, #E91E63 100%);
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

.commission-card {
  background: #fff;
  margin: -20rpx 32rpx 24rpx;
  border-radius: 20rpx;
  padding: 32rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.commission-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.commission-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
}

.commission-value {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24rpx 0;
}

.rate {
  font-size: 64rpx;
  font-weight: 700;
  color: #9C27B0;
  margin-bottom: 8rpx;
}

.unit {
  font-size: 26rpx;
  color: #999;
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

.invitation-section {
  margin: 0 32rpx 24rpx;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.section-more {
  font-size: 24rpx;
  color: #2979FF;
}

.invitation-list {
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.invitation-item {
  padding: 24rpx;
  border-bottom: 1rpx solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }
}

.invitation-content {
  margin-bottom: 20rpx;
}

.invitation-header {
  display: flex;
  align-items: baseline;
  margin-bottom: 12rpx;
}

.from-name {
  font-size: 30rpx;
  font-weight: 500;
  color: #333;
  margin-right: 16rpx;
}

.from-type {
  font-size: 22rpx;
  color: #999;
}

.invitation-info {
  display: flex;
  gap: 16rpx;
}

.studio-name-tag {
  font-size: 24rpx;
  color: #2979FF;
  background: rgba(41, 121, 255, 0.1);
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
}

.commission-tag {
  font-size: 24rpx;
  color: #4CAF50;
  background: rgba(76, 175, 80, 0.1);
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
}

.invitation-actions {
  display: flex;
  justify-content: flex-end;
  gap: 24rpx;
}

.action-btn {
  width: 160rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 32rpx;
  font-size: 26rpx;

  &.reject {
    background: #f5f5f5;
    color: #666;
  }

  &.accept {
    background: linear-gradient(135deg, #2979FF 0%, #64B5F6 100%);
    color: #fff;
  }
}

.stats-card {
  background: #fff;
  margin: 0 32rpx 32rpx;
  border-radius: 20rpx;
  padding: 32rpx;
  display: flex;
  align-items: center;
}

.stats-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stats-value {
  font-size: 40rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 8rpx;
}

.stats-label {
  font-size: 24rpx;
  color: #999;
}

.action-grid {
  padding: 0 32rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 24rpx;
  margin-bottom: 32rpx;
}

.action-card {
  width: calc(50% - 12rpx);
  background: #fff;
  border-radius: 20rpx;
  padding: 32rpx;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.action-icon {
  width: 96rpx;
  height: 96rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20rpx;

  &.earnings {
    background: rgba(76, 175, 80, 0.1);
  }

  &.wallet {
    background: rgba(41, 121, 255, 0.1);
  }

  &.studio {
    background: rgba(156, 39, 176, 0.1);
  }
}

.action-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 8rpx;
}

.action-desc {
  font-size: 22rpx;
  color: #999;
}

.tabs {
  background: #fff;
  margin: 0 32rpx 24rpx;
  border-radius: 16rpx;
  padding: 8rpx;
  display: flex;
}

.tab-item {
  flex: 1;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12rpx;
  font-size: 28rpx;
  color: #666;
  transition: all 0.3s;

  &.active {
    background: #9C27B0;
    color: #fff;
  }
}

.order-list {
  padding: 0 32rpx;
}

.order-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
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

.order-price {
  font-size: 32rpx;
  font-weight: 600;
  color: #FF5722;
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

.empty-tip {
  padding: 80rpx 0;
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
