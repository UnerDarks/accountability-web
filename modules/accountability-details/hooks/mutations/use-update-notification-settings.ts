import { useMutation, useQueryClient } from "@tanstack/react-query"
import { AccountabilitySettingsService } from "../../services/accountability-settings.service"
import { accountabilityKeys } from "../queries/query-keys"
import { NotificationSettingsModel } from "../use-notification-settings"

export function useUpdateNotificationSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<NotificationSettingsModel> }) =>
      AccountabilitySettingsService.updateNotificationSettings(id, data),
    onSuccess: (updatedData, { id }) => {
      queryClient.setQueryData(accountabilityKeys.settings.notifications(id), updatedData)
    },
  })
}
