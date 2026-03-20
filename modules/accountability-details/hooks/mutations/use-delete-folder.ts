import { useMutation, useQueryClient } from "@tanstack/react-query"
import { FolderService } from "../../services/folder.service"
import { accountabilityKeys } from "../queries/query-keys"

export function useDeleteFolder(accountabilityId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (folderId: string) => FolderService.remove(accountabilityId, folderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: accountabilityKeys.folders(accountabilityId) })
    },
  })
}
