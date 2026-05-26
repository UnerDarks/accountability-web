import { api } from "@/lib/axios"

export type StepExecutionStatus = "PENDING" | "APPROVED" | "REJECTED" | "SKIPPED"
export type WorkflowInstanceStatus = "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "REJECTED"
export type ApproverRole = "MANAGER" | "FINANCE_DIRECTOR" | "DIRECT"

export type StepExecutionResponse = {
  id: string
  stepOrder: number
  stepName: string
  approverRole: ApproverRole
  status: StepExecutionStatus
  performedBy: string | null
  comment: string | null
  signature: string | null
  executedAt: string | null
}

export type WorkflowInstanceResponse = {
  id: string
  workflowId: string
  workflowName: string
  accountabilityId: string
  status: WorkflowInstanceStatus
  currentStepOrder: number
  startedAt: string
  finishedAt: string | null
  executions: StepExecutionResponse[]
}

export type ApproveStepPayload = {
  signingPassword: string
  comment?: string
}

export type RejectStepPayload = {
  comment: string
}

export type StartApprovalPayload = {
  approverIds: string[]
}

export const WorkflowService = {
  async getByAccountability(accountabilityId: string): Promise<WorkflowInstanceResponse> {
    const { data } = await api.get<WorkflowInstanceResponse>(
      `/accountabilities/${accountabilityId}/workflow-instance`
    )
    return data
  },

  async approveStep(instanceId: string, executionId: string, payload: ApproveStepPayload): Promise<void> {
    await api.post(`/workflow-instances/${instanceId}/executions/${executionId}/approve`, payload)
  },

  async rejectStep(instanceId: string, executionId: string, payload: RejectStepPayload): Promise<void> {
    await api.post(`/workflow-instances/${instanceId}/executions/${executionId}/reject`, payload)
  },

  async startApproval(accountabilityId: string, payload: StartApprovalPayload): Promise<WorkflowInstanceResponse> {
    const { data } = await api.post<WorkflowInstanceResponse>(
      `/accountabilities/${accountabilityId}/start-approval`,
      payload
    )
    return data
  },
}
