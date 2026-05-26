"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { formatBytes } from "@/utils/format-bytes"
import { FolderRecord } from "@/modules/accountability-details/hooks/use-documents"
import { useUploadFiles } from "@/modules/accountability-details/hooks/use-upload-files"
import { UploadFile } from "@/modules/accountability-details/types/upload-file"
import { DOCUMENT_TYPE_LABELS, DocumentType } from "@/modules/accountability-details/types/Files"
import { FileText, FolderOpen, Info, Upload, X, CheckCircle2, AlertCircle, Loader2, RefreshCw } from "lucide-react"
import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"

const DOCUMENT_TYPES: { value: DocumentType; label: string; description: string }[] = [
  { value: "NOTA_FISCAL",        label: "Nota Fiscal",      description: "NF-e, NFS-e, CT-e" },
  { value: "RECEIPT",            label: "Recibo",           description: "Comprovante de pagamento" },
  { value: "BANK_STATEMENT",     label: "Extrato Bancário", description: "Extrato de conta ou cartão" },
  { value: "SUPPORTING_DOCUMENT", label: "Doc. de Suporte", description: "Acordo, folha de pagamento..." },
]

type FileUploadState = {
  status: "pending" | "uploading" | "done" | "error"
  progress: number
  errorMessage?: string
}

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  uploadFile: (
    file: File,
    folderId: string,
    documentType: DocumentType,
    onProgress: (percent: number) => void,
  ) => Promise<void>
  folders: FolderRecord[]
}

