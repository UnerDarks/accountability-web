import { api } from "@/lib/axios"
import { AccessRequestModel } from "../model/AccessRequestModel"

export const AdminAccessService = {
  async listAll(): Promise<AccessRequestModel[]> {
    const { data } = await api.get<AccessRequestModel[]>("/request-access")
    return data
  },

  async listPending(): Promise<AccessRequestModel[]> {
    const { data } = await api.get<AccessRequestModel[]>("/request-access/pending")
    return data
  },

  async approve(id: string, roleId?: string): Promise<void> {
    await api.post(`/request-access/${id}/approve`, roleId ? { roleId } : undefined)
  },

  async reject(id: string, reason?: string): Promise<void> {
    await api.post(`/request-access/${id}/reject`, reason ? { reason } : undefined)
  },
}
