export type DocumentType = "NOTA_FISCAL" | "RECEIPT" | "BANK_STATEMENT" | "SUPPORTING_DOCUMENT"

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  NOTA_FISCAL:        "Nota Fiscal",
  RECEIPT:            "Recibo",
  BANK_STATEMENT:     "Extrato Bancário",
  SUPPORTING_DOCUMENT: "Doc. de Suporte",
}

export type FileRecord = {
  id: string;
  name: string;
  documentType: DocumentType;
  mimeType: string;
  size: number;
  fileUrl: string;
  folderId: string;
  uploadedBy?: string;
  createdAt?: string;
  hasDocument: boolean;
}
