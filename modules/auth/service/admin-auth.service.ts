import { api } from "@/lib/axios"

export type TotpStatusResponse = {
  enabled: boolean
  role: string
}

export type TotpSetupResponse = {
  qrCodeUri: string
  secret: string
}

export type AdminTokenResponse = {
  adminToken: string
}

export const AdminAuthService = {
  /** Check if TOTP is enabled for the current admin user */
  async getStatus(): Promise<TotpStatusResponse> {
    const { data } = await api.get<TotpStatusResponse>("/auth/admin/totp/status")
    return data
  },

  /** Generate a new TOTP secret + QR code (first-time setup) */
  async setup(): Promise<TotpSetupResponse> {
    const { data } = await api.post<TotpSetupResponse>("/auth/admin/totp/setup")
    return data
  },

  /** Confirm setup with first code — enables TOTP and returns admin token */
  async confirm(code: string): Promise<AdminTokenResponse> {
    const { data } = await api.post<AdminTokenResponse>("/auth/admin/totp/confirm", { code })
    return data
  },

  /** Verify OTP for already-configured admin — returns admin token */
  async verify(code: string): Promise<AdminTokenResponse> {
    const { data } = await api.post<AdminTokenResponse>("/auth/admin/totp/verify", { code })
    return data
  },
}
