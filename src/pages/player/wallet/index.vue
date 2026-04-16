<template>
  <view class="wallet-page">
    <view class="header">
      <view class="header-left" @click="goBack">
        <u-icon name="arrow-left" color="#fff" size="40"></u-icon>
      </view>
      <text class="header-title">我的钱包</text>
      <view class="header-right" @click="goEarnings">
        <u-icon name="list" color="#fff" size="40"></u-icon>
      </view>
    </view>

    <view class="balance-section">
      <view class="balance-card">
        <view class="balance-header">
          <text class="balance-label">可用余额</text>
          <view class="balance-actions">
            <text class="action-text" @click="showDepositModal = true">充值</text>
            <view class="action-divider"></view>
            <text class="action-text" @click="showWithdrawModal = true">提现</text>
          </view>
        </view>
        <text class="balance-value">¥{{ walletInfo.balance || 0 }}</text>
        <view class="balance-stats">
          <view class="stat-item">
            <text class="stat-label">累计收入</text>
            <text class="stat-value">¥{{ walletInfo.totalEarnings || 0 }}</text>
          </view>
          <view class="stat-item">
            <text class="stat-label">累计提现</text>
            <text class="stat-value">¥{{ walletInfo.totalWithdrawn || 0 }}</text>
          </view>
        </view>
      </view>
    </view>

    <view class="deposit-section">
      <view class="section-header">
        <text class="section-title">押金管理</text>
      </view>
      <view class="deposit-card">
        <view class="deposit-row">
          <view class="deposit-item">
            <text class="deposit-label">可用押金</text>
            <text class="deposit-value">¥{{ depositInfo.availableDeposit || 0 }}</text>
          </view>
          <view class="deposit-divider"></view>
          <view class="deposit-item">
            <text class="deposit-label">冻结押金</text>
            <text class="deposit-value">¥{{ depositInfo.frozenDeposit || 0 }}</text>
          </view>
        </view>
        <view class="deposit-footer">
          <view class="deposit-total">
            <text class="total-label">总押金</text>
            <text class="total-value">¥{{ depositInfo.deposit || 0 }}</text>
          </view>
          <view class="deposit-actions">
            <view class="action-btn deposit" @click="showDepositModal = true">
              <u-icon name="plus" color="#fff" size="32"></u-icon>
              <text>缴纳押金</text>
            </view>
            <view class="action-btn withdraw" @click="showDepositWithdrawModal = true">
              <u-icon name="minus" color="#fff" size="32"></u-icon>
              <text>押金提现</text>
            </view>
          </view>
        </view>
        <view class="deposit-tip" v-if="depositInfo.minWithdrawAmount">
          <text class="tip-text">最低提现金额 ¥{{ depositInfo.minWithdrawAmount }}，最高 ¥{{ depositInfo.maxWithdrawAmount }}</text>
        </view>
      </view>
    </view>

    <view class="record-section">
      <view class="section-header">
        <text class="section-title">提现记录</text>
        <text class="section-more" @click="goWithdrawList">查看全部</text>
      </view>
      <view class="record-list">
        <view class="record-item" v-for="record in recentWithdraws" :key="record.id">
          <view class="record-icon withdraw">
            <u-icon name="minus-circle" color="#FF5722" size="36"></u-icon>
          </view>
          <view class="record-content">
            <view class="record-header">
              <text class="record-title">{{ record.type === 'balance' ? '余额提现' : '押金提现' }}</text>
              <text class="record-amount">-¥{{ record.actualAmount }}</text>
            </view>
            <view class="record-info">
              <text class="record-time">{{ record.createTime }}</text>
              <text class="record-status" :class="record.status">{{ getWithdrawStatusText(record.status) }}</text>
            </view>
            <view class="record-bank" v-if="record.bankName">
              <text class="bank-text">{{ record.bankName }} ({{ maskBankAccount(record.bankAccount) }})</text>
            </view>
          </view>
        </view>
        <view class="empty-state" v-if="recentWithdraws.length === 0 && !loading">
          <u-icon name="inbox" color="#ccc" size="60"></u-icon>
          <text class="empty-text">暂无提现记录</text>
        </view>
        <view class="loading-state" v-if="loading">
          <u-loading-icon size="32"></u-loading-icon>
        </view>
      </view>
    </view>

    <u-popup v-model="showWithdrawModal" mode="bottom" :round="24" height="70%">
      <view class="modal-content">
        <view class="modal-header">
          <text class="modal-title">余额提现</text>
          <view class="modal-close" @click="showWithdrawModal = false">
            <u-icon name="close" color="#999" size="40"></u-icon>
          </view>
        </view>

        <view class="withdraw-info">
          <text class="info-label">可用余额</text>
          <text class="info-value">¥{{ walletInfo.balance || 0 }}</text>
        </view>

        <view class="withdraw-form">
          <view class="form-item">
            <text class="form-label">提现金额</text>
            <view class="input-wrapper">
              <text class="input-prefix">¥</text>
              <u-input
                v-model.number="withdrawForm.amount"
                type="number"
                placeholder="请输入提现金额"
                :disabled="submitting"
              />
            </view>
            <view class="quick-amounts">
              <view 
                class="quick-item" 
                v-for="amount in quickAmounts" 
                :key="amount"
                @click="selectQuickAmount(amount)"
              >
                <text>¥{{ amount }}</text>
              </view>
              <view class="quick-item all" @click="selectAll">
                <text>全部</text>
              </view>
            </view>
          </view>

          <view class="form-item">
            <text class="form-label">提现到银行卡</text>
            <view class="bank-select" @click="showBankSelector = true">
              <text v-if="withdrawForm.bankName" class="bank-selected">
                {{ withdrawForm.bankName }} ({{ maskBankAccount(withdrawForm.bankAccount) }})
              </text>
              <text v-else class="bank-placeholder">请选择银行卡</text>
              <u-icon name="arrow-right" color="#999" size="32"></u-icon>
            </view>
          </view>

          <view class="form-item">
            <text class="form-label">开户人姓名</text>
            <u-input
              v-model="withdrawForm.bankAccountName"
              placeholder="请输入开户人姓名"
              :disabled="submitting"
            />
          </view>
        </view>

        <view class="withdraw-tips">
          <view class="tip-item">
            <u-icon name="info-circle" color="#FF9800" size="28"></u-icon>
            <text class="tip-text">预计1-3个工作日到账</text>
          </view>
          <view class="tip-item">
            <u-icon name="info-circle" color="#FF9800" size="28"></u-icon>
            <text class="tip-text">提现手续费以银行为准</text>
          </view>
        </view>

        <u-button 
          type="primary" 
          @click="submitWithdraw" 
          :loading="submitting"
          :disabled="!canSubmitWithdraw"
          class="submit-btn"
        >
          确认提现
        </u-button>
      </view>
    </u-popup>

    <u-popup v-model="showDepositWithdrawModal" mode="bottom" :round="24" height="70%">
      <view class="modal-content">
        <view class="modal-header">
          <text class="modal-title">押金提现</text>
          <view class="modal-close" @click="showDepositWithdrawModal = false">
            <u-icon name="close" color="#999" size="40"></u-icon>
          </view>
        </view>

        <view class="withdraw-info">
          <text class="info-label">可用押金</text>
          <text class="info-value">¥{{ depositInfo.availableDeposit || 0 }}</text>
        </view>

        <view class="withdraw-form">
          <view class="form-item">
            <text class="form-label">提现金额</text>
            <view class="input-wrapper">
              <text class="input-prefix">¥</text>
              <u-input
                v-model.number="depositWithdrawForm.amount"
                type="number"
                placeholder="请输入提现金额"
                :disabled="submitting"
              />
            </view>
          </view>

          <view class="form-item">
            <text class="form-label">提现到银行卡</text>
            <view class="bank-select" @click="showBankSelector = true">
              <text v-if="depositWithdrawForm.bankName" class="bank-selected">
                {{ depositWithdrawForm.bankName }} ({{ maskBankAccount(depositWithdrawForm.bankAccount) }})
              </text>
              <text v-else class="bank-placeholder">请选择银行卡</text>
              <u-icon name="arrow-right" color="#999" size="32"></u-icon>
            </view>
          </view>

          <view class="form-item">
            <text class="form-label">开户人姓名</text>
            <u-input
              v-model="depositWithdrawForm.bankAccountName"
              placeholder="请输入开户人姓名"
              :disabled="submitting"
            />
          </view>
        </view>

        <u-button 
          type="primary" 
          @click="submitDepositWithdraw" 
          :loading="submitting"
          :disabled="!canSubmitDepositWithdraw"
          class="submit-btn"
        >
          确认提现
        </u-button>
      </view>
    </u-popup>

    <u-popup v-model="showDepositModal" mode="bottom" :round="24" height="60%">
      <view class="modal-content">
        <view class="modal-header">
          <text class="modal-title">缴纳押金</text>
          <view class="modal-close" @click="showDepositModal = false">
            <u-icon name="close" color="#999" size="40"></u-icon>
          </view>
        </view>

        <view class="deposit-amounts">
          <view class="amount-title">选择金额</view>
          <view class="amount-grid">
            <view 
              class="amount-item" 
              :class="{ active: selectedDepositAmount === 100 }"
              @click="selectedDepositAmount = 100"
            >
              <text class="amount-value">¥100</text>
            </view>
            <view 
              class="amount-item" 
              :class="{ active: selectedDepositAmount === 200 }"
              @click="selectedDepositAmount = 200"
            >
              <text class="amount-value">¥200</text>
            </view>
            <view 
              class="amount-item" 
              :class="{ active: selectedDepositAmount === 500 }"
              @click="selectedDepositAmount = 500"
            >
              <text class="amount-value">¥500</text>
            </view>
            <view 
              class="amount-item" 
              :class="{ active: selectedDepositAmount === 1000 }"
              @click="selectedDepositAmount = 1000"
            >
              <text class="amount-value">¥1000</text>
            </view>
          </view>
        </view>

        <view class="deposit-tips">
          <view class="tip-item">
            <u-icon name="info-circle" color="#FF9800" size="28"></u-icon>
            <text class="tip-text">押金可用于接单保障，完成订单后可提现</text>
          </view>
        </view>

        <u-button 
          type="primary" 
          @click="submitDeposit" 
          :loading="submitting"
          :disabled="!selectedDepositAmount"
          class="submit-btn"
        >
          立即支付 ¥{{ selectedDepositAmount }}
        </u-button>
      </view>
    </u-popup>

    <u-action-sheet :show="showBankSelector" :actions="bankList" @select="selectBank" @close="showBankSelector = false">
      <template #default>
        <view class="bank-sheet">
          <view class="sheet-header">
            <text class="sheet-title">选择银行卡</text>
          </view>
          <view class="bank-list">
            <view class="bank-item" v-for="(bank, index) in bankList" :key="bank.id" @click="selectBank(bank, index)">
              <view class="bank-icon">
                <u-icon name="bank" :color="getBankColor(bank.bankName)" size="40"></u-icon>
              </view>
              <view class="bank-info">
                <text class="bank-name">{{ bank.bankName }}</text>
                <text class="bank-account">{{ maskBankAccount(bank.bankAccount) }}</text>
              </view>
              <u-icon 
                v-if="bank.selected" 
                name="checkbox-mark" 
                color="#2979FF" 
                size="36"
              ></u-icon>
            </view>
          </view>
          <view class="add-bank" @click="showBankSelector = false">
            <u-icon name="plus-circle" color="#2979FF" size="40"></u-icon>
            <text class="add-text">添加银行卡</text>
          </view>
        </view>
      </template>
    </u-action-sheet>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import walletApi from '@/api/wallet'
