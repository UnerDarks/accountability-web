import { useQuery } from "@tanstack/react-query"
import { FileService } from "../../services/file.service"
import { accountabilityKeys } from "./query-keys"

export function useFilesQuery(folderId: string) {
  return useQuery({
    queryKey: accountabilityKeys.files(folderId),
    queryFn: () => FileService.getByFolderId(folderId),
    enabled: !!folderId,
    staleTime: 1000 * 60 * 2,
  })
}
