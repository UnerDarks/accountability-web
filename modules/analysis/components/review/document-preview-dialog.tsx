"use client"

import { useEffect, useRef, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { AnalysisService } from "@/modules/analysis/services/analysis.service"
import {
  Download,
  FileQuestion,
  FileText,
  Image as ImageIcon,
  Loader2,
  ZoomIn,
  ZoomOut,
} from "lucide-react"

// ── Types ────────────────────────────────────────────────────────────────────

interface DocumentPreviewDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  /** Used to fetch from backend proxy — avoids GCS access-denied on private buckets */
  documentId: string
  fileName: string
}

type LoadState = "idle" | "loading" | "ready" | "error"

// ── Helpers ──────────────────────────────────────────────────────────────────

function isImage(ct: string) { return ct.startsWith("image/") }
function isPdf  (ct: string) { return ct === "application/pdf" }

// ── Main Dialog ───────────────────────────────────────────────────────────────

export function DocumentPreviewDialog({
  open,
  onOpenChange,
  documentId,
  fileName,
}: DocumentPreviewDialogProps) {
  const [state,       setState]       = useState<LoadState>("idle")
  const [blobUrl,     setBlobUrl]     = useState<string | null>(null)
  const [contentType, setContentType] = useState<string>("")
  const [imgZoom,     setImgZoom]     = useState(1)

  // track which doc we last loaded so we don't re-fetch on every render
  const loadedId = useRef<string | null>(null)

  // ── Fetch blob through proxy ─────────────────────────────────────────────
  useEffect(() => {
    if (!open || !documentId) return
    if (loadedId.current === documentId && blobUrl) return   // already loaded

    let cancelled = false
    setState("loading")

    AnalysisService.getDocumentPreviewBlobUrl(documentId)
      .then(({ blobUrl: url, contentType: ct }) => {
        if (cancelled) { URL.revokeObjectURL(url); return }
        // release previous blob
        setBlobUrl(prev => { if (prev) URL.revokeObjectURL(prev); return url })
        setContentType(ct)
        setImgZoom(1)
        loadedId.current = documentId
        setState("ready")
      })
      .catch(() => { if (!cancelled) setState("error") })

    return () => { cancelled = true }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, documentId])

  // ── Cleanup on unmount ───────────────────────────────────────────────────
  useEffect(() => () => { if (blobUrl) URL.revokeObjectURL(blobUrl) }, []) // eslint-disable-line

  function handleDownload() {
    if (!blobUrl) return
    const a = Object.assign(document.createElement("a"), { href: blobUrl, download: fileName })
    a.click()
  }

  // ── Derived ──────────────────────────────────────────────────────────────
  const showPdf   = state === "ready" && isPdf(contentType)
  const showImage = state === "ready" && isImage(contentType)
  const showOther = state === "ready" && !showPdf && !showImage

  const TypeIcon  = showImage ? ImageIcon : FileText
  const typeLabel = showPdf ? "PDF" : showImage ? "Imagem" : "Arquivo"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "flex flex-col gap-0 p-0 overflow-hidden",
          // Large canvas — feels like a proper preview panel
          "w-[95vw] max-w-5xl h-[90vh]",
        )}
      >
        {/* ── Header ── */}
        <DialogHeader className="flex-row items-center gap-3 border-b border-border px-5 py-3.5 shrink-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
            <TypeIcon size={14} className="text-muted-foreground" />
          </div>

          <div className="flex-1 min-w-0">
            <DialogTitle className="text-sm font-semibold truncate leading-snug">
              {fileName}
            </DialogTitle>
            {state === "ready" && (
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {typeLabel} · Visualização inline
              </p>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {/* Zoom controls — images only */}
            {showImage && (
              <>
                <Button
                  variant="ghost" size="icon" className="h-7 w-7"
                  onClick={() => setImgZoom(z => Math.max(0.25, z - 0.25))}
                  title="Diminuir zoom"
                >
                  <ZoomOut size={13} />
                </Button>
                <span className="text-[11px] font-mono text-muted-foreground w-10 text-center tabular-nums">
                  {Math.round(imgZoom * 100)}%
                </span>
                <Button
                  variant="ghost" size="icon" className="h-7 w-7"
                  onClick={() => setImgZoom(z => Math.min(4, z + 0.25))}
                  title="Aumentar zoom"
                >
                  <ZoomIn size={13} />
                </Button>
                <Button
                  variant="ghost" size="icon" className="h-7 w-7 text-[10px] font-bold"
                  onClick={() => setImgZoom(1)}
                  title="Zoom 100%"
                >
                  1:1
                </Button>
                <div className="w-px h-4 bg-border mx-1" />
              </>
            )}

            {state === "ready" && (
              <Button
                variant="ghost" size="sm"
                className="h-7 gap-1.5 px-2.5 text-xs text-muted-foreground"
                onClick={handleDownload}
              >
                <Download size={12} /> Baixar
              </Button>
            )}
          </div>
        </DialogHeader>

        {/* ── Preview body ── */}
        <div className="flex-1 min-h-0 relative bg-muted/20">

          {/* Loading */}
          {state === "loading" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <Loader2 size={28} className="animate-spin text-primary/50" />
              <p className="text-sm text-muted-foreground">Carregando documento…</p>
            </div>
          )}

          {/* Error */}
          {state === "error" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 border border-red-200">
                <FileQuestion size={22} className="text-red-500" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground">Falha ao carregar o arquivo</p>
                <p className="text-xs text-muted-foreground max-w-xs">
                  O documento pode não estar disponível no momento. Tente fechar e abrir novamente.
                </p>
              </div>
            </div>
          )}

          {/* ── PDF ── */}
          {showPdf && (
            <iframe
              key={blobUrl!}
              src={`${blobUrl}#toolbar=1&navpanes=0&scrollbar=1`}
              className="absolute inset-0 w-full h-full border-0"
              title={fileName}
            />
          )}

          {/* ── Image ── */}
          {showImage && (
            <div className="absolute inset-0 overflow-auto flex items-start justify-center p-6">
              <img
                src={blobUrl!}
                alt={fileName}
                style={{ transform: `scale(${imgZoom})`, transformOrigin: "top center" }}
                className="max-w-full rounded-md shadow-md transition-transform duration-150 select-none"
                draggable={false}
              />
            </div>
          )}

          {/* ── Unsupported ── */}
          {showOther && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted border border-border">
                <FileText size={22} className="text-muted-foreground" />
              </div>
              <div className="text-center space-y-1">
                <p className="text-sm font-medium text-foreground">Pré-visualização indisponível</p>
                <p className="text-xs text-muted-foreground">
                  Formato{" "}
                  <code className="font-mono bg-muted px-1 rounded text-[11px]">{contentType}</code>{" "}
                  não suporta visualização inline.
                </p>
              </div>
              <Button size="sm" className="gap-1.5" onClick={handleDownload}>
                <Download size={13} /> Baixar arquivo
              </Button>
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        {state === "ready" && (
          <div className="shrink-0 flex items-center justify-between border-t border-border bg-background px-5 py-2">
            <span className="text-[10px] font-mono text-muted-foreground">{contentType}</span>
            <span className="text-[10px] text-muted-foreground truncate max-w-xs ml-4">{fileName}</span>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
