/**
 * FileService — documentos dentro de uma pasta.
 *
 * POST   /accountabilities/folders/{folderId}/documents            → upload
 * GET    /accountabilities/folders/{folderId}/documents            → lista
 * DELETE /accountabilities/folders/{folderId}/documents/{docId}    → remove
 */
import { api } from "@/lib/axios"
import { DocumentType, FileRecord } from "../types/Files"

type DocumentApiResponse = {
  id: string
  folderId: string
  documentType: DocumentType
  fileUrl: string
  fileName: string
  contentType: string
  fileSize: number
  createdBy?: string
  createdAt: string
  hasDocument: boolean
}

function toFileRecord(d: DocumentApiResponse): FileRecord {
  return {
    id: d.id,
    name: d.fileName,
    documentType: d.documentType,
    mimeType: d.contentType,
    size: d.fileSize,
    fileUrl: d.fileUrl,
    folderId: d.folderId,
    createdAt: d.createdAt,
    uploadedBy: d.createdBy,
    hasDocument: d.hasDocument ?? false,
  }
}

export const FileService = {
  async getByFolderId(folderId: string): Promise<FileRecord[]> {
    const { data } = await api.get<DocumentApiResponse[]>(
      `/accountabilities/folders/${folderId}/documents`,
    )
    return data.map(toFileRecord)
  },

  async upload(
    folderId: string,
    file: File,
    documentType: DocumentType,
    onProgress?: (percent: number) => void,
  ): Promise<FileRecord> {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("type", documentType)

    const { data } = await api.post<DocumentApiResponse>(
      `/accountabilities/folders/${folderId}/documents`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: onProgress
          ? (e) => {
              const percent = e.total ? Math.round((e.loaded * 100) / e.total) : 0
              onProgress(percent)
            }
          : undefined,
      },
    )
    return toFileRecord(data)
  },

  async remove(folderId: string, documentId: string): Promise<void> {
    await api.delete(`/accountabilities/folders/${folderId}/documents/${documentId}`)
  },
}
