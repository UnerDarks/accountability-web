import { api } from "@/lib/axios"
import type { DocumentReviewModel } from "../model/DocumentReviewModel"
import type { DocumentFlagModel } from "../model/DocumentFlagModel"
import type { ReviewModel } from "../model/ReviewModel"
import type { ReviewNoteModel } from "../model/ReviewNoteModel"
import type { AccountabilityModel } from "@/modules/accountability/model/AccountabilityModel"
import type { AccountabilityReportDetailsModel } from "@/modules/accountability-details/model/AccountabilityReportDetailsModel"
import type { ReconciliationModel } from "../model/ReconciliationModel"
import type { RiskScoreModel } from "../model/RiskScoreModel"
import type { DocumentLinkModel } from "../model/DocumentLinkModel"

export type AddFlagPayload = {
  flagType: string
  serverty: string
  note?: string
  metadata?: string
}

export const AnalysisService = {
  // ── Workflow ────────────────────────────────────────────────────────────────
  async startReview(id: string): Promise<void> {
    await api.post(`/accountabilities/${id}/start-review`)
  },

  async completeReview(reviewId: string): Promise<ReviewModel> {
    const { data } = await api.post<ReviewModel>(`/accountabilities/reviews/${reviewId}/complete`)
    return data
  },

  async returnToFinance(reviewId: string, comment: string): Promise<ReviewModel> {
    const { data } = await api.post<ReviewModel>(`/accountabilities/reviews/${reviewId}/return-to-finance`, { comment })
    return data
  },

  async reject(reviewId: string, comment: string): Promise<ReviewModel> {
    const { data } = await api.post<ReviewModel>(`/accountabilities/reviews/${reviewId}/reject`, { comment })
    return data
  },

  // ── Data fetching ──────────────────────────────────────────────────────────
  async getAccountability(id: string): Promise<AccountabilityModel> {
    const { data } = await api.get<AccountabilityModel>(`/accountabilities/${id}`)
    return data
  },

  async getReviewDocuments(id: string): Promise<DocumentReviewModel[]> {
    const { data } = await api.get<DocumentReviewModel[]>(`/accountabilities/${id}/documents`)
    return data
  },

  async getReportDetails(id: string): Promise<AccountabilityReportDetailsModel[]> {
    const { data } = await api.get<AccountabilityReportDetailsModel[]>(`/accountabilities/${id}/report-details`)
    return data
  },

  async getReviewHistory(id: string): Promise<ReviewModel[]> {
    const { data } = await api.get<ReviewModel[]>(`/accountabilities/${id}/review-history`)
    return data
  },

  async getReconciliation(id: string): Promise<ReconciliationModel> {
    const { data } = await api.get<ReconciliationModel>(`/accountabilities/${id}/reconciliation`)
    return data
  },

  async getRiskScore(id: string): Promise<RiskScoreModel> {
    const { data } = await api.get<RiskScoreModel>(`/accountabilities/${id}/risk-score`)
    return data
  },

  // ── Document Verification ──────────────────────────────────────────────────
  async getVerifiedDocuments(reviewId: string): Promise<string[]> {
    const { data } = await api.get<string[]>(`/accountabilities/reviews/${reviewId}/verified-documents`)
    return data
  },

  async markDocumentVerified(reviewId: string, documentId: string): Promise<void> {
    await api.post(`/accountabilities/reviews/${reviewId}/documents/${documentId}/verify`)
  },

  async unmarkDocumentVerified(reviewId: string, documentId: string): Promise<void> {
    await api.delete(`/accountabilities/reviews/${reviewId}/documents/${documentId}/verify`)
  },

  // ── Flags ──────────────────────────────────────────────────────────────────
  async getFlags(documentId: string): Promise<DocumentFlagModel[]> {
    const { data } = await api.get<DocumentFlagModel[]>(`/accountabilities/documents/${documentId}/flags`)
    return data
  },

  async addFlag(documentId: string, payload: AddFlagPayload): Promise<DocumentFlagModel> {
    const { data } = await api.post<DocumentFlagModel>(`/accountabilities/documents/${documentId}/flags`, payload)
    return data
  },

  async resolveFlag(documentId: string, flagId: string, resolution?: string): Promise<DocumentFlagModel> {
    const { data } = await api.patch<DocumentFlagModel>(`/accountabilities/documents/${documentId}/flags/${flagId}/resolve`, { resolution })
    return data
  },

  async ignoreFlag(documentId: string, flagId: string): Promise<DocumentFlagModel> {
    const { data } = await api.patch<DocumentFlagModel>(`/accountabilities/documents/${documentId}/flags/${flagId}/ignore`)
    return data
  },

  // ── Document preview (proxy — avoids GCS access-denied) ───────────────────
  /**
   * Fetches document bytes through the backend proxy and returns a blob URL
   * that can be used in <iframe> / <img> without CORS or auth issues.
   * The caller is responsible for calling URL.revokeObjectURL() when done.
   */
  async getDocumentPreviewBlobUrl(documentId: string): Promise<{ blobUrl: string; contentType: string }> {
    const response = await api.get<ArrayBuffer>(
      `/accountabilities/documents/${documentId}/preview`,
      { responseType: "arraybuffer" }
    )
    const contentType: string =
      (response.headers as Record<string, string>)["content-type"] ?? "application/octet-stream"
    const blob = new Blob([response.data], { type: contentType })
    return { blobUrl: URL.createObjectURL(blob), contentType }
  },

  // ── Document Links ─────────────────────────────────────────────────────────
  async getDocumentLinks(accountabilityId: string): Promise<DocumentLinkModel[]> {
    const { data } = await api.get<DocumentLinkModel[]>(`/accountabilities/${accountabilityId}/document-links`)
    return data
  },

  async createDocumentLink(accountabilityId: string, payload: { notaFiscalId: string; receiptId: string; note?: string }): Promise<DocumentLinkModel> {
    const { data } = await api.post<DocumentLinkModel>(`/accountabilities/${accountabilityId}/document-links`, payload)
    return data
  },

  async deleteDocumentLink(accountabilityId: string, linkId: string): Promise<void> {
    await api.delete(`/accountabilities/${accountabilityId}/document-links/${linkId}`)
  },

  // ── Notes ──────────────────────────────────────────────────────────────────
  async getNotes(reviewId: string): Promise<ReviewNoteModel[]> {
    const { data } = await api.get<ReviewNoteModel[]>(`/accountabilities/reviews/${reviewId}/notes`)
    return data
  },

  async addNote(reviewId: string, content: string): Promise<ReviewNoteModel> {
    const { data } = await api.post<ReviewNoteModel>(`/accountabilities/reviews/${reviewId}/notes`, { content })
    return data
  },

  async deleteNote(reviewId: string, noteId: string): Promise<void> {
    await api.delete(`/accountabilities/reviews/${reviewId}/notes/${noteId}`)
  },
}
