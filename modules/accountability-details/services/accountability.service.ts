import { api } from "@/lib/axios"
import { AccountabilityModel } from "@/modules/accountability/model/AccountabilityModel"
import type { AccountabilityHistoricModel, HistoryActor } from "../model/AccountabilityHistoricModel"
import type { AccountabilityCommentModel } from "../model/AccountabilityCommentModel"
import type { AccountabilityOverviewModel } from "../model/AccountabilityOverviewModel"
import type { AccountabilityReportDetailsModel } from "../model/AccountabilityReportDetailsModel"

// Raw shape returned by the backend (dates as ISO strings)
type AccountabilityApiResponse = Omit<AccountabilityModel, "startDate" | "endDate" | "createdAt" | "updatedAt"> & {
  startDate: string
  endDate: string
  createdAt: string
  updatedAt: string
}

function toModel(d: AccountabilityApiResponse): AccountabilityModel {
  return {
    ...d,
    startDate:  d.startDate  ? new Date(d.startDate).getTime()  : 0,
    endDate:    d.endDate    ? new Date(d.endDate).getTime()    : 0,
    createdAt:  d.createdAt  ? new Date(d.createdAt).getTime()  : 0,
    updatedAt:  d.updatedAt  ? new Date(d.updatedAt).getTime()  : 0,
  }
}

// ─── Comment raw API shape ───────────────────────────────────────────────────
type CommentApiResponse = Omit<AccountabilityCommentModel, "createdAt"> & {
  createdAt: string
}

function toCommentModel(d: CommentApiResponse): AccountabilityCommentModel {
  return {
    ...d,
    authorRole: d.authorRole as HistoryActor,
    createdAt: d.createdAt ? new Date(d.createdAt).getTime() : 0,
  }
}

// ─── Historic raw API shape ──────────────────────────────────────────────────
type HistoricApiResponse = Omit<AccountabilityHistoricModel, "createdAt"> & {
  createdAt: string
}

function toHistoricModel(d: HistoricApiResponse): AccountabilityHistoricModel {
  return {
    ...d,
    actorRole: d.actorRole as HistoryActor,
    createdAt: d.createdAt ? new Date(d.createdAt).getTime() : 0,
  }
}

export const AccountabilityService = {
  async getById(id: string): Promise<AccountabilityModel> {
    const { data } = await api.get<AccountabilityApiResponse>(`/accountabilities/${id}`)
    return toModel(data)
  },

  async getComments(id: string): Promise<AccountabilityCommentModel[]> {
    const { data } = await api.get<CommentApiResponse[]>(`/accountabilities/${id}/comments`)
    return data.map(toCommentModel)
  },

  async addComment(id: string, content: string): Promise<AccountabilityCommentModel> {
    const { data } = await api.post<CommentApiResponse>(`/accountabilities/${id}/comments`, { content })
    return toCommentModel(data)
  },

  async getHistoric(id: string): Promise<AccountabilityHistoricModel[]> {
    const { data } = await api.get<HistoricApiResponse[]>(`/accountabilities/${id}/historic`)
    return data.map(toHistoricModel)
  },

  async getOverview(id: string): Promise<AccountabilityOverviewModel> {
    const { data } = await api.get<AccountabilityOverviewModel>(`/accountabilities/${id}/overview`)
    return data
  },

  async getReportDetails(id: string): Promise<AccountabilityReportDetailsModel[]> {
    const { data } = await api.get<AccountabilityReportDetailsModel[]>(`/accountabilities/${id}/report-details`)
    return data
  },

  async update(id: string, payload: Partial<AccountabilityModel>): Promise<AccountabilityModel> {
    // Convert timestamp back to ISO string before sending
    const body: Record<string, unknown> = { ...payload }
    if (typeof payload.startDate === "number") {
      body.startDate = new Date(payload.startDate).toISOString()
    }
    if (typeof payload.endDate === "number") {
      body.endDate = new Date(payload.endDate).toISOString()
    }
    const { data } = await api.put<AccountabilityApiResponse>(`/accountabilities/${id}`, body)
    return toModel(data)
  },

  async submit(id: string): Promise<void> {
    await api.post(`/accountabilities/${id}/submit`)
  },

  async linkDocumentToReportLine(documentId: string, reportLineId: string): Promise<void> {
    await api.post(`/accountabilities/documents/${documentId}/mark-matched`, { reportLineId })
  },
}