import type { WalletInfo, WithdrawRecord } from '@/types'

interface DepositInfo {
  deposit: number
  frozenDeposit: number
  availableDeposit: number
  minWithdrawAmount: number
  maxWithdrawAmount: number
}

interface WithdrawForm {
  amount: number | null
  bankName: string
  bankAccount: string
  bankAccountName: string
}

interface Bank {
  id: string
  bankName: string
  bankAccount: string
  selected?: boolean
}

const walletInfo = ref<WalletInfo>({
  id: '',
  userId: '',
  balance: 0,
  deposit: 0,
  frozenDeposit: 0,
  totalEarnings: 0,
  totalWithdrawn: 0,
  createTime: '',
  updateTime: ''
})

const depositInfo = ref<DepositInfo>({
  deposit: 0,
  frozenDeposit: 0,
  availableDeposit: 0,
  minWithdrawAmount: 0,
  maxWithdrawAmount: 0
})

const recentWithdraws = ref<WithdrawRecord[]>([])
const loading = ref(false)
const submitting = ref(false)

const showWithdrawModal = ref(false)
const showDepositWithdrawModal = ref(false)
const showDepositModal = ref(false)
const showBankSelector = ref(false)

const selectedDepositAmount = ref<number | null>(null)

const withdrawForm = reactive<WithdrawForm>({
  amount: null,
  bankName: '',
  bankAccount: '',
  bankAccountName: ''
})

