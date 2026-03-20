"use client"

import { useCallback, useState } from "react"
import { UploadFile } from "../types/upload-file"
import { DocumentType } from "../types/Files"
import { totalSize } from "../utils/total-size"

export function useUploadFiles() {
  const [files, setFiles] = useState<UploadFile[]>([])
  const [folder, setFolder] = useState("")
  const [documentType, setDocumentType] = useState<DocumentType | "">("")

  const addFiles = useCallback((accepted: globalThis.File[]) => {
    const newFiles: UploadFile[] = accepted.map((file) => ({
      id: crypto.randomUUID(),
      file,
      progress: 100,
      status: "done" as const,
    }))
    setFiles((prev) => [...prev, ...newFiles])
  }, [])

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id))
  }, [])

  const reset = useCallback(() => {
    setFiles([])
    setFolder("")
    setDocumentType("")
  }, [])

  return {
    files,
    folder,
    setFolder,
    documentType,
    setDocumentType,
    addFiles,
    removeFile,
    reset,
    totalSize: totalSize(files),
    hasFiles: files.length > 0,
    isReady: files.length > 0 && folder !== "" && documentType !== "",
  }
}
