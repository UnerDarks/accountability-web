import { api } from "@/lib/axios"
import { LoginFormData } from "../schemas/login-schema"

export type SetupPasswordPayload = {
  token: string
  newPassword: string
}

export const AuthService = {
  async signIn(payload: LoginFormData) {
    const { data } = await api.post("/auth/sign-in", payload)
    return data
  },

  async setupPassword(payload: SetupPasswordPayload) {
    const { data } = await api.post("/auth/setup-password", payload)
    return data
  },

  async logout(refreshToken: string): Promise<void> {
    await api.post("/auth/logout", { refreshToken })
  },
}