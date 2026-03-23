import { useQuery } from "@tanstack/react-query"
import { AdminRolesService } from "../../services/admin-roles.service"

export const adminRoleKeys = {
  all:         ["admin", "roles"] as const,
  lists:       () => [...adminRoleKeys.all, "list"] as const,
  permissions: () => ["admin", "permissions", "catalog"] as const,
  rolePerms:   (roleId: string) => ["admin", "roles", roleId, "permissions"] as const,
}

export function useAdminRolesQuery() {
  return useQuery({
    queryKey: adminRoleKeys.lists(),
    queryFn:  AdminRolesService.listRoles,
  })
}

export function useAdminPermissionsCatalogQuery() {
  return useQuery({
    queryKey: adminRoleKeys.permissions(),
    queryFn:  AdminRolesService.listPermissions,
  })
}

export function useRolePermissionsQuery(roleId: string | null) {
  return useQuery({
    queryKey: adminRoleKeys.rolePerms(roleId ?? ""),
    queryFn:  () => AdminRolesService.getPermissionsByRole(roleId!),
    enabled:  !!roleId,
  })
}
