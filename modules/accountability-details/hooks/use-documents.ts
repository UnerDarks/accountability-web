"use client"

import { useState } from "react"
import { files as initialFiles } from "../constant/files"
import { folders as initialFoldersConst } from "../constant/folder"
import { FileRecord } from "../types/Files"
import { UploadFile } from "../types/upload-file"
import { formatBytes } from "@/utils/format-bytes"
import { formatDate } from "@/utils/format-date"

export type FolderRecord = {
  id: string
  label: string
  parentId?: string
  documentCount?: number
}

export function useDocuments() {
  const [files, setFiles] = useState<FileRecord[]>(initialFiles)
  const [folders, setFolders] = useState<FolderRecord[]>(
    initialFoldersConst.map(({ id, label }) => ({ id, label }))
  )

  function addFiles(uploadFiles: UploadFile[], folderId: string) {
    const newFiles: FileRecord[] = uploadFiles.map((uf) => ({
      id: crypto.randomUUID(),
      name: uf.file.name,
      type: uf.file.name.split(".").pop()?.toUpperCase() ?? "FILE",
      size: formatBytes(uf.file.size),
      date: formatDate(Date.now()),
      folderId,
    }))
    setFiles((prev) => [...prev, ...newFiles])
  }

  function removeFile(id: string) {
    setFiles((prev) => prev.filter((f) => f.id !== id))
  }

  function addFolder(label: string, parentId?: string) {
    const base = label.toLowerCase().replace(/\s+/g, "-")
    const id = parentId ? `${parentId}__${base}` : base
    if (folders.some((f) => f.id === id)) return
    setFolders((prev) => [...prev, { id, label, parentId }])
  }

  function getFilesByFolder(folderId: string): FileRecord[] {
    return files.filter((f) => f.folderId === folderId)
  }

  function getFolderCount(folderId: string): number {
    return files.filter((f) => f.folderId === folderId).length
  }

  return {
    files,
    folders,
    addFiles,
    removeFile,
    addFolder,
    getFilesByFolder,
    getFolderCount,
  }
}
