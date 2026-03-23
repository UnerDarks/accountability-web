import { useQuery } from "@tanstack/react-query"
import { AdminAccessService } from "../../services/admin-access.service"

export const adminAccessKeys = {
  all:     ["admin", "access-requests"] as const,
  list:    () => [...adminAccessKeys.all, "list"] as const,
}

export function useAdminAccessRequestsQuery() {
  return useQuery({
    queryKey: adminAccessKeys.list(),
    queryFn:  AdminAccessService.listAll,
    refetchInterval: 30_000,
  })
}
