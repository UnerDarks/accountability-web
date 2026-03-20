import type { AccountabilityStatus } from "@/modules/accountability/model/AccountabilityModel"

export type HistoryActor = "Sistema" | "Usuário" | "Revisor" | "Aprovador"

export type AccountabilityHistoricModel = {
  id: string
  fromStatus: AccountabilityStatus | null
  toStatus: AccountabilityStatus
  actorId: string | null
  actorName: string
  actorRole: HistoryActor
  note: string | null
  createdAt: number // timestamp ms
}
