import { api } from "@/lib/axios"

export type CreateAccountabilityPayload = {
  title: string
  description?: string
  type: "MONTHLY" | "QUARTERLY" | "ANNUAL" | "EXTRAORDINARY"
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT"
  startDate: string // ISO date "YYYY-MM-DD"
  endDate: string
  projectId?: string
  responsibleName?: string
}

export type AccountabilityApiResponse = {
  id: string
  userId: string
  username: string
  code: string
  title: string
  description?: string
  status: string
  type: string
  priority: string
  totalAmount: number
  documentCount?: number
  startDate: string
  endDate: string
  createdAt: string
  updatedAt: string
}

export const AccountabilityService = {
  async getAll(): Promise<AccountabilityApiResponse[]> {
    const { data } = await api.get<AccountabilityApiResponse[]>("/accountabilities")
    return data
  },

  async getById(id: string): Promise<AccountabilityApiResponse> {
    const { data } = await api.get<AccountabilityApiResponse>(`/accountabilities/${id}`)
    return data
  },

  async create(payload: CreateAccountabilityPayload): Promise<AccountabilityApiResponse> {
    const { data } = await api.post<AccountabilityApiResponse>("/accountabilities", payload)
    return data
  },

  async update(id: string, payload: Partial<CreateAccountabilityPayload>): Promise<AccountabilityApiResponse> {
    const { data } = await api.put<AccountabilityApiResponse>(`/accountabilities/${id}`, payload)
    return data
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/accountabilities/${id}`)
  },

  async uploadReport(id: string, file: File): Promise<AccountabilityApiResponse> {
    const formData = new FormData()
    formData.append("file", file)
    const { data } = await api.post<AccountabilityApiResponse>(
      `/accountabilities/${id}/report`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    )
    return data
  },
}
