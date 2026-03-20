"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { DocumentReviewModel } from "@/modules/analysis/model/DocumentReviewModel"
import type { DocumentFlagModel } from "@/modules/analysis/model/DocumentFlagModel"
import {
  AlertTriangle, CheckCircle2, ChevronDown, ChevronUp,
  FileText, Flag, XCircle, Loader2, Clock, Eye
} from "lucide-react"
import { useState } from "react"
import { useDocumentFlagsQuery } from "../../hooks/queries/use-review-query"
import { useResolveFlag, useIgnoreFlag } from "../../hooks/mutations/use-review-mutations"

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatCurrency(v: number | null) {
  if (v == null) return "—"
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v)
}

function formatDate(iso: string | null) {
  if (!iso) return "—"
  const [y, m, d] = iso.split("-")
  return `${d}/${m}/${y}`
}

const STATUS_BADGE: Record<string, { label: string; className: string; icon: React.ReactNode }> = {
  UPLOADED:      { label: "Enviado",       className: "border-slate-200 bg-slate-50 text-slate-600", icon: <Clock size={11} /> },
  PROCESSING:    { label: "Processando",   className: "border-blue-200 bg-blue-50 text-blue-700",    icon: <Loader2 size={11} className="animate-spin" /> },
  OCR_COMPLETED: { label: "OCR Concluído", className: "border-violet-200 bg-violet-50 text-violet-700", icon: <Eye size={11} /> },
  VALIDATED:     { label: "Validado",      className: "border-green-200 bg-green-50 text-green-700", icon: <CheckCircle2 size={11} /> },
  FAILED:        { label: "Falhou",        className: "border-red-200 bg-red-50 text-red-600",       icon: <XCircle size={11} /> },
}

const FLAG_TYPE_LABEL: Record<string, string> = {
  VALOR_DIVERGENTE:   "Valor Divergente",
  DOCUMENTO_ILEGIVEL: "Ilegível",
  DADOS_INCOMPLETOS:  "Dados Incompletos",
  DUPLICADO:          "Duplicado",
  DOCUMENTO_INCORRETO:"Doc. Incorreto",
  OUTROS:             "Outros",
}

const SEVERITY_COLOR: Record<string, string> = {
  LOW:    "border-slate-200 bg-slate-50 text-slate-600",
  MEDIUM: "border-amber-200 bg-amber-50 text-amber-700",
  HIGH:   "border-orange-200 bg-orange-50 text-orange-700",
  URGENT: "border-red-200 bg-red-50 text-red-600",
}

// ── Flag item ─────────────────────────────────────────────────────────────────

