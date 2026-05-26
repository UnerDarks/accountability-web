export type LinkedDocumentSummary = {
  id: string
  fileName: string
  documentType: string
  supplierName: string | null
  documentNumber: string | null
  amount: number | null
}

export type AccountabilityReportDetailsModel = {
  id: string
  excelStatus: string | null
  supplierName: string | null
  documentNumber: string | null
  emissionDate: string | null
  realizationDate: string | null
  netEmissionValue: number | null
  reconciliationStatus: string | null
  linkedDocuments: LinkedDocumentSummary[]
}
