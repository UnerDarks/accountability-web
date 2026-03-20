export type ReconciliationStatus =
  | "MATCHED"
  | "PARTIAL_MATCH"
  | "UNMATCHED_NF"
  | "UNMATCHED_RECEIPT"

export type DiscrepancyType =
  | "AMOUNT_MISMATCH"
  | "SUPPLIER_MISMATCH"
  | "DATE_MISMATCH"
  | "DOCUMENT_NUMBER_MISMATCH"

export type ReconciliationDocumentSummary = {
  id: string
  folderId: string
  folderName: string
  fileName: string
  fileUrl: string
  status: string
  // OCR
  supplierName: string | null
  supplierCnpj: string | null
  documentNumber: string | null
  documentDate: string | null
  totalAmount: number | null
  netAmount: number | null
}

export type ReconciliationItemModel = {
  status: ReconciliationStatus
  nf: ReconciliationDocumentSummary | null
  receipt: ReconciliationDocumentSummary | null
  discrepancies: DiscrepancyType[]
  nfAmount: number | null
  receiptAmount: number | null
  difference: number | null
}

export type ReconciliationModel = {
  totalNfs: number
  totalReceipts: number
  matched: number
  partialMatches: number
  unmatchedNfs: number
  unmatchedReceipts: number
  totalNfAmount: number
  totalReceiptAmount: number
  totalDifference: number
  items: ReconciliationItemModel[]
}
