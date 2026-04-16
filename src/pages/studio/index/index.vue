<template>
  <view class="studio-page">
    <view class="header">
      <view class="user-info" @click="goMine">
        <image class="avatar" :src="userStore.userInfo?.avatar || '/static/default-avatar.png'" mode="aspectFill" />
        <view class="info">
          <text class="nickname">{{ userStore.userInfo?.nickname || '工作室' }}</text>
          <text class="role">工作室管理员</text>
        </view>
      </view>
      <view class="header-actions">
        <view class="action-item" @click="showCommissionConfig">
          <u-icon name="percent" color="#fff" size="44"></u-icon>
          <text class="action-text">佣金</text>
        </view>
      </view>
    </view>

    <view class="stats-card">
      <view class="stats-item" @click="goPlayerList">
        <text class="stats-value">{{ studioInfo.playerCount || 0 }}</text>
        <text class="stats-label">打手数量</text>
      </view>
      <view class="stats-divider"></view>
      <view class="stats-item" @click="goBossList">
        <text class="stats-value">{{ studioInfo.bossCount || 0 }}</text>
        <text class="stats-label">老板数量</text>
      </view>
      <view class="stats-divider"></view>
      <view class="stats-item">
        <text class="stats-value">{{ studioInfo.commissionRate || 0 }}%</text>
        <text class="stats-label">佣金比例</text>
      </view>
    </view>

    <view class="action-grid">
      <view class="action-card" @click="invitePlayer">
        <view class="action-icon invite-player">
          <u-icon name="man-add" color="#2979FF" size="48"></u-icon>
        </view>
        <text class="action-title">邀请打手</text>
        <text class="action-desc">发送邀请，填写佣金比例</text>
      </view>

      <view class="action-card" @click="inviteBoss">
        <view class="action-icon invite-boss">
          <u-icon name="woman-add" color="#FF6B9D" size="48"></u-icon>
        </view>
        <text class="action-title">邀请老板</text>
        <text class="action-desc">通过邀请码或二维码邀请</text>
      </view>

      <view class="action-card" @click="showInviteCode">
        <view class="action-icon qrcode">
          <u-icon name="scan" color="#4CAF50" size="48"></u-icon>
        </view>
        <text class="action-title">邀请码</text>
        <text class="action-desc">生成邀请二维码</text>
      </view>

      <view class="action-card" @click="inviteStudio">
        <view class="action-icon invite-studio">
          <u-icon name="plus-circle" color="#9C27B0" size="48"></u-icon>
        </view>
        <text class="action-title">邀请工作室</text>
        <text class="action-desc">邀请其他工作室入驻</text>
      </view>
    </view>

    <view class="section">
      <view class="section-header">
        <text class="section-title">待处理邀请</text>
        <text class="section-more" @click="goInvitations">查看全部</text>
      </view>
      <view class="invitation-list" v-if="pendingInvitations.length > 0">
        <view class="invitation-item" v-for="item in pendingInvitations" :key="item.id">
          <view class="invitation-content">
            <text class="invitation-name">{{ item.toName }}</text>
            <text class="invitation-desc">佣金比例: {{ item.commissionRate }}%</text>
          </view>
          <view class="invitation-status">
            <text class="status-pending">待确认</text>
          </view>
        </view>
      </view>
      <view class="empty-tip" v-else>
        <u-icon name="inbox" color="#ccc" size="80"></u-icon>
        <text class="empty-text">暂无待处理邀请</text>
      </view>
    </view>

    <u-popup v-model="showCommissionModal" mode="bottom" :round="24" height="60%">
      <view class="modal-content">
        <view class="modal-header">
          <text class="modal-title">佣金设置</text>
          <view class="modal-close" @click="showCommissionModal = false">
            <u-icon name="close" color="#999" size="40"></u-icon>
          </view>
        </view>
        <view class="commission-form">
          <view class="form-item">
            <text class="form-label">打手佣金比例</text>
            <u-input
              v-model.number="commissionForm.playerCommissionRate"
              type="number"
              suffix="%"
              placeholder="请输入比例"
            />
          </view>
          <view class="form-item">
            <text class="form-label">工作室佣金比例</text>
            <u-input
              v-model.number="commissionForm.studioCommissionRate"
              type="number"
              suffix="%"
              placeholder="请输入比例"
            />
          </view>
        </view>
        <u-button type="primary" @click="saveCommissionConfig" class="modal-btn">保存设置</u-button>
      </view>
    </u-popup>

    <u-popup v-model="showQrCodeModal" mode="bottom" :round="24" height="50%">
      <view class="modal-content">
        <view class="modal-header">
          <text class="modal-title">邀请二维码</text>
          <view class="modal-close" @click="showQrCodeModal = false">
            <u-icon name="close" color="#999" size="40"></u-icon>
          </view>
        </view>
        <view class="qrcode-container">
          <view class="qrcode-box">
            <image :src="qrcodeUrl" class="qrcode-image" mode="aspectFit" v-if="qrcodeUrl" />
            <view class="qrcode-placeholder" v-else>
              <u-icon name="scan" color="#ddd" size="120"></u-icon>
            </view>
          </view>
          <text class="invite-code-text">邀请码: {{ inviteCode }}</text>
          <text class="qrcode-tip">扫描二维码注册成为工作室成员</text>
        </view>
        <u-button type="primary" @click="generateInviteCode" class="modal-btn" v-if="!qrcodeUrl">
          生成邀请码
        </u-button>
        <u-button type="primary" @click="saveQrCode" class="modal-btn" v-else>
          保存二维码
        </u-button>
      </view>
    </u-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/modules/user'
