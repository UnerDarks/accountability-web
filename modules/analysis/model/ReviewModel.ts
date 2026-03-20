export type ReviewModel = {
  id: string
  accountabilityId: string
  reviewerId: string | null
  status: string
  comment: string | null
  startedAt: number | null
  finishedAt: number | null
  createdAt: number
}
