export type UserRole = 
  | 'platform_player'
  | 'platform_boss' 
  | 'studio'
  | 'studio_player'
  | 'studio_boss'

export interface UserInfo {
  id: string
  username: string
  nickname: string
  avatar: string
  phone: string
  email?: string
  role: UserRole
  studioId?: string
  studioName?: string
  createTime: string
  isInvited?: boolean
  inviteCode?: string
  commissionRate?: number
}

export interface StudioInfo {
  id: string
  name: string
  logo: string
  description: string
  ownerId: string
  ownerName: string
  commissionRate: number
  playerCount: number
  bossCount: number
  createTime: string
  parentStudioId?: string
  inviteCode: string
}

export interface PlayerProfile {
  id: string
  userId: string
  username: string
  avatar: string
  studioId?: string
  studioName?: string
  commissionRate: number
  isPlatformPlayer: boolean
  gameList: string[]
  skillLevel: number
  orderCount: number
  successRate: number
  createTime: string
}

export interface BossProfile {
  id: string
  userId: string
  username: string
  avatar: string
  studioId?: string
  studioName?: string
  isPlatformBoss: boolean
  orderCount: number
  totalSpent: number
  createTime: string
}

export interface Invitation {
  id: string
  fromId: string
  fromName: string
  fromType: 'studio' | 'player'
  toId: string
  toName: string
  toType: 'player' | 'boss'
  studioId: string
  studioName: string
  commissionRate: number
  status: 'pending' | 'accepted' | 'rejected'
  createTime: string
  expireTime: string
}

export interface Order {
  id: string
  orderNo: string
  title: string
  description: string
  gameType: string
  price: number
  bossId: string
  bossName: string
  bossRole: UserRole
  playerId?: string
  playerName?: string
  playerRole?: UserRole
  studioId?: string
  studioName?: string
  status: OrderStatus
  createTime: string
  acceptTime?: string
  completeTime?: string
  commissionRate: number
  platformCommission: number
  studioCommission?: number
}

export type OrderStatus = 
  | 'pending'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'disputed'

export interface CommissionConfig {
  id: string
  type: 'platform' | 'studio'
  targetId: string
  playerCommissionRate: number
  studioCommissionRate: number
  updateTime: string
}

export interface LoginForm {
  phone: string
  password: string
}

export interface RegisterForm {
  username: string
  email: string
  phone: string
  password: string
  confirmPassword: string
  nickname: string
  code?: string
  inviteCode?: string
  role?: UserRole
}

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

export interface PlatformCommissionConfig {
  playerCommissionRate: number
  studioCommissionRate: number
  updateTime: string
  description?: string
}

export interface WalletInfo {
  id: string
  userId: string
  balance: number
  deposit: number
  frozenDeposit: number
  totalEarnings: number
  totalWithdrawn: number
  createTime: string
  updateTime: string
}

export interface EarningRecord {
  id: string
  userId: string
  orderId: string
  orderNo: string
  orderTitle: string
  amount: number
  commissionRate: number
  commissionAmount: number
  type: 'order_earnings' | 'withdraw' | 'deposit' | 'refund' | 'bonus'
  status: 'pending' | 'completed' | 'failed'
  description: string
  createTime: string
  studioName?: string
  gameType?: string
}

export interface WithdrawRecord {
  id: string
  userId: string
  orderId: string
  amount: number
  fee: number
  actualAmount: number
  type: 'balance' | 'deposit'
  status: 'pending' | 'processing' | 'success' | 'failed'
  bankName?: string
  bankAccount?: string
  bankAccountName?: string
  rejectReason?: string
  createTime: string
  processTime?: string
  completeTime?: string
}

export interface WithdrawApplyParams {
  amount: number
  type: 'balance' | 'deposit'
  bankName: string
  bankAccount: string
  bankAccountName: string
}

export interface WalletTransactionParams {
  page?: number
  pageSize?: number
  type?: 'order_earnings' | 'withdraw' | 'deposit' | 'refund' | 'bonus'
  status?: 'pending' | 'completed' | 'failed'
  startDate?: string
  endDate?: string
}

export interface WithdrawListParams {
  page?: number
  pageSize?: number
  status?: 'pending' | 'processing' | 'success' | 'failed'
  type?: 'balance' | 'deposit'
}
