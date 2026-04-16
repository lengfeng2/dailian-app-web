import request from '@/utils/request'
import type { Order, PageResult, OrderStatus } from '@/types'

interface CreateOrderParams {
  title: string
  description: string
  gameType: string
  price: number
  playerId?: string
}

interface GetOrdersParams {
  page?: number
  pageSize?: number
  status?: OrderStatus
  role?: 'boss' | 'player'
}

const orderApi = {
  create(data: CreateOrderParams) {
    return request.post<Order>('/order/create', data)
  },

  getDetail(id: string) {
    return request.get<Order>(`/order/${id}`)
  },

  getList(params?: GetOrdersParams) {
    return request.get<PageResult<Order>>('/order/list', params)
  },

  getAvailablePlayers(gameType?: string) {
    return request.get<any[]>('/order/available-players', { gameType })
  },

  acceptOrder(orderId: string) {
    return request.post(`/order/${orderId}/accept`)
  },

  startOrder(orderId: string) {
    return request.post(`/order/${orderId}/start`)
  },

  completeOrder(orderId: string) {
    return request.post(`/order/${orderId}/complete`)
  },

  cancelOrder(orderId: string, reason?: string) {
    return request.post(`/order/${orderId}/cancel`, { reason })
  },

  disputeOrder(orderId: string, reason: string) {
    return request.post(`/order/${orderId}/dispute`, { reason })
  }
}

export default orderApi
