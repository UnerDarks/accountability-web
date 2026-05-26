import { api } from "@/lib/axios"
import { ProjectModel, ProjectStatus } from "../model/ProjectModel"

export type CreateProjectPayload = {
  name: string
  description?: string
  status?: ProjectStatus
  responsibleName?: string
  responsibleEmail?: string
  startDate?: string
  endDate?: string
  budget?: number
}

export type UpdateProjectPayload = CreateProjectPayload

export const ProjectService = {
  async listAll(): Promise<ProjectModel[]> {
    const { data } = await api.get<ProjectModel[]>("/projects")
    return data
  },

  async listActive(): Promise<ProjectModel[]> {
    const { data } = await api.get<ProjectModel[]>("/projects/active")
    return data
  },

  async getById(id: string): Promise<ProjectModel> {
    const { data } = await api.get<ProjectModel>(`/projects/${id}`)
    return data
  },

  async create(payload: CreateProjectPayload): Promise<ProjectModel> {
    const { data } = await api.post<ProjectModel>("/projects", payload)
    return data
  },

  async update(id: string, payload: UpdateProjectPayload): Promise<ProjectModel> {
    const { data } = await api.put<ProjectModel>(`/projects/${id}`, payload)
    return data
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/projects/${id}`)
  },
}
