import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { AnalysisService } from "../../services/analysis.service"
import { toast } from "sonner"

export const analysisKeys = {
  all: ["analysis"] as const,
  detail: (id: string) => [...analysisKeys.all, id] as const,
  documents: (id: string) => [...analysisKeys.detail(id), "documents"] as const,
  reportDetails: (id: string) => [...analysisKeys.detail(id), "report-details"] as const,
  reviewHistory: (id: string) => [...analysisKeys.detail(id), "review-history"] as const,
  reconciliation: (id: string) => [...analysisKeys.detail(id), "reconciliation"] as const,
  riskScore: (id: string) => [...analysisKeys.detail(id), "risk-score"] as const,
  verifiedDocs: (reviewId: string) => ["verified-docs", reviewId] as const,
  flags: (documentId: string) => ["flags", documentId] as const,
  notes: (reviewId: string) => ["review-notes", reviewId] as const,
  documentLinks: (id: string) => [...analysisKeys.detail(id), "document-links"] as const,
}

export function useReviewAccountabilityQuery(id: string) {
  return useQuery({
    queryKey: analysisKeys.detail(id),
    queryFn: () => AnalysisService.getAccountability(id),
    staleTime: 1000 * 60,
  })
}

export function useReviewDocumentsQuery(id: string) {
  return useQuery({
    queryKey: analysisKeys.documents(id),
    queryFn: () => AnalysisService.getReviewDocuments(id),
    staleTime: 1000 * 30,
  })
}

export function useReviewReportQuery(id: string) {
  return useQuery({
    queryKey: analysisKeys.reportDetails(id),
    queryFn: () => AnalysisService.getReportDetails(id),
    staleTime: 1000 * 60 * 5,
  })
}

export function useReviewHistoryQuery(id: string) {
  return useQuery({
    queryKey: analysisKeys.reviewHistory(id),
    queryFn: () => AnalysisService.getReviewHistory(id),
    staleTime: 1000 * 60,
  })
}

export function useReconciliationQuery(id: string) {
  return useQuery({
    queryKey: analysisKeys.reconciliation(id),
    queryFn: () => AnalysisService.getReconciliation(id),
    // Alinhado com o TTL do cache Caffeine no backend (2 min).
    // O analista não precisa de dados em tempo real aqui; o algoritmo de matching
    // é caro e o resultado muda apenas quando novos documentos são enviados.
    staleTime: 1000 * 60 * 2,
    // Mantém o resultado em memória por 10 min após o componente desmontar —
    // garante que trocar de tab e voltar não dispara novo fetch.
    gcTime: 1000 * 60 * 10,
    // Não refaz o fetch ao focar a janela: o analista abre outras abas do navegador
    // durante a revisão e isso causaria requisições desnecessárias.
    refetchOnWindowFocus: false,
  })
}

export function useRiskScoreQuery(id: string) {
  return useQuery({
    queryKey: analysisKeys.riskScore(id),
    queryFn: () => AnalysisService.getRiskScore(id),
    // Mesma política da reconciliação — as duas queries são chamadas na montagem
    // da página, portanto ambas pre-fetcham antes de qualquer tab ser ativada.
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
  })
}

export function useDocumentFlagsQuery(documentId: string) {
  return useQuery({
    queryKey: analysisKeys.flags(documentId),
    queryFn: () => AnalysisService.getFlags(documentId),
    staleTime: 1000 * 30,
  })
}

export function useVerifiedDocumentsQuery(reviewId: string | undefined) {
  return useQuery({
    queryKey: analysisKeys.verifiedDocs(reviewId ?? ""),
    queryFn: () => AnalysisService.getVerifiedDocuments(reviewId!),
    enabled: !!reviewId,
    staleTime: 1000 * 60,
  })
}

export function useReviewNotesQuery(reviewId: string | undefined) {
  return useQuery({
    queryKey: analysisKeys.notes(reviewId ?? ""),
    queryFn: () => AnalysisService.getNotes(reviewId!),
    enabled: !!reviewId,
    staleTime: 1000 * 30,
  })
}

export function useDocumentLinksQuery(accountabilityId: string) {
  return useQuery({
    queryKey: analysisKeys.documentLinks(accountabilityId),
    queryFn: () => AnalysisService.getDocumentLinks(accountabilityId),
    staleTime: 1000 * 30,
  })
}

export function useCreateDocumentLinkMutation(accountabilityId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: { notaFiscalId: string; receiptId: string; note?: string }) =>
      AnalysisService.createDocumentLink(accountabilityId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: analysisKeys.documentLinks(accountabilityId) })
      toast.success("Vínculo criado com sucesso")
    },
    onError: () => toast.error("Erro ao criar vínculo"),
  })
}

export function useDeleteDocumentLinkMutation(accountabilityId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (linkId: string) => AnalysisService.deleteDocumentLink(accountabilityId, linkId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: analysisKeys.documentLinks(accountabilityId) })
      toast.success("Vínculo removido")
    },
    onError: () => toast.error("Erro ao remover vínculo"),
  })
}
