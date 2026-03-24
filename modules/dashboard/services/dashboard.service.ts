import { api } from "@/lib/axios"
import { DashboardData } from "../model/DashboardModel"

export const DashboardService = {
  async get(): Promise<DashboardData> {
    const { data } = await api.get<DashboardData>("/dashboard")
    return data
  },
}
