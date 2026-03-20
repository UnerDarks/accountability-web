"use client"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import { AlertTriangle, CheckCircle2, ClipboardList, X } from "lucide-react"
import { useEffect, useState } from "react"

interface ChecklistItem {
  id: string
  label: string
  description: string
  auto: boolean
  checked: boolean
  severity: "blocking" | "warning" | "info"
}

interface ChecklistDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  onConfirm: () => void
  isPending: boolean
  stats: {
    totalFlags: number
    unmatched: number
    failed: number
    total: number
  }
  viewedCount: number
}

export function ChecklistDialog({
  open,
  onOpenChange,
  onConfirm,
  isPending,
  stats,
  viewedCount,
}: ChecklistDialogProps) {
  const allViewed       = viewedCount >= stats.total && stats.total > 0
  const noOpenFlags     = stats.totalFlags === 0
  const noUnmatched     = stats.unmatched === 0

  const [manual, setManual] = useState({
    valuesValidated:     false,
    reportVerified:      false,
    nfReceiptChecked:    false,
  })

  // Reset manual checks when dialog opens
  useEffect(() => {
    if (open) {
      setManual({ valuesValidated: false, reportVerified: false, nfReceiptChecked: false })
    }
  }, [open])

  const items: ChecklistItem[] = [
    {
      id: "docs_reviewed",
      label: "Documentos verificados",
      description: allViewed
        ? `Todos os ${stats.total} documentos foram abertos`
        : `${viewedCount}/${stats.total} documentos verificados`,
      auto: true,
      checked: allViewed,
      severity: "warning",
    },
    {
      id: "flags_resolved",
      label: "Flags abertas resolvidas",
      description: noOpenFlags
        ? "Nenhuma flag em aberto"
        : `${stats.totalFlags} flag${stats.totalFlags > 1 ? "s" : ""} pendente${stats.totalFlags > 1 ? "s" : ""}`,
      auto: true,
      checked: noOpenFlags,
      severity: "blocking",
    },
    {
      id: "nfs_matched",
      label: "NFs com correspondência no relatório",
      description: noUnmatched
        ? "Todas as NFs possuem correspondência"
        : `${stats.unmatched} NF${stats.unmatched > 1 ? "s" : ""} sem correspondência`,
      auto: true,
      checked: noUnmatched,
      severity: "warning",
    },
    {
      id: "values_validated",
      label: "Valores financeiros validados",
      description: "Relatório e totais OCR foram conferidos manualmente",
      auto: false,
      checked: manual.valuesValidated,
      severity: "warning",
    },
    {
      id: "report_verified",
      label: "Relatório de prestação verificado",
      description: "Todas as linhas do relatório foram analisadas",
      auto: false,
      checked: manual.reportVerified,
      severity: "info",
    },
    {
      id: "nf_receipt_checked",
      label: "Conciliação NF ↔ Comprovante verificada",
      description: "Vinculação entre notas fiscais e comprovantes conferida",
      auto: false,
      checked: manual.nfReceiptChecked,
      severity: "info",
    },
  ]

  function toggle(id: string) {
    setManual(prev => ({
      ...prev,
      [id === "values_validated"  ? "valuesValidated"  :
       id === "report_verified"   ? "reportVerified"   :
                                    "nfReceiptChecked"] : !prev[
        id === "values_validated"  ? "valuesValidated"  :
        id === "report_verified"   ? "reportVerified"   : "nfReceiptChecked"
      ],
    }))
  }

  const blocking    = items.filter(i => i.severity === "blocking" && !i.checked)
  const warnings    = items.filter(i => i.severity === "warning"  && !i.checked)
  const checkedCount = items.filter(i => i.checked).length
  const canComplete = blocking.length === 0

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={() => onOpenChange(false)}
      />

      {/* Dialog */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-background shadow-2xl">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
            <ClipboardList size={15} className="text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-foreground">Checklist de Análise</p>
            <p className="text-[11px] text-muted-foreground">
              {checkedCount}/{items.length} itens concluídos
            </p>
          </div>
          <button
            onClick={() => onOpenChange(false)}
            className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Progress bar */}
        <div className="px-5 pt-3">
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${(checkedCount / items.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Checklist items */}
        <div className="px-5 py-3 space-y-2">
          {items.map(item => (
            <div
              key={item.id}
              className={cn(
                "flex items-start gap-3 rounded-xl border px-3 py-2.5 transition-colors",
                item.checked
                  ? "border-green-200 bg-green-50/50"
                  : item.severity === "blocking"
                    ? "border-red-200 bg-red-50/30"
                    : item.severity === "warning"
                      ? "border-amber-200 bg-amber-50/30"
                      : "border-border bg-muted/20",
              )}
            >
              {item.auto ? (
                <div className="mt-0.5 shrink-0">
                  {item.checked
                    ? <CheckCircle2 size={16} className="text-green-500" />
                    : item.severity === "blocking"
                      ? <AlertTriangle size={16} className="text-red-500" />
                      : <AlertTriangle size={16} className="text-amber-500" />
                  }
                </div>
              ) : (
                <Checkbox
                  id={item.id}
                  checked={item.checked}
                  onCheckedChange={() => toggle(item.id)}
                  className="mt-0.5 shrink-0"
                />
              )}
              <label
                htmlFor={item.auto ? undefined : item.id}
                className={cn(
                  "flex-1 min-w-0",
                  !item.auto && "cursor-pointer",
                )}
              >
                <p className={cn(
                  "text-xs font-medium",
                  item.checked ? "text-green-700" : "text-foreground",
                )}>
                  {item.label}
                  {item.auto && (
                    <span className="ml-1.5 rounded-full bg-muted px-1.5 py-0.5 text-[9px] font-normal text-muted-foreground">
                      automático
                    </span>
                  )}
                </p>
                <p className={cn(
                  "text-[11px]",
                  item.checked ? "text-green-600" :
                  item.severity === "blocking" ? "text-red-600" :
                  item.severity === "warning" ? "text-amber-600" :
                  "text-muted-foreground",
                )}>
                  {item.description}
                </p>
              </label>
            </div>
          ))}
        </div>

        {/* Warnings summary */}
        {(blocking.length > 0 || warnings.length > 0) && (
          <div className={cn(
            "mx-5 mb-3 rounded-lg border px-3 py-2 text-xs",
            blocking.length > 0
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-amber-200 bg-amber-50 text-amber-700",
          )}>
            {blocking.length > 0
              ? `⚠ ${blocking.length} item${blocking.length > 1 ? "ns impedem" : " impede"} a conclusão da análise`
              : `${warnings.length} item${warnings.length > 1 ? "ns" : ""} requer${warnings.length === 1 ? "" : "em"} atenção — você ainda pode concluir`}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-4">
          <Button
            variant="ghost"
            size="sm"
            className="text-xs"
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            size="sm"
            className={cn(
              "gap-1.5 text-xs",
              canComplete
                ? "bg-green-600 hover:bg-green-700 text-white"
                : "bg-muted text-muted-foreground cursor-not-allowed",
            )}
            disabled={!canComplete || isPending}
            onClick={onConfirm}
          >
            <CheckCircle2 size={13} />
            {isPending ? "Concluindo…" : "Completar Análise"}
          </Button>
        </div>
      </div>
    </div>
  )
}
