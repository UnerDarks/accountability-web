import { useMutation, useQueryClient } from "@tanstack/react-query"
import { AccountabilityService } from "../../services/accountability.service"
import { accountabilityKeys } from "../queries/query-keys"
import { toast } from "sonner"

export function useLinkDocumentToReport(folderId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ documentId, reportLineId }: { documentId: string; reportLineId: string }) =>
      AccountabilityService.linkDocumentToReportLine(documentId, reportLineId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: accountabilityKeys.files(folderId) })
      toast.success("Documento vinculado ao relatório")
    },
    onError: () => toast.error("Erro ao vincular documento"),
  })
}