const depositWithdrawForm = reactive<WithdrawForm>({
  amount: null,
  bankName: '',
  bankAccount: '',
  bankAccountName: ''
})

const quickAmounts = [100, 500, 1000]

const bankList = ref<Bank[]>([
  { id: '1', bankName: '工商银行', bankAccount: '6222021234567890' },
  { id: '2', bankName: '建设银行', bankAccount: '6217001234567890' },
  { id: '3', bankName: '招商银行', bankAccount: '6226091234567890' }
])

const canSubmitWithdraw = computed(() => {
  return withdrawForm.amount 
    && withdrawForm.amount > 0 
    && withdrawForm.amount <= (walletInfo.value.balance || 0)
    && withdrawForm.bankName 
    && withdrawForm.bankAccount 
    && withdrawForm.bankAccountName
})

const canSubmitDepositWithdraw = computed(() => {
  return depositWithdrawForm.amount 
    && depositWithdrawForm.amount > 0 
    && depositWithdrawForm.amount <= (depositInfo.value.availableDeposit || 0)
    && depositWithdrawForm.bankName 
    && depositWithdrawForm.bankAccount 
    && depositWithdrawForm.bankAccountName
})

onLoad(() => {
  loadWalletInfo()
  loadDepositInfo()
  loadRecentWithdraws()
})

