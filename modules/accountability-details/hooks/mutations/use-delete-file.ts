import { useMutation, useQueryClient } from "@tanstack/react-query"
import { FileService } from "../../services/file.service"
import { accountabilityKeys } from "../queries/query-keys"

export function useDeleteFile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ folderId, fileId }: { folderId: string; fileId: string }) =>
      FileService.remove(folderId, fileId),

    onSuccess: (_, { folderId }) => {
      queryClient.invalidateQueries({ queryKey: accountabilityKeys.files(folderId) })
    },
  })
}
