import { useQuery } from "@tanstack/react-query"
import { AccountabilityService } from "../../services/accountability.service"
import { accountabilityKeys } from "./query-keys"

export function useReportDetailsQuery(accountabilityId: string) {
  return useQuery({
    queryKey: accountabilityKeys.reportDetails(accountabilityId),
    queryFn: () => AccountabilityService.getReportDetails(accountabilityId),
    staleTime: 1000 * 60,
  })
}
