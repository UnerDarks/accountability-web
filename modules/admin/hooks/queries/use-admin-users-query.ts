import { useQuery } from "@tanstack/react-query"
import { AdminUsersService } from "../../services/admin-users.service"

export const adminUserKeys = {
  all:   ["admin", "users"] as const,
  lists: () => [...adminUserKeys.all, "list"] as const,
}

export function useAdminUsersQuery() {
  return useQuery({
    queryKey: adminUserKeys.lists(),
    queryFn:  AdminUsersService.listAll,
  })
}