export function UploadFilesDialog({ open, onOpenChange, uploadFile, folders }: Props) {
  const {
    files,
    folder,
    setFolder,
    documentType,
    setDocumentType,
    addFiles,
    removeFile,
    reset,
    totalSize,
    hasFiles,
    isReady,
  } = useUploadFiles()

  const BATCH_SIZE = 3

  const [uploadStates, setUploadStates] = useState<Record<string, FileUploadState>>({})
  const isUploading = Object.values(uploadStates).some((s) => s.status === "uploading")
  const allDone = hasFiles && Object.values(uploadStates).length === files.length &&
    Object.values(uploadStates).every((s) => s.status === "done" || s.status === "error")
  const hasErrors = Object.values(uploadStates).some((s) => s.status === "error")

  const onDrop = useCallback(
    (accepted: globalThis.File[]) => {
      addFiles(accepted)
    },
    [addFiles]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "text/xml": [".xml"],
      "application/xml": [".xml"],
    },
    maxSize: 10 * 1024 * 1024,
    disabled: isUploading || allDone,
  })

  function setFileState(id: string, patch: Partial<FileUploadState>) {
    setUploadStates((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? { status: "pending", progress: 0 }), ...patch },
    }))
  }

  async function uploadOne(uploadFileItem: UploadFile) {
    setFileState(uploadFileItem.id, { status: "uploading", progress: 0 })
    try {
      await uploadFile(
        uploadFileItem.file,
        folder,
        documentType as DocumentType,
        (percent) => setFileState(uploadFileItem.id, { progress: percent }),
      )
      setFileState(uploadFileItem.id, { status: "done", progress: 100 })
    } catch {
      setFileState(uploadFileItem.id, { status: "error", errorMessage: "Falha no envio" })
    }
  }

  async function uploadBatched(targets: UploadFile[]) {
    for (let i = 0; i < targets.length; i += BATCH_SIZE) {
      const batch = targets.slice(i, i + BATCH_SIZE)
      await Promise.all(batch.map(uploadOne))
    }
  }

  async function handleSubmit() {
    if (!isReady || isUploading) return

    const initialStates: Record<string, FileUploadState> = {}
    files.forEach((f) => { initialStates[f.id] = { status: "pending", progress: 0 } })
    setUploadStates(initialStates)

    await uploadBatched(files)
  }

  async function handleRetry(uploadFileItem: UploadFile) {
    if (isUploading) return
    await uploadOne(uploadFileItem)
  }

  function handleClose() {
    if (isUploading) return
    reset()
    setUploadStates({})
    onOpenChange(false)
  }

  const successCount = Object.values(uploadStates).filter((s) => s.status === "done").length
  const errorCount   = Object.values(uploadStates).filter((s) => s.status === "error").length

  // Auto-close only when every file succeeded (none failed)
  const handleAutoClose = useCallback(() => {
    setTimeout(() => {
      reset()
      setUploadStates({})
      onOpenChange(false)
    }, 1200)
  }, [reset, onOpenChange])

  if (allDone && !hasErrors) {
    handleAutoClose()
  }

  const showFileList = hasFiles
  const uploadingPhase = isUploading || allDone

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="md:max-w-2xl w-full max-h-[80vh] flex flex-col overflow-hidden rounded-2xl p-0">
        <DialogHeader className="flex h-14 flex-row items-center border-b border-border px-5">
          <DialogTitle className="font-semibold">Enviar Documentos</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-5 px-5 overflow-hidden">
          {/* Pasta de destino */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Salvar em</Label>
            <Select value={folder} onValueChange={(v) => v !== null && setFolder(v)} disabled={uploadingPhase}>
              <SelectTrigger className="h-10 rounded-lg border-border bg-muted text-sm font-medium">
                <div className="flex items-center gap-2">
                  <FolderOpen className="h-4 w-4" />
                  <SelectValue>
                    {folders.find((v) => v.id === folder)?.label ?? "Selecione uma pasta"}
                  </SelectValue>
                </div>
              </SelectTrigger>
              <SelectContent>
                {folders
                  .filter((f) => !f.parentId)
                  .map((root) => {
                    const children = folders.filter((f) => f.parentId === root.id)
                    return (
                      <>
                        <SelectItem key={root.id} value={root.id}>
                          {root.label}
                        </SelectItem>
                        {children.map((sub) => (
                          <SelectItem key={sub.id} value={sub.id}>
                            <span className="text-muted-foreground">└ </span>
                            {sub.label}
                          </SelectItem>
                        ))}
                      </>
                    )
                  })}
              </SelectContent>
            </Select>
          </div>

          {/* Tipo de documento */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Tipo de documento</Label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {DOCUMENT_TYPES.map((dt) => (
                <button
                  key={dt.value}
                  type="button"
                  onClick={() => !uploadingPhase && setDocumentType(dt.value)}
                  disabled={uploadingPhase}
                  className={cn(
                    "flex flex-col items-start gap-0.5 rounded-xl border px-3 py-2.5 text-left transition-all",
                    documentType === dt.value
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-border bg-muted/50 hover:bg-muted",
                    uploadingPhase && "pointer-events-none opacity-60"
                  )}
                >
                  <span className="text-xs font-semibold">{dt.label}</span>
                  <span className={cn(
                    "text-[10px] leading-tight",
                    documentType === dt.value ? "text-blue-500" : "text-muted-foreground"
                  )}>
                    {dt.description}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Dropzone — hidden while uploading */}
        {!uploadingPhase && (
          <div className="flex flex-col gap-2 px-4">
            <div
              {...getRootProps()}
              role="button"
              tabIndex={0}
              className={cn(
                "flex h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-[1.5px] border-dashed transition-all",
                isDragActive
                  ? "scale-[1.01] border-blue-400 bg-blue-50"
                  : "border-border bg-muted"
              )}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                <Upload className="h-5 w-5 text-blue-600" />
              </div>
              <p className="text-sm font-semibold">Arraste os arquivos aqui</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={(e) => e.stopPropagation()}
                className="h-7 rounded-lg px-3 text-xs"
              >
                Selecionar arquivos
              </Button>
              <Input {...getInputProps()} className="hidden" />
            </div>

            <div className="flex items-center gap-1.5">
              <Info className="h-4 w-4 shrink-0 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">
                PDF, JPG, PNG, XML · Máximo 10MB por arquivo
              </p>
            </div>
          </div>
        )}

        {/* File list */}
        <div className="mt-4 flex flex-col px-4">
          <p className="mb-2 text-xs font-medium text-muted-foreground">
            {uploadingPhase ? "Progresso do envio" : "Arquivos selecionados"}
          </p>

          {showFileList ? (
            <div className="max-h-48 overflow-y-auto flex flex-col gap-1.5">
              {files.map((uploadFileItem) => {
                const state = uploadStates[uploadFileItem.id]
                const status = state?.status ?? "pending"
                const progress = state?.progress ?? 0

                return (
                  <div
                    key={uploadFileItem.id}
                    className={cn(
                      "flex flex-col gap-1.5 rounded-lg border px-3 py-2 transition-colors",
                      status === "done" && "border-green-200 bg-green-50",
                      status === "error" && "border-red-200 bg-red-50",
                      status === "uploading" && "border-blue-200 bg-blue-50",
                      status === "pending" && "border-border",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <FileText className={cn(
                        "h-4 w-4 shrink-0",
                        status === "done" ? "text-green-500" :
                        status === "error" ? "text-red-500" :
                        status === "uploading" ? "text-blue-500" :
                        "text-red-500"
                      )} />
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        <span className="truncate text-sm font-medium">{uploadFileItem.file.name}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {formatBytes(uploadFileItem.file.size)}
                        </span>
                      </div>

                      {/* Status icon / actions */}
                      {status === "uploading" && (
                        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-blue-500" />
                      )}
                      {status === "done" && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-green-500" />
                      )}
                      {status === "error" && (
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 shrink-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                          title="Tentar novamente"
                          disabled={isUploading}
                          onClick={() => handleRetry(uploadFileItem)}
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {status === "pending" && !uploadingPhase && (
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 text-muted-foreground"
                          onClick={() => removeFile(uploadFileItem.id)}
                        >
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>

                    {/* Progress bar */}
                    {status === "uploading" && (
                      <Progress value={progress} className="h-1.5" />
                    )}
                    {status === "error" && (
                      <p className="text-[11px] text-red-500">
                        {state?.errorMessage ?? "Falha no envio"} · Clique em <RefreshCw className="inline h-3 w-3" /> para tentar novamente
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">Nenhum arquivo selecionado</p>
          )}
        </div>

        {/* Footer */}
        <div className="flex h-16 mt-4 items-center justify-between border-t border-border px-5">
          <p className="text-xs text-muted-foreground">
            {allDone && !hasErrors
              ? `${files.length} arquivo${files.length > 1 ? "s" : ""} enviado${files.length > 1 ? "s" : ""} com sucesso`
              : allDone && hasErrors
              ? <span className="text-red-500">{errorCount} falha{errorCount > 1 ? "s" : ""} · {successCount} enviado{successCount !== 1 ? "s" : ""}</span>
              : hasFiles
              ? `Total: ${totalSize}`
              : "Nenhum arquivo"}
          </p>
          <div className="flex items-center gap-2">
            {!isUploading && (
              <Button
                variant="outline"
                className="h-9 rounded-lg px-4 text-sm"
                onClick={handleClose}
              >
                {allDone ? "Fechar" : "Cancelar"}
              </Button>
            )}
            {!allDone && (
              <Button
                className="h-9 rounded-lg px-4 text-sm"
                disabled={!isReady || isUploading}
                onClick={handleSubmit}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  "Enviar"
                )}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
