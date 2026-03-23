import { api } from "@/lib/axios"
import { UserModel, UserRole } from "../model/UserModel"

export type CreateUserPayload = {
  username: string
  email: string
  password: string
  phone?: string
}

export type UpdateUserPayload = {
  username: string
  email: string
  password: string
  phone?: string
}

export const AdminUsersService = {
  async listAll(): Promise<UserModel[]> {
    const { data } = await api.get<UserModel[]>("/users")
    return data
  },

  async create(payload: CreateUserPayload): Promise<UserModel> {
    const { data } = await api.post<UserModel>("/users", payload)
    return data
  },

  async update(id: string, payload: UpdateUserPayload): Promise<UserModel> {
    const { data } = await api.put<UserModel>(`/users/${id}`, payload)
    return data
  },

  async changeRole(id: string, role: UserRole): Promise<UserModel> {
    const { data } = await api.patch<UserModel>(`/users/${id}/role`, null, {
      params: { role },
    })
    return data
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/users/${id}`)
  },
}
