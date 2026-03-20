import { useQuery } from "@tanstack/react-query"
import { accountabilityKeys } from "./query-keys"
import { AccountabilityService } from "../../services/accountability.service"

export function useGeneralSettingsQuery(id: string) {
  return useQuery({
    queryKey: accountabilityKeys.general(id),
    queryFn: () => AccountabilityService.getById(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  })
}
