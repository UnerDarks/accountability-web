export type ProjectStatus = "PLANNING" | "ACTIVE" | "ON_HOLD" | "COMPLETED" | "CANCELLED"

export type ProjectModel = {
  id: string
  code: string
  name: string
  description: string | null
  status: ProjectStatus
  responsibleName: string | null
  responsibleEmail: string | null
  startDate: string | null
  endDate: string | null
  budget: number | null
  createdAt: string
  updatedAt: string
}
