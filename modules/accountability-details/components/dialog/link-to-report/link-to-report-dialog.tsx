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
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { Search, Link2, FileText, CheckCircle2 } from "lucide-react"
import type { AccountabilityReportDetailsModel } from "@/modules/accountability-details/model/AccountabilityReportDetailsModel"
import type { FileRecord } from "@/modules/accountability-details/types/Files"

function fmt(v: number | null | undefined) {
  if (v == null) return null
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v)
}

function fmtDate(v: string | null | undefined) {
  if (!v) return null
  const d = new Date(v)
  return isNaN(d.getTime()) ? null : d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })
}

interface Props {
  open: boolean
  onOpenChange: (v: boolean) => void
  document: FileRecord | null
  reportDetails: AccountabilityReportDetailsModel[]
  isPending: boolean
  onConfirm: (documentId: string, reportLineId: string) => void
}

export function LinkToReportDialog({
  open,
  onOpenChange,
  document,
  reportDetails,
  isPending,
  onConfirm,
}: Props) {
  const [search, setSearch] = useState("")
  const [selectedLineId, setSelectedLineId] = useState<string | null>(null)

  function handleOpenChange(v: boolean) {
    if (!v) {
      setSearch("")
      setSelectedLineId(null)
    }
    onOpenChange(v)
  }

  const filtered = reportDetails.filter((line) => {
    const q = search.toLowerCase()
    return (
      (line.supplierName ?? "").toLowerCase().includes(q) ||
      (line.documentNumber ?? "").includes(q)
    )
  })

  function handleConfirm() {
    if (!document || !selectedLineId) return
    onConfirm(document.id, selectedLineId)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link2 className="h-5 w-5 text-primary" />
            Vincular ao Relatório
          </DialogTitle>
          <DialogDescription>
            {document && (
              <>
                Selecione a linha do relatório correspondente ao documento{" "}
                <span className="font-medium text-foreground">{document.name}</span>.
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              className="pl-8 h-8 text-xs"
              placeholder="Buscar por fornecedor ou número..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <ScrollArea className="h-64 rounded-lg border border-border">
            {filtered.length === 0 ? (
              <p className="p-4 text-center text-xs text-muted-foreground">
                Nenhuma linha encontrada
              </p>
            ) : (
              <div className="p-1 space-y-0.5">
                {filtered.map((line) => {
                  const isSelected = selectedLineId === line.id
                  return (
                    <button
                      key={line.id}
                      type="button"
                      onClick={() => setSelectedLineId(line.id)}
                      className={cn(
                        "flex w-full items-start gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors",
                        isSelected
                          ? "bg-primary/10 border border-primary/20"
                          : "hover:bg-muted/60 border border-transparent",
                      )}
                    >
                      <div
                        className={cn(
                          "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border",
                        )}
                      >
                        {isSelected && <CheckCircle2 className="h-3 w-3" />}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium">
                          {line.supplierName ?? <span className="text-muted-foreground italic">Sem fornecedor</span>}
                        </p>
                        <div className="flex items-center gap-3 mt-0.5">
                          {line.documentNumber && (
                            <span className="font-mono text-[10px] text-muted-foreground">
                              #{line.documentNumber}
                            </span>
                          )}
                          {line.netEmissionValue != null && (
                            <span className="text-[10px] text-muted-foreground">
                              {fmt(line.netEmissionValue)}
                            </span>
                          )}
                          {line.emissionDate && (
                            <span className="text-[10px] text-muted-foreground">
                              {fmtDate(line.emissionDate)}
                            </span>
                          )}
                          {line.excelStatus && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                              {line.excelStatus}
                            </span>
                          )}
                        </div>
                      </div>

                      <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
                    </button>
                  )
                })}
              </div>
            )}
          </ScrollArea>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => handleOpenChange(false)} disabled={isPending}>
            Cancelar
          </Button>
          <Button onClick={handleConfirm} disabled={!selectedLineId || isPending} className="gap-2">
            <Link2 className="h-4 w-4" />
            {isPending ? "Vinculando…" : "Vincular"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
