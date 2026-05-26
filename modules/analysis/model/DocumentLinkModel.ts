export type DocumentLinkSummary = {
  id: string
  fileName: string
  folderName: string
  documentNumber: string | null
  amount: number | null
}

export type DocumentLinkModel = {
  id: string
  notaFiscal: DocumentLinkSummary
  receipt: DocumentLinkSummary
  note: string | null
  createdBy: string
  createdAt: string
}
