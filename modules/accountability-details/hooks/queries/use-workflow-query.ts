import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  WorkflowService,
  ApproveStepPayload,
  RejectStepPayload,
  StartApprovalPayload,
} from "../../services/workflow.service"
import { accountabilityKeys } from "./query-keys"
import { toast } from "sonner"

export const workflowKeys = {
  instance: (accountabilityId: string) =>
    [...accountabilityKeys.detail(accountabilityId), "workflow"] as const,
}

export function useWorkflowQuery(accountabilityId: string, enabled = true) {
  return useQuery({
    queryKey: workflowKeys.instance(accountabilityId),
    queryFn: () => WorkflowService.getByAccountability(accountabilityId),
    enabled: !!accountabilityId && enabled,
    retry: false,
  })
}

export function useApproveStepMutation(accountabilityId: string) {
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
    }) => WorkflowService.approveStep(instanceId, executionId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: workflowKeys.instance(accountabilityId) })
      qc.invalidateQueries({ queryKey: accountabilityKeys.general(accountabilityId) })
      toast.success("Etapa aprovada com sucesso.")
    },
    onError: () => {
      toast.error("Senha incorreta ou você não tem permissão para esta etapa.")
    },
  })
}

export function useRejectStepMutation(accountabilityId: string) {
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
    }) => WorkflowService.rejectStep(instanceId, executionId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: workflowKeys.instance(accountabilityId) })
      qc.invalidateQueries({ queryKey: accountabilityKeys.general(accountabilityId) })
      toast.success("Prestação rejeitada. Retornando para análise.")
    },
    onError: () => {
      toast.error("Não foi possível rejeitar. Tente novamente.")
    },
  })
}

export function useStartApprovalMutation(accountabilityId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: StartApprovalPayload) =>
      WorkflowService.startApproval(accountabilityId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: workflowKeys.instance(accountabilityId) })
      qc.invalidateQueries({ queryKey: accountabilityKeys.general(accountabilityId) })
      toast.success("Fluxo de aprovação iniciado.")
    },
    onError: () => {
      toast.error("Não foi possível iniciar o fluxo de aprovação.")
    },
  })
}
