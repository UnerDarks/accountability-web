import { useQuery } from "@tanstack/react-query"
import { DashboardService } from "../services/dashboard.service"

export const dashboardKeys = {
  all: ["dashboard"] as const,
}

export function useDashboardQuery() {
  return useQuery({
    queryKey: dashboardKeys.all,
    queryFn:  DashboardService.get,
    staleTime: 1000 * 60 * 2, // 2 min
  })
}
