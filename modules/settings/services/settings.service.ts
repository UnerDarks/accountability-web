import { api } from "@/lib/axios"

export type UserRole = "ADMIN" | "USER"

export type UserProfile = {
  id: string
  username: string
  email: string
  phone: string | null
  role: UserRole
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
}
