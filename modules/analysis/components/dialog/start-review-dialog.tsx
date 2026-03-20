"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { useStartReview } from "@/modules/analysis/hooks/mutations/use-start-review"
import type { AccountabilityModel } from "@/modules/accountability/model/AccountabilityModel"
import { compactCurrency } from "@/utils/compact-currency"
import { formatDate } from "@/utils/format-date"
import { getPriorityColor, getPriorityLabel } from "@/utils/get-priority-color"
import {
  AlertTriangle,
  CalendarRange,
  ClipboardList,
  FileText,
  Flag,
  Loader2,
  User,
} from "lucide-react"
import { useRouter } from "next/navigation"

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}


interface Props {
  item: AccountabilityModel | null
  open: boolean
  onOpenChange: (open: boolean) => void
}


export function StartReviewDialog({ item, open, onOpenChange }: Props) {
  const { mutate, isPending } = useStartReview()

    const router = useRouter()

  function goToDetail() {
    router.push(`/app/analysis/${item?.id}`)
  }

  function handleConfirm() {
    if (!item) return
    mutate(item.id, {
      onSuccess: () => {
        goToDetail(),
        onOpenChange(false)
    },
    })
  }

  if (!item) return null

  const periodLabel =
    item.startDate && item.endDate
      ? `${formatDate(item.startDate)} → ${formatDate(item.endDate)}`
      : "—"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full gap-0 overflow-hidden rounded-2xl p-0 md:max-w-md">

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <DialogHeader className="flex h-14 flex-row items-center gap-3 border-b border-border px-5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <ClipboardList size={16} className="text-primary" />
          </div>
          <DialogTitle className="text-base font-semibold">Iniciar Análise</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-5 p-5">

          {/* ── Identificação ───────────────────────────────────────────────── */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{item.title}</p>
              <div className="mt-1 flex items-center gap-2">
                <span className="font-mono text-xs text-muted-foreground">{item.code}</span>
                <span className="text-muted-foreground/40">•</span>
                <Badge variant="outline" className="text-[11px]">{item.type}</Badge>
              </div>
            </div>
            <div className={cn("flex shrink-0 items-center gap-1.5 text-xs font-medium", getPriorityColor(item.priority))}>
              <Flag size={12} />
              <span>{getPriorityLabel(item.priority)}</span>
            </div>
          </div>

          <Separator />

          {/* ── Metadados ───────────────────────────────────────────────────── */}
          <div className="grid grid-cols-2 gap-3">

            {/* Responsável */}
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted">
                <User size={14} className="text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Responsável</p>
                <div className="flex items-center gap-1.5">
                  <Avatar className="h-4 w-4">
                    <AvatarFallback className="text-[9px]">{getInitials(item.username || "?")}</AvatarFallback>
                  </Avatar>
                  <p className="truncate text-xs font-medium text-foreground">{item.username || "—"}</p>
                </div>
              </div>
            </div>

            {/* Documentos */}
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted">
                <FileText size={14} className="text-muted-foreground" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Documentos</p>
                <p className="text-xs font-semibold text-foreground">{item.documentCount ?? 0}</p>
              </div>
            </div>

            {/* Valor total */}
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted">
                <span className="text-xs font-bold text-muted-foreground">R$</span>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Valor Total</p>
                <p className="text-xs font-semibold text-foreground">
                  {compactCurrency(item.totalAmount ?? 0)}
                </p>
              </div>
            </div>

            {/* Período */}
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted">
                <CalendarRange size={14} className="text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Período</p>
                <p className="truncate text-xs font-medium text-foreground">{periodLabel}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* ── Aviso ───────────────────────────────────────────────────────── */}
          <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
            <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-500" />
            <p className="text-xs leading-relaxed text-amber-800">
              Ao confirmar, o status será atualizado para{" "}
              <strong className="font-semibold">"Em Análise"</strong> e você
              terá acesso completo para revisar documentos e validar valores.
            </p>
          </div>

          {/* ── Ações ───────────────────────────────────────────────────────── */}
          <DialogFooter className="flex justify-end gap-2 pt-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancelar
            </Button>

            <Button
              size="sm"
              onClick={handleConfirm}
              disabled={isPending}
              className="min-w-30"
            >
              {isPending ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Iniciando…
                </>
              ) : (
                "Iniciar análise"
              )}
            </Button>
          </DialogFooter>
        </div>

      </DialogContent>
    </Dialog>
  )
}
