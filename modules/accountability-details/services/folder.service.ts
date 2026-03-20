/**
 * FolderService — pastas de organização de documentos da prestação.
 *
 * POST   /accountabilities/{id}/folders                       → cria pasta raiz
 * POST   /accountabilities/{id}/folders  { parentId }        → cria subpasta
 * GET    /accountabilities/{id}/folders                       → lista pastas raiz
 * GET    /accountabilities/{id}/folders/{folderId}/subfolders → lista subpastas
 * DELETE /accountabilities/{id}/folders/{folderId}            → remove pasta
 */
import { api } from "@/lib/axios"
import { FolderRecord } from "../hooks/use-documents"

type FolderApiResponse = {
  id: string
  accountabilityId: string
  parentId?: string | null
  name: string
  documentCount: number
  childCount: number
  createdAt: string
}

function toFolderRecord(f: FolderApiResponse): FolderRecord {
  return {
    id: f.id,
    label: f.name,
    parentId: f.parentId ?? undefined,
    documentCount: f.documentCount,
  }
}

export const FolderService = {
  async getByAccountabilityId(accountabilityId: string): Promise<FolderRecord[]> {
    const { data } = await api.get<FolderApiResponse[]>(
      `/accountabilities/${accountabilityId}/folders`,
    )
    return data.map(toFolderRecord)
  },

  async getSubFolders(accountabilityId: string, parentId: string): Promise<FolderRecord[]> {
    const { data } = await api.get<FolderApiResponse[]>(
      `/accountabilities/${accountabilityId}/folders/${parentId}/subfolders`,
    )
    return data.map(toFolderRecord)
  },

  async create(
    accountabilityId: string,
    payload: { name: string; parentId?: string },
  ): Promise<FolderRecord> {
    const { data } = await api.post<FolderApiResponse>(
      `/accountabilities/${accountabilityId}/folders`,
      payload,
    )
    return toFolderRecord(data)
  },

  async remove(accountabilityId: string, folderId: string): Promise<void> {
    await api.delete(`/accountabilities/${accountabilityId}/folders/${folderId}`)
  },

  async autoOrganize(
    accountabilityId: string,
    strategy: "BY_TYPE" | "BY_DATE" | "BY_SUPPLIER",
  ): Promise<{ strategy: string; foldersCreated: number; documentsMoved: number; folders: FolderRecord[] }> {
    const { data } = await api.post(
      `/accountabilities/${accountabilityId}/auto-organize`,
      { strategy },
    )
    return {
      ...data,
      folders: (data.folders ?? []).map(toFolderRecord),
    }
  },
}
