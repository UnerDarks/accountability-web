import { AccountabilityStatus } from "@/modules/accountability/model/AccountabilityModel"

export const statusLabels: Record<AccountabilityStatus, string> = {
  DRAFT:                "Rascunho",
  SUBMITTED:            "Enviado",
  UNDER_REVIEW:         "Em Análise",
  ADJUSTMENT_REQUESTED: "Ajuste Solicitado",
  RESUBMITTED:          "Reenviado",
  READY_FOR_APPROVAL:   "Pronto p/ Aprovação",
  APPROVED:             "Aprovado",
  REJECTED:             "Rejeitado",
  CANCELLED:            "Cancelado",
}
