import { useMutation, useQueryClient } from "@tanstack/react-query"
import { FileService } from "../../services/file.service"
import { DocumentType } from "../../types/Files"
import { accountabilityKeys } from "../queries/query-keys"

export function useUploadFiles() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      folderId,
      file,
      documentType,
    }: {
      folderId: string
      file: File
      documentType: DocumentType
    }) => FileService.upload(folderId, file, documentType),

    onSuccess: (_, { folderId }) => {
      queryClient.invalidateQueries({ queryKey: accountabilityKeys.files(folderId) })
    },
  })
}
