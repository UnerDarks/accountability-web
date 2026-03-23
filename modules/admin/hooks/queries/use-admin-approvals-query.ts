import { useQuery } from "@tanstack/react-query"
import { AdminApprovalsService } from "../../services/admin-approvals.service"

export const adminApprovalKeys = {
  all:     ["admin", "approvals"] as const,
  pending: () => [...adminApprovalKeys.all, "pending"] as const,
}

export function usePendingApprovalsQuery() {
  return useQuery({
    queryKey: adminApprovalKeys.pending(),
    queryFn:  AdminApprovalsService.getPending,
    refetchInterval: 30_000,
  })
}
