<template>
  <view class="earnings-page">
    <view class="header">
      <view class="header-left" @click="goBack">
        <u-icon name="arrow-left" color="#fff" size="40"></u-icon>
      </view>
      <text class="header-title">收入明细</text>
      <view class="header-right" @click="goWallet">
        <u-icon name="wallet" color="#fff" size="40"></u-icon>
      </view>
    </view>

    <view class="stats-section">
      <view class="stats-card">
        <view class="stats-row">
          <view class="stats-item">
            <text class="stats-label">累计收入</text>
            <text class="stats-value">¥{{ statistics.totalEarnings || 0 }}</text>
          </view>
          <view class="stats-divider"></view>
          <view class="stats-item">
            <text class="stats-label">累计提现</text>
            <text class="stats-value">¥{{ statistics.totalWithdrawn || 0 }}</text>
          </view>
        </view>
        <view class="stats-row">
          <view class="stats-item">
            <text class="stats-label">完成订单</text>
            <text class="stats-value">{{ statistics.orderCount || 0 }}</text>
          </view>
          <view class="stats-divider"></view>
          <view class="stats-item">
            <text class="stats-label">平均收入</text>
            <text class="stats-value">¥{{ statistics.avgEarningsPerOrder || 0 }}</text>
          </view>
        </view>
      </view>
    </view>

    <view class="filter-section">
      <view class="filter-tabs">
        <view 
          class="filter-tab" 
          :class="{ active: activeFilter === 'all' }"
          @click="switchFilter('all')"
        >
          <text>全部</text>
        </view>
        <view 
          class="filter-tab" 
          :class="{ active: activeFilter === 'order_earnings' }"
          @click="switchFilter('order_earnings')"
        >
          <text>订单收入</text>
        </view>
        <view 
          class="filter-tab" 
          :class="{ active: activeFilter === 'withdraw' }"
          @click="switchFilter('withdraw')"
        >
          <text>提现</text>
        </view>
      </view>
    </view>

    <view class="list-section">
      <view class="list-header">
        <text class="list-title">收入记录</text>
        <text class="list-count">共 {{ total }} 条</text>
      </view>

      <scroll-view 
        scroll-y 
        class="record-scroll"
        @scrolltolower="loadMore"
        refresher-enabled
        :refresher-triggered="refreshing"
        @refresherrefresh="onRefresh"
      >
        <view class="record-list">
          <view class="record-item" v-for="record in earningsList" :key="record.id" @click="goDetail(record)">
            <view class="record-icon" :class="record.type">
              <u-icon :name="getTypeIcon(record.type)" :color="getTypeColor(record.type)" size="36"></u-icon>
            </view>
            <view class="record-content">
              <view class="record-header">
                <text class="record-title">{{ record.description }}</text>
                <text class="record-amount" :class="record.type">
                  {{ getAmountPrefix(record.type) }}{{ record.commissionAmount || record.amount }}
                </text>
              </view>
              <view class="record-info">
                <text class="record-time">{{ record.createTime }}</text>
                <text class="record-status" :class="record.status">{{ getStatusText(record.status) }}</text>
              </view>
              <view class="record-extra" v-if="record.orderNo || record.gameType">
                <text class="order-no" v-if="record.orderNo">订单: {{ record.orderNo }}</text>
                <text class="game-type" v-if="record.gameType">{{ record.gameType }}</text>
              </view>
            </view>
          </view>

          <view class="load-more-tip" v-if="!loading && earningsList.length > 0">
            <text v-if="hasMore">上拉加载更多</text>
            <text v-else>没有更多了</text>
          </view>

          <view class="empty-state" v-if="!loading && earningsList.length === 0">
            <u-icon name="inbox" color="#ccc" size="80"></u-icon>
            <text class="empty-text">暂无收入记录</text>
          </view>

          <view class="loading-state" v-if="loading">
            <u-loading-icon size="40"></u-loading-icon>
            <text class="loading-text">加载中...</text>
          </view>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import walletApi from '@/api/wallet'
import type { EarningRecord } from '@/types'

interface Statistics {
  totalEarnings: number
  totalWithdrawn: number
  orderCount: number
  avgEarningsPerOrder: number
}

const activeFilter = ref<'all' | 'order_earnings' | 'withdraw'>('all')
const earningsList = ref<EarningRecord[]>([])
const loading = ref(false)
const refreshing = ref(false)
const hasMore = ref(true)
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)

const statistics = reactive<Statistics>({
  totalEarnings: 0,
  totalWithdrawn: 0,
  orderCount: 0,
  avgEarningsPerOrder: 0
})

onLoad(() => {
  loadStatistics()
  loadEarningsList(true)
})

onShow(() => {
  loadStatistics()
  loadEarningsList(true)
})

