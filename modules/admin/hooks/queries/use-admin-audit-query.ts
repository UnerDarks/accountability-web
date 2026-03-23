import { useQuery } from "@tanstack/react-query"
import { AdminAuditService, AuditFilters } from "../../services/admin-audit.service"

export const adminAuditKeys = {
  all:  ["admin", "audit"] as const,
  list: (f: AuditFilters) => [...adminAuditKeys.all, "list", f] as const,
}

export function useAdminAuditQuery(filters: AuditFilters) {
  return useQuery({
    queryKey: adminAuditKeys.list(filters),
    queryFn:  () => AdminAuditService.list(filters),
    placeholderData: (prev) => prev,
  })
}
