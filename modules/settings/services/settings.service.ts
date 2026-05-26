import { api } from "@/lib/axios"

export type UserProfile = {
  id: string
  username: string
  email: string
  phone: string | null
  roles: string[]
}

export type UserName = {
  id: string
  username: string
}

export type UpdateProfilePayload = {
  username: string
  phone?: string
}

export type ChangePasswordPayload = {
  currentPassword: string
  newPassword: string
}

export const SettingsService = {
  async getMe(): Promise<UserProfile> {
    const { data } = await api.get<UserProfile>("/users/me")
    return data
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<UserProfile> {
    const { data } = await api.put<UserProfile>("/users/me", payload)
    return data
  },

  async changePassword(payload: ChangePasswordPayload): Promise<void> {
    await api.post("/users/me/change-password", payload)
  },

  async listUserNames(): Promise<UserName[]> {
    const { data } = await api.get<UserName[]>("/users/names")
    return data
  },
}