const loadStatistics = async () => {
  try {
    const res = await walletApi.getStatistics()
    Object.assign(statistics, res.data)
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const loadEarningsList = async (refresh: boolean = false) => {
  if (loading.value) return
  
  loading.value = true
  if (refresh) {
    page.value = 1
    hasMore.value = true
    earningsList.value = []
  }

  try {
    const params: any = {
      page: page.value,
      pageSize: pageSize.value
    }
    if (activeFilter.value !== 'all') {
      params.type = activeFilter.value
    }

    const res = await walletApi.getEarningsList(params)
    const newList = res.data.list || []
    
    if (refresh) {
      earningsList.value = newList
    } else {
      earningsList.value = [...earningsList.value, ...newList]
    }
    
    total.value = res.data.total
    hasMore.value = newList.length === pageSize.value
    
    if (hasMore.value) {
      page.value++
    }
  } catch (error) {
    console.error('获取收入列表失败:', error)
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

const switchFilter = (filter: 'all' | 'order_earnings' | 'withdraw') => {
  if (activeFilter.value === filter) return
  activeFilter.value = filter
  loadEarningsList(true)
}

const loadMore = () => {
  if (hasMore.value && !loading.value) {
    loadEarningsList(false)
  }
}

const onRefresh = () => {
  refreshing.value = true
  loadStatistics()
  loadEarningsList(true)
}

const getTypeIcon = (type: string) => {
  const iconMap: Record<string, string> = {
    order_earnings: 'order',
    withdraw: 'minus-circle',
    deposit: 'plus-circle',
    refund: 'reload',
    bonus: 'gift'
  }
  return iconMap[type] || 'info'
}

const getTypeColor = (type: string) => {
  const colorMap: Record<string, string> = {
    order_earnings: '#4CAF50',
    withdraw: '#FF5722',
    deposit: '#2979FF',
    refund: '#FF9800',
    bonus: '#9C27B0'
  }
  return colorMap[type] || '#999'
}

const getAmountPrefix = (type: string) => {
  return type === 'withdraw' ? '-' : '+'
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '处理中',
    completed: '已完成',
    failed: '失败'
  }
  return statusMap[status] || status
}

const goBack = () => {
  uni.navigateBack()
}

const goWallet = () => {
  uni.navigateTo({
    url: '/pages/player/wallet/index'
  })
}

const goDetail = (record: EarningRecord) => {
  if (record.orderId) {
    uni.navigateTo({
      url: `/pages/order-detail/order-detail?id=${record.orderId}`
    })
  }
}
</script>

<style lang="scss" scoped>
.earnings-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  background: linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%);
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

.stats-section {
  padding: 0 32rpx;
  margin-top: -20rpx;
}

.stats-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 32rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.stats-row {
  display: flex;
  align-items: center;

  &:first-child {
    margin-bottom: 32rpx;
    padding-bottom: 32rpx;
    border-bottom: 1rpx solid #f0f0f0;
  }
}

.stats-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stats-label {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 8rpx;
}

.stats-value {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
}

.stats-divider {
  width: 2rpx;
  height: 60rpx;
  background: #f0f0f0;
}

.filter-section {
  padding: 24rpx 32rpx;
  background: #fff;
  margin-top: 24rpx;
}

.filter-tabs {
  display: flex;
  gap: 16rpx;
}

.filter-tab {
  flex: 1;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 32rpx;
  background: #f5f5f5;
  font-size: 26rpx;
  color: #666;
  transition: all 0.3s;

  &.active {
    background: linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%);
    color: #fff;
  }
}

.list-section {
  background: #fff;
  margin-top: 24rpx;
  min-height: 60vh;
}

.list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.list-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
}

.list-count {
  font-size: 24rpx;
  color: #999;
}

.record-scroll {
  height: calc(100vh - 400rpx);
}

.record-list {
  padding: 0 32rpx;
}

.record-item {
  display: flex;
  align-items: flex-start;
  padding: 24rpx 0;
  border-bottom: 1rpx solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }
}

.record-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 24rpx;
  flex-shrink: 0;

  &.order_earnings {
    background: rgba(76, 175, 80, 0.1);
  }

  &.withdraw {
    background: rgba(255, 87, 34, 0.1);
  }

  &.deposit {
    background: rgba(41, 121, 255, 0.1);
  }

  &.refund {
    background: rgba(255, 152, 0, 0.1);
  }

  &.bonus {
    background: rgba(156, 39, 176, 0.1);
  }
}

.record-content {
  flex: 1;
  min-width: 0;
}

.record-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 8rpx;
}

.record-title {
  font-size: 28rpx;
  color: #333;
  flex: 1;
  margin-right: 16rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.record-amount {
  font-size: 32rpx;
  font-weight: 600;
  flex-shrink: 0;

  &.order_earnings,
  &.deposit,
  &.refund,
  &.bonus {
    color: #4CAF50;
  }

  &.withdraw {
    color: #FF5722;
  }
}

.record-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8rpx;
}

.record-time {
  font-size: 22rpx;
  color: #ccc;
}

.record-status {
  font-size: 22rpx;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;

  &.pending {
    color: #FF9800;
    background: rgba(255, 152, 0, 0.1);
  }

  &.completed {
    color: #4CAF50;
    background: rgba(76, 175, 80, 0.1);
  }

  &.failed {
    color: #FF5722;
    background: rgba(255, 87, 34, 0.1);
  }
}

.record-extra {
  display: flex;
  gap: 16rpx;
}

.order-no,
.game-type {
  font-size: 22rpx;
  color: #999;
}

.load-more-tip {
  padding: 32rpx;
  text-align: center;
  font-size: 24rpx;
  color: #999;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80rpx 0;
}

.empty-text {
  font-size: 26rpx;
  color: #999;
  margin-top: 20rpx;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40rpx 0;
  gap: 16rpx;
}

.loading-text {
  font-size: 24rpx;
  color: #999;
}
</style>
