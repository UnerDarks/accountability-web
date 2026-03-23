import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { AdminAccessService } from "../../services/admin-access.service"
import { adminAccessKeys } from "../queries/use-admin-access-query"

export function useApproveAccessMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, roleId }: { id: string; roleId?: string }) =>
      AdminAccessService.approve(id, roleId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminAccessKeys.list() })
      toast.success("Solicitação aprovada. O usuário receberá o e-mail de configuração.")
    },
    onError: () => toast.error("Erro ao aprovar solicitação."),
  })
}

export function useRejectAccessMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      AdminAccessService.reject(id, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminAccessKeys.list() })
      toast.success("Solicitação rejeitada.")
    },
    onError: () => toast.error("Erro ao rejeitar solicitação."),
  })
}
