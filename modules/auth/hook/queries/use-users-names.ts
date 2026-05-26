"use client"

import { useQuery } from "@tanstack/react-query"
import { SettingsService } from "@/modules/settings/services/settings.service"

export function useUsersNamesQuery() {
  return useQuery({
    queryKey: ["users", "names"],
    queryFn: SettingsService.listUserNames,
    staleTime: 1000 * 60 * 5,
  })
}
