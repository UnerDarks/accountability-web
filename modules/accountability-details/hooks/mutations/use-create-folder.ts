import { useMutation, useQueryClient } from "@tanstack/react-query"
import { FolderService } from "../../services/folder.service"
import { accountabilityKeys } from "../queries/query-keys"

export function useCreateFolder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ accountabilityId, label, parentId }: { accountabilityId: string; label: string; parentId?: string }) =>
      FolderService.create(accountabilityId, { name: label, parentId }),
    onSuccess: (_, { accountabilityId }) => {
      queryClient.invalidateQueries({ queryKey: accountabilityKeys.folders(accountabilityId) })
    },
  })
}
