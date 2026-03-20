export type FlagType = "VALOR_DIVERGENTE" | "DOCUMENTO_ILEGIVEL" | "DADOS_INCOMPLETOS" | "DUPLICADO" | "DOCUMENTO_INCORRETO" | "OUTROS"
export type FlagStatus = "OPEN" | "RESOLVED" | "IGNORED"
export type FlagSource = "SYSTEM" | "AI" | "OCR" | "USER"
export type FlagSeverity = "LOW" | "MEDIUM" | "HIGH" | "URGENT"

export type FlagUserSummary = {
  id: string
  username: string
  email: string
}

export type DocumentFlagModel = {
  id: string
  documentId: string
  flagType: FlagType
  flagStatus: FlagStatus
  source: FlagSource
  serverty: FlagSeverity
  note: string | null
  metadata: string | null
  flaggedBy: FlagUserSummary
  resolved: boolean
  resolvedAt: number | null
  resolvedBy: FlagUserSummary | null
  resolution: string | null
  createdAt: number
}
