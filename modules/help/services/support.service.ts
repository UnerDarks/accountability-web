import { api } from "@/lib/axios"

export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT"

export type TicketCategory =
  | "TECHNICAL"
  | "QUESTION"
  | "REQUEST"
  | "SUGGESTION"
  | "ACCESS"
  | "OTHER"

export type TicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";

export type CreateTicketPayload = {
  subject: string
  category: TicketCategory
  priority: TicketPriority
  description: string
}

export type TicketRecord = {
  id: string
  protocol: string
  subject: string
  category: TicketCategory
  priority: TicketPriority
  status: TicketStatus
  description: string
  assignedTo: string | null
  resolution: string | null
  userId: string
  userEmail: string
  userName: string
  resolvedAt: string | null
  createdAt: string
  updatedAt: string
}

export type TicketStats = {
  open: number
  inProgress: number
  resolvedThisMonth: number
}

export type MessageSenderRole = "USER" | "TECHNICIAN" | "SYSTEM"

export type ChatMessage = {
  id: string
  ticketId: string
  senderId: string | null
  senderName: string
  senderRole: MessageSenderRole
  content: string
  createdAt: string
}

export type ChatHistory = {
  role: "user" | "assistant"
  content: string
}

export const SupportService = {
  async chat(message: string, history: ChatHistory[]): Promise<{ reply: string }> {
    const { data } = await api.post<{ reply: string }>("/support/ai/chat", { message, history })
    return data
  },

  async createTicket(payload: CreateTicketPayload): Promise<TicketRecord> {
    const { data } = await api.post<TicketRecord>("/support/tickets", payload)
    return data
  },

  async listMyTickets(): Promise<TicketRecord[]> {
    const { data } = await api.get<TicketRecord[]>("/support/tickets")
    return data
  },

  async getMyStats(): Promise<TicketStats> {
    const { data } = await api.get<TicketStats>("/support/tickets/stats")
    return data
  },

  async getById(id: string): Promise<TicketRecord> {
    const { data } = await api.get<TicketRecord>(`/support/tickets/${id}`)
    return data
  },

  async listMessages(ticketId: string): Promise<ChatMessage[]> {
    const { data } = await api.get<ChatMessage[]>(`/support/tickets/${ticketId}/messages`)
    return data
  },

  async sendMessage(ticketId: string, content: string): Promise<ChatMessage> {
    const { data } = await api.post<ChatMessage>(`/support/tickets/${ticketId}/messages`, { content })
    return data
  },

  async closeTicket(ticketId: string): Promise<void> {
    await api.patch(`/support/tickets/${ticketId}/close`)
  },

  // ── Admin (TI) ──────────────────────────────────────────────────────
  admin: {
    async listAll(status?: TicketStatus): Promise<TicketRecord[]> {
      const params = status ? { status } : {}
      const { data } = await api.get<TicketRecord[]>("/support/admin/tickets", { params })
      return data
    },

    async getById(id: string): Promise<TicketRecord> {
      const { data } = await api.get<TicketRecord>(`/support/admin/tickets/${id}`)
      return data
    },

    async listMessages(ticketId: string): Promise<ChatMessage[]> {
      const { data } = await api.get<ChatMessage[]>(`/support/admin/tickets/${ticketId}/messages`)
      return data
    },

    async sendMessage(ticketId: string, content: string): Promise<ChatMessage> {
      const { data } = await api.post<ChatMessage>(`/support/admin/tickets/${ticketId}/messages`, { content })
      return data
    },

    async updateStatus(ticketId: string, status: TicketStatus): Promise<TicketRecord> {
      const { data } = await api.patch<TicketRecord>(`/support/admin/tickets/${ticketId}/status`, { status })
      return data
    },

    async assignToMe(ticketId: string): Promise<TicketRecord> {
      const { data } = await api.patch<TicketRecord>(`/support/admin/tickets/${ticketId}/assign`)
      return data
    },
  },
}
