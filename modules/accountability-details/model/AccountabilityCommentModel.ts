import type { HistoryActor } from "./AccountabilityHistoricModel"

export type AccountabilityCommentModel = {
  id: string
  authorId: string
  authorName: string
  authorRole: HistoryActor
  content: string
  createdAt: number // timestamp ms
}
