import { useQuery } from "@tanstack/react-query"
import { AccountabilityService } from "../../services/accountability.service"
import { accountabilityKeys } from "./query-keys"

export function useOverviewQuery(accountabilityId: string) {
  return useQuery({
    queryKey: accountabilityKeys.overview(accountabilityId),
    queryFn: () => AccountabilityService.getOverview(accountabilityId),
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 60,
  })
}
