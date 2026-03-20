export type DocumentStatus = "UPLOADED" | "PROCESSING" | "OCR_COMPLETED" | "VALIDATED" | "FAILED"
export type DocumentType = "NOTA_FISCAL" | "RECEIPT" | "BANK_STATEMENT"

export type OcrSummary = {
  supplierName: string | null
  supplierCnpj: string | null
  documentNumber: string | null
  documentDate: string | null
  totalAmount: number | null
  netAmount: number | null
}

export type DocumentReviewModel = {
  id: string
  folderId: string
  folderName: string
  documentType: DocumentType
  status: DocumentStatus
  fileName: string
  fileUrl: string
  contentType: string
  fileSize: number
  createdBy: string
  createdAt: number
  hasDocument: boolean
  ocr: OcrSummary | null
  openFlagsCount: number
}
