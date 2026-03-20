import { useQuery } from "@tanstack/react-query"
import { FolderService } from "../../services/folder.service"
import { accountabilityKeys } from "./query-keys"

export function useFoldersQuery(id: string) {
  return useQuery({
    queryKey: accountabilityKeys.folders(id),
    queryFn: () => FolderService.getByAccountabilityId(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  })
}
