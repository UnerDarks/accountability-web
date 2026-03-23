export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "APPROVE"
  | "REJECT"
  | "ASSIGN_ROLE"
  | "REMOVE_ROLE"
  | "CHANGE_ROLE"
  | "CHANGE_PASSWORD"

export type AuditLogModel = {
  id: string
  actorUsername: string
  action: AuditAction
  entityType: string
  entityId: string | null
  description: string
  createdAt: string
}

export type AuditPage = {
  content: AuditLogModel[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}
