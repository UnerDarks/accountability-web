import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  AdminApprovalsService,
  ApproveStepPayload,
  RejectStepPayload,
} from "../../services/admin-approvals.service"
import { adminApprovalKeys } from "../queries/use-admin-approvals-query"

export function useAdminApproveStepMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      instanceId,
      executionId,
      payload,
    }: {
      instanceId: string
      executionId: string
      payload: ApproveStepPayload
    }) => AdminApprovalsService.approveStep(instanceId, executionId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminApprovalKeys.pending() })
      toast.success("Etapa aprovada com sucesso.")
    },
    onError: () => toast.error("Senha incorreta ou sem permissão para esta etapa."),
  })
}

export function useAdminRejectStepMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      instanceId,
      executionId,
      payload,
    }: {
      instanceId: string
      executionId: string
      payload: RejectStepPayload
    }) => AdminApprovalsService.rejectStep(instanceId, executionId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminApprovalKeys.pending() })
      toast.success("Prestação rejeitada.")
    },
    onError: () => toast.error("Não foi possível rejeitar. Tente novamente."),
  })
}
