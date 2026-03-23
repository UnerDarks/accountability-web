export type AccessStatus = "PENDING" | "APPROVED" | "REJECTED"

export type AccessRequestModel = {
  id: string
  username: string
  email: string
  reason: string | null
  requestedRole: string | null
  status: AccessStatus
  createdAt: string
}
