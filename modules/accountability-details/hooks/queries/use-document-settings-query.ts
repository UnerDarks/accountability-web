import { useQuery } from "@tanstack/react-query"
import { AccountabilitySettingsService } from "../../services/accountability-settings.service"
import { accountabilityKeys } from "./query-keys"

export function useDocumentSettingsQuery(id: string) {
  return useQuery({
    queryKey: accountabilityKeys.settings.documents(id),
    queryFn: () => AccountabilitySettingsService.getDocumentSettings(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  })
}
