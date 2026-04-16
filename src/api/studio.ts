import request from '@/utils/request'
import type { StudioInfo, Invitation, PageResult, UserRole } from '@/types'

interface CreateStudioParams {
  name: string
  description: string
  logo?: string
}

interface InvitePlayerParams {
  userId: string
  commissionRate: number
}

interface InviteBossParams {
  userId: string
}

interface InviteStudioParams {
  studioId: string
  commissionRate: number
}

const studioApi = {
  getMyStudio() {
    return request.get<StudioInfo>('/studio/my')
  },

  create(data: CreateStudioParams) {
    return request.post<StudioInfo>('/studio/create', data)
  },

  update(data: Partial<StudioInfo>) {
    return request.put<StudioInfo>('/studio/update', data)
  },

  getStudioById(id: string) {
    return request.get<StudioInfo>(`/studio/${id}`)
  },

  getStudioList(params?: { page?: number; pageSize?: number; keyword?: string }) {
    return request.get<PageResult<StudioInfo>>('/studio/list', params)
  },

  getMyBossList(params?: { page?: number; pageSize?: number }) {
    return request.get<PageResult<any>>('/studio/my-bosses', params)
  },

  getMyPlayerList(params?: { page?: number; pageSize?: number }) {
    return request.get<PageResult<any>>('/studio/my-players', params)
  },

  invitePlayer(data: InvitePlayerParams) {
    return request.post<Invitation>('/studio/invite-player', data)
  },

  inviteBoss(data: InviteBossParams) {
    return request.post<Invitation>('/studio/invite-boss', data)
  },

  inviteStudio(data: InviteStudioParams) {
    return request.post<Invitation>('/studio/invite-studio', data)
  },

  getInvitationList(params?: { 
    page?: number
    pageSize?: number
    status?: 'pending' | 'accepted' | 'rejected'
    type?: 'sent' | 'received'
  }) {
    return request.get<PageResult<Invitation>>('/studio/invitations', params)
  },

  acceptInvitation(invitationId: string) {
    return request.post(`/studio/invitations/${invitationId}/accept`)
  },

  rejectInvitation(invitationId: string) {
    return request.post(`/studio/invitations/${invitationId}/reject`)
  },

  generateInviteCode() {
    return request.get<{ code: string; qrCodeUrl: string }>('/studio/invite-code')
  },

  getCommissionConfig() {
    return request.get<{ playerCommissionRate: number; studioCommissionRate: number }>(
      '/studio/commission-config'
    )
  },

  setCommissionConfig(playerCommissionRate: number, studioCommissionRate?: number) {
    return request.put('/studio/commission-config', {
      playerCommissionRate,
      studioCommissionRate
    })
  }
}

export default studioApi
