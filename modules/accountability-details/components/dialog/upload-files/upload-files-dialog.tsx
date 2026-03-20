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
import { FileText, FolderOpen, Info, Receipt, Upload, X } from "lucide-react"
import { useCallback } from "react"
import { useDropzone } from "react-dropzone"

const DOCUMENT_TYPES: { value: DocumentType; label: string; description: string }[] = [
  { value: "NOTA_FISCAL", label: "Nota Fiscal", description: "NF-e, NFS-e, CT-e" },
  { value: "RECEIPT", label: "Recibo", description: "Comprovante de pagamento" },
  { value: "BANK_STATEMENT", label: "Extrato Bancário", description: "Extrato de conta ou cartão" },
]

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpload: (files: UploadFile[], folderId: string, documentType: DocumentType) => void
  folders: FolderRecord[]
}

export function UploadFilesDialog({ open, onOpenChange, onUpload, folders }: Props) {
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
  })

  function handleSubmit() {
    if (!isReady) return
    onUpload(files, folder, documentType as DocumentType)
    reset()
    onOpenChange(false)
  }

  function handleCancel() {
    reset()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="md:max-w-2xl w-full gap-0 overflow-hidden rounded-2xl p-0">
        <DialogHeader className="flex h-14 flex-row items-center border-b border-border px-5">
          <DialogTitle className="font-semibold">Enviar Documentos</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-5 px-5 py-5">
          {/* Pasta de destino */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Salvar em</Label>
            <Select value={folder} onValueChange={setFolder}>
              <SelectTrigger className="h-10 rounded-lg border-border bg-muted text-sm font-medium">
                <div className="flex items-center gap-2">
                  <FolderOpen className="h-4 w-4" />
                  <SelectValue placeholder="Selecione uma pasta" />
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
            <div className="grid grid-cols-3 gap-2">
              {DOCUMENT_TYPES.map((dt) => (
                <button
                  key={dt.value}
                  type="button"
                  onClick={() => setDocumentType(dt.value)}
                  className={cn(
                    "flex flex-col items-start gap-0.5 rounded-xl border px-3 py-2.5 text-left transition-all",
                    documentType === dt.value
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-border bg-muted/50 hover:bg-muted"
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

        {/* Dropzone */}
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

        {/* File list */}
        <div className="mt-4 flex flex-col px-4">
          <p className="mb-2 text-xs font-medium text-muted-foreground">
            Arquivos selecionados
          </p>

          {hasFiles ? (
            <div className="max-h-40 overflow-y-auto flex flex-col gap-1.5">
              {files.map((uploadFile) => (
                <div
                  key={uploadFile.id}
                  className="flex items-center gap-3 rounded-lg border border-border px-3 py-2"
                >
                  <FileText className="h-4 w-4 shrink-0 text-red-500" />
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <span className="truncate text-sm font-medium">{uploadFile.file.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatBytes(uploadFile.file.size)}
                    </span>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6 text-muted-foreground"
                    onClick={() => removeFile(uploadFile.id)}
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">Nenhum arquivo selecionado</p>
          )}
        </div>

        {/* Footer */}
        <div className="flex h-16 mt-4 items-center justify-between border-t border-border px-5">
          <p className="text-xs text-muted-foreground">
            {hasFiles ? `Total: ${totalSize}` : "Nenhum arquivo"}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="h-9 rounded-lg px-4 text-sm"
              onClick={handleCancel}
            >
              Cancelar
            </Button>
            <Button
              className="h-9 rounded-lg px-4 text-sm"
              disabled={!isReady}
              onClick={handleSubmit}
            >
              Enviar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