function FlagItem({ flag, documentId }: { flag: DocumentFlagModel; documentId: string }) {
  const resolve = useResolveFlag(documentId)
  const ignore = useIgnoreFlag(documentId)

  if (flag.flagStatus !== "OPEN") return null

  return (
    <div className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50/60 p-2.5">
      <Flag size={13} className="mt-0.5 shrink-0 text-red-500" />
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-red-700">
            {FLAG_TYPE_LABEL[flag.flagType] ?? flag.flagType}
          </span>
          <Badge variant="outline" className={cn("text-[10px]", SEVERITY_COLOR[flag.serverty])}>
            {flag.serverty}
          </Badge>
        </div>
        {flag.note && <p className="text-xs text-red-700/80">{flag.note}</p>}
        <p className="text-[10px] text-muted-foreground">por {flag.flaggedBy.username}</p>
        <div className="flex gap-1.5 pt-0.5">
          <button
            onClick={() => resolve.mutate({ flagId: flag.id })}
            disabled={resolve.isPending}
            className="text-[10px] font-medium text-green-700 hover:underline disabled:opacity-50"
          >
            Resolver
          </button>
          <span className="text-muted-foreground/40">·</span>
          <button
            onClick={() => ignore.mutate(flag.id)}
            disabled={ignore.isPending}
            className="text-[10px] font-medium text-muted-foreground hover:underline disabled:opacity-50"
          >
            Ignorar
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Props ─────────────────────────────────────────────────────────────────────

interface Props {
  doc: DocumentReviewModel
  onAddFlag: (doc: DocumentReviewModel) => void
}

// ── Main card ─────────────────────────────────────────────────────────────────

export function DocumentReviewCard({ doc, onAddFlag }: Props) {
  const [expanded, setExpanded] = useState(false)
  const { data: flags = [], isLoading: flagsLoading } = useDocumentFlagsQuery(
    expanded ? doc.id : ""
  )

  const badge = STATUS_BADGE[doc.status] ?? STATUS_BADGE.UPLOADED
  const hasOcr = doc.ocr !== null
  const isNF = doc.documentType === "NOTA_FISCAL"

  return (
    <div className={cn(
      "rounded-xl border bg-card transition-shadow",
      doc.openFlagsCount > 0 ? "border-red-200 shadow-sm shadow-red-100" : "border-border"
    )}>
      {/* ── Header ─── */}
      <div className="flex items-start gap-3 p-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
          <FileText size={16} className="text-muted-foreground" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">{doc.fileName}</p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <Badge variant="outline" className={cn("gap-1 text-[11px]", badge.className)}>
              {badge.icon}{badge.label}
            </Badge>
            <Badge variant="outline" className="text-[11px] text-muted-foreground">
              {doc.documentType.replace("_", " ")}
            </Badge>
            {isNF && (
              doc.hasDocument
                ? <Badge variant="outline" className="gap-1 border-green-200 bg-green-50 text-[11px] text-green-700">
                    <CheckCircle2 size={11} /> Conferido
                  </Badge>
                : <Badge variant="outline" className="gap-1 border-amber-200 bg-amber-50 text-[11px] text-amber-700">
                    <AlertTriangle size={11} /> Sem correspondência
                  </Badge>
            )}
            {doc.openFlagsCount > 0 && (
              <Badge variant="outline" className="gap-1 border-red-200 bg-red-50 text-[11px] text-red-600">
                <Flag size={11} /> {doc.openFlagsCount} {doc.openFlagsCount === 1 ? "flag" : "flags"}
              </Badge>
            )}
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </Button>
      </div>

      {/* ── Expanded: OCR + flags ─── */}
      {expanded && (
        <div className="border-t border-border px-4 pb-4 pt-3 space-y-4">

          {/* OCR data */}
          {!hasOcr ? (
            <p className="text-xs text-muted-foreground italic">
              {doc.status === "PROCESSING" ? "OCR em andamento…" : "Dados OCR não disponíveis."}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              <div>
                <p className="text-muted-foreground">Fornecedor</p>
                <p className="font-medium truncate">{doc.ocr!.supplierName ?? "—"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">CNPJ</p>
                <p className="font-medium font-mono">{doc.ocr!.supplierCnpj ?? "—"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Nº Documento</p>
                <p className="font-medium font-mono">{doc.ocr!.documentNumber ?? "—"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Data de Emissão</p>
                <p className="font-medium">{formatDate(doc.ocr!.documentDate)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Valor Total</p>
                <p className="font-semibold text-foreground">{formatCurrency(doc.ocr!.totalAmount)}</p>
              </div>
              {doc.ocr!.netAmount != null && (
                <div>
                  <p className="text-muted-foreground">Valor Líquido</p>
                  <p className="font-semibold text-foreground">{formatCurrency(doc.ocr!.netAmount)}</p>
                </div>
              )}
            </div>
          )}

          {/* Flags */}
          <div className="space-y-2">
            {flagsLoading ? (
              <Skeleton className="h-8 w-full" />
            ) : (
              flags.filter(f => f.flagStatus === "OPEN").map(f => (
                <FlagItem key={f.id} flag={f} documentId={doc.id} />
              ))
            )}
          </div>

          {/* Add flag button */}
          <Button
            variant="outline"
            size="sm"
            className="h-7 gap-1.5 border-dashed text-xs text-muted-foreground hover:border-red-300 hover:text-red-600"
            onClick={() => onAddFlag(doc)}
          >
            <Flag size={12} />
            Adicionar Flag
          </Button>
        </div>
      )}
    </div>
  )
}
