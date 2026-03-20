import { useMutation, useQueryClient } from "@tanstack/react-query"
import { AccountabilitySettingsService } from "../../services/accountability-settings.service"
import { accountabilityKeys } from "../queries/query-keys"
import { ValidationSettingsModel } from "../use-validation-settings"

export function useUpdateValidationSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ValidationSettingsModel> }) =>
      AccountabilitySettingsService.updateValidationSettings(id, data),
    onSuccess: (updatedData, { id }) => {
      queryClient.setQueryData(accountabilityKeys.settings.validations(id), updatedData)
    },
  })
}
