import { api } from "@/lib/axios"
import { AuditAction, AuditPage } from "../model/AuditLogModel"

export type AuditFilters = {
  page?: number
  size?: number
  action?: AuditAction | ""
  entityType?: string
  search?: string
  from?: string
  to?: string
}

export const AdminAuditService = {
  async list(filters: AuditFilters = {}): Promise<AuditPage> {
    const params: Record<string, string> = {
      page: String(filters.page ?? 0),
      size: String(filters.size ?? 20),
      sort: "createdAt,desc",
    }
    if (filters.action)     params.action     = filters.action
    if (filters.entityType) params.entityType = filters.entityType
    if (filters.search)     params.search     = filters.search
    if (filters.from)       params.from       = filters.from
    if (filters.to)         params.to         = filters.to

    const { data } = await api.get<AuditPage>("/audit", { params })
    return data
  },
}
