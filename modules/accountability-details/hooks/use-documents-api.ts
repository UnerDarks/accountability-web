"use client"

import { useCallback } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { useFoldersQuery } from "./queries/use-folders-query"
import { useCreateFolder } from "./mutations/use-create-folder"
import { FileService } from "../services/file.service"
import { DocumentType } from "../types/Files"
import { accountabilityKeys } from "./queries/query-keys"

/**
 * Wires all folder/file API operations for AccountabilityPanel.
 */
export function useDocumentsApi(accountabilityId: string) {
  const queryClient = useQueryClient()

  // ─── Folders (server state) ──────────────────────────────────────────────
  const foldersQuery = useFoldersQuery(accountabilityId)
  const folders = foldersQuery.data ?? []

  const createFolderMutation = useCreateFolder()

  // ─── Actions ─────────────────────────────────────────────────────────────

  const addFolder = useCallback(
    (label: string, parentId?: string) => {
      createFolderMutation.mutate({ accountabilityId, label, parentId })
    },
    [accountabilityId, createFolderMutation],
  )

  const uploadSingleFile = useCallback(
    async (
      file: File,
      folderId: string,
      documentType: DocumentType,
      onProgress?: (percent: number) => void,
    ) => {
      await FileService.upload(folderId, file, documentType, onProgress)
      queryClient.invalidateQueries({ queryKey: accountabilityKeys.files(folderId) })
    },
    [queryClient],
  )

  /** Returns file count for a folder.
   *  Prefers the `documentCount` from the folder record (from server),
   *  falls back to React Query cache if the folder has been opened this session. */
  const getFolderCount = useCallback(
    (folderId: string) => {
      const folder = folders.find((f) => f.id === folderId)
      if (folder?.documentCount !== undefined) return folder.documentCount

      // Fall back to cached query data if available
      const cached = queryClient.getQueryData<unknown[]>(
        accountabilityKeys.files(folderId),
      )
      return cached?.length ?? 0
    },
    [folders, queryClient],
  )

  return {
    folders,
    isLoadingFolders: foldersQuery.isLoading,
    addFolder,
    uploadSingleFile,
    getFolderCount,
  }
}
