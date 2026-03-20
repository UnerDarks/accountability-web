export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"

export type ScoreComponent = {
  label: string
  score: number
  maxScore: number
  detail: string
  percentage: number
}

export type RiskScoreBreakdown = {
  ocrCoverage: ScoreComponent
  flagSeverity: ScoreComponent
  financialDivergence: ScoreComponent
  documentCoverage: ScoreComponent
  nfReceiptMatch: ScoreComponent
}

export type RiskScoreModel = {
  score: number
  level: RiskLevel
  breakdown: RiskScoreBreakdown
}
