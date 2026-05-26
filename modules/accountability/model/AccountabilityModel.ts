export type AccountabilityModel = {
  id: string
  userId: string
  username: string
  code: string
  title: string
  description: string
  type: string
  priority: string
  status: AccountabilityStatus
  totalAmount: number
  documentCount: number
  startDate: number
  endDate: number
  createdAt: number
  updatedAt: number
  projectId?: string
  projectName?: string
  responsibleName?: string
}

// Corresponde exatamente aos valores do backend (AccountabilityStatus enum)
export type AccountabilityStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "ADJUSTMENT_REQUESTED"
  | "RESUBMITTED"
  | "READY_FOR_APPROVAL"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED"
