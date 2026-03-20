import { useQuery } from "@tanstack/react-query"
import { AccountabilitySettingsService } from "../../services/accountability-settings.service"
import { accountabilityKeys } from "./query-keys"

export function useValidationSettingsQuery(id: string) {
  return useQuery({
    queryKey: accountabilityKeys.settings.validations(id),
    queryFn: () => AccountabilitySettingsService.getValidationSettings(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  })
}
