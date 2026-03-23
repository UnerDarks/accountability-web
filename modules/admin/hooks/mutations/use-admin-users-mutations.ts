import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { AdminUsersService, CreateUserPayload, UpdateUserPayload } from "../../services/admin-users.service"
import { UserRole } from "../../model/UserModel"
import { adminUserKeys } from "../queries/use-admin-users-query"

export function useCreateUserMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateUserPayload) => AdminUsersService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminUserKeys.lists() })
      toast.success("Usuário criado com sucesso.")
    },
    onError: () => toast.error("Erro ao criar usuário."),
  })
}

export function useUpdateUserMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateUserPayload }) =>
      AdminUsersService.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminUserKeys.lists() })
      toast.success("Usuário atualizado com sucesso.")
    },
    onError: () => toast.error("Erro ao atualizar usuário."),
  })
}

export function useChangeRoleMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: UserRole }) =>
      AdminUsersService.changeRole(id, role),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminUserKeys.lists() })
      toast.success("Papel do usuário alterado.")
    },
    onError: () => toast.error("Erro ao alterar papel do usuário."),
  })
}

export function useDeleteUserMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => AdminUsersService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminUserKeys.lists() })
      toast.success("Usuário removido.")
    },
    onError: () => toast.error("Não foi possível remover o usuário."),
  })
}
