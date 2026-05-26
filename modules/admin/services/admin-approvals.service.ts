import { api } from "@/lib/axios"
import {
  WorkflowInstanceResponse,
  ApproveStepPayload,
  RejectStepPayload,
} from "@/modules/accountability-details/services/workflow.service"

export type { WorkflowInstanceResponse, ApproveStepPayload, RejectStepPayload }

export const AdminApprovalsService = {
  async getPending(): Promise<WorkflowInstanceResponse[]> {
    const { data } = await api.get<WorkflowInstanceResponse[]>("/workflow-instances/pending")
    return data
  },

  async approveStep(
    instanceId: string,
    executionId: string,
    payload: ApproveStepPayload,
  ): Promise<void> {
    await api.post(
      `/workflow-instances/${instanceId}/executions/${executionId}/approve`,
      payload,
    )
  },

  async rejectStep(
    instanceId: string,
    executionId: string,
    payload: RejectStepPayload,
  ): Promise<void> {
    await api.post(
      `/workflow-instances/${instanceId}/executions/${executionId}/reject`,
      payload,
    )
  },
}
