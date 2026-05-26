"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { Search, Link2, FileText, Receipt, CheckCircle2 } from "lucide-react"
import type { DocumentReviewModel } from "@/modules/analysis/model/DocumentReviewModel"

// ── helpers ──────────────────────────────────────────────────────────────────

function fmt(v: number | null | undefined) {
  if (v == null) return null
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v)
}

// ── Document selector list ────────────────────────────────────────────────────

function DocList({
  docs,
  selected,
  multi,
  onToggle,
  emptyLabel,
}: {
  docs: DocumentReviewModel[]
  selected: Set<string>
  multi: boolean
  onToggle: (id: string) => void
  emptyLabel: string
}) {
  const [search, setSearch] = useState("")
  const filtered = docs.filter(
    (d) =>
      d.fileName.toLowerCase().includes(search.toLowerCase()) ||
      (d.ocr?.supplierName ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (d.ocr?.documentNumber ?? "").includes(search),
  )

  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input
          className="pl-8 h-8 text-xs"
          placeholder="Buscar..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <ScrollArea className="h-52 rounded-lg border border-border">
        {filtered.length === 0 ? (
          <p className="p-4 text-center text-xs text-muted-foreground">{emptyLabel}</p>
        ) : (
          <div className="p-1 space-y-0.5">
            {filtered.map((doc) => {
              const isSelected = selected.has(doc.id)
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onToggle(doc.id)}
                  className={cn(
                    "flex w-full items-start gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors",
                    isSelected
                      ? "bg-primary/10 border border-primary/20"
                      : "hover:bg-muted/60 border border-transparent",
                  )}
                >
                  <div className={cn(
                    "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border",
                    !multi && "rounded-full",
                  )}>
                    {isSelected && <CheckCircle2 className="h-3 w-3" />}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{doc.fileName}</p>
                    {doc.ocr?.supplierName && (
                      <p className="truncate text-[10px] text-muted-foreground">{doc.ocr.supplierName}</p>
                    )}
                    <div className="flex items-center gap-2 mt-0.5">
                      {doc.ocr?.documentNumber && (
                        <span className="font-mono text-[10px] text-muted-foreground">#{doc.ocr.documentNumber}</span>
                      )}
                      {(doc.ocr?.netAmount ?? doc.ocr?.totalAmount) != null && (
                        <span className="text-[10px] text-muted-foreground">
                          {fmt(doc.ocr?.netAmount ?? doc.ocr?.totalAmount)}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </ScrollArea>

      {selected.size > 0 && (
        <p className="text-[11px] text-primary font-medium">
          {selected.size} selecionado{selected.size > 1 && "s"}
        </p>
      )}
    </div>
  )
}

// ── Main dialog ───────────────────────────────────────────────────────────────

interface Props {
  open: boolean
  onOpenChange: (v: boolean) => void
  documents: DocumentReviewModel[]
  isPending: boolean
  onConfirm: (pairs: { notaFiscalId: string; receiptId: string; note?: string }[]) => void
  // Pre-select a document when opened from a specific row
  preselectedNfId?: string
  preselectedReceiptId?: string
}

export function LinkDocumentsDialog({
  open,
  onOpenChange,
  documents,
  isPending,
  onConfirm,
  preselectedNfId,
  preselectedReceiptId,
}: Props) {
  const nfs      = documents.filter((d) => d.documentType === "NOTA_FISCAL")
  const receipts = documents.filter((d) => d.documentType === "RECEIPT")

  const [selectedNfs,      setSelectedNfs]      = useState<Set<string>>(() =>
    preselectedNfId ? new Set([preselectedNfId]) : new Set()
  )
  const [selectedReceipts, setSelectedReceipts] = useState<Set<string>>(() =>
    preselectedReceiptId ? new Set([preselectedReceiptId]) : new Set()
  )
  const [note, setNote] = useState("")

  // Reset when re-opened
  function handleOpenChange(v: boolean) {
    if (!v) {
      setSelectedNfs(preselectedNfId ? new Set([preselectedNfId]) : new Set())
      setSelectedReceipts(preselectedReceiptId ? new Set([preselectedReceiptId]) : new Set())
      setNote("")
    }
    onOpenChange(v)
  }

  function toggleNf(id: string) {
    setSelectedNfs((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  function toggleReceipt(id: string) {
    setSelectedReceipts((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  // All combinations: nf × receipt
  const pairs = Array.from(selectedNfs).flatMap((nfId) =>
    Array.from(selectedReceipts).map((rcptId) => ({
      notaFiscalId: nfId,
      receiptId: rcptId,
      note: note.trim() || undefined,
    }))
  )

  const canConfirm = selectedNfs.size > 0 && selectedReceipts.size > 0

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link2 className="h-5 w-5 text-primary" />
            Vincular Nota Fiscal a Comprovante
          </DialogTitle>
          <DialogDescription>
            Selecione uma ou mais NFs e um ou mais comprovantes. Todos os pares possíveis serão vinculados.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 py-1">
          {/* NFs */}
          <div className="space-y-1.5">
            <Label className="flex items-center gap-1.5 text-xs font-semibold">
              <FileText className="h-3.5 w-3.5 text-blue-500" />
              Notas Fiscais
              <Badge variant="outline" className="ml-auto text-[10px] py-0 h-4">{nfs.length}</Badge>
            </Label>
            <DocList
              docs={nfs}
              selected={selectedNfs}
              multi
              onToggle={toggleNf}
              emptyLabel="Nenhuma NF encontrada"
            />
          </div>

          {/* Receipts */}
          <div className="space-y-1.5">
            <Label className="flex items-center gap-1.5 text-xs font-semibold">
              <Receipt className="h-3.5 w-3.5 text-green-500" />
              Comprovantes
              <Badge variant="outline" className="ml-auto text-[10px] py-0 h-4">{receipts.length}</Badge>
            </Label>
            <DocList
              docs={receipts}
              selected={selectedReceipts}
              multi
              onToggle={toggleReceipt}
              emptyLabel="Nenhum comprovante encontrado"
            />
          </div>
        </div>

        {/* Note */}
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">
            Observação <span className="text-muted-foreground/60">(opcional)</span>
          </Label>
          <Textarea
            rows={2}
            placeholder="Ex: comprovante cobre parcialmente o valor da NF..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="resize-none text-sm"
          />
        </div>

        {/* Summary */}
        {canConfirm && (
          <div className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-primary">
            Serão criados <span className="font-semibold">{pairs.length} vínculo{pairs.length !== 1 ? "s" : ""}</span>
            {" "}({selectedNfs.size} NF{selectedNfs.size !== 1 ? "s" : ""} × {selectedReceipts.size} comprovante{selectedReceipts.size !== 1 ? "s" : ""})
          </div>
        )}

        <DialogFooter>
          <Button variant="ghost" onClick={() => handleOpenChange(false)} disabled={isPending}>
            Cancelar
          </Button>
          <Button
            onClick={() => onConfirm(pairs)}
            disabled={!canConfirm || isPending}
            className="gap-2"
          >
            <Link2 className="h-4 w-4" />
            {isPending ? "Vinculando…" : `Criar ${pairs.length || ""} vínculo${pairs.length !== 1 ? "s" : ""}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
