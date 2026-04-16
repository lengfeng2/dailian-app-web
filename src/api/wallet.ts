import request from '@/utils/request'
import type { WalletInfo, EarningRecord, WithdrawRecord, WithdrawApplyParams, WalletTransactionParams, WithdrawListParams, PageResult } from '@/types'

const walletApi = {
  getWalletInfo() {
    return request.get<WalletInfo>('/wallet/info')
  },

  getEarningsList(params?: WalletTransactionParams) {
    return request.get<PageResult<EarningRecord>>('/wallet/earnings', params)
  },

  getEarningDetail(id: string) {
    return request.get<EarningRecord>(`/wallet/earnings/${id}`)
  },

  getWithdrawList(params?: WithdrawListParams) {
    return request.get<PageResult<WithdrawRecord>>('/wallet/withdraws', params)
  },

  getWithdrawDetail(id: string) {
    return request.get<WithdrawRecord>(`/wallet/withdraws/${id}`)
  },

  applyWithdraw(data: WithdrawApplyParams) {
    return request.post<WithdrawRecord>('/wallet/withdraw/apply', data)
  },

  cancelWithdraw(id: string) {
    return request.post(`/wallet/withdraw/${id}/cancel`)
  },

  getDepositInfo() {
    return request.get<{
      deposit: number
      frozenDeposit: number
      availableDeposit: number
      minWithdrawAmount: number
      maxWithdrawAmount: number
    }>('/wallet/deposit/info')
  },

  deposit(amount: number) {
    return request.post<{ orderNo: string; payUrl: string }>('/wallet/deposit', { amount })
  },

  getTransactionList(params?: WalletTransactionParams) {
    return request.get<PageResult<EarningRecord>>('/wallet/transactions', params)
  },

  getStatistics(params?: { startDate?: string; endDate?: string }) {
    return request.get<{
      totalEarnings: number
      totalWithdrawn: number
      orderCount: number
      avgEarningsPerOrder: number
    }>('/wallet/statistics', params)
  }
}

export default walletApi
