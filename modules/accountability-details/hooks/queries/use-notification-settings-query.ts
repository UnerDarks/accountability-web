import { useQuery } from "@tanstack/react-query"
import { AccountabilitySettingsService } from "../../services/accountability-settings.service"
import { accountabilityKeys } from "./query-keys"

export function useNotificationSettingsQuery(id: string) {
  return useQuery({
    queryKey: accountabilityKeys.settings.notifications(id),
    queryFn: () => AccountabilitySettingsService.getNotificationSettings(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  })
}