onShow(() => {
  loadWalletInfo()
  loadDepositInfo()
  loadRecentWithdraws()
})

const loadWalletInfo = async () => {
  try {
    const res = await walletApi.getWalletInfo()
    walletInfo.value = res.data
  } catch (error) {
    console.error('获取钱包信息失败:', error)
  }
}

const loadDepositInfo = async () => {
  try {
    const res = await walletApi.getDepositInfo()
    depositInfo.value = res.data
  } catch (error) {
    console.error('获取押金信息失败:', error)
  }
}

const loadRecentWithdraws = async () => {
  loading.value = true
  try {
    const res = await walletApi.getWithdrawList({ page: 1, pageSize: 5 })
    recentWithdraws.value = res.data.list || []
  } catch (error) {
    console.error('获取提现记录失败:', error)
  } finally {
    loading.value = false
  }
}

const getWithdrawStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    success: '已到账',
    failed: '失败'
  }
  return statusMap[status] || status
}

const maskBankAccount = (account?: string) => {
  if (!account) return ''
  if (account.length <= 8) return account
  return account.substring(0, 4) + ' **** ' + account.substring(account.length - 4)
}

const getBankColor = (bankName: string) => {
  const colorMap: Record<string, string> = {
    '工商银行': '#E60012',
    '建设银行': '#004B87',
    '招商银行': '#E60012',
    '农业银行': '#009944',
    '中国银行': '#E60012',
    '交通银行': '#004B87'
  }
  return colorMap[bankName] || '#2979FF'
}

const selectQuickAmount = (amount: number) => {
  withdrawForm.amount = Math.min(amount, walletInfo.value.balance || 0)
}

const selectAll = () => {
  withdrawForm.amount = walletInfo.value.balance || 0
}

const selectBank = (bank: Bank, index: number) => {
  bankList.value.forEach((b, i) => {
    b.selected = i === index
  })
  
  const currentForm = showWithdrawModal.value ? withdrawForm : depositWithdrawForm
  currentForm.bankName = bank.bankName
  currentForm.bankAccount = bank.bankAccount
  
  showBankSelector.value = false
}

const submitWithdraw = async () => {
  if (!canSubmitWithdraw.value) return
  
  submitting.value = true
  try {
    await walletApi.applyWithdraw({
      amount: withdrawForm.amount!,
      type: 'balance',
      bankName: withdrawForm.bankName,
      bankAccount: withdrawForm.bankAccount,
      bankAccountName: withdrawForm.bankAccountName
    })
    
    uni.showToast({
      title: '提现申请已提交',
      icon: 'success'
    })
    
    showWithdrawModal.value = false
    resetWithdrawForm()
    loadWalletInfo()
    loadRecentWithdraws()
  } catch (error: any) {
    uni.showToast({
      title: error.message || '提现失败',
      icon: 'none'
    })
  } finally {
    submitting.value = false
  }
}

