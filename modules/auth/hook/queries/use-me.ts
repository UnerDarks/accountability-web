"use client"

import { useQuery } from "@tanstack/react-query"
import { SettingsService } from "@/modules/settings/services/settings.service"
import { authKeys } from "../../keys/auth.keys"

export function useMeQuery() {
  return useQuery({
    queryKey: authKeys.user(),
    queryFn: SettingsService.getMe,
    staleTime: 0,
    retry: 1,
  })
}
