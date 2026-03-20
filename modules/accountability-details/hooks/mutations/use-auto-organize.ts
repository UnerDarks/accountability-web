"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { FolderService } from "../../services/folder.service"
import { accountabilityKeys } from "../queries/query-keys"

export type OrganizeStrategy = "BY_TYPE" | "BY_DATE" | "BY_SUPPLIER"

export function useAutoOrganize(accountabilityId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (strategy: OrganizeStrategy) =>
      FolderService.autoOrganize(accountabilityId, strategy),
    onSuccess: () => {
      // Refetch folders and overview so the UI reflects the new structure
      queryClient.invalidateQueries({ queryKey: accountabilityKeys.folders(accountabilityId) })
      queryClient.invalidateQueries({ queryKey: accountabilityKeys.overview(accountabilityId) })
    },
  })
}
