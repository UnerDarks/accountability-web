import { useMutation, useQueryClient } from "@tanstack/react-query"
import { AccountabilitySettingsService } from "../../services/accountability-settings.service"
import { accountabilityKeys } from "../queries/query-keys"
import { DocumentSettingsModel } from "../use-document-settings"

export function useUpdateDocumentSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<DocumentSettingsModel> }) =>
      AccountabilitySettingsService.updateDocumentSettings(id, data),
    onSuccess: (updatedData, { id }) => {
      queryClient.setQueryData(accountabilityKeys.settings.documents(id), updatedData)
    },
  })
}