const submitDepositWithdraw = async () => {
  if (!canSubmitDepositWithdraw.value) return
  
  submitting.value = true
  try {
    await walletApi.applyWithdraw({
      amount: depositWithdrawForm.amount!,
      type: 'deposit',
      bankName: depositWithdrawForm.bankName,
      bankAccount: depositWithdrawForm.bankAccount,
      bankAccountName: depositWithdrawForm.bankAccountName
    })
    
    uni.showToast({
      title: '提现申请已提交',
      icon: 'success'
    })
    
    showDepositWithdrawModal.value = false
    resetDepositWithdrawForm()
    loadDepositInfo()
    loadRecentWithdraws()
  } catch (error: any) {
    uni.showToast({
      title: error.message || '提现失败',
      icon: 'none'
    })
  } finally {
    submitting.value = false
  }
}

const submitDeposit = async () => {
  if (!selectedDepositAmount.value) return
  
  submitting.value = true
  try {
    const res = await walletApi.deposit(selectedDepositAmount.value)
    
    uni.showToast({
      title: '支付成功',
      icon: 'success'
    })
    
    showDepositModal.value = false
    selectedDepositAmount.value = null
    loadDepositInfo()
  } catch (error: any) {
    uni.showToast({
      title: error.message || '支付失败',
      icon: 'none'
    })
  } finally {
    submitting.value = false
  }
}

const resetWithdrawForm = () => {
  withdrawForm.amount = null
  withdrawForm.bankName = ''
  withdrawForm.bankAccount = ''
  withdrawForm.bankAccountName = ''
}

const resetDepositWithdrawForm = () => {
  depositWithdrawForm.amount = null
  depositWithdrawForm.bankName = ''
  depositWithdrawForm.bankAccount = ''
  depositWithdrawForm.bankAccountName = ''
}

const goBack = () => {
  uni.navigateBack()
}

const goEarnings = () => {
  uni.navigateTo({
    url: '/pages/player/earnings/index'
  })
}

const goWithdrawList = () => {
  uni.navigateTo({
    url: '/pages/player/withdraw-list/index'
  })
}
</script>

<style lang="scss" scoped>
.wallet-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  background: linear-gradient(135deg, #2979FF 0%, #64B5F6 100%);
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

.balance-section {
  padding: 0 32rpx;
  margin-top: -20rpx;
}

.balance-card {
  background: linear-gradient(135deg, #2979FF 0%, #64B5F6 100%);
  border-radius: 20rpx;
  padding: 32rpx;
  box-shadow: 0 8rpx 32rpx rgba(41, 121, 255, 0.2);
}

.balance-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.balance-label {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.8);
}

.balance-actions {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.action-text {
  font-size: 26rpx;
  color: #fff;
  padding: 8rpx 20rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20rpx;
}

.action-divider {
  width: 2rpx;
  height: 32rpx;
  background: rgba(255, 255, 255, 0.3);
}

.balance-value {
  font-size: 64rpx;
  font-weight: 700;
  color: #fff;
  margin-bottom: 24rpx;
}

.balance-stats {
  display: flex;
  gap: 48rpx;
}

.stat-item {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 4rpx;
}

.stat-value {
  font-size: 28rpx;
  font-weight: 600;
  color: #fff;
}

.deposit-section {
  padding: 24rpx 32rpx;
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

.section-more {
  font-size: 24rpx;
  color: #2979FF;
}

.deposit-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 32rpx;
}

.deposit-row {
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;
}

.deposit-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.deposit-label {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 8rpx;
}

.deposit-value {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
}

.deposit-divider {
  width: 2rpx;
  height: 60rpx;
  background: #f0f0f0;
}

.deposit-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 24rpx;
  border-top: 1rpx solid #f0f0f0;
}

.deposit-total {
  display: flex;
  flex-direction: column;
}

.total-label {
  font-size: 22rpx;
  color: #999;
  margin-bottom: 4rpx;
}

.total-value {
  font-size: 28rpx;
  font-weight: 600;
  color: #FF5722;
}

.deposit-actions {
  display: flex;
  gap: 16rpx;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 12rpx 24rpx;
  border-radius: 24rpx;
  font-size: 24rpx;
  color: #fff;

  &.deposit {
    background: linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%);
  }

  &.withdraw {
    background: linear-gradient(135deg, #FF9800 0%, #FFB74D 100%);
  }
}

.deposit-tip {
  margin-top: 16rpx;
  padding: 16rpx;
  background: rgba(255, 152, 0, 0.05);
  border-radius: 12rpx;
}

.tip-text {
  font-size: 22rpx;
  color: #FF9800;
}

.record-section {
  padding: 0 32rpx;
  margin-bottom: 32rpx;
}

.record-list {
  background: #fff;
  border-radius: 20rpx;
  padding: 0 24rpx;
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
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
  flex-shrink: 0;

  &.withdraw {
    background: rgba(255, 87, 34, 0.1);
  }
}

.record-content {
  flex: 1;
  min-width: 0;
}

.record-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8rpx;
}

