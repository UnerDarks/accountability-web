import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  AdminRolesService,
  CreateRolePayload,
  UpdateRolePayload,
  CreatePermissionPayload,
} from "../../services/admin-roles.service"
import { adminRoleKeys } from "../queries/use-admin-roles-query"

export function useCreateRoleMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateRolePayload) => AdminRolesService.createRole(payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: adminRoleKeys.lists() }); toast.success("Role criada.") },
    onError: () => toast.error("Erro ao criar role."),
  })
}

export function useUpdateRoleMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateRolePayload }) =>
      AdminRolesService.updateRole(id, payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: adminRoleKeys.lists() }); toast.success("Role atualizada.") },
    onError: () => toast.error("Erro ao atualizar role."),
  })
}

export function useDeleteRoleMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => AdminRolesService.deleteRole(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: adminRoleKeys.lists() }); toast.success("Role removida.") },
    onError: () => toast.error("Não foi possível remover a role."),
  })
}

export function useAssignPermissionToRoleMutation(roleId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (permissionId: string) =>
      AdminRolesService.assignPermissionToRole(roleId, permissionId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminRoleKeys.rolePerms(roleId) })
      toast.success("Permissão atribuída.")
    },
    onError: () => toast.error("Erro ao atribuir permissão."),
  })
}

export function useRemovePermissionFromRoleMutation(roleId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (permissionId: string) =>
      AdminRolesService.removePermissionFromRole(roleId, permissionId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminRoleKeys.rolePerms(roleId) })
      toast.success("Permissão removida.")
    },
    onError: () => toast.error("Erro ao remover permissão."),
  })
}

export function useCreatePermissionMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreatePermissionPayload) => AdminRolesService.createPermission(payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: adminRoleKeys.permissions() }); toast.success("Permissão criada.") },
    onError: () => toast.error("Erro ao criar permissão."),
  })
}

export function useDeletePermissionMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => AdminRolesService.deletePermission(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: adminRoleKeys.permissions() }); toast.success("Permissão removida.") },
    onError: () => toast.error("Erro ao remover permissão."),
  })
}
