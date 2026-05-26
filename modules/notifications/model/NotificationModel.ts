export type NotificationType =
  | "ACCESS_REQUEST_CREATED"
  | "ACCESS_REQUEST_APPROVED"
  | "ACCESS_REQUEST_REJECTED"
  | "ACCOUNTABILITY_SUBMITTED"
  | "ACCOUNTABILITY_APPROVED"
  | "ACCOUNTABILITY_REJECTED"
  | "ACCOUNTABILITY_RETURNED"
  | "ACCOUNTABILITY_REPORT_PROCESSED"
  | "SUPPORT_TICKET_ANSWERED"
  | "SUPPORT_TICKET_CLOSED"
  | "SYSTEM"

export type NotificationModel = {
  id: string
  type: NotificationType
  title: string
  body: string | null
  link: string | null
  read: boolean
  createdAt: string
}

export type NotificationPage = {
  content: NotificationModel[]
  totalElements: number
  totalPages: number
  number: number
  size: number
  last: boolean
}
