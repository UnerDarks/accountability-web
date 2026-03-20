import { useMutation, useQueryClient } from "@tanstack/react-query"
import { AnalysisService, type AddFlagPayload } from "../../services/analysis.service"
import { analysisKeys } from "../queries/use-review-query"
import { accountabilityKeys } from "@/modules/accountability/hooks/mutations/use-create-accountability"

export function useCompleteReview(accountabilityId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (reviewId: string) => AnalysisService.completeReview(reviewId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: analysisKeys.detail(accountabilityId) })
      qc.invalidateQueries({ queryKey: accountabilityKeys.lists() })
    },
  })
}

export function useReturnToFinance(accountabilityId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ reviewId, comment }: { reviewId: string; comment: string }) =>
      AnalysisService.returnToFinance(reviewId, comment),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: analysisKeys.detail(accountabilityId) })
      qc.invalidateQueries({ queryKey: accountabilityKeys.lists() })
    },
  })
}

export function useRejectReview(accountabilityId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ reviewId, comment }: { reviewId: string; comment: string }) =>
      AnalysisService.reject(reviewId, comment),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: analysisKeys.detail(accountabilityId) })
      qc.invalidateQueries({ queryKey: accountabilityKeys.lists() })
    },
  })
}

export function useAddFlag(accountabilityId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ documentId, payload }: { documentId: string; payload: AddFlagPayload }) =>
      AnalysisService.addFlag(documentId, payload),
    onSuccess: (_, { documentId }) => {
      qc.invalidateQueries({ queryKey: analysisKeys.flags(documentId) })
      qc.invalidateQueries({ queryKey: analysisKeys.documents(accountabilityId) })
    },
  })
}

export function useResolveFlag(documentId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ flagId, resolution }: { flagId: string; resolution?: string }) =>
      AnalysisService.resolveFlag(documentId, flagId, resolution),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: analysisKeys.flags(documentId) })
    },
  })
}

export function useIgnoreFlag(documentId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (flagId: string) => AnalysisService.ignoreFlag(documentId, flagId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: analysisKeys.flags(documentId) })
    },
  })
}

export function useMarkDocumentVerified(reviewId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (documentId: string) => AnalysisService.markDocumentVerified(reviewId, documentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: analysisKeys.verifiedDocs(reviewId) })
    },
  })
}

export function useUnmarkDocumentVerified(reviewId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (documentId: string) => AnalysisService.unmarkDocumentVerified(reviewId, documentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: analysisKeys.verifiedDocs(reviewId) })
    },
  })
}

export function useAddNote(reviewId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (content: string) => AnalysisService.addNote(reviewId, content),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: analysisKeys.notes(reviewId) })
    },
  })
}

export function useDeleteNote(reviewId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (noteId: string) => AnalysisService.deleteNote(reviewId, noteId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: analysisKeys.notes(reviewId) })
    },
  })
}