.record-title {
  font-size: 28rpx;
  color: #333;
}

.record-amount {
  font-size: 28rpx;
  font-weight: 600;
  color: #FF5722;
}

.record-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4rpx;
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

  &.processing {
    color: #2979FF;
    background: rgba(41, 121, 255, 0.1);
  }

  &.success {
    color: #4CAF50;
    background: rgba(76, 175, 80, 0.1);
  }

  &.failed {
    color: #FF5722;
    background: rgba(255, 87, 34, 0.1);
  }
}

.record-bank {
  margin-top: 4rpx;
}

.bank-text {
  font-size: 22rpx;
  color: #999;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60rpx 0;
}

.empty-text {
  font-size: 26rpx;
  color: #999;
  margin-top: 16rpx;
}

.loading-state {
  display: flex;
  justify-content: center;
  padding: 40rpx 0;
}

.modal-content {
  padding: 32rpx;
  min-height: 100%;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32rpx;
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

.withdraw-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx;
  background: rgba(41, 121, 255, 0.05);
  border-radius: 16rpx;
  margin-bottom: 32rpx;
}

.info-label {
  font-size: 26rpx;
  color: #666;
}

.info-value {
  font-size: 36rpx;
  font-weight: 600;
  color: #2979FF;
}

.withdraw-form {
  margin-bottom: 32rpx;
}

.form-item {
  margin-bottom: 32rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.form-label {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 16rpx;
  display: block;
}

.input-wrapper {
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 16rpx;
  padding: 0 24rpx;
  height: 96rpx;
}

.input-prefix {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
  margin-right: 8rpx;
}

.quick-amounts {
  display: flex;
  gap: 16rpx;
  margin-top: 16rpx;
}

.quick-item {
  flex: 1;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  border-radius: 12rpx;
  font-size: 26rpx;
  color: #666;

  &.all {
    background: rgba(41, 121, 255, 0.1);
    color: #2979FF;
  }
}

.bank-select {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f5f5f5;
  border-radius: 16rpx;
  padding: 0 24rpx;
  height: 96rpx;
}

.bank-selected {
  font-size: 28rpx;
  color: #333;
}

.bank-placeholder {
  font-size: 28rpx;
  color: #999;
}

.withdraw-tips {
  margin-bottom: 32rpx;
}

.tip-item {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
  margin-bottom: 12rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.submit-btn {
  height: 96rpx;
  border-radius: 48rpx;
  font-size: 32rpx;
  font-weight: 600;
}

.deposit-amounts {
  margin-bottom: 32rpx;
}

.amount-title {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 20rpx;
}

.amount-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.amount-item {
  width: calc(50% - 8rpx);
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  border-radius: 16rpx;
  border: 2rpx solid transparent;

  &.active {
    background: rgba(41, 121, 255, 0.05);
    border-color: #2979FF;
  }
}

.amount-value {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;

  .active & {
    color: #2979FF;
  }
}

.bank-sheet {
  background: #fff;
  border-radius: 32rpx 32rpx 0 0;
  padding-bottom: calc(40rpx + var(--window-bottom));
}

.sheet-header {
  padding: 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.sheet-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
  text-align: center;
}

.bank-list {
  padding: 0 32rpx;
}

.bank-item {
  display: flex;
  align-items: center;
  padding: 24rpx 0;
  border-bottom: 1rpx solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }
}

.bank-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 16rpx;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
}

.bank-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.bank-name {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 8rpx;
}

.bank-account {
  font-size: 24rpx;
  color: #999;
}

.add-bank {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  padding: 32rpx;
  border-top: 16rpx solid #f5f5f5;
}

.add-text {
  font-size: 28rpx;
  color: #2979FF;
}
</style>
