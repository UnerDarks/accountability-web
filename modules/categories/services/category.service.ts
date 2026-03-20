import { api } from "@/lib/axios"

export type CategoryRecord = {
  id: string
  name: string
  description: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type CategoryPayload = {
  name: string
  description?: string
}

export const CategoryService = {
  async list(): Promise<CategoryRecord[]> {
    const { data } = await api.get<CategoryRecord[]>("/categories")
    return data
  },

  async create(payload: CategoryPayload): Promise<CategoryRecord> {
    const { data } = await api.post<CategoryRecord>("/categories", payload)
    return data
  },

  async update(id: string, payload: CategoryPayload): Promise<CategoryRecord> {
    const { data } = await api.put<CategoryRecord>(`/categories/${id}`, payload)
    return data
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/categories/${id}`)
  },
}