import studioApi from '@/api/studio'
import type { StudioInfo, Invitation } from '@/types'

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

const pendingInvitations = ref<Invitation[]>([])
const showCommissionModal = ref(false)
const showQrCodeModal = ref(false)
const qrcodeUrl = ref('')
const inviteCode = ref('')

const commissionForm = reactive({
  playerCommissionRate: 0,
  studioCommissionRate: 0
})

onLoad(() => {
  loadStudioInfo()
  loadPendingInvitations()
})

const loadStudioInfo = async () => {
  try {
    const res = await studioApi.getMyStudio()
    studioInfo.value = res.data
    commissionForm.playerCommissionRate = res.data.commissionRate
  } catch (error) {
    console.error('获取工作室信息失败:', error)
  }
}

const loadPendingInvitations = async () => {
  try {
    const res = await studioApi.getInvitationList({
      status: 'pending',
      type: 'sent'
    })
    pendingInvitations.value = res.data.list.slice(0, 3)
  } catch (error) {
    console.error('获取邀请列表失败:', error)
  }
}

const showCommissionConfig = () => {
  showCommissionModal.value = true
}

const saveCommissionConfig = async () => {
  try {
    await studioApi.setCommissionConfig(
      commissionForm.playerCommissionRate,
      commissionForm.studioCommissionRate
    )
    uni.showToast({
      title: '保存成功',
      icon: 'success'
    })
    showCommissionModal.value = false
    loadStudioInfo()
  } catch (error) {
    console.error('保存佣金设置失败:', error)
  }
}

const showInviteCode = () => {
  showQrCodeModal.value = true
  if (studioInfo.value.inviteCode) {
    inviteCode.value = studioInfo.value.inviteCode
  }
}

const generateInviteCode = async () => {
  try {
    const res = await studioApi.generateInviteCode()
    inviteCode.value = res.data.code
    qrcodeUrl.value = res.data.qrCodeUrl
  } catch (error) {
    console.error('生成邀请码失败:', error)
  }
}

const saveQrCode = () => {
  if (!qrcodeUrl.value) return
  uni.downloadFile({
    url: qrcodeUrl.value,
    success: (res) => {
      if (res.statusCode === 200) {
        uni.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => {
            uni.showToast({
              title: '保存成功',
              icon: 'success'
            })
          }
        })
      }
    }
  })
}

const goMine = () => {
  uni.switchTab({
    url: '/pages/mine/index/index'
  })
}

const goPlayerList = () => {
  uni.navigateTo({
    url: '/pages/studio/player-list/player-list'
  })
}

const goBossList = () => {
  uni.navigateTo({
    url: '/pages/studio/boss-list/boss-list'
  })
}

const goInvitations = () => {
  uni.navigateTo({
    url: '/pages/studio/invitations/invitations'
  })
}

const invitePlayer = () => {
  uni.navigateTo({
    url: '/pages/studio/invite-player/invite-player'
  })
}

const inviteBoss = () => {
  uni.navigateTo({
    url: '/pages/studio/invite-boss/invite-boss'
  })
}

const inviteStudio = () => {
  uni.navigateTo({
    url: '/pages/studio/invite-studio/invite-studio'
  })
}
</script>

<style lang="scss" scoped>
.studio-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  background: linear-gradient(135deg, #2979FF 0%, #64B5F6 100%);
  padding: 0 32rpx;
  padding-top: calc(var(--status-bar-height) + 20rpx);
  padding-bottom: 40rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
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

.role {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.8);
}

.header-actions {
  display: flex;
  gap: 32rpx;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.action-text {
  font-size: 22rpx;
  color: #fff;
  margin-top: 8rpx;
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
  font-size: 48rpx;
  font-weight: 700;
  color: #2979FF;
  margin-bottom: 8rpx;
}

.stats-label {
  font-size: 24rpx;
  color: #999;
}

.stats-divider {
  width: 2rpx;
  height: 80rpx;
  background: #f0f0f0;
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

  &.invite-player {
    background: rgba(41, 121, 255, 0.1);
  }

  &.invite-boss {
    background: rgba(255, 107, 157, 0.1);
  }

  &.qrcode {
    background: rgba(76, 175, 80, 0.1);
  }

  &.invite-studio {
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
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }
}

.invitation-content {
  display: flex;
  flex-direction: column;
}

.invitation-name {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 8rpx;
}

.invitation-desc {
  font-size: 24rpx;
  color: #999;
}

.status-pending {
  font-size: 24rpx;
  color: #FF9800;
  background: rgba(255, 152, 0, 0.1);
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
}

.empty-tip {
  background: #fff;
  border-radius: 16rpx;
  padding: 60rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.empty-text {
  font-size: 26rpx;
  color: #999;
  margin-top: 20rpx;
}

.modal-content {
  padding: 32rpx;
  min-height: 100%;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 40rpx;
}

.modal-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.modal-close {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.commission-form {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.form-label {
  font-size: 28rpx;
  color: #333;
}

.modal-btn {
  margin-top: 48rpx;
  height: 96rpx;
  border-radius: 48rpx;
}

.qrcode-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40rpx 0;
}

.qrcode-box {
  width: 300rpx;
  height: 300rpx;
  border-radius: 16rpx;
  background: #fff;
  border: 2rpx solid #eee;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24rpx;
}

.qrcode-image {
  width: 260rpx;
  height: 260rpx;
}

.invite-code-text {
  font-size: 28rpx;
  color: #333;
  font-weight: 500;
  margin-bottom: 12rpx;
}

.qrcode-tip {
  font-size: 24rpx;
  color: #999;
}
</style>
